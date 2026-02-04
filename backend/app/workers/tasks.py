from celery import Task
from .celery_app import celery_app
from ..database import SessionLocal
from ..services.resume_service import ResumeService
from ..services.llm_service import LLMService
from ..models.resume import ResumeStatus
import fitz  # PyMuPDF
import logging
import asyncio

logger = logging.getLogger(__name__)


class DatabaseTask(Task):
    """Base task with database session handling"""

    _db = None

    @property
    def db(self):
        if self._db is None:
            self._db = SessionLocal()
        return self._db

    def after_return(self, *args, **kwargs):
        if self._db is not None:
            self._db.close()
            self._db = None


def extract_text_from_pdf(file_path: str) -> str:
    """Extract text from PDF using PyMuPDF"""
    try:
        doc = fitz.open(file_path)
        text = ""

        for page_num in range(len(doc)):
            page = doc[page_num]
            text += page.get_text()

        doc.close()
        return text.strip()

    except Exception as e:
        logger.error(f"Error extracting text from PDF {file_path}: {e}")
        raise


@celery_app.task(bind=True, base=DatabaseTask, max_retries=3)
def parse_resume_task(self, resume_id: int):
    """
    Celery task to parse a resume
    1. Extract text from PDF
    2. Call LLM to parse structured data
    3. Normalize skills
    4. Update database
    """
    db = self.db
    resume_service = ResumeService(db)

    try:
        # Update status to processing
        resume = resume_service.update_resume_status(resume_id, ResumeStatus.PROCESSING)

        if not resume:
            raise ValueError(f"Resume {resume_id} not found")

        logger.info(f"Starting resume parsing for resume_id={resume_id}")

        # Step 1: Extract text from PDF
        extracted_text = extract_text_from_pdf(resume.file_path)

        if not extracted_text or len(extracted_text.strip()) < 50:
            raise ValueError("Insufficient text extracted from PDF")

        logger.info(f"Extracted {len(extracted_text)} characters from PDF")

        # Step 2: Parse with LLM
        llm_service = LLMService()
        parsed_data = asyncio.run(llm_service.parse_resume_text(extracted_text))

        logger.info(f"LLM parsing completed for resume_id={resume_id}")

        # Step 3: Normalize skills
        if "skills" in parsed_data and parsed_data["skills"]:
            parsed_data["skills"] = resume_service.normalize_skills(parsed_data["skills"])

        # Step 4: Update database
        resume_service.update_resume_data(resume_id, extracted_text, parsed_data)

        logger.info(f"Resume parsing completed successfully for resume_id={resume_id}")

        return {
            "status": "success",
            "resume_id": resume_id,
            "skills_count": len(parsed_data.get("skills", [])),
            "experience_count": len(parsed_data.get("experience", [])),
        }

    except Exception as e:
        logger.error(f"Error parsing resume {resume_id}: {str(e)}")
        resume_service.update_resume_status(
            resume_id,
            ResumeStatus.FAILED,
            error_message=str(e),
        )

        # Retry with exponential backoff
        raise self.retry(exc=e, countdown=60 * (2 ** self.request.retries))
