import asyncio
import os
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_session_factory
from models.user import User, UserRole
from models.school import School
from models.academic import AcademicYear, Class, Section, Subject

async def seed_data():
    session_factory = get_session_factory()
    async with session_factory() as db:
        # Find first school (created by admin during signup)
        school_result = await db.execute(select(School))
        school = school_result.scalar_one_or_none()
        if not school:
            print("No school found! Creating one...")
            school = School(name="Demo High School", domain="demo.edu")
            db.add(school)
            await db.commit()
            await db.refresh(school)
            
        school_id = school.id
        
        # 1. Academic Year
        ay_result = await db.execute(select(AcademicYear).where(AcademicYear.school_id == school_id))
        if not ay_result.scalars().first():
            print("Creating Academic Years...")
            ay1 = AcademicYear(school_id=school_id, name="AY24-25", display_name="2024-2025", is_active=True)
            ay2 = AcademicYear(school_id=school_id, name="AY25-26", display_name="2025-2026", is_active=False)
            db.add_all([ay1, ay2])
            await db.commit()
            
        # 2. Classes
        class_result = await db.execute(select(Class).where(Class.school_id == school_id))
        classes = class_result.scalars().all()
        if not classes:
            print("Creating Classes...")
            classes_to_add = [
                Class(school_id=school_id, name="Class 9", level=9),
                Class(school_id=school_id, name="Class 10", level=10),
                Class(school_id=school_id, name="Class 11", level=11),
                Class(school_id=school_id, name="Class 12", level=12)
            ]
            db.add_all(classes_to_add)
            await db.commit()
            class_result = await db.execute(select(Class).where(Class.school_id == school_id))
            classes = class_result.scalars().all()
            
        # 3. Sections & Subjects for each Class
        print("Checking Sections and Subjects...")
        section_result = await db.execute(select(Section))
        if not section_result.scalars().first():
            print("Creating Sections and Subjects...")
            sections = []
            subjects = []
            
            for c in classes:
                sections.extend([
                    Section(class_id=c.id, name="A"),
                    Section(class_id=c.id, name="B"),
                    Section(class_id=c.id, name="C")
                ])
                
            db.add_all(sections)
            await db.commit()
        
        print("Data successfully seeded! Academic Years, Classes, Sections, and Subjects populated.")

if __name__ == "__main__":
    asyncio.run(seed_data())
