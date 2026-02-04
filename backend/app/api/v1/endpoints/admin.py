from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta
import json

from ....database import get_db
from ....models.user import User
from ....models.resume import Resume
from ....models.job import Job
from ....models.application import Application
from ....models.match import Match
from ....api.deps import get_current_admin
from pydantic import BaseModel

router = APIRouter()


class SystemMetricsResponse(BaseModel):
    total_users: int
    total_jobs: int
    total_resumes: int
    total_applications: int
    total_matches: int
    active_jobs: int
    recent_signups: int
    recent_job_posts: int


class AuditLogEntry(BaseModel):
    id: int
    timestamp: str
    user_email: str
    action: str
    resource_type: str
    resource_id: int
    details: dict


class AuditLogsResponse(BaseModel):
    logs: List[AuditLogEntry]
    total_count: int


@router.get("/metrics", response_model=SystemMetricsResponse)
def get_system_metrics(
    current_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Get system-wide metrics and statistics"""
    # Count all users
    total_users = db.query(User).count()
    
    # Count all jobs
    total_jobs = db.query(Job).count()
    
    # Count all resumes
    total_resumes = db.query(Resume).count()
    
    # Count all applications
    total_applications = db.query(Application).count()
    
    # Count all matches
    total_matches = db.query(Match).count()
    
    # Count active jobs (published)
    active_jobs = db.query(Job).filter(Job.status == "published").count()
    
    # Count recent signups (last 7 days)
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    recent_signups = db.query(User).filter(User.created_at >= seven_days_ago).count()
    
    # Count recent job posts (last 7 days)
    recent_job_posts = db.query(Job).filter(Job.created_at >= seven_days_ago).count()
    
    return SystemMetricsResponse(
        total_users=total_users,
        total_jobs=total_jobs,
        total_resumes=total_resumes,
        total_applications=total_applications,
        total_matches=total_matches,
        active_jobs=active_jobs,
        recent_signups=recent_signups,
        recent_job_posts=recent_job_posts,
    )


@router.get("/audit-logs", response_model=AuditLogsResponse)
def get_audit_logs(
    current_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
    limit: int = 50,
    offset: int = 0,
):
    """Get audit logs for system monitoring"""
    # For now, we'll simulate audit logs since we don't have a dedicated audit log table
    # In a real system, you'd have a dedicated audit_log table
    
    # This is a simplified implementation - in a real system, you would have a dedicated audit log table
    # For demonstration purposes, we'll create some sample logs
    
    # For now, return empty logs - in a real system you'd query an audit_log table
    sample_logs = []
    
    # Since we don't have a real audit log table, let's return empty for now
    # In a real system, you'd have:
    # logs_query = db.query(AuditLog).order_by(AuditLog.timestamp.desc()).offset(offset).limit(limit)
    # logs = logs_query.all()
    
    # For now, return empty list
    return AuditLogsResponse(logs=[], total_count=0)