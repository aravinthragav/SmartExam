"""Exams router — CRUD + questions."""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models.exam import Exam, Question, MarkingScheme
from schemas.exam import ExamCreate, ExamResponse, ExamUpdate, QuestionCreate, QuestionResponse, MarkingSchemeResponse
from middleware.auth import get_current_user
from models.user import User
from sqlalchemy.orm import selectinload
import uuid

router = APIRouter(prefix="/exams", tags=["Exams"])


@router.get("", response_model=list[ExamResponse])
async def list_exams(
    class_id: str | None = Query(None),
    section_id: uuid.UUID | None = Query(None),
    subject_id: str | None = Query(None),
    status: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(Exam).where(Exam.school_id == user.school_id, Exam.deleted_at == None)
    
    if section_id:
        query = query.where(Exam.section_id == section_id)

    if class_id:
        query = query.where(Exam.class_id == class_id)
    if subject_id:
        query = query.where(Exam.subject_id == subject_id)
    if status:
        query = query.where(Exam.status == status)
        
    result = await db.execute(query.order_by(Exam.created_at.desc()))
    return result.scalars().all()


@router.post("", response_model=ExamResponse, status_code=201)
async def create_exam(
    req: ExamCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):


    exam = Exam(
        school_id=user.school_id,
        created_by=user.id,
        name=req.name,
        class_id=req.class_id,
        section_id=req.section_id,
        subject_id=req.subject_id,
        total_marks=req.total_marks,
        duration_min=req.duration_min,
        exam_date=req.exam_date,
        description=req.description,
    )
    db.add(exam)
    await db.commit()
    await db.refresh(exam)
    return exam


@router.patch("/{exam_id}", response_model=ExamResponse)
async def update_exam(
    exam_id: str,
    req: ExamUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(select(Exam).where(Exam.id == exam_id, Exam.school_id == user.school_id))
    exam = result.scalar_one_or_none()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")

    for field, value in req.model_dump(exclude_unset=True).items():
        setattr(exam, field, value)
    await db.commit()
    await db.refresh(exam)
    return exam


@router.get("/{exam_id}/questions", response_model=list[QuestionResponse])
async def list_questions(
    exam_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Question).where(Question.exam_id == exam_id).order_by(Question.sort_order)
    )
    return result.scalars().all()


@router.post("/{exam_id}/questions", response_model=QuestionResponse, status_code=201)
async def create_question(
    exam_id: str,
    req: QuestionCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    q = Question(
        exam_id=exam_id,
        question_number=req.question_number,
        question_text=req.question_text,
        question_type=req.question_type,
        difficulty=req.difficulty,
        max_marks=req.max_marks,
        chapter_id=req.chapter_id,
        lesson_id=req.lesson_id,
    )
    db.add(q)
    await db.commit()
    await db.refresh(q)
    return q
@router.get("/marking-schemes", response_model=list[MarkingSchemeResponse])
async def list_marking_schemes(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """List all marking schemes for the school."""
    # Fetch all questions for exams in this school, and join with marking schemes
    query = (
        select(MarkingScheme)
        .join(Question)
        .join(Exam)
        .where(Exam.school_id == user.school_id)
    )
    result = await db.execute(query)
    return result.scalars().all()
