import os
from collections import Counter
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import (
    MatchRequest, MatchResponse,
    CandidateCreate, CandidateUpdate, Candidate,
    AnalyticsResponse, StatusUpdate, Activity
)
from agent import process_job_description
from database import get_supabase
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Mike Smart Match API", version="2.0.0")

# Configure CORS so the React frontend can call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Match Endpoint ────────────────────────────────────────────────────────────

@app.post("/api/mike/match", response_model=MatchResponse)
async def match_candidates_endpoint(request: MatchRequest):
    if not request.job_description or len(request.job_description.strip()) == 0:
        raise HTTPException(status_code=400, detail="Job description cannot be empty")

    try:
        candidates = process_job_description(request.job_description)
        return MatchResponse(candidates=candidates)
    except Exception as e:
        print(f"Error processing match: {e}")
        raise HTTPException(status_code=500, detail="Internal server error while processing the match")


# ─── Candidate CRUD Endpoints ──────────────────────────────────────────────────

def _generate_embedding(text: str):
    """Helper: generate a 1536-dim embedding for the given text."""
    model = GoogleGenerativeAIEmbeddings(
        model="models/gemini-embedding-2",
        output_dimensionality=1536
    )
    return model.embed_query(text)


def _candidate_to_text(data: dict) -> str:
    return (
        f"Role: {data.get('role', '')}. "
        f"Skills: {data.get('skills', '')}. "
        f"Experience: {data.get('experience_band', '')}. "
        f"Location: {data.get('location', '')}."
    )


@app.get("/api/candidates")
async def list_candidates():
    """Return all candidates from the database (without the embedding vector)."""
    try:
        supabase = get_supabase()
        # Select all columns to be safe, then filter in code
        response = supabase.table("candidates").select("*").execute()
        
        candidates = []
        for cand in response.data:
            # Remove embedding from response
            cand.pop("embedding", None)
            # Ensure status exists for the frontend
            if "status" not in cand:
                cand["status"] = "Matched"
            candidates.append(cand)
            
        return {"candidates": candidates}
    except Exception as e:
        print(f"Error listing candidates: {e}")
        return {"candidates": []}


@app.post("/api/candidates", status_code=201)
async def create_candidate(body: CandidateCreate):
    """Add a new candidate and auto-generate their embedding."""
    try:
        supabase = get_supabase()
        row = body.model_dump()

        # Generate embedding
        embedding = _generate_embedding(_candidate_to_text(row))
        row["embedding"] = embedding

        response = supabase.table("candidates").insert(row).execute()
        created = response.data[0] if response.data else {}
        # Strip embedding from response
        created.pop("embedding", None)
        return {"candidate": created}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/api/candidates/{candidate_id}")
async def update_candidate(candidate_id: str, body: CandidateUpdate):
    """Update a candidate's fields and regenerate their embedding."""
    try:
        supabase = get_supabase()

        # Fetch current state
        existing = supabase.table("candidates").select(
            "id, name, role, skills, experience_band, location"
        ).eq("id", candidate_id).execute()

        if not existing.data:
            raise HTTPException(status_code=404, detail="Candidate not found")

        current = existing.data[0]
        updates = body.model_dump(exclude_none=True)
        merged = {**current, **updates}

        # Regenerate embedding with updated data
        merged["embedding"] = _generate_embedding(_candidate_to_text(merged))

        supabase.table("candidates").update(merged).eq("id", candidate_id).execute()
        merged.pop("embedding", None)
        return {"candidate": merged}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/api/candidates/{candidate_id}/status")
async def update_candidate_status(candidate_id: str, body: StatusUpdate):
    """Update a candidate's recruitment status and log the activity."""
    try:
        supabase = get_supabase()
        # 1. Update candidate status
        res = supabase.table("candidates").update({"status": body.status}).eq("id", candidate_id).execute()
        
        # 2. Log activity (wrapped in separate try to prevent total failure if table is missing)
        try:
            candidate_name = "Unknown"
            if res.data and len(res.data) > 0:
                candidate_name = res.data[0].get("name", "Unknown")
            
            from datetime import datetime
            supabase.table("activities").insert({
                "action": f"moved to {body.status}",
                "candidate_name": candidate_name,
                "timestamp": datetime.now().isoformat()
            }).execute()
        except Exception as activity_error:
            print(f"Activity logging failed: {activity_error}")
            # We don't raise here, so the status update still returns success
        
        return {"message": f"Status updated to {body.status}"}
    except Exception as e:
        print(f"Error updating status: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/activities")
async def list_activities():
    """Fetch the latest activities."""
    try:
        supabase = get_supabase()
        # Order by timestamp desc, limit 20
        response = supabase.table("activities").select("*").order("timestamp", desc=True).limit(20).execute()
        return {"activities": response.data}
    except Exception as e:
        # Fallback if table doesn't exist
        return {"activities": []}


@app.delete("/api/candidates/{candidate_id}", status_code=204)
async def delete_candidate(candidate_id: str):
    """Delete a candidate by ID."""
    try:
        supabase = get_supabase()
        supabase.table("candidates").delete().eq("id", candidate_id).execute()
        return None
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── Analytics Endpoint ────────────────────────────────────────────────────────

@app.get("/api/analytics", response_model=AnalyticsResponse)
async def get_analytics():
    """Return aggregate statistics about the candidates talent pool."""
    try:
        supabase = get_supabase()
        response = supabase.table("candidates").select(
            "skills, experience_band"
        ).execute()
        candidates = response.data

        total = len(candidates)

        # Count skills frequency
        skill_counter: Counter = Counter()
        for c in candidates:
            raw_skills = c.get("skills", "")
            for skill in raw_skills.split(","):
                s = skill.strip()
                if s:
                    skill_counter[s] += 1

        top_skills = [skill for skill, _ in skill_counter.most_common(5)]

        # Experience distribution
        exp_counter: Counter = Counter()
        for c in candidates:
            band = c.get("experience_band", "Unknown")
            exp_counter[band] += 1

        return AnalyticsResponse(
            total_candidates=total,
            top_skills=top_skills,
            experience_distribution=dict(exp_counter),
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
