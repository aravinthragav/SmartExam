from fastapi import APIRouter, Depends, HTTPException
import uuid
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import joinedload
from database import get_db
from models.student import Student
from models.user import User
from schemas.student import StudentCreate, StudentUpdate, StudentResponse

from schemas.auth import RegisterRequest
from services.auth_service import hash_password
from models.user import UserRole
from middleware.auth import get_current_user
import uuid

router = APIRouter(prefix="/students", tags=["Students"])


@router.post("/", response_model=StudentResponse)
async def create_student(
    student: StudentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 1. Create User account first if it doesn't exist
    user_stmt = select(User).where(User.email == student.email)
    result = await db.execute(user_stmt)
    db_user = result.scalar_one_or_none()
    
    if not db_user:
        # Create a new user for the student
        default_password = student.password or student.roll_number
        db_user = User(
            email=student.email,
            password_hash=hash_password(default_password),
            full_name=student.full_name,
            role=UserRole.STUDENT,
            school_id=current_user.school_id,
            avatar_url=student.profile_pic,
            is_active=True
        )
        db.add(db_user)
        await db.flush() # Get user.id without committing
    
    # 2. Create Student profile
    db_student = Student(
        user_id=db_user.id,
        school_id=current_user.school_id,
        roll_number=student.roll_number,
        parent_name=student.parent_name,
        date_of_birth=student.date_of_birth,
        whatsapp_number=student.whatsapp_number,
        address=student.address,
        academic_year_id=student.academic_year_id,
        class_id=student.class_id,
        section_id=student.section_id,
        is_active=student.is_active
    )
    db.add(db_student)
    await db.commit()
    await db.refresh(db_student)
    return db_student


@router.get("/", response_model=List[StudentResponse])
async def list_students(
    academic_year_id: Optional[uuid.UUID] = None,
    class_id: Optional[uuid.UUID] = None,
    section_id: Optional[uuid.UUID] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    stmt = select(Student).options(joinedload(Student.user)).filter(Student.school_id == current_user.school_id)
    
    if academic_year_id:
        stmt = stmt.filter(Student.academic_year_id == academic_year_id)
    if class_id:
        stmt = stmt.filter(Student.class_id == class_id)
    if section_id:
        stmt = stmt.filter(Student.section_id == section_id)
    
    result = await db.execute(stmt)
    return result.scalars().all()


@router.get("/{student_id}", response_model=StudentResponse)
async def get_student(student_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Student).options(joinedload(Student.user)).filter(Student.id == student_id)
    )
    db_student = result.scalar_one_or_none()
    if not db_student:
        raise HTTPException(status_code=404, detail="Student not found")
    return db_student


@router.put("/{student_id}", response_model=StudentResponse)
async def update_student(
    student_id: uuid.UUID,
    student_update: StudentUpdate,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Student).filter(Student.id == student_id))
    db_student = result.scalar_one_or_none()
    if not db_student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    update_data = student_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_student, key, value)
    
    await db.commit()
    await db.refresh(db_student)
    return db_student


@router.delete("/{student_id}")
async def deactivate_student(student_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Student).filter(Student.id == student_id))
    db_student = result.scalar_one_or_none()
    if not db_student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    db_student.is_active = False
    await db.commit()
    return {"message": "Student deactivated"}
