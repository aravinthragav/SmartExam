from pydantic import BaseModel
import uuid
from datetime import datetime
from enum import Enum


class TextbookCreate(BaseModel):
    title: str
    subject_id: uuid.UUID | None = None
    class_id: uuid.UUID | None = None

class TextbookResponse(BaseModel):
    id: uuid.UUID
    title: str
    subject_id: uuid.UUID | None
    class_id: uuid.UUID | None
    file_url: str
    page_count: int
    status: str
    extraction_log: dict | None = None
    subject_name: str | None = None
    class_name: str | None = None
    created_at: datetime

    model_config = {"from_attributes": True}

class ChapterResponse(BaseModel):
    id: uuid.UUID
    chapter_number: int
    title: str
    start_page: int | None
    end_page: int | None

    model_config = {"from_attributes": True}

class LessonResponse(BaseModel):
    id: uuid.UUID
    lesson_number: int
    title: str
    content_text: str | None

    model_config = {"from_attributes": True}


class QuestionResponse(BaseModel):
    id: uuid.UUID
    lesson_id: uuid.UUID
    question_text: str
    answer_key: str | None
    blooms_level: str
    marks: int
    created_at: datetime

    model_config = {"from_attributes": True}


class QuestionGenerateRequest(BaseModel):
    lesson_id: uuid.UUID
    num_questions: int = 5
    preferred_levels: list[str] = ["Remember", "Understand", "Apply"]
