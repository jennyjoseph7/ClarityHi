from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from ..models.job import Job, JobStatus
from ..schemas.job import JobCreate, JobUpdate
from ..services.llm_service import LLMService
import asyncio
import logging

logger = logging.getLogger(__name__)


class JobService:
    def __init__(self, db: Session):
        self.db = db

    def create_job(self, recruiter_id: int, job_data: JobCreate) -> Job:
        """Create a new job (draft by default)"""
        job = Job(
            recruiter_id=recruiter_id,
            title=job_data.title,
            company=job_data.company,
            location=job_data.location,
            work_type=job_data.work_type,
            experience_level=job_data.experience_level,
            salary_min=job_data.salary_min,
            salary_max=job_data.salary_max,
            description=job_data.description,
            status=JobStatus.DRAFT,
        )
        self.db.add(job)
        self.db.commit()
        self.db.refresh(job)
        return job

    def get_job_by_id(self, job_id: int, recruiter_id: Optional[int] = None) -> Optional[Job]:
        """Get job by ID, optionally filtered by recruiter"""
        query = self.db.query(Job).filter(Job.id == job_id)
        if recruiter_id:
            query = query.filter(Job.recruiter_id == recruiter_id)
        return query.first()

    def get_recruiter_jobs(self, recruiter_id: int) -> List[Job]:
        """Get all jobs for a recruiter"""
        return (
            self.db.query(Job)
            .filter(Job.recruiter_id == recruiter_id)
            .order_by(Job.created_at.desc())
            .all()
        )

    def get_published_jobs(self) -> List[Job]:
        """Get all published jobs (for candidates to browse)"""
        return (
            self.db.query(Job)
            .filter(Job.status == JobStatus.PUBLISHED)
            .order_by(Job.created_at.desc())
            .all()
        )

    def update_job(self, job_id: int, recruiter_id: int, job_data: JobUpdate) -> Optional[Job]:
        """Update job"""
        job = self.get_job_by_id(job_id, recruiter_id)
        if not job:
            return None

        update_data = job_data.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(job, field, value)

        self.db.commit()
        self.db.refresh(job)
        return job

    def delete_job(self, job_id: int, recruiter_id: int) -> bool:
        """Delete job"""
        job = self.get_job_by_id(job_id, recruiter_id)
        if not job:
            return False

        self.db.delete(job)
        self.db.commit()
        return True

    def publish_job(self, job_id: int, recruiter_id: int) -> Optional[Job]:
        """Publish a job (requires quality analysis first)"""
        job = self.get_job_by_id(job_id, recruiter_id)
        if not job:
            return None

        if not job.extracted_requirements or job.quality_score is None:
            # Auto-analyze if not already done
            asyncio.run(self.analyze_job(job_id))

        job.status = JobStatus.PUBLISHED
        self.db.commit()
        self.db.refresh(job)
        return job

    async def analyze_job(self, job_id: int) -> Dict[str, Any]:
        """Analyze job with LLM to extract requirements and quality score"""
        job = self.db.query(Job).filter(Job.id == job_id).first()
        if not job:
            raise ValueError("Job not found")

        try:
            # Call LLM service
            llm_service = LLMService()
            analysis = await llm_service.analyze_job_description(job.title, job.description)

            # Update job with analysis results
            job.extracted_requirements = analysis.get("requirements", {})
            job.quality_score = analysis.get("quality_score", 0)
            job.quality_issues = analysis.get("quality_issues", [])

            self.db.commit()
            self.db.refresh(job)

            logger.info(f"Job {job_id} analyzed successfully")
            return analysis

        except Exception as e:
            logger.error(f"Failed to analyze job {job_id}: {e}")
            raise
