"""Submissions router — upload + list."""

from fastapi import APIRouter, Depends, UploadFile, File, Form, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models.submission import StudentSubmission
from models.grading_job import GradingJob
from schemas.submission import SubmissionResponse
from services.file_service import save_upload
from middleware.auth import get_current_user
from models.user import User
from models.exam import Exam
from sqlalchemy.orm import selectinload
import uuid

router = APIRouter(prefix="/submissions", tags=["Submissions"])


@router.get("", response_model=list[SubmissionResponse])
async def list_submissions(
    exam_id: str | None = Query(None),
    grading_status: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(StudentSubmission).join(Exam)
    

    if exam_id:
        query = query.where(StudentSubmission.exam_id == exam_id)
    if grading_status:
        query = query.where(StudentSubmission.grading_status == grading_status)
    result = await db.execute(query.order_by(StudentSubmission.submitted_at.desc()))
    return result.scalars().all()


@router.post("/upload", response_model=SubmissionResponse, status_code=201)
async def upload_submission(
    file: UploadFile = File(...),
    exam_id: str = Form(...),
    student_name: str = Form(...),
    student_id_external: str | None = Form(None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    file_meta = await save_upload(file, subfolder="submissions")

    # Verify exam belongs to an assigned section
    result = await db.execute(select(Exam).where(Exam.id == uuid.UUID(exam_id)))
    exam = result.scalar_one_or_none()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    



    submission = StudentSubmission(
        exam_id=uuid.UUID(exam_id),
        student_name=student_name,
        student_id_external=student_id_external,
        file_url=file_meta["file_url"],
        file_type=file_meta.get("content_type", "pdf"),
        file_size_bytes=file_meta["file_size_bytes"],
    )
    db.add(submission)
    await db.flush()

    # Auto-create grading job
    job = GradingJob(submission_id=submission.id)
    db.add(job)

    await db.commit()
    await db.refresh(submission)
    return submission


@router.get("/{submission_id}", response_model=SubmissionResponse)
async def get_submission(
    submission_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(StudentSubmission)
        .join(Exam)
        .where(StudentSubmission.id == submission_id)
    )
    sub = result.scalar_one_or_none()
    if not sub:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Submission not found")
        
    return sub
