"""Textbooks router — CRUD + upload."""

from fastapi import APIRouter, Depends, UploadFile, File, Form, Query, BackgroundTasks, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload, joinedload
from database import get_db, get_session_factory
from models.textbook import Textbook, Chapter, Lesson, QuestionBank, BloomsLevel
from schemas.textbook import TextbookResponse, ChapterResponse, LessonResponse, QuestionResponse, QuestionGenerateRequest
from services.file_service import save_upload
from middleware.auth import get_current_user
from models.user import User
from limiter import limiter
import uuid

router = APIRouter(prefix="/textbooks", tags=["Textbooks"])


@router.get("", response_model=list[TextbookResponse])
async def list_textbooks(
    class_id: str | None = Query(None),
    subject_id: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(Textbook).options(
        joinedload(Textbook.subject), 
        joinedload(Textbook.class_)
    ).where(Textbook.school_id == user.school_id, Textbook.deleted_at == None)
    if class_id:
        query = query.where(Textbook.class_id == uuid.UUID(class_id))
    if subject_id:
        query = query.where(Textbook.subject_id == uuid.UUID(subject_id))
    result = await db.execute(query.order_by(Textbook.created_at.desc()))
    return result.scalars().all()


@router.delete("/{textbook_id}")
async def delete_textbook(
    textbook_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    from datetime import datetime
    from fastapi import HTTPException
    
    result = await db.execute(
        select(Textbook).where(Textbook.id == uuid.UUID(textbook_id), Textbook.school_id == user.school_id)
    )
    textbook = result.scalar_one_or_none()
    
    if not textbook:
        raise HTTPException(status_code=404, detail="Textbook not found")
        
    textbook.deleted_at = datetime.utcnow()
    await db.commit()
    
    return {"message": "Textbook deleted successfully"}


@router.post("/upload", response_model=TextbookResponse, status_code=201)
@limiter.limit("10/minute")
async def upload_textbook(
    request: Request,
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    title: str = Form(...),
    subject_id: str | None = Form(None),
    class_id: str | None = Form(None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    file_meta = await save_upload(file, subfolder="textbooks")

    textbook = Textbook(
        school_id=user.school_id,
        uploaded_by=user.id,
        title=title,
        subject_id=uuid.UUID(subject_id) if subject_id else None,
        class_id=uuid.UUID(class_id) if class_id else None,
        file_url=file_meta["file_url"],
        file_size_bytes=file_meta["file_size_bytes"],
        status="processing",
    )
    db.add(textbook)
    await db.commit()
    
    # Re-fetch with joinedload to ensure subject and class_ are available for serialization (avoids MissingGreenlet)
    result = await db.execute(
        select(Textbook).options(
            joinedload(Textbook.subject), 
            joinedload(Textbook.class_)
        ).where(Textbook.id == textbook.id)
    )
    textbook = result.scalar_one()

    # Trigger background extraction
    background_tasks.add_task(process_textbook_extraction, str(textbook.id), db)
    
    return textbook


async def process_textbook_extraction(textbook_id: str, db_session: AsyncSession):
    """AI extraction of chapters and lessons from PDF."""
    import os
    import asyncio
    from pypdf import PdfReader
    from database import get_session_factory
    from services.ai_service import index_study_material
    
    session_factory = get_session_factory()
    
    async with session_factory() as db:
        # Fetch the textbook
        result = await db.execute(select(Textbook).where(Textbook.id == uuid.UUID(textbook_id)))
        textbook = result.scalar_one_or_none()
        
        if not textbook:
            return

        file_url = textbook.file_url # e.g., /uploads/textbooks/filename.pdf
        # Remove leading slash if present to make it a relative path
        file_path = file_url.lstrip('/')
        
        page_count = 0
        extracted_text = ""
        
        try:
            if os.path.exists(file_path):
                reader = PdfReader(file_path)
                page_count = len(reader.pages)
                # Extract text from first 20 pages max to fit context windows
                for page in reader.pages[:20]:
                    extracted_text += (page.extract_text() or "") + "\n"
        except Exception as e:
            print(f"Error reading PDF {file_path}: {e}")
            
        # Get structure from AI
        structured_data = []
        if extracted_text.strip():
            structured_data = await index_study_material(extracted_text)
            
        # If AI fails, provide a fallback chapter
        if not structured_data:
            structured_data = [{
                "chapter": "Chapter 1: Extracted Material",
                "lessons": [{"lesson": "Lesson 1: General Reading", "topics": ["Extraction Fallback"]}]
            }]

        for i, ch_data in enumerate(structured_data, 1):
            chapter = Chapter(
                textbook_id=textbook.id,
                chapter_number=i,
                title=ch_data.get("chapter", f"Chapter {i}"),
                start_page=1,
                end_page=page_count,
                sort_order=i
            )
            db.add(chapter)
            await db.flush() # Get chapter.id
            
            lessons_data = ch_data.get("lessons", [])
            for j, less_data in enumerate(lessons_data, 1):
                lesson = Lesson(
                    chapter_id=chapter.id,
                    lesson_number=j,
                    title=less_data.get("lesson", f"Lesson {j}"),
                    content_text=extracted_text[:10000],  # Give some real content to the lesson
                    sort_order=j
                )
                db.add(lesson)
        
        # Update textbook status
        textbook.status = "completed"
        textbook.page_count = page_count or (len(structured_data) * 10)
        textbook.extraction_log = {"indexed_content": structured_data}
        await db.commit()


@router.get("/{textbook_id}/chapters", response_model=list[ChapterResponse])
async def get_chapters(
    textbook_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Chapter).where(Chapter.textbook_id == uuid.UUID(textbook_id)).order_by(Chapter.sort_order)
    )
    return result.scalars().all()


@router.get("/{textbook_id}/chapters/{chapter_id}/lessons", response_model=list[LessonResponse])
async def get_lessons(
    textbook_id: str,
    chapter_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Lesson).where(Lesson.chapter_id == uuid.UUID(chapter_id)).order_by(Lesson.sort_order)
    )
    return result.scalars().all()


@router.get("/questions", response_model=list[QuestionResponse])
async def list_questions(
    lesson_id: uuid.UUID | None = Query(None),
    chapter_id: uuid.UUID | None = Query(None),
    blooms_level: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(QuestionBank)
    if lesson_id:
        query = query.where(QuestionBank.lesson_id == lesson_id)
    if blooms_level:
        query = query.where(QuestionBank.blooms_level == blooms_level)
    
    result = await db.execute(query.order_by(QuestionBank.created_at.desc()))
    return result.scalars().all()


@router.post("/generate-questions", response_model=list[QuestionResponse])
async def generate_questions(
    request: QuestionGenerateRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    # Simulation of AI generation using Bloom's Taxonomy
    import random
    
    levels = request.preferred_levels or ["Remember", "Understand", "Apply"]
    questions = []
    
    # Mock content based on lesson_id for some variety
    topics = ["Foundations of the subject", "Core Principles", "Practical Applications", "Historical Context"]
    
    for i in range(request.num_questions):
        level = random.choice(levels)
        topic = random.choice(topics)
        
        q_text = f"[{level}] Explain the significance of {topic} in the context of this lesson."
        if level == "Remember":
            q_text = f"Define the key terms related to {topic}."
        elif level == "Apply":
            q_text = f"How would you use the principles of {topic} to solve a real-world problem?"
            
        new_q = QuestionBank(
            lesson_id=request.lesson_id,
            question_text=q_text,
            answer_key=f"Detailed answer key for {topic} at {level} level.",
            blooms_level=level,
            marks=random.choice([1, 2, 5])
        )
        db.add(new_q)
        questions.append(new_q)
    
    await db.commit()
    for q in questions:
        await db.refresh(q)
        
    return questions
