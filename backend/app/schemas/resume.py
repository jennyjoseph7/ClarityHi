from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from ..models.resume import ResumeStatus


# Nested schemas for parsed data
class ContactInfo(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None


class Skill(BaseModel):
    name: str
    normalized: str
    evidence: Optional[str] = None


class Experience(BaseModel):
    company: str
    role: str
    duration: str
    description: Optional[str] = None


class Project(BaseModel):
    title: str
    technologies: List[str] = []
    description: Optional[str] = None


class Education(BaseModel):
    degree: str
    institution: str
    year: Optional[str] = None


class Certification(BaseModel):
    name: str
    issuer: Optional[str] = None
    year: Optional[str] = None


class ParsedResumeData(BaseModel):
    contact: Optional[ContactInfo] = None
    skills: List[Skill] = []
    experience: List[Experience] = []
    projects: List[Project] = []
    education: List[Education] = []
    certifications: List[Certification] = []


# API Schemas
class ResumeUploadResponse(BaseModel):
    id: int
    user_id: int
    original_filename: str
    file_size: int
    status: ResumeStatus
    celery_task_id: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ResumeStatusResponse(BaseModel):
    id: int
    user_id: int
    original_filename: str
    status: ResumeStatus
    error_message: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ResumeDetailResponse(BaseModel):
    id: int
    user_id: int
    original_filename: str
    file_size: int
    status: ResumeStatus
    extracted_text: Optional[str] = None
    parsed_data: Optional[ParsedResumeData] = None
    error_message: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ResumeListResponse(BaseModel):
    id: int
    original_filename: str
    status: ResumeStatus
    created_at: datetime

    class Config:
        from_attributes = True
