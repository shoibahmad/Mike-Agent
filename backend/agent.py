import os
import json
from typing import List, Dict, Any
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from pydantic import BaseModel, Field
from database import get_supabase
from models import CandidateMatch

class JDRequirements(BaseModel):
    role: str = Field(description="The job title or role")
    skills: List[str] = Field(description="List of required skills")
    experience_band: str = Field(description="Required experience level (e.g., Junior, Mid, Senior, 3-5 years)")
    location: str = Field(description="Job location or remote preference")

class RationaleResult(BaseModel):
    match_score: float = Field(description="A score between 0.0 and 100.0 indicating how well the candidate matches the JD")
    rationale: str = Field(description="A concise 1-2 sentence explanation of why the candidate is a match based on their skills and the JD")
    skills_score: float = Field(description="Score (0-100) for technical skill alignment")
    experience_score: float = Field(description="Score (0-100) for experience level alignment")
    role_fit_score: float = Field(description="Score (0-100) for general role/culture fit")
    pros: List[str] = Field(description="List of 2-3 short positive match points")
    cons: List[str] = Field(description="List of 1-2 short negative or missing points")

def extract_jd_requirements(jd_text: str) -> JDRequirements:
    llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0)
    structured_llm = llm.with_structured_output(JDRequirements)
    return structured_llm.invoke(f"Extract the key requirements from the following Job Description:\n\n{jd_text}")

def evaluate_candidates(jd_reqs: JDRequirements, candidates: List[Dict[str, Any]]) -> List[CandidateMatch]:
    llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0)
    structured_llm = llm.with_structured_output(RationaleResult)
    
    results = []
    for cand in candidates:
        prompt = f"""
        Job Requirements:
        Role: {jd_reqs.role}
        Skills: {', '.join(jd_reqs.skills)}
        Experience: {jd_reqs.experience_band}
        Location: {jd_reqs.location}
        
        Candidate Profile:
        Name: {cand.get('name')}
        Role: {cand.get('role')}
        Skills: {cand.get('skills')}
        Experience: {cand.get('experience_band')}
        Location: {cand.get('location')}
        
        Evaluate the match between the Job Requirements and the Candidate Profile. 
        Provide:
        1. An overall match score (0-100).
        2. A brief rationale.
        3. Specific scores (0-100) for Skills, Experience, and Role Fit.
        4. A list of 2-3 "pros" (short tags).
        5. A list of 1-2 "cons" (short tags).
        """
        
        try:
            eval_result = structured_llm.invoke(prompt)
            results.append(CandidateMatch(
                id=str(cand.get('id', 'unknown')),
                name=cand.get('name', 'Unknown'),
                match_score=eval_result.match_score,
                rationale=eval_result.rationale,
                skills_score=eval_result.skills_score,
                experience_score=eval_result.experience_score,
                role_fit_score=eval_result.role_fit_score,
                pros=eval_result.pros,
                cons=eval_result.cons,
                role=cand.get('role'),
                skills=cand.get('skills'),
                location=cand.get('location'),
                experience_band=cand.get('experience_band')
            ))
        except Exception as e:
            # Fallback in case of parsing error
            results.append(CandidateMatch(
                id=str(cand.get('id', 'unknown')),
                name=cand.get('name', 'Unknown'),
                match_score=50.0,
                rationale="Could not generate detailed rationale.",
                skills_score=50.0,
                experience_score=50.0,
                role_fit_score=50.0,
                pros=["Good effort"],
                cons=["Needs review"]
            ))
            
    # Sort by match_score descending
    results.sort(key=lambda x: x.match_score, reverse=True)
    return results

def process_job_description(jd_text: str) -> List[CandidateMatch]:
    # 1. Extract requirements
    try:
        reqs = extract_jd_requirements(jd_text)
    except Exception as e:
        print(f"Extraction failed: {e}")
        return []
    
    # 2. Embed the requirements (we use the extracted text to form a clean query)
    embeddings_model = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-2", output_dimensionality=1536)
    query_text = f"Role: {reqs.role}. Skills: {', '.join(reqs.skills)}. Experience: {reqs.experience_band}. Location: {reqs.location}."
    try:
        query_embedding = embeddings_model.embed_query(query_text)
    except Exception as e:
        print(f"Embedding failed: {e}")
        return []
    
    # 3. Query Supabase pgvector
    supabase = get_supabase()
    
    try:
        # We assume match_candidates RPC is created as per migrations
        # And returns up to 10 candidates
        response = supabase.rpc("match_candidates", {
            "query_embedding": query_embedding,
            "match_threshold": 0.5,
            "match_count": 10
        }).execute()
        
        candidates = response.data
    except Exception as e:
        print(f"Supabase RPC failed: {e}")
        # For demonstration purposes, if RPC fails (e.g., no DB connected),
        # we will mock a couple of candidates so the frontend can still be built and tested
        candidates = [
            {
                "id": "11111111-1111-1111-1111-111111111111",
                "name": "Alice Smith",
                "role": "Software Engineer",
                "skills": "React, Python, SQL",
                "experience_band": "Mid-level",
                "location": "Remote",
                "similarity": 0.92
            },
            {
                "id": "22222222-2222-2222-2222-222222222222",
                "name": "Bob Jones",
                "role": "Frontend Developer",
                "skills": "React, Next.js, Tailwind",
                "experience_band": "Senior",
                "location": "New York",
                "similarity": 0.85
            }
        ]
        
    if not candidates:
        return []
        
    # 4. Rerank and generate rationales
    final_matches = evaluate_candidates(reqs, candidates)
    return final_matches
