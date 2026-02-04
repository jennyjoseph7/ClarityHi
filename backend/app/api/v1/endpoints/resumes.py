from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import os
from pathlib import Path
import uuid

from ....database import get_db
from ....models.user import User
from ....api.deps import get_current_active_user
from ....schemas.resume import (
    ResumeUploadResponse,
    ResumeStatusResponse,
    ResumeDetailResponse,
    ResumeListResponse,
)
from ....services.resume_service import ResumeService
from ....config import settings

router = APIRouter()


@router.post("/upload", response_model=ResumeUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """
    Upload a resume PDF for parsing
    - Accepts PDF files only
    - Max size: 10MB
    - Queues async parsing task
    """
    # Validate file type
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are allowed",
        )

    # Read file content
    content = await file.read()
    file_size = len(content)

    # Validate file size
    max_size = settings.MAX_RESUME_SIZE_MB * 1024 * 1024
    if file_size > max_size:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File size exceeds {settings.MAX_RESUME_SIZE_MB}MB limit",
        )

    # Ensure upload directory exists
    upload_dir = ResumeService.ensure_upload_directory()

    # Generate unique filename
    file_ext = Path(file.filename).suffix
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = upload_dir / unique_filename

    # Save file
    with open(file_path, "wb") as f:
        f.write(content)

    # Create database record
    resume_service = ResumeService(db)
    resume = resume_service.create_resume(
        user_id=current_user.id,
        filename=file.filename,
        file_path=str(file_path),
        file_size=file_size,
    )

    # Queue parsing task
    from ....workers.tasks import parse_resume_task

    task = parse_resume_task.delay(resume.id)

    # Update task ID
    resume_service.update_celery_task_id(resume.id, task.id)

    return ResumeUploadResponse(
        id=resume.id,
        user_id=resume.user_id,
        original_filename=resume.original_filename,
        file_size=resume.file_size,
        status=resume.status,
        celery_task_id=task.id,
        created_at=resume.created_at,
    )


@router.get("/", response_model=List[ResumeListResponse])
def list_resumes(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """Get all resumes for current user"""
    resume_service = ResumeService(db)
    resumes = resume_service.get_user_resumes(current_user.id)

    return [
        ResumeListResponse(
            id=resume.id,
            original_filename=resume.original_filename,
            status=resume.status,
            created_at=resume.created_at,
        )
        for resume in resumes
    ]


@router.get("/{resume_id}/status", response_model=ResumeStatusResponse)
def get_resume_status(
    resume_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """Get resume processing status"""
    resume_service = ResumeService(db)
    resume = resume_service.get_resume_by_id(resume_id, current_user.id)

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found",
        )

    return ResumeStatusResponse(
        id=resume.id,
        user_id=resume.user_id,
        original_filename=resume.original_filename,
        status=resume.status,
        error_message=resume.error_message,
        created_at=resume.created_at,
        updated_at=resume.updated_at,
    )


@router.get("/{resume_id}", response_model=ResumeDetailResponse)
def get_resume_detail(
    resume_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """Get full resume details including parsed data"""
    resume_service = ResumeService(db)
    resume = resume_service.get_resume_by_id(resume_id, current_user.id)

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found",
        )

    return ResumeDetailResponse(
        id=resume.id,
        user_id=resume.user_id,
        original_filename=resume.original_filename,
        file_size=resume.file_size,
        status=resume.status,
        extracted_text=resume.extracted_text,
        parsed_data=resume.parsed_data,
        error_message=resume.error_message,
        created_at=resume.created_at,
        updated_at=resume.updated_at,
    )


@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resume(
    resume_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """Delete a resume"""
    resume_service = ResumeService(db)
    resume = resume_service.get_resume_by_id(resume_id, current_user.id)

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found",
        )

    # Delete file from filesystem
    if os.path.exists(resume.file_path):
        os.remove(resume.file_path)

    # Delete from database
    resume_service.delete_resume(resume_id)

    return None
