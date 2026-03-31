"""Generate Paper router — AI-powered question paper generation."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from database import get_db
from services.ai_service import generate_question_paper, index_study_material
from services.pdf_service import generate_exam_pdf, create_output_dir
import os
import uuid
from fastapi.responses import FileResponse
from models.user import User
from models.exam import Exam, Question, MarkingScheme, ExamStatus, QuestionType, DifficultyLevel
from middleware.auth import get_current_user

router = APIRouter(prefix="/generate-paper", tags=["Question Paper Generator"])



class IndexMaterialRequest(BaseModel):
    text: str

class GeneratePaperRequest(BaseModel):
    subject: str
    class_name: str
    selected_topics: list[str]
    total_marks: int = 80
    duration_min: int = 180
    difficulty: str = "Medium"
    school_name: str = "Standard School"
    material_text: str = ""

@router.post("/index-material")
async def index_material(req: IndexMaterialRequest):
    result = await index_study_material(req.text)
    return result

@router.post("")
async def generate_paper_api(
    req: GeneratePaperRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await generate_question_paper(
        subject=req.subject,
        class_name=req.class_name,
        selected_topics=req.selected_topics,
        total_marks=req.total_marks,
        duration_min=req.duration_min,
        difficulty=req.difficulty,
        school_name=req.school_name,
        material_text=req.material_text
    )
    # Guard against AI returning an error string instead of JSON
    if isinstance(result, dict) and "error" in result:
        return result

    # Save Exam into Database
    db_exam = Exam(
        school_id=user.school_id,
        created_by=user.id,
        name=f"{req.subject} - {req.class_name} ({req.difficulty})",
        total_marks=req.total_marks,
        duration_min=req.duration_min,
        status=ExamStatus.active,
        settings={"topics": req.selected_topics}
    )
    db.add(db_exam)
    await db.flush() # get exam ID
    
    # Process sections and questions
    if "sections" in result:
        for section in result["sections"]:
            marks_each = section.get("marks_each", 1)
            for q_data in section.get("questions", []):
                q = Question(
                    exam_id=db_exam.id,
                    question_number=q_data.get("number", 0),
                    question_text=q_data.get("text", ""),
                    question_type=QuestionType.short_answer,
                    difficulty=DifficultyLevel.medium,
                    max_marks=marks_each
                )
                db.add(q)
                await db.flush()
                
                # Match against answer key
                correct_ans = ""
                for ak in result.get("answer_key", []):
                    # Trying to match number or question identifier
                    if str(ak.get("question", "")) == f"A{q_data.get('number')}" or \
                       str(ak.get("question", "")) == f"B{q_data.get('number')}" or \
                       str(ak.get("question", "")) == f"C{q_data.get('number')}":
                        correct_ans = ak.get("correct_answer", "")
                        break
                
                if not correct_ans:
                    # fallback
                    correct_ans = q_data.get("answer", "Model answer not specified.")
                
                ms = MarkingScheme(
                    question_id=q.id,
                    model_answer=correct_ans,
                    rubric=[{"check": "Matches core concept of the solution", "marks": marks_each}],
                    created_by=user.id
                )
                db.add(ms)

    await db.commit()
    
    # Inject ID back into result payload so frontend mapping can use it
    result["db_exam_id"] = str(db_exam.id)
    return result

@router.post("/download")
async def download_pdf(data: dict):
    output_dir = create_output_dir()
    filename = f"exam_{uuid.uuid4()}.pdf"
    filepath = os.path.join(output_dir, filename)
    generate_exam_pdf(data, filepath)
    return FileResponse(filepath, media_type='application/pdf', filename="QuestionPaper.pdf")
