from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from sqlalchemy.orm import selectinload
from database import get_db
from models.user import User, UserRole
from models.academic import Section, faculty_section_assignments
from schemas.faculty import FacultyCreate, FacultyUpdate, FacultyResponse
from middleware.auth import get_current_user, require_role
from services.auth_service import hash_password
import uuid

router = APIRouter(prefix="/faculty", tags=["Faculty Management"])

@router.get("", response_model=list[FacultyResponse])
async def list_faculty(
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_role("super_admin", "school_admin"))
):
    result = await db.execute(
        select(User)
        .where(User.role == UserRole.teacher)
        .options(selectinload(User.assigned_sections))
    )
    return result.scalars().all()

@router.post("", response_model=FacultyResponse, status_code=201)
async def create_faculty(
    req: FacultyCreate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_role("super_admin", "school_admin"))
):
    # Check if user already exists
    existing = await db.execute(select(User).where(User.email == req.email))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already registered")

    # Create user
    user = User(
        full_name=req.full_name,
        email=req.email,
        password_hash=hash_password(req.password),
        role=UserRole.teacher,
        department=req.department,
        school_id=admin.school_id,
        is_active=req.is_active
    )
    db.add(user)
    await db.flush()

    # Assign sections
    if req.section_ids:
        for sid in req.section_ids:
            # Check if section exists
            section_res = await db.execute(select(Section).where(Section.id == sid))
            if not section_res.scalar_one_or_none():
                 raise HTTPException(status_code=404, detail=f"Section {sid} not found")
            
            await db.execute(
                faculty_section_assignments.insert().values(user_id=user.id, section_id=sid)
            )

    await db.commit()
    
    # Reload with sections
    result = await db.execute(
        select(User)
        .where(User.id == user.id)
        .options(selectinload(User.assigned_sections))
    )
    return result.scalar_one()

@router.put("/{faculty_id}", response_model=FacultyResponse)
async def update_faculty(
    faculty_id: uuid.UUID,
    req: FacultyUpdate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_role("super_admin", "school_admin"))
):
    result = await db.execute(
        select(User)
        .where(User.id == faculty_id)
        .options(selectinload(User.assigned_sections))
    )
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="Faculty not found")

    # Update fields
    if req.full_name is not None: user.full_name = req.full_name
    if req.email is not None: user.email = req.email
    if req.department is not None: user.department = req.department
    if req.is_active is not None: user.is_active = req.is_active
    if req.password:
        user.password_hash = hash_password(req.password)

    # Update sections if provided
    if req.section_ids is not None:
        # Clear existing
        await db.execute(
            delete(faculty_section_assignments).where(faculty_section_assignments.c.user_id == faculty_id)
        )
        # Add new
        for sid in req.section_ids:
            await db.execute(
                faculty_section_assignments.insert().values(user_id=user.id, section_id=sid)
            )

    await db.commit()
    
    # Reload
    result = await db.execute(
        select(User)
        .where(User.id == user.id)
        .options(selectinload(User.assigned_sections))
    )
    return result.scalar_one()

@router.delete("/{faculty_id}", status_code=204)
async def delete_faculty(
    faculty_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_role("super_admin", "school_admin"))
):
    result = await db.execute(select(User).where(User.id == faculty_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="Faculty not found")
    
    await db.delete(user)
    await db.commit()
    return None
