import asyncio
import traceback
from sqlalchemy import select
from database import get_session_factory
from models.user import User
from models.submission import StudentSubmission
from models.evaluation import AIEvaluation
from models.exam import Exam
from models.student import Student

async def debug_analytics():
    session_factory = get_session_factory()
    async with session_factory() as db:
        user = (await db.execute(select(User).where(User.email == "admin_tester@test.com"))).scalar_one_or_none()
        if not user:
            print("User not found!")
            return
            
        print(f"Testing for school_id: {user.school_id}")
        
        try:
            query = (
                select(StudentSubmission, AIEvaluation, Exam, Student)
                .join(AIEvaluation, StudentSubmission.id == AIEvaluation.submission_id)
                .join(Exam, StudentSubmission.exam_id == Exam.id)
                .join(Student, StudentSubmission.student_user_id == Student.user_id)
                .where(Exam.school_id == user.school_id)
            )
            result = await db.execute(query)
            rows = result.all()
            print(f"SUCCESS: Found {len(rows)} rows.")
            
            payload = []
            for sub, ai_eval, exam, student in rows:
                print(f"Processing row - sub: {sub.id}, student: {student.full_name}")
                payload.append({
                    "submission_id": str(sub.id),
                    "date": sub.submitted_at.isoformat() if sub.submitted_at else None,
                    "student_name": student.full_name,
                    "roll_number": student.roll_number,
                    "score": ai_eval.score,
                })
            print("Payload built successfully.")
            
        except Exception as e:
            print(f"ERROR_TYPE: {type(e)}")
            print(f"ERROR_MSG: {str(e)}")

if __name__ == "__main__":
    asyncio.run(debug_analytics())
