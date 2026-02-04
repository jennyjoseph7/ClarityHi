from sqlalchemy import Column, String, Integer, ForeignKey, Text, Enum as SQLEnum, JSON
from sqlalchemy.orm import relationship
from enum import Enum
from .base import BaseModel


class JobStatus(str, Enum):
    DRAFT = "draft"
    PUBLISHED = "published"
    CLOSED = "closed"


class WorkType(str, Enum):
    REMOTE = "remote"
    HYBRID = "hybrid"
    ONSITE = "onsite"


class ExperienceLevel(str, Enum):
    ENTRY = "entry"
    MID = "mid"
    SENIOR = "senior"
    EXECUTIVE = "executive"


class Job(BaseModel):
    __tablename__ = "jobs"

    # Foreign key to recruiter
    recruiter_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # Basic info
    title = Column(String(255), nullable=False)
    company = Column(String(255), nullable=False)
    location = Column(String(255), nullable=True)
    work_type = Column(SQLEnum(WorkType), nullable=True)
    experience_level = Column(SQLEnum(ExperienceLevel), nullable=True)

    # Compensation
    salary_min = Column(Integer, nullable=True)
    salary_max = Column(Integer, nullable=True)

    # Description
    description = Column(Text, nullable=False)

    # Status
    status = Column(SQLEnum(JobStatus), default=JobStatus.DRAFT, nullable=False)

    # LLM-extracted data
    extracted_requirements = Column(JSON, nullable=True)
    # Structure:
    # {
    #   "required_skills": [{"name": str, "years_preferred": int}],
    #   "preferred_skills": [{"name": str}],
    #   "education": {"level": str, "field": str},
    #   "experience_years": {"min": int, "max": int}
    # }

    # Quality metrics
    quality_score = Column(Integer, nullable=True)  # 0-100
    quality_issues = Column(JSON, nullable=True)
    # Structure:
    # [
    #   {"type": str, "message": str, "severity": "low|medium|high"}
    # ]

    # Relationships
    recruiter = relationship("User", backref="jobs")
