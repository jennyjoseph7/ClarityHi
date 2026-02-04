from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from ..models.job import JobStatus, WorkType, ExperienceLevel


# Nested schemas for extracted requirements
class RequiredSkill(BaseModel):
    name: str
    years_preferred: Optional[int] = None


class PreferredSkill(BaseModel):
    name: str


class EducationRequirement(BaseModel):
    level: Optional[str] = None  # bachelor, master, phd, none
    field: Optional[str] = None


class ExperienceYears(BaseModel):
    min: Optional[int] = None
    max: Optional[int] = None


class ExtractedRequirements(BaseModel):
    required_skills: List[RequiredSkill] = []
    preferred_skills: List[PreferredSkill] = []
    education: Optional[EducationRequirement] = None
    experience_years: Optional[ExperienceYears] = None


class QualityIssue(BaseModel):
    type: str
    message: str
    severity: str  # low, medium, high


# API Schemas
class JobCreate(BaseModel):
    title: str
    company: str
    location: Optional[str] = None
    work_type: Optional[WorkType] = None
    experience_level: Optional[ExperienceLevel] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    description: str


class JobUpdate(BaseModel):
    title: Optional[str] = None
    company: Optional[str] = None
    location: Optional[str] = None
    work_type: Optional[WorkType] = None
    experience_level: Optional[ExperienceLevel] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    description: Optional[str] = None
    status: Optional[JobStatus] = None


class JobResponse(BaseModel):
    id: int
    recruiter_id: int
    title: str
    company: str
    location: Optional[str] = None
    work_type: Optional[WorkType] = None
    experience_level: Optional[ExperienceLevel] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    description: str
    status: JobStatus
    extracted_requirements: Optional[ExtractedRequirements] = None
    quality_score: Optional[int] = None
    quality_issues: Optional[List[QualityIssue]] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class JobListResponse(BaseModel):
    id: int
    title: str
    company: str
    location: Optional[str] = None
    work_type: Optional[WorkType] = None
    experience_level: Optional[ExperienceLevel] = None
    status: JobStatus
    quality_score: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


class JobAnalysisResponse(BaseModel):
    extracted_requirements: ExtractedRequirements
    quality_score: int
    quality_issues: List[QualityIssue]
