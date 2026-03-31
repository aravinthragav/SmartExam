"""Integration Test — verifies the full grading pipeline from DB seeding to worker completion."""

import asyncio
import uuid
import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from database import Base
from models.school import School
from models.user import User
from models.academic import Class, Subject, Section
from models.textbook import Textbook, Chapter, Lesson
from models.exam import Exam, Question, MarkingScheme
from models.submission import StudentSubmission, ExtractedAnswer
from models.evaluation import AIEvaluation, TeacherOverride
from models.grading_job import GradingJob, JobStatus
from models.paper import GeneratedPaper
from models.system import Subscription, AuditLog, APIKey
from worker import GradingWorker

# TEST DATABASE (SQLite in-memory)
TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"
test_engine = create_async_engine(TEST_DATABASE_URL)
TestSessionLocal = async_sessionmaker(test_engine, expire_on_commit=False)

@pytest.mark.asyncio
async def test_full_grading_pipeline():
    # 1. Setup Database
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with TestSessionLocal() as db:
        print("🏗️ Setting up test data...")
        
        # 2. Seed basics
        school_id = uuid.uuid4()
        school = School(id=school_id, name="Test School", code="TST001")
        db.add(school)
        
        teacher = User(id=uuid.uuid4(), email="test@teacher.com", role="teacher", school_id=school_id, full_name="Test Teacher", password_hash="stub")
        db.add(teacher)
        
        cls = Class(id=uuid.uuid4(), school_id=school_id, name="10")
        db.add(cls)
        
        subj = Subject(id=uuid.uuid4(), school_id=school_id, name="Physics", class_id=cls.id)
        db.add(subj)
        
        await db.flush()
        
        # 3. Create Exam & Question
        exam = Exam(id=uuid.uuid4(), school_id=school_id, created_by=teacher.id, name="Midterm", class_id=cls.id, subject_id=subj.id, total_marks=10, duration_min=60)
        db.add(exam)
        await db.flush()
        
        q1 = Question(id=uuid.uuid4(), exam_id=exam.id, question_number=1, question_text="What is Ohm's Law?", max_marks=5)
        db.add(q1)
        await db.flush()
        
        ms = MarkingScheme(question_id=q1.id, model_answer="V=IR", rubric="Award 5 marks for correct formula and definition.")
        db.add(ms)
        
        # 4. Create Submission & Job
        sub = StudentSubmission(
            id=uuid.uuid4(),
            exam_id=exam.id,
            student_name="Test Student",
            file_url="/tmp/test_paper.pdf",
            grading_status="pending"
        )
        db.add(sub)
        await db.flush()
        
        job = GradingJob(id=uuid.uuid4(), submission_id=sub.id, status=JobStatus.pending)
        db.add(job)
        
        await db.commit()
        print(f"✅ Test data seeded. Submission ID: {sub.id}")

        # 5. Run Worker (Single Cycle)
        worker = GradingWorker(worker_id="test_worker", session_factory=TestSessionLocal)
        print("👷 Running worker process cycle...")
        # We manually call process_next_job once for the test
        await worker.process_next_job()

        # 6. Verify Results
        await db.refresh(sub)
        await db.refresh(job)
        
        print(f"📊 Final Sub Status: {sub.grading_status}, Score: {sub.total_score}")
        print(f"📊 Final Job Status: {job.status}")
        
        assert sub.grading_status == "evaluated"
        assert sub.total_score > 0
        assert job.status == JobStatus.completed
        
        # Clean up (optional for dev)
        # async with engine.begin() as conn:
        #     await conn.run_sync(Base.metadata.drop_all)

if __name__ == "__main__":
    asyncio.run(test_full_grading_pipeline())
