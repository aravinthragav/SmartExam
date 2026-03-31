"""Table creation script — initializes the database schema from SQLAlchemy models."""

import asyncio
from database import get_engine
from models.school import School
from models.user import User
from models.academic import AcademicYear, Class, Section, Subject
from models.textbook import Textbook, Chapter, Lesson
from models.exam import Exam, Question, MarkingScheme
from models.paper import GeneratedPaper
from models.submission import StudentSubmission, ExtractedAnswer
from models.evaluation import AIEvaluation, TeacherOverride
from models.grading_job import GradingJob
from models.system import Subscription, AuditLog, APIKey
from models.student import Student
from database import Base

async def init_models():
    engine = get_engine()
    async with engine.begin() as conn:
        print("🛠️ Creating tables in database...")
        # In production, use Alembic. For initial dev, this is fine.
        await conn.run_sync(Base.metadata.create_all)
    print("✅ Database tables created successfully.")

if __name__ == "__main__":
    asyncio.run(init_models())
