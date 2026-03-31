"""Exam, Question, MarkingScheme models."""

import uuid
import enum
from datetime import datetime, date
from sqlalchemy import String, Integer, Text, ForeignKey, DateTime, Date, Enum, JSON, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
# from sqlalchemy.dialects.postgresql import UUID, JSONB, ARRAY
from database import Base


class ExamStatus(str, enum.Enum):
    draft = "draft"
    active = "active"
    completed = "completed"
    archived = "archived"


class QuestionType(str, enum.Enum):
    mcq = "mcq"
    short_answer = "short_answer"
    long_answer = "long_answer"
    true_false = "true_false"
    fill_blank = "fill_blank"


class DifficultyLevel(str, enum.Enum):
    easy = "easy"
    medium = "medium"
    hard = "hard"
    mixed = "mixed"


class Exam(Base):
    __tablename__ = "exams"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    school_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("schools.id", ondelete="CASCADE"), nullable=False)
    created_by: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("users.id"), nullable=False)
    class_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, ForeignKey("classes.id"))
    section_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, ForeignKey("sections.id"))
    subject_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, ForeignKey("subjects.id"))
    name: Mapped[str] = mapped_column(String(500), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    total_marks: Mapped[int] = mapped_column(Integer, default=100)
    duration_min: Mapped[int] = mapped_column(Integer, default=180)
    exam_date: Mapped[date | None] = mapped_column(Date)
    status: Mapped[ExamStatus] = mapped_column(Enum(ExamStatus, name="exam_status", create_type=False), default=ExamStatus.draft)
    settings: Mapped[dict | None] = mapped_column(JSON, default={})
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    school = relationship("School", back_populates="exams")
    questions = relationship("Question", back_populates="exam", cascade="all, delete-orphan")
    submissions = relationship("StudentSubmission", back_populates="exam")


class Question(Base):
    __tablename__ = "questions"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    exam_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("exams.id", ondelete="CASCADE"), nullable=False)
    chapter_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, ForeignKey("chapters.id"))
    lesson_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, ForeignKey("lessons.id"))
    question_number: Mapped[int] = mapped_column(Integer, nullable=False)
    question_text: Mapped[str] = mapped_column(Text, nullable=False)
    question_type: Mapped[QuestionType] = mapped_column(Enum(QuestionType, name="question_type", create_type=False), default=QuestionType.short_answer)
    difficulty: Mapped[DifficultyLevel] = mapped_column(Enum(DifficultyLevel, name="difficulty_level", create_type=False), default=DifficultyLevel.medium)
    max_marks: Mapped[int] = mapped_column(Integer, default=1)
    marks_breakdown: Mapped[dict | None] = mapped_column(JSON)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)

    exam = relationship("Exam", back_populates="questions")
    marking_scheme = relationship("MarkingScheme", back_populates="question", uselist=False)


class MarkingScheme(Base):
    __tablename__ = "marking_schemes"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    question_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("questions.id", ondelete="CASCADE"), nullable=False)
    model_answer: Mapped[str] = mapped_column(Text, nullable=False)
    rubric: Mapped[dict] = mapped_column(JSON, default=[])
    keywords: Mapped[list | None] = mapped_column(JSON)
    acceptable_alternatives: Mapped[list | None] = mapped_column(JSON)
    created_by: Mapped[uuid.UUID | None] = mapped_column(Uuid, ForeignKey("users.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow)

    question = relationship("Question", back_populates="marking_scheme")
