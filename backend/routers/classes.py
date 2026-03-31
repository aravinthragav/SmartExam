"""Classes & Sections router."""

import uuid as _uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from database import get_db
from models.academic import Class, Section
from schemas.academic import ClassCreate, ClassResponse, SectionCreate, SectionResponse
from middleware.auth import get_current_user
from models.user import User

router = APIRouter(prefix="/classes", tags=["Classes & Sections"])


@router.get("", response_model=list[ClassResponse])
async def list_classes(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Class).where(Class.school_id == user.school_id, Class.is_active == True).order_by(Class.name)
    )
    return result.scalars().all()


@router.post("", response_model=ClassResponse, status_code=201)
async def create_class(
    req: ClassCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    cls = Class(school_id=user.school_id, name=req.name, display_name=req.display_name, academic_year=req.academic_year)
    db.add(cls)
    await db.commit()
    await db.refresh(cls)
    return cls


@router.get("/{class_id}/sections", response_model=list[SectionResponse])
async def list_sections(
    class_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    cls_uuid = _uuid.UUID(class_id) if isinstance(class_id, str) else class_id
    result = await db.execute(select(Section).where(Section.class_id == cls_uuid).order_by(Section.name))
    return result.scalars().all()


@router.post("/{class_id}/sections", response_model=SectionResponse, status_code=201)
async def create_section(
    class_id: str,
    req: SectionCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    cls_uuid = _uuid.UUID(class_id) if isinstance(class_id, str) else class_id
    section = Section(class_id=cls_uuid, name=req.name, class_teacher_id=req.class_teacher_id)
    db.add(section)
    await db.commit()
    await db.refresh(section)
    return section
