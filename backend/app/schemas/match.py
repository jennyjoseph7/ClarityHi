from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime


# Nested schemas for breakdown
class SkillBreakdown(BaseModel):
    required_matched: List[str] = []
    required_missing: List[str] = []
    preferred_matched: List[str] = []
    score_details: List[Dict[str, Any]] = []


class ExperienceBreakdown(BaseModel):
    level_match: bool
    points: int
    reason: Optional[str] = None


class EducationBreakdown(BaseModel):
    degree_match: bool
    field_match: bool
    points: int


class MatchBreakdown(BaseModel):
    skills: Optional[SkillBreakdown] = None
    experience: Optional[ExperienceBreakdown] = None
    education: Optional[EducationBreakdown] = None


# API Schemas
class MatchCalculateRequest(BaseModel):
    resume_id: int
    job_id: int


class MatchResponse(BaseModel):
    id: int
    resume_id: int
    job_id: int
    score: int
    breakdown: Optional[MatchBreakdown] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class MatchListResponse(BaseModel):
    id: int
    job_id: int
    job_title: str
    job_company: str
    score: int
    created_at: datetime

    class Config:
        from_attributes = True


class MatchDetailResponse(BaseModel):
    id: int
    resume_id: int
    job_id: int
    job_title: str
    job_company: str
    score: int
    breakdown: Optional[MatchBreakdown] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
