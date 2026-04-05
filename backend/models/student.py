"""Student model for housing expanded metadata."""

import uuid
from datetime import datetime, date
from sqlalchemy import String, ForeignKey, Date, DateTime, Uuid, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from database import Base


class Student(Base):
    __tablename__ = "students"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    school_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("schools.id", ondelete="CASCADE"), nullable=False)
    
    # Metadata from requirements
    roll_number: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    parent_name: Mapped[str | None] = mapped_column(String(255))
    date_of_birth: Mapped[date | None] = mapped_column(Date)
    whatsapp_number: Mapped[str | None] = mapped_column(String(20))
    address: Mapped[str | None] = mapped_column(String(500))
    
    # Academic links
    academic_year_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, ForeignKey("academic_years.id"))
    class_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, ForeignKey("classes.id"))
    section_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, ForeignKey("sections.id"))
    profile_pic: Mapped[str | None] = mapped_column(String(500))

    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User")
    school = relationship("School")
    academic_year = relationship("AcademicYear")
    class_ = relationship("Class")
    section = relationship("Section")

    @property
    def full_name(self) -> str:
        return self.user.full_name if self.user else ""

    @property
    def email(self) -> str:
        return self.user.email if self.user else ""
