"""Academic schemas — Class, Section, Subject."""

from pydantic import BaseModel
import uuid
from datetime import datetime


# ── Class
class ClassCreate(BaseModel):
    name: str
    display_name: str | None = None
    academic_year_id: uuid.UUID | None = None

class ClassResponse(BaseModel):
    id: uuid.UUID
    name: str
    display_name: str | None
    academic_year_id: uuid.UUID | None
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Section
class SectionCreate(BaseModel):
    name: str
    class_teacher_id: uuid.UUID | None = None

class SectionResponse(BaseModel):
    id: uuid.UUID
    class_id: uuid.UUID
    name: str
    student_count: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Subject
class SubjectCreate(BaseModel):
    name: str
    code: str | None = None
    class_id: uuid.UUID | None = None
    teacher_id: uuid.UUID | None = None

class SubjectResponse(BaseModel):
    id: uuid.UUID
    name: str
    code: str | None
    class_id: uuid.UUID | None
    created_at: datetime

    model_config = {"from_attributes": True}
