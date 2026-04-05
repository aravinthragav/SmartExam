"""Analytics router — dashboard stats."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from database import get_db
from models.exam import Exam
from models.submission import StudentSubmission
from models.evaluation import AIEvaluation
from middleware.auth import get_current_user
from models.evaluation import AIEvaluation
from models.student import Student
from sqlalchemy.orm import joinedload
from models.user import User

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/overview")
async def analytics_overview(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    # Total exams
    exams_result = await db.execute(
        select(func.count(Exam.id)).where(Exam.school_id == user.school_id, Exam.deleted_at == None)
    )
    total_exams = exams_result.scalar() or 0

    # Total submissions
    subs_result = await db.execute(select(func.count(StudentSubmission.id)))
    total_submissions = subs_result.scalar() or 0

    # Graded submissions
    graded_result = await db.execute(
        select(func.count(StudentSubmission.id)).where(StudentSubmission.grading_status == "evaluated")
    )
    graded_count = graded_result.scalar() or 0

    # Average AI confidence
    conf_result = await db.execute(select(func.avg(AIEvaluation.confidence)))
    avg_confidence = round(conf_result.scalar() or 0.0, 2)

    return {
        "total_exams": total_exams,
        "total_submissions": total_submissions,
        "graded_submissions": graded_count,
        "pending_submissions": total_submissions - graded_count,
        "avg_ai_confidence": avg_confidence,
    }


@router.get("/student/{student_id}")
async def student_analytics(
    student_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    # Get student submissions
    result = await db.execute(
        select(StudentSubmission)
        .where(StudentSubmission.student_user_id == student_id)
        .order_by(StudentSubmission.submitted_at.desc())
    )
    submissions = result.scalars().all()

    scores = [s.total_score for s in submissions if s.total_score is not None]
    avg_score = round(sum(scores) / len(scores), 1) if scores else 0

    return {
        "student_id": student_id,
        "total_exams_taken": len(submissions),
        "average_score": avg_score,
        "submissions": [
            {
                "exam_id": str(s.exam_id),
                "score": s.total_score,
                "max_score": s.max_score,
                "status": s.grading_status,
                "date": s.submitted_at.isoformat() if s.submitted_at else None,
            }
            for s in submissions
        ],
    }

@router.get("/evaluations")
async def combined_evaluations_analytics(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Provides a flat list of evaluations joined with student and exam context for the frontend dashboard to group."""
    query = (
        select(StudentSubmission, AIEvaluation, Exam, Student)
        .options(joinedload(Student.user))
        .join(AIEvaluation, StudentSubmission.id == AIEvaluation.submission_id)
        .join(Exam, StudentSubmission.exam_id == Exam.id)
        .join(Student, StudentSubmission.student_user_id == Student.user_id)
        .where(Exam.school_id == user.school_id)
    )
    
    result = await db.execute(query)
    rows = result.unique().all() # Use unique() when using joinedload with select()
    
    payload = []
    for sub, ai_eval, exam, student in rows:
        payload.append({
            "submission_id": str(sub.id),
            "date": sub.submitted_at.isoformat() if sub.submitted_at else None,
            "student_name": student.full_name,
            "roll_number": student.roll_number,
            "class_id": str(student.class_id) if student.class_id else "N/A",
            "section_id": str(student.section_id) if student.section_id else "N/A",
            "exam_name": exam.name,
            "subject": str(exam.subject_id) if exam.subject_id else "General",
            "score": ai_eval.score,
            "max_score": ai_eval.max_score,
            "areas_to_improve": ai_eval.missing_points or []
        })

    return payload
