"""GeneratedPaper model."""

import uuid
from datetime import datetime
from sqlalchemy import String, Integer, Text, ForeignKey, DateTime, Enum, JSON, Uuid
from sqlalchemy.orm import Mapped, mapped_column
# from sqlalchemy.dialects.postgresql import ARRAY
from models.exam import DifficultyLevel
from database import Base


class GeneratedPaper(Base):
    __tablename__ = "generated_papers"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    school_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("schools.id", ondelete="CASCADE"), nullable=False)
    created_by: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("users.id"), nullable=False)
    exam_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, ForeignKey("exams.id"))
    class_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, ForeignKey("classes.id"))
    section_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, ForeignKey("sections.id"))
    subject_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, ForeignKey("subjects.id"))
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    total_marks: Mapped[int] = mapped_column(Integer, nullable=False)
    duration_min: Mapped[int] = mapped_column(Integer, nullable=False)
    difficulty: Mapped[DifficultyLevel] = mapped_column(Enum(DifficultyLevel, name="difficulty_level", create_type=False), default=DifficultyLevel.mixed)
    config: Mapped[dict] = mapped_column(JSON, default={})
    selected_chapters: Mapped[list | None] = mapped_column(JSON)
    selected_lessons: Mapped[list | None] = mapped_column(JSON)
    generated_content: Mapped[dict | None] = mapped_column(JSON)
    pdf_url: Mapped[str | None] = mapped_column(Text)
    ai_model_used: Mapped[str | None] = mapped_column(String(50))
    generation_time_ms: Mapped[int | None] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(String(30), default="generating")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)
