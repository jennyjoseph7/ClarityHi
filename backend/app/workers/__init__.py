from .celery_app import celery_app
from .tasks import parse_resume_task

__all__ = ["celery_app", "parse_resume_task"]
