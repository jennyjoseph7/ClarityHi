from sqlalchemy import Column, String, Integer, ForeignKey, Text, Enum as SQLEnum, DateTime
from sqlalchemy.orm import relationship
from enum import Enum
from .base import BaseModel
from datetime import datetime


class ApplicationStatus(str, Enum):
    SUBMITTED = "submitted"
    REVIEWED = "reviewed"
    INTERVIEW = "interview"
    OFFER = "offer"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    WITHDRAWN = "withdrawn"


class Application(BaseModel):
    __tablename__ = "applications"

    # Foreign keys
    candidate_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False)

    # Application details
    cover_letter = Column(Text, nullable=True)
    status = Column(SQLEnum(ApplicationStatus), default=ApplicationStatus.SUBMITTED, nullable=False)
    
    # Timeline tracking
    submitted_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    status_updated_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    candidate = relationship("User", backref="applications")
    job = relationship("Job", backref="applications")
    resume = relationship("Resume", backref="applications")

    # Unique constraint to prevent duplicate applications
    __table_args__ = (
        # Unique constraint on candidate_id + job_id
    )