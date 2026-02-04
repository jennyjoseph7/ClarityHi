from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ....database import get_db
from ....models.user import User
from ....api.deps import get_current_active_user
from ....schemas.match import (
    MatchCalculateRequest,
    MatchResponse,
    MatchListResponse,
    MatchDetailResponse,
)
from ....services.match_service import MatchService
from ....models.resume import Resume
from ....models.job import Job

router = APIRouter()


@router.post("/calculate", response_model=MatchResponse, status_code=status.HTTP_201_CREATED)
def calculate_match(
    request: MatchCalculateRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """Calculate match score between resume and job"""
    match_service = MatchService(db)
    
    # Verify user owns the resume (unless admin)
    if current_user.role.name != "admin":
        resume = db.query(Resume).filter(Resume.id == request.resume_id).first()
        if not resume or resume.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to access this resume",
            )
    
    try:
        match = match_service.calculate_match(request.resume_id, request.job_id)
        return match
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )


@router.get("/resume/{resume_id}", response_model=List[MatchListResponse])
def get_resume_matches(
    resume_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """Get all matches for a resume"""
    # Verify user owns the resume (unless admin)
    if current_user.role.name != "admin":
        resume = db.query(Resume).filter(Resume.id == resume_id).first()
        if not resume or resume.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to access this resume",
            )
    
    match_service = MatchService(db)
    matches = match_service.get_resume_matches(resume_id)
    
    # Enrich with job details
    result = []
    for match in matches:
        job = db.query(Job).filter(Job.id == match.job_id).first()
        if job:
            result.append(
                MatchListResponse(
                    id=match.id,
                    job_id=match.job_id,
                    job_title=job.title,
                    job_company=job.company,
                    score=match.score,
                    created_at=match.created_at,
                )
            )
    
    return result


@router.get("/job/{job_id}", response_model=List[MatchDetailResponse])
def get_job_matches(
    job_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """Get all matches for a job (ranked by score) - Recruiter only"""
    # Verify user owns the job (unless admin)
    if current_user.role.name not in ["recruiter", "admin"]:
        job = db.query(Job).filter(Job.id == job_id).first()
        if not job or job.recruiter_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to access this job",
            )
    
    match_service = MatchService(db)
    matches = match_service.get_job_matches(job_id)
    
    # Enrich with resume details
    result = []
    for match in matches:
        resume = db.query(Resume).filter(Resume.id == match.resume_id).first()
        if resume:
            job = db.query(Job).filter(Job.id == match.job_id).first()
            result.append(
                MatchDetailResponse(
                    id=match.id,
                    resume_id=match.resume_id,
                    job_id=match.job_id,
                    job_title=job.title if job else "",
                    job_company=job.company if job else "",
                    score=match.score,
                    breakdown=match.breakdown,
                    created_at=match.created_at,
                    updated_at=match.updated_at,
                )
            )
    
    return result


@router.get("/{match_id}", response_model=MatchResponse)
def get_match_detail(
    match_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """Get detailed match information"""
    match_service = MatchService(db)
    match = match_service.get_match_by_id(match_id)
    
    if not match:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Match not found",
        )
    
    # Verify access (resume owner or job owner or admin)
    resume = db.query(Resume).filter(Resume.id == match.resume_id).first()
    job = db.query(Job).filter(Job.id == match.job_id).first()
    
    has_access = (
        current_user.role.name == "admin"
        or (resume and resume.user_id == current_user.id)
        or (job and job.recruiter_id == current_user.id)
    )
    
    if not has_access:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this match",
        )
    
    return match


@router.post("/calculate-all/{resume_id}", response_model=List[MatchResponse])
def calculate_all_matches(
    resume_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """Calculate matches for a resume against all published jobs"""
    # Verify user owns the resume (unless admin)
    if current_user.role.name != "admin":
        resume = db.query(Resume).filter(Resume.id == resume_id).first()
        if not resume or resume.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to access this resume",
            )
    
    match_service = MatchService(db)
    job_service = JobService(db)
    
    # Get all published jobs
    published_jobs = job_service.get_published_jobs()
    
    # Calculate matches for each job
    matches = []
    for job in published_jobs:
        try:
            match = match_service.calculate_match(resume_id, job.id)
            matches.append(match)
        except ValueError:
            # Skip jobs that can't be matched (e.g., missing requirements)
            continue
    
    return matches
