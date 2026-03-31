import os
import sys

# MUST SET THIS BEFORE ANY OTHER IMPORTS
db_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "test.db")
os.environ["DATABASE_URL"] = f"sqlite+aiosqlite:///{db_path}"
os.environ["APP_ENV"] = "development"

import asyncio
import uuid

# Add parent directory to path to allow imports
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(backend_dir)

from sqlalchemy import select
from database import get_session_factory

# Import all models to ensure metadata is populated correctly
from models.school import School
from models.user import User
from models.academic import Class, Section, Subject
from models.textbook import Textbook, Chapter, Lesson
from models.exam import Exam, Question, MarkingScheme
from models.submission import StudentSubmission, ExtractedAnswer
from models.grading_job import GradingJob, JobStatus
from models.evaluation import AIEvaluation
from worker import GradingWorker

async def run_mock_test():
    print("🧪 Starting End-to-End Mock Test Pipeline...")
    session_factory = get_session_factory()
    
    async with session_factory() as db:
        # 1. Setup Sample Data
        print("📁 Setting up sample exam data...")
        
        # Check if Sample Exam exists
        result = await db.execute(select(Exam).limit(1))
        exam = result.scalar_one_or_none()
        
        if not exam:
            print("❌ No exam found. Please run seed_db.py first.")
            return

        # 2. Simulate Upload & Submission
        print(f"📤 Simulating upload for Exam: {exam.name}")
        submission = StudentSubmission(
            exam_id=exam.id,
            student_name="Samaira Gupta (Mock Test)",
            file_url="https://example.com/mock_uploads/answer_sheet.pdf",
            file_type="pdf",
            file_size_bytes=1024 * 450,
            grading_status="pending"
        )
        db.add(submission)
        await db.flush()
        
        # 3. Create Grading Job
        print(f"📝 Creating Grading Job for Submission: {submission.id}")
        job = GradingJob(
            submission_id=submission.id,
            status=JobStatus.pending,
            priority=10
        )
        db.add(job)
        await db.commit()
        
        print(f"🚀 Pipeline triggered successfully. Job ID: {job.id}")
        print("-" * 40)

    # 4. Start Worker to process this specific job
    print("👷 Starting Worker Execution...")
    worker = GradingWorker(worker_id="MOCK_WORKER_001")
    
    # We'll run the process_next_job once manually to show the flow
    await worker.process_next_job()
    
    # 5. Show Results
    async with session_factory() as db:
        print("-" * 40)
        print("📊 Fetching Final Evaluation Result...")
        
        updated_sub_res = await db.execute(
            select(StudentSubmission).where(StudentSubmission.id == submission.id)
        )
        updated_sub = updated_sub_res.scalar_one()
        
        print(f"✅ Final Status: {updated_sub.grading_status}")
        print(f"💯 Total Score: {updated_sub.total_score}")
        print("🎉 Mock Test Complete!")

if __name__ == "__main__":
    asyncio.run(run_mock_test())
