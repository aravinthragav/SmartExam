
import asyncio
import uuid
from database import get_session_factory
from models.academic import Class, Subject, AcademicYear
from models.school import School
from models.user import User

async def seed():
    session_factory = get_session_factory()
    async with session_factory() as db:
        # Create a school if none exists
        from sqlalchemy import select
        res = await db.execute(select(School).limit(1))
        school = res.scalar_one_or_none()
        if not school:
            school = School(id=uuid.uuid4(), name="Global Academy", code="GA001")
            db.add(school)
            await db.flush()
            
        # Create an academic year
        res = await db.execute(select(AcademicYear).where(AcademicYear.school_id == school.id).limit(1))
        ay = res.scalar_one_or_none()
        if not ay:
            ay = AcademicYear(id=uuid.uuid4(), school_id=school.id, name="2025-26", is_active=True)
            db.add(ay)
            await db.flush()
            
        # Create a class
        res = await db.execute(select(Class).where(Class.school_id == school.id).limit(1))
        cls = res.scalar_one_or_none()
        if not cls:
            cls = Class(id=uuid.uuid4(), school_id=school.id, name="Grade 10", display_name="Grade 10 - A", academic_year_id=ay.id)
            db.add(cls)
            await db.flush()
            
        # Create a subject
        res = await db.execute(select(Subject).where(Subject.class_id == cls.id).limit(1))
        sub = res.scalar_one_or_none()
        if not sub:
            sub = Subject(id=uuid.uuid4(), school_id=school.id, name="Physics", class_id=cls.id)
            db.add(sub)
            
        await db.commit()
        print("Seed complete.")

if __name__ == "__main__":
    asyncio.run(seed())
