"""Submission schemas."""

from pydantic import BaseModel
import uuid
from datetime import datetime


class SubmissionResponse(BaseModel):
    id: uuid.UUID
    exam_id: uuid.UUID
    student_name: str
    student_id_external: str | None
    file_url: str
    ocr_status: str
    grading_status: str
    total_score: float | None
    max_score: int | None
    submitted_at: datetime

    model_config = {"from_attributes": True}


class EvaluationResponse(BaseModel):
    id: uuid.UUID
    question_id: uuid.UUID
    score: float
    max_score: int
    feedback: str | None
    confidence: float | None
    flagged_for_review: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class OverrideCreate(BaseModel):
    override_score: float
    reason: str | None = None
