from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ....database import get_db
from ....models.user import User
from ....api.deps import get_current_active_user, get_current_recruiter
from ....schemas.job import (
    JobCreate,
    JobUpdate,
    JobResponse,
    JobListResponse,
    JobAnalysisResponse,
)
from ....services.job_service import JobService

router = APIRouter()


@router.post("/", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(
    job_data: JobCreate,
    current_user: User = Depends(get_current_recruiter),
    db: Session = Depends(get_db),
):
    """Create a new job (draft by default)"""
    job_service = JobService(db)
    job = job_service.create_job(current_user.id, job_data)
    return job


@router.get("/", response_model=List[JobListResponse])
def list_recruiter_jobs(
    current_user: User = Depends(get_current_recruiter),
    db: Session = Depends(get_db),
):
    """List all jobs for current recruiter"""
    job_service = JobService(db)
    jobs = job_service.get_recruiter_jobs(current_user.id)
    return jobs


@router.get("/public", response_model=List[JobListResponse])
def list_published_jobs(db: Session = Depends(get_db)):
    """List all published jobs (public endpoint for candidates)"""
    job_service = JobService(db)
    jobs = job_service.get_published_jobs()
    return jobs


@router.get("/{job_id}", response_model=JobResponse)
def get_job(
    job_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """Get job details"""
    job_service = JobService(db)
    
    # Recruiters can only see their own jobs, Admins can see all
    recruiter_id = current_user.id if current_user.role.name != "admin" else None
    job = job_service.get_job_by_id(job_id, recruiter_id)
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found",
        )
    
    return job


@router.put("/{job_id}", response_model=JobResponse)
def update_job(
    job_id: int,
    job_data: JobUpdate,
    current_user: User = Depends(get_current_recruiter),
    db: Session = Depends(get_db),
):
    """Update job"""
    job_service = JobService(db)
    job = job_service.update_job(job_id, current_user.id, job_data)
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found",
        )
    
    return job


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(
    job_id: int,
    current_user: User = Depends(get_current_recruiter),
    db: Session = Depends(get_db),
):
    """Delete job"""
    job_service = JobService(db)
    success = job_service.delete_job(job_id, current_user.id)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found",
        )
    
    return None


@router.post("/{job_id}/publish", response_model=JobResponse)
def publish_job(
    job_id: int,
    current_user: User = Depends(get_current_recruiter),
    db: Session = Depends(get_db),
):
    """Publish job (makes it visible to candidates)"""
    job_service = JobService(db)
    job = job_service.publish_job(job_id, current_user.id)
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found",
        )
    
    return job


@router.post("/{job_id}/analyze", response_model=JobAnalysisResponse)
async def analyze_job(
    job_id: int,
    current_user: User = Depends(get_current_recruiter),
    db: Session = Depends(get_db),
):
    """Analyze job with LLM to extract requirements and quality score"""
    job_service = JobService(db)
    job = job_service.get_job_by_id(job_id, current_user.id)
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found",
        )
    
    try:
        analysis = await job_service.analyze_job(job_id)
        return JobAnalysisResponse(
            extracted_requirements=analysis["requirements"],
            quality_score=analysis["quality_score"],
            quality_issues=analysis["quality_issues"],
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Analysis failed: {str(e)}",
        )
