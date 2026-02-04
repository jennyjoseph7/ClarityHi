from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from enum import Enum


class ApplicationStatus(str, Enum):
    SUBMITTED = "submitted"
    REVIEWED = "reviewed"
    INTERVIEW = "interview"
    OFFER = "offer"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    WITHDRAWN = "withdrawn"


class ApplicationCreateRequest(BaseModel):
    job_id: int
    resume_id: int
    cover_letter: Optional[str] = None


class ApplicationUpdateRequest(BaseModel):
    status: Optional[ApplicationStatus] = None
    cover_letter: Optional[str] = None


class ApplicationResponse(BaseModel):
    id: int
    candidate_id: int
    job_id: int
    resume_id: int
    job_title: str
    job_company: str
    resume_filename: str
    status: ApplicationStatus
    cover_letter: Optional[str] = None
    submitted_at: datetime
    status_updated_at: datetime

    class Config:
        from_attributes = True


class ApplicationListResponse(BaseModel):
    id: int
    job_id: int
    job_title: str
    job_company: str
    resume_id: int
    resume_filename: str
    status: ApplicationStatus
    submitted_at: datetime