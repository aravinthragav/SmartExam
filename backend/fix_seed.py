import asyncio
import os
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_session_factory
from models.user import User
from models.school import School
from models.academic import AcademicYear, Class, Section

async def fix_data():
    session_factory = get_session_factory()
    async with session_factory() as db:
        users = (await db.execute(select(User))).scalars().all()
        for user in users:
            school_id = user.school_id
            print(f"Seeding for user {user.email} with school_id {school_id}...")
            
            # Make sure a school row exists for it (foreign key integrity)
            school = (await db.execute(select(School).where(School.id == school_id))).scalar_one_or_none()
            if not school:
                school = School(id=school_id, name=f"School of {user.email}", code=user.email.split('@')[0][:10].upper())
                db.add(school)
                await db.commit()
            
            # 1. Academic Year
            ay_result = await db.execute(select(AcademicYear).where(AcademicYear.school_id == school_id))
            ay1 = ay_result.scalars().first()
            if not ay1:
                ay1 = AcademicYear(school_id=school_id, name="AY24-25", is_active=True)
                db.add(ay1)
                await db.commit()
                
            # 2. Classes
            class_result = await db.execute(select(Class).where(Class.school_id == school_id))
            classes = class_result.scalars().all()
            if not classes:
                from sqlalchemy import text
                for c_name in ["Class 9", "Class 10", "Class 11", "Class 12"]:
                    import uuid
                    new_id = str(uuid.uuid4()).replace("-", "")
                    await db.execute(text("INSERT INTO classes (id, school_id, name, is_active, academic_year_id, academic_year, created_at) VALUES (:id, :school_id, :name, 1, :ay_id, 'AY24-25', CURRENT_TIMESTAMP)"), {"id": new_id, "school_id": str(school_id).replace("-", ""), "name": c_name, "ay_id": str(ay1.id).replace("-", "")})
                await db.commit()
                
                class_result = await db.execute(select(Class).where(Class.school_id == school_id))
                classes = class_result.scalars().all()
                
            # 3. Sections
            section_result = await db.execute(select(Section).where(Section.class_id.in_([c.id for c in classes])))
            if not section_result.scalars().first():
                sections = []
                for c in classes:
                    sections.extend([
                        Section(class_id=c.id, name="A"),
                        Section(class_id=c.id, name="B"),
                        Section(class_id=c.id, name="C")
                    ])
                db.add_all(sections)
                await db.commit()
                
        print("Done seeding for all users!")

if __name__ == "__main__":
    asyncio.run(fix_data())
