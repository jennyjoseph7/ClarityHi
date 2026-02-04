from sqlalchemy.orm import Session
from typing import List, Optional, Dict
from pathlib import Path
from ..models.resume import Resume, ResumeStatus
from ..config import settings


class ResumeService:
    def __init__(self, db: Session):
        self.db = db

    def create_resume(
        self,
        user_id: int,
        filename: str,
        file_path: str,
        file_size: int,
    ) -> Resume:
        """Create a new resume record"""
        resume = Resume(
            user_id=user_id,
            original_filename=filename,
            file_path=file_path,
            file_size=file_size,
            status=ResumeStatus.UPLOADED,
        )
        self.db.add(resume)
        self.db.commit()
        self.db.refresh(resume)
        return resume

    def get_resume_by_id(self, resume_id: int, user_id: Optional[int] = None) -> Optional[Resume]:
        """Get resume by ID, optionally filtered by user"""
        query = self.db.query(Resume).filter(Resume.id == resume_id)
        if user_id:
            query = query.filter(Resume.user_id == user_id)
        return query.first()

    def get_user_resumes(self, user_id: int) -> List[Resume]:
        """Get all resumes for a user"""
        return (
            self.db.query(Resume)
            .filter(Resume.user_id == user_id)
            .order_by(Resume.created_at.desc())
            .all()
        )

    def update_resume_status(
        self,
        resume_id: int,
        status: ResumeStatus,
        error_message: Optional[str] = None,
    ) -> Optional[Resume]:
        """Update resume processing status"""
        resume = self.db.query(Resume).filter(Resume.id == resume_id).first()
        if resume:
            resume.status = status
            if error_message:
                resume.error_message = error_message
            self.db.commit()
            self.db.refresh(resume)
        return resume

    def update_resume_data(
        self,
        resume_id: int,
        extracted_text: str,
        parsed_data: dict,
    ) -> Optional[Resume]:
        """Update resume with extracted and parsed data"""
        resume = self.db.query(Resume).filter(Resume.id == resume_id).first()
        if resume:
            resume.extracted_text = extracted_text
            resume.parsed_data = parsed_data
            resume.status = ResumeStatus.COMPLETED
            self.db.commit()
            self.db.refresh(resume)
        return resume

    def update_celery_task_id(self, resume_id: int, task_id: str) -> Optional[Resume]:
        """Update the Celery task ID for a resume"""
        resume = self.db.query(Resume).filter(Resume.id == resume_id).first()
        if resume:
            resume.celery_task_id = task_id
            self.db.commit()
            self.db.refresh(resume)
        return resume

    def delete_resume(self, resume_id: int) -> bool:
        """Delete a resume"""
        resume = self.db.query(Resume).filter(Resume.id == resume_id).first()
        if resume:
            self.db.delete(resume)
            self.db.commit()
            return True
        return False

    def normalize_skills(self, skills: List[Dict]) -> List[Dict]:
        """Normalize skill names using synonym mapping"""
        normalized_skills = []
        for skill in skills:
            skill_name = skill.get("name", "").strip()
            skill_lower = skill_name.lower()

            # Check if there's a normalized version
            normalized_name = settings.SKILL_SYNONYMS.get(skill_lower, skill_name)

            normalized_skills.append(
                {
                    "name": skill_name,
                    "normalized": normalized_name,
                    "evidence": skill.get("evidence"),
                }
            )

        return normalized_skills

    @staticmethod
    def ensure_upload_directory() -> Path:
        """Ensure upload directory exists"""
        upload_path = Path(settings.UPLOAD_DIR)
        upload_path.mkdir(parents=True, exist_ok=True)
        return upload_path
