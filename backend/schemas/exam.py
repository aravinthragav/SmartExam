"""Exam schemas."""

from pydantic import BaseModel
import uuid
from datetime import datetime, date


class ExamCreate(BaseModel):
    name: str
    class_id: uuid.UUID | None = None
    section_id: uuid.UUID | None = None
    subject_id: uuid.UUID | None = None
    total_marks: int = 100
    duration_min: int = 180
    exam_date: date | None = None
    description: str | None = None

class ExamResponse(BaseModel):
    id: uuid.UUID
    name: str
    class_id: uuid.UUID | None
    section_id: uuid.UUID | None
    subject_id: uuid.UUID | None
    total_marks: int
    duration_min: int
    exam_date: date | None
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}

class ExamUpdate(BaseModel):
    name: str | None = None
    total_marks: int | None = None
    duration_min: int | None = None
    exam_date: date | None = None
    status: str | None = None
    description: str | None = None


class QuestionCreate(BaseModel):
    question_number: int
    question_text: str
    question_type: str = "short_answer"
    difficulty: str = "medium"
    max_marks: int = 1
    chapter_id: uuid.UUID | None = None
    lesson_id: uuid.UUID | None = None

class QuestionResponse(BaseModel):
    id: uuid.UUID
    question_number: int
    question_text: str
    question_type: str
    difficulty: str
    max_marks: int
    created_at: datetime

    model_config = {"from_attributes": True}
class MarkingSchemeResponse(BaseModel):
    id: uuid.UUID
    question_id: uuid.UUID
    model_answer: str
    rubric: str | None
    created_at: datetime

    model_config = {"from_attributes": True}
