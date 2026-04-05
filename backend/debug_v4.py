import asyncio
import traceback
from sqlalchemy import select
from sqlalchemy.orm import joinedload
from database import get_session_factory
from models.user import User
from models.submission import StudentSubmission
from models.evaluation import AIEvaluation
from models.exam import Exam
from models.student import Student

async def debug_v4():
    session_factory = get_session_factory()
    async with session_factory() as db:
        user = (await db.execute(select(User).where(User.email == "admin_tester@test.com"))).scalar_one_or_none()
        if not user:
            print("User not found!")
            return
            
        print(f"Testing for school_id: {user.school_id}")
        
        try:
            # The EXACT query from analytics.py
            query = (
                select(StudentSubmission, AIEvaluation, Exam, Student)
                .options(joinedload(Student.user))
                .join(AIEvaluation, StudentSubmission.id == AIEvaluation.submission_id)
                .join(Exam, StudentSubmission.exam_id == Exam.id)
                .join(Student, StudentSubmission.student_user_id == Student.user_id)
                .where(Exam.school_id == user.school_id)
            )
            
            result = await db.execute(query)
            rows = result.unique().all()
            print(f"SUCCESS: Found {len(rows)} rows.")
            
        except Exception as e:
            print(f"ERROR: {type(e)}")
            print(str(e))
            traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(debug_v4())
