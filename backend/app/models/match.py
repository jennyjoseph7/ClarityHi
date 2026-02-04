from sqlalchemy import Column, Integer, ForeignKey, JSON
from sqlalchemy.orm import relationship
from .base import BaseModel


class Match(BaseModel):
    __tablename__ = "matches"

    # Foreign keys
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False)

    # Match score (0-100)
    score = Column(Integer, nullable=False)

    # Detailed breakdown (JSON)
    breakdown = Column(JSON, nullable=True)
    # Structure:
    # {
    #   "skills": {
    #     "required_matched": ["Python", "SQL"],
    #     "required_missing": ["AWS"],
    #     "preferred_matched": ["Docker"],
    #     "score_details": [
    #       {"skill": "Python", "points": 5, "reason": "3 years experience"},
    #       {"skill": "Missing AWS", "points": -5, "reason": "Required but not found"}
    #     ]
    #   },
    #   "experience": {
    #     "level_match": true,
    #     "points": 10
    #   },
    #   "education": {
    #     "degree_match": true,
    #     "field_match": false,
    #     "points": 3
    #   }
    # }

    # Relationships
    resume = relationship("Resume", backref="matches")
    job = relationship("Job", backref="matches")

    # Unique constraint to prevent duplicate matches
    __table_args__ = (
        # Unique constraint on resume_id + job_id
    )
