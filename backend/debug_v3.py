import asyncio
import traceback
from sqlalchemy import select, text
from database import get_session_factory
from models.user import User
from models.submission import StudentSubmission
from models.evaluation import AIEvaluation
from models.exam import Exam
from models.student import Student

async def debug_v3():
    session_factory = get_session_factory()
    async with session_factory() as db:
        # Check raw columns again using SQLAlchemy introspection
        print("Checking AIEvaluation columns via SQLAlchemy:")
        for col in AIEvaluation.__table__.columns:
            print(f"Col: {col.name}, Type: {col.type}")
            
        user = (await db.execute(select(User).where(User.email == "admin_tester@test.com"))).scalar_one_or_none()
        if not user:
            print("User not found!")
            return
            
        try:
            # Try a simplified query first to see where it breaks
            print("Testing simple select from AIEvaluation...")
            res = await db.execute(select(AIEvaluation).limit(1))
            print("Simple select success.")
            
            # Try the join explicitly
            print("Testing join StudentSubmission -> AIEvaluation...")
            query = select(AIEvaluation).join(StudentSubmission, StudentSubmission.id == AIEvaluation.submission_id).limit(1)
            res = await db.execute(query)
            print("Join success.")
            
        except Exception as e:
            print(f"ERROR: {type(e)}")
            print(str(e))
            traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(debug_v3())
