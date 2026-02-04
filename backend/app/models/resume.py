from sqlalchemy import Column, String, Integer, ForeignKey, Text, Enum as SQLEnum, JSON
from sqlalchemy.orm import relationship
from enum import Enum
from .base import BaseModel


class ResumeStatus(str, Enum):
    UPLOADED = "uploaded"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class Resume(BaseModel):
    __tablename__ = "resumes"

    # Foreign key to user
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # File information
    original_filename = Column(String(255), nullable=False)
    file_path = Column(String(512), nullable=False)
    file_size = Column(Integer, nullable=False)

    # Processing status
    status = Column(SQLEnum(ResumeStatus), default=ResumeStatus.UPLOADED, nullable=False)

    # Extracted content
    extracted_text = Column(Text, nullable=True)

    # Parsed data (JSON for flexible schema)
    parsed_data = Column(JSON, nullable=True)

    # Error tracking
    error_message = Column(Text, nullable=True)

    # Task tracking
    celery_task_id = Column(String(255), nullable=True)

    # Relationships
    user = relationship("User", backref="resumes")
