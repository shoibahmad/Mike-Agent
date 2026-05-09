from pydantic import BaseModel
from typing import List, Optional, Any

class MatchRequest(BaseModel):
    job_description: str

class CandidateMatch(BaseModel):
    id: str
    name: str
    match_score: float
    rationale: str
    skills_score: float
    experience_score: float
    role_fit_score: float
    pros: List[str]
    cons: List[str]
    location: Optional[str] = None
    role: Optional[str] = None
    skills: Optional[str] = None
    experience_band: Optional[str] = None

class MatchResponse(BaseModel):
    candidates: List[CandidateMatch]

# --- Candidate CRUD Models ---

class CandidateCreate(BaseModel):
    name: str
    role: str
    skills: str
    experience_band: str
    location: str

class CandidateUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    skills: Optional[str] = None
    experience_band: Optional[str] = None
    location: Optional[str] = None

class Candidate(BaseModel):
    id: str
    name: str
    role: str
    skills: str
    experience_band: str
    location: str
    status: str = "Matched"

class StatusUpdate(BaseModel):
    status: str

class Activity(BaseModel):
    id: Optional[str] = None
    action: str
    candidate_name: str
    timestamp: str

# --- Analytics Model ---

class AnalyticsResponse(BaseModel):
    total_candidates: int
    top_skills: List[str]
    experience_distribution: dict
