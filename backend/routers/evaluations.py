"""Evaluations router — AI grading results + teacher overrides."""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models.evaluation import AIEvaluation, TeacherOverride
from schemas.submission import EvaluationResponse, OverrideCreate
from middleware.auth import get_current_user
from models.user import User
from models.exam import Exam, Question, MarkingScheme
from models.submission import StudentSubmission
from models.student import Student
from fastapi import UploadFile, File, Form
from pypdf import PdfReader
import io
import json
from services.ai_service import evaluate_full_exam

router = APIRouter(prefix="/evaluations", tags=["Evaluations"])


@router.get("", response_model=list[EvaluationResponse])
async def list_evaluations(
    submission_id: str | None = Query(None),
    flagged_only: bool = Query(False),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(AIEvaluation)
    if submission_id:
        query = query.where(AIEvaluation.submission_id == submission_id)
    if flagged_only:
        query = query.where(AIEvaluation.flagged_for_review == True)
    result = await db.execute(query.order_by(AIEvaluation.created_at.desc()))
    return result.scalars().all()


@router.post("/upload")
async def process_answer_sheet(
    file: UploadFile = File(...),
    exam_id: str = Form(...),
    student_id: str = Form(...),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    try:
        # Load PDF text
        pdf_content = await file.read()
        reader = PdfReader(io.BytesIO(pdf_content))
        extracted_text = " ".join([page.extract_text() for page in reader.pages if page.extract_text()])
        
        # Verify Exam exists
        exam_result = await db.execute(select(Exam).where(Exam.id == exam_id))
        exam = exam_result.scalar_one_or_none()
        if not exam:
            raise HTTPException(status_code=404, detail="Exam not found")
        
        # Verify Student exists
        student_result = await db.execute(select(Student).where(Student.id == student_id))
        student = student_result.scalar_one_or_none()
        if not student:
            raise HTTPException(status_code=404, detail="Student not found")

        # Load Marking Schemes securely
        mq_result = await db.execute(
            select(Question, MarkingScheme)
            .join(MarkingScheme, Question.id == MarkingScheme.question_id)
            .where(Question.exam_id == exam_id)
        )
        questions_and_schemes = mq_result.all()
        
        answer_key = []
        for q, m in questions_and_schemes:
            # We map question identifiers simply by prefixing A/B/C using heuristic max_marks if needed, or just by question ID.
            identifier = f"{q.question_number}"
            # Because AI doesn't know section offsets perfectly without explicit text mapping, provide marks as a hint.
            answer_key.append({
                "question": identifier,
                "marks_allocated": q.max_marks,
                "correct_answer": m.model_answer
            })
            
        if not answer_key:
            raise HTTPException(status_code=400, detail="This exam does not have any marking schemes configured.")

        # Run Heavy AI Grading
        eval_result = await evaluate_full_exam(extracted_text, answer_key, exam.total_marks)
        
        if eval_result.get("error"):
            raise HTTPException(status_code=500, detail=eval_result["error"])

        # Generate Student Submission Record
        sub = StudentSubmission(
            exam_id=exam.id,
            student_name=student.full_name,
            student_user_id=student.user_id,
            file_url=file.filename,
            ocr_status="completed",
            ocr_text=extracted_text,
            grading_status="evaluated",
            total_score=eval_result.get("total_score_awarded", 0),
            max_score=exam.total_marks,
            page_count=len(reader.pages)
        )
        db.add(sub)
        await db.flush()

        # Log AI Evaluation Object Detailed
        ai_eval = AIEvaluation(
            extracted_answer_id=sub.id, # Hack to reuse relationship structure until refined
            question_id=questions_and_schemes[0][0].id, 
            submission_id=sub.id,
            score=eval_result.get("total_score_awarded", 0),
            max_score=exam.total_marks,
            feedback="\\n".join(eval_result.get("areas_to_improve", [])),
            missing_points=eval_result.get("areas_to_improve", []),
            response_json=eval_result,
            ai_model="dynamic",
            flagged_for_review=False,
            leniency_level="Standard"
        )
        db.add(ai_eval)
        await db.commit()
        await db.refresh(sub)
        
        return {
            "message": "Answer sheet successfully graded",
            "submission_id": sub.id,
            "score": sub.total_score,
            "max": sub.max_score,
            "areas_to_improve": eval_result.get("areas_to_improve", [])
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{evaluation_id}/override", status_code=201)
async def override_evaluation(
    evaluation_id: str,
    req: OverrideCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(select(AIEvaluation).where(AIEvaluation.id == evaluation_id))
    evaluation = result.scalar_one_or_none()
    if not evaluation:
        raise HTTPException(status_code=404, detail="Evaluation not found")

    override = TeacherOverride(
        ai_evaluation_id=evaluation.id,
        teacher_id=user.id,
        original_score=evaluation.score,
        override_score=req.override_score,
        reason=req.reason,
    )
    db.add(override)
    await db.commit()
    return {"message": "Override saved", "new_score": req.override_score}
