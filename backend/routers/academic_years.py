from fastapi import APIRouter, Depends, HTTPException
import uuid
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models.academic import AcademicYear
from schemas.academic_year import AcademicYearCreate, AcademicYearUpdate, AcademicYearResponse

from middleware.auth import get_current_user
from models.user import User

router = APIRouter(prefix="/academic-years", tags=["Academic Years"])


@router.post("/", response_model=AcademicYearResponse)
async def create_academic_year(
    year: AcademicYearCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_year = AcademicYear(
        school_id=current_user.school_id,
        name=year.name,
        is_active=year.is_active,
        start_date=year.start_date,
        end_date=year.end_date
    )
    db.add(db_year)
    await db.commit()
    await db.refresh(db_year)
    return db_year


@router.get("/", response_model=List[AcademicYearResponse])
async def list_academic_years(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(AcademicYear).filter(AcademicYear.school_id == current_user.school_id))
    return result.scalars().all()


@router.get("/{year_id}", response_model=AcademicYearResponse)
async def get_academic_year(year_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AcademicYear).filter(AcademicYear.id == year_id))
    db_year = result.scalar_one_or_none()
    if not db_year:
        raise HTTPException(status_code=404, detail="Academic year not found")
    return db_year


@router.put("/{year_id}", response_model=AcademicYearResponse)
async def update_academic_year(
    year_id: uuid.UUID,
    year_update: AcademicYearUpdate,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(AcademicYear).filter(AcademicYear.id == year_id))
    db_year = result.scalar_one_or_none()
    if not db_year:
        raise HTTPException(status_code=404, detail="Academic year not found")
    
    update_data = year_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_year, key, value)
    
    await db.commit()
    await db.refresh(db_year)
    return db_year


@router.delete("/{year_id}")
async def delete_academic_year(year_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AcademicYear).filter(AcademicYear.id == year_id))
    db_year = result.scalar_one_or_none()
    if not db_year:
        raise HTTPException(status_code=404, detail="Academic year not found")
    
    await db.delete(db_year)
    await db.commit()
    return {"message": "Academic year deleted"}
