"""Subjects router."""

import uuid as _uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models.academic import Subject
from schemas.academic import SubjectCreate, SubjectResponse
from middleware.auth import get_current_user
from models.user import User

router = APIRouter(prefix="/subjects", tags=["Subjects"])


@router.get("", response_model=list[SubjectResponse])
async def list_subjects(
    class_id: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(Subject).where(Subject.school_id == user.school_id)
    if class_id:
        try:
            class_uuid = _uuid.UUID(class_id)
        except ValueError:
            class_uuid = class_id
        query = query.where(Subject.class_id == class_uuid)
    result = await db.execute(query.order_by(Subject.name))
    return result.scalars().all()


@router.post("", response_model=SubjectResponse, status_code=201)
async def create_subject(
    req: SubjectCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    subj = Subject(school_id=user.school_id, name=req.name, code=req.code, class_id=req.class_id, teacher_id=req.teacher_id)
    db.add(subj)
    await db.commit()
    await db.refresh(subj)
    return subj
