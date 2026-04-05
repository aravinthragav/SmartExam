import asyncio
import traceback
from sqlalchemy import select
from sqlalchemy.orm import joinedload
from database import get_session_factory
from models.user import User
from models.student import Student
from schemas.student import StudentResponse
from pydantic import ValidationError

async def verify_validation():
    session_factory = get_session_factory()
    async with session_factory() as db:
        user = (await db.execute(select(User).where(User.email == "admin_tester@test.com"))).scalar_one_or_none()
        if not user:
            print("User not found!")
            return
            
        print(f"Auditing students for school_id: {user.school_id}")
        
        stmt = select(Student).options(joinedload(Student.user)).filter(Student.school_id == user.school_id)
        result = await db.execute(stmt)
        students = result.scalars().all()
        
        print(f"Found {len(students)} students.")
        
        for s in students:
            try:
                # Manually simulate FastAPI response validation
                res = StudentResponse.model_validate(s)
                print(f"  OK: {s.id} (Roll: {s.roll_number}, Name: {s.full_name})")
            except ValidationError as e:
                print(f"  VALIDATION ERROR for student {s.id}:")
                print(e.json(indent=2))
            except Exception as e:
                print(f"  OTHER ERROR for student {s.id}: {type(e)}")
                traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(verify_validation())
