from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from ....database import get_db
from ....models.user import User
from ....models.application import Application, ApplicationStatus
from ....models.job import Job
from ....models.resume import Resume
from ....api.deps import get_current_active_user, get_current_candidate
from ....schemas.application import (
    ApplicationCreateRequest,
    ApplicationUpdateRequest,
    ApplicationResponse,
    ApplicationListResponse,
)

router = APIRouter()


@router.post("/", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
def create_application(
    request: ApplicationCreateRequest,
    current_user: User = Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    """Create a new job application"""
    # Verify user owns the resume
    resume = db.query(Resume).filter(
        Resume.id == request.resume_id,
        Resume.user_id == current_user.id
    ).first()
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to use this resume",
        )

    # Verify job exists
    job = db.query(Job).filter(Job.id == request.job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found",
        )

    # Check if application already exists
    existing_application = db.query(Application).filter(
        Application.candidate_id == current_user.id,
        Application.job_id == request.job_id,
        Application.resume_id == request.resume_id,
    ).first()

    if existing_application:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Application already exists for this job with this resume",
        )

    # Create application
    application = Application(
        candidate_id=current_user.id,
        job_id=request.job_id,
        resume_id=request.resume_id,
        cover_letter=request.cover_letter,
    )
    db.add(application)
    db.commit()
    db.refresh(application)

    # Get related data for response
    job = db.query(Job).filter(Job.id == application.job_id).first()
    resume = db.query(Resume).filter(Resume.id == application.resume_id).first()

    return ApplicationResponse(
        id=application.id,
        candidate_id=application.candidate_id,
        job_id=application.job_id,
        resume_id=application.resume_id,
        job_title=job.title if job else "",
        job_company=job.company if job else "",
        resume_filename=resume.original_filename if resume else "",
        status=application.status,
        cover_letter=application.cover_letter,
        submitted_at=application.submitted_at,
        status_updated_at=application.status_updated_at,
    )


@router.get("/", response_model=List[ApplicationListResponse])
def list_applications(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """List all applications for current user"""
    applications = db.query(Application).filter(
        Application.candidate_id == current_user.id
    ).order_by(Application.submitted_at.desc()).all()

    results = []
    for app in applications:
        job = db.query(Job).filter(Job.id == app.job_id).first()
        resume = db.query(Resume).filter(Resume.id == app.resume_id).first()
        
        results.append(ApplicationListResponse(
            id=app.id,
            job_id=app.job_id,
            job_title=job.title if job else "",
            job_company=job.company if job else "",
            resume_id=app.resume_id,
            resume_filename=resume.original_filename if resume else "",
            status=app.status,
            submitted_at=app.submitted_at,
        ))

    return results


@router.get("/{application_id}", response_model=ApplicationResponse)
def get_application(
    application_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """Get application details"""
    application = db.query(Application).filter(
        Application.id == application_id,
        Application.candidate_id == current_user.id
    ).first()

    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found",
        )

    # Get related data for response
    job = db.query(Job).filter(Job.id == application.job_id).first()
    resume = db.query(Resume).filter(Resume.id == application.resume_id).first()

    return ApplicationResponse(
        id=application.id,
        candidate_id=application.candidate_id,
        job_id=application.job_id,
        resume_id=application.resume_id,
        job_title=job.title if job else "",
        job_company=job.company if job else "",
        resume_filename=resume.original_filename if resume else "",
        status=application.status,
        cover_letter=application.cover_letter,
        submitted_at=application.submitted_at,
        status_updated_at=application.status_updated_at,
    )


@router.put("/{application_id}", response_model=ApplicationResponse)
def update_application(
    application_id: int,
    request: ApplicationUpdateRequest,
    current_user: User = Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    """Update application status or cover letter"""
    application = db.query(Application).filter(
        Application.id == application_id,
        Application.candidate_id == current_user.id
    ).first()

    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found",
        )

    # Update fields if provided
    if request.status is not None:
        application.status = request.status
        application.status_updated_at = datetime.utcnow()
    if request.cover_letter is not None:
        application.cover_letter = request.cover_letter

    db.commit()
    db.refresh(application)

    # Get related data for response
    job = db.query(Job).filter(Job.id == application.job_id).first()
    resume = db.query(Resume).filter(Resume.id == application.resume_id).first()

    return ApplicationResponse(
        id=application.id,
        candidate_id=application.candidate_id,
        job_id=application.job_id,
        resume_id=application.resume_id,
        job_title=job.title if job else "",
        job_company=job.company if job else "",
        resume_filename=resume.original_filename if resume else "",
        status=application.status,
        cover_letter=application.cover_letter,
        submitted_at=application.submitted_at,
        status_updated_at=application.status_updated_at,
    )


@router.delete("/{application_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_application(
    application_id: int,
    current_user: User = Depends(get_current_candidate),
    db: Session = Depends(get_db),
):
    """Withdraw/delete application"""
    application = db.query(Application).filter(
        Application.id == application_id,
        Application.candidate_id == current_user.id
    ).first()

    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found",
        )

    db.delete(application)
    db.commit()

    return None