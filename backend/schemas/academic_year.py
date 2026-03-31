"""Academic Year schemas."""

from pydantic import BaseModel
import uuid
from datetime import date, datetime


class AcademicYearBase(BaseModel):
    name: str
    is_active: bool = True
    start_date: date | None = None
    end_date: date | None = None


class AcademicYearCreate(AcademicYearBase):
    pass


class AcademicYearUpdate(BaseModel):
    name: str | None = None
    is_active: bool | None = None
    start_date: date | None = None
    end_date: date | None = None


class AcademicYearResponse(AcademicYearBase):
    id: uuid.UUID
    school_id: uuid.UUID
    created_at: datetime

    model_config = {"from_attributes": True}
