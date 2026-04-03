import asyncio
import os
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_session_factory
from models.user import User
from models.school import School
from models.academic import AcademicYear, Class, Section

async def check_data():
    session_factory = get_session_factory()
    async with session_factory() as db:
        print("--- SCHOOLS ---")
        schools = (await db.execute(select(School))).scalars().all()
        for s in schools:
            print(f"School: {s.name} (id: {s.id})")
            
        print("--- USERS ---")
        users = (await db.execute(select(User))).scalars().all()
        for u in users:
            print(f"User: {u.email} (school_id: {u.school_id})")
            
        print("--- CLASSES ---")
        classes = (await db.execute(select(Class))).scalars().all()
        for c in classes:
            print(f"Class: {c.name} (school_id: {c.school_id})")
            
        print("--- SECTIONS ---")
        sections = (await db.execute(select(Section))).scalars().all()
        for s in sections:
            print(f"Section: {s.name} (class_id: {s.class_id})")

if __name__ == "__main__":
    asyncio.run(check_data())
