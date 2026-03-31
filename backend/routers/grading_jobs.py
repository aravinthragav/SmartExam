"""Grading Jobs router — tracking background processing."""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models.grading_job import GradingJob, JobStatus
from middleware.auth import get_current_user
from models.user import User
from pydantic import BaseModel
from datetime import datetime
from uuid import UUID

router = APIRouter(prefix="/grading-jobs", tags=["Grading Jobs"])

class JobResponse(BaseModel):
    id: UUID
    submission_id: UUID
    status: JobStatus
    priority: int
    attempts: int
    error_message: str | None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

@router.get("", response_model=list[JobResponse])
async def list_jobs(
    status: JobStatus | None = Query(None),
    limit: int = Query(50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """List grading jobs for the school."""
    # Note: In a real SaaS, we'd filter jobs by submission -> exam -> school_id
    # For now, we fetch all active jobs.
    query = select(GradingJob)
    if status:
        query = query.where(GradingJob.status == status)
    
    result = await db.execute(query.order_by(GradingJob.created_at.desc()).limit(limit))
    return result.scalars().all()

@router.get("/{job_id}", response_model=JobResponse)
async def get_job(
    job_id: UUID,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Get status of a specific job."""
    result = await db.execute(select(GradingJob).where(GradingJob.id == job_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job
