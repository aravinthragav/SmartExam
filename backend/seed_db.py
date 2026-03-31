"""Seed data script — populates the database with initial school, admin, and test data."""

import asyncio
import uuid
from datetime import datetime, date
from sqlalchemy.ext.asyncio import AsyncSession
from database import get_session_factory
from models.school import School
from models.user import User
from services.auth_service import hash_password
from models.academic import Class, Subject
from models.grading_job import GradingJob, JobStatus
from models.school import School
from models.user import User
from models.academic import Class, Section, Subject
from models.textbook import Textbook, Chapter, Lesson
from models.exam import Exam, Question, MarkingScheme, DifficultyLevel
from models.paper import GeneratedPaper
from models.submission import StudentSubmission
from models.evaluation import AIEvaluation, TeacherOverride
from models.system import Subscription, AuditLog, APIKey
from models.student import Student

async def seed_data():
    from database import get_engine, Base
    engine = get_engine()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    session_factory = get_session_factory()
    async with session_factory() as db:
        print("🌱 Seeding initial data...")
        
        # 1. Create a default school
        school_id = uuid.uuid4()
        school = School(
            id=school_id,
            name="St. Xavier's International",
            code="SXI001",
            subscription_tier="premium"
        )
        db.add(school)
        
        # 2. Create a super admin
        admin = User(
            email="admin@examai.com",
            password_hash=hash_password("admin123"),
            full_name="Platform Admin",
            role="super_admin",
            school_id=school_id
        )
        db.add(admin)
        
        # 3. Create a teacher
        teacher = User(
            email="teacher@school.com",
            password_hash=hash_password("teacher123"),
            full_name="Sarah Johnson",
            role="teacher",
            school_id=school_id
        )
        db.add(teacher)
        
        # 3.1 Create a Student User & Record
        student_user = User(
            email="student@school.com",
            password_hash=hash_password("student123"),
            full_name="Ishaan Sharma",
            role="student",
            school_id=school_id
        )
        db.add(student_user)
        await db.flush()

        student_record = Student(
            user_id=student_user.id,
            school_id=school_id,
            roll_number="2025-10A-03",
            father_name="Rajesh Sharma",
            whatsapp_number="+919876543210",
            address="123, Green Park, Delhi",
            date_of_birth=date(2010, 5, 15)
        )
        db.add(student_record)
        
        # 4. Create Classes & Subjects
        class_10 = Class(id=uuid.uuid4(), school_id=school_id, name="Grade 10")
        db.add(class_10)
        await db.flush()

        physics = Subject(id=uuid.uuid4(), school_id=school_id, name="Physics", class_id=class_10.id)
        db.add(physics)
        await db.flush()

        # 5. Create an Exam with Question and Marking Scheme
        exam = Exam(
            id=uuid.uuid4(),
            school_id=school_id,
            created_by=teacher.id,
            name="Physics Midterm",
            class_id=class_10.id,
            subject_id=physics.id,
            total_marks=50
        )
        db.add(exam)
        await db.flush()

        q1 = Question(
            id=uuid.uuid4(),
            exam_id=exam.id,
            question_number=1,
            question_text="What is the speed of light?",
            max_marks=5
        )
        db.add(q1)
        await db.flush()

        ms1 = MarkingScheme(
            question_id=q1.id,
            model_answer="299,792,458 m/s",
            rubric="Award 5 marks for exact value, 4 for approx 3x10^8."
        )
        db.add(ms1)

        # 6. Create some Audit Logs
        log1 = AuditLog(
            school_id=school_id,
            user_id=admin.id,
            action="LOGIN",
            entity_type="AUTH",
            new_values={"ip": "127.0.0.1"}
        )
        log2 = AuditLog(
            school_id=school_id,
            user_id=teacher.id,
            action="CREATE_EXAM",
            entity_type="EXAM",
            entity_id=exam.id,
            new_values={"exam_name": "Physics Midterm"}
        )
        db.add_all([log1, log2])

        # 7. Create a Student Submission
        submission_id = uuid.uuid4()
        submission = StudentSubmission(
            id=submission_id,
            exam_id=exam.id,
            student_name="Ishaan Sharma",
            student_user_id=student_user.id,
            file_url="mock_answer_sheet.pdf",
            file_type="pdf",
            page_count=1,
            ocr_status="pending",
            grading_status="pending",
            submitted_at=datetime.utcnow()
        )
        db.add(submission)
        await db.flush()

        # 8. Create a Mock Grading Job linked to the submission
        job1 = GradingJob(
            submission_id=submission_id,
            status=JobStatus.pending,
            priority=1,
            job_type="full"
        )
        db.add(job1)

        await db.commit()
        print(f"✅ Seeding complete. Created school, users, exams, submission, and grading job.")

if __name__ == "__main__":
    asyncio.run(seed_data())
