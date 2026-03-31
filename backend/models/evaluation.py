"""AIEvaluation, TeacherOverride models."""

import uuid
from datetime import datetime
from sqlalchemy import String, Integer, Text, ForeignKey, DateTime, Date, Enum, JSON, Uuid, Boolean, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship
# from sqlalchemy.dialects.postgresql import UUID, JSONB, ARRAY
from database import Base


class AIEvaluation(Base):
    __tablename__ = "ai_evaluations"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    extracted_answer_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("extracted_answers.id", ondelete="CASCADE"), nullable=False)
    question_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("questions.id"), nullable=False)
    submission_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("student_submissions.id"), nullable=False)
    score: Mapped[float] = mapped_column(Float, nullable=False)
    max_score: Mapped[int] = mapped_column(Integer, nullable=False)
    feedback: Mapped[str | None] = mapped_column(Text)
    strengths: Mapped[list | None] = mapped_column(JSON)
    missing_points: Mapped[list | None] = mapped_column(JSON)
    improvement_suggestions: Mapped[list | None] = mapped_column(JSON)
    confidence: Mapped[float | None] = mapped_column(Float)
    ai_model: Mapped[str | None] = mapped_column(String(50))
    ai_prompt_version: Mapped[str | None] = mapped_column(String(20))
    response_json: Mapped[dict | None] = mapped_column(JSON)
    processing_time_ms: Mapped[int | None] = mapped_column(Integer)
    flagged_for_review: Mapped[bool] = mapped_column(Boolean, default=False)
    flag_reason: Mapped[str | None] = mapped_column(String(100))
    binary_rubric_results: Mapped[dict | None] = mapped_column(JSON)  # {"check": "Yes/No", ...}
    leniency_level: Mapped[str] = mapped_column(String(20), default="Standard")  # Strict, Standard, Generous
    handwriting_notes: Mapped[str | None] = mapped_column(Text)
    visual_mapping_data: Mapped[dict | None] = mapped_column(JSON) # Bounding boxes for concepts
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)


class TeacherOverride(Base):
    __tablename__ = "teacher_overrides"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    ai_evaluation_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("ai_evaluations.id", ondelete="CASCADE"), nullable=False)
    teacher_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("users.id"), nullable=False)
    original_score: Mapped[float] = mapped_column(Float, nullable=False)
    override_score: Mapped[float] = mapped_column(Float, nullable=False)
    reason: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)
