import os
from database import get_supabase
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from dotenv import load_dotenv

load_dotenv()

def backfill_embeddings():
    supabase = get_supabase()
    embeddings_model = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-2", output_dimensionality=1536)
    
    print("Fetching candidates without embeddings...")
    
    # Fetch all candidates where the embedding is currently null
    # We use a postgrest filter to get only rows that need updating
    response = supabase.table("candidates").select("*").is_("embedding", "null").execute()
    candidates = response.data
    
    if not candidates:
        print("No candidates found that need an embedding. Checking if the table is completely empty...")
        all_candidates = supabase.table("candidates").select("id").execute()
        if not all_candidates.data:
            print("\nThe candidates table is completely empty!")
            print("Let's add some sample candidates to test the system.")
            sample_candidates = [
                {
                    "name": "Alice Smith",
                    "role": "Frontend Developer",
                    "skills": "React, Next.js, Tailwind CSS, TypeScript",
                    "experience_band": "Mid-level (3-5 years)",
                    "location": "Remote"
                },
                {
                    "name": "Bob Jones",
                    "role": "Backend Engineer",
                    "skills": "Python, FastAPI, PostgreSQL, AWS",
                    "experience_band": "Senior (5+ years)",
                    "location": "New York, NY"
                },
                {
                    "name": "Charlie Davis",
                    "role": "Full Stack Developer",
                    "skills": "React, Node.js, Express, MongoDB",
                    "experience_band": "Junior (1-2 years)",
                    "location": "San Francisco, CA"
                }
            ]
            
            # Insert the samples
            insert_response = supabase.table("candidates").insert(sample_candidates).execute()
            candidates = insert_response.data
            print(f"Inserted {len(candidates)} sample candidates. Now generating embeddings for them...")
        else:
            return

    print(f"Found {len(candidates)} candidates to process. Generating embeddings...")
    
    success_count = 0
    for cand in candidates:
        try:
            # Combine the candidate's details into a single descriptive string
            text_to_embed = f"Role: {cand.get('role', '')}. Skills: {cand.get('skills', '')}. Experience: {cand.get('experience_band', '')}. Location: {cand.get('location', '')}."
            
            # Generate the embedding
            embedding_vector = embeddings_model.embed_query(text_to_embed)
            
            # Update the candidate in Supabase with the new embedding
            supabase.table("candidates").update({"embedding": embedding_vector}).eq("id", cand["id"]).execute()
            
            print(f"[SUCCESS] Successfully updated embedding for: {cand.get('name')}")
            success_count += 1
            
        except Exception as e:
            print(f"[FAILED] Failed to process candidate {cand.get('name', 'Unknown')}: {e}")
            
    print(f"\nDone! Successfully backfilled {success_count} out of {len(candidates)} candidates.")

if __name__ == "__main__":
    backfill_embeddings()
