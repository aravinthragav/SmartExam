"""Student schemas."""

from pydantic import BaseModel, field_validator
import uuid
from datetime import date, datetime


import re


class StudentBase(BaseModel):
    roll_number: str
    parent_name: str | None = None
    date_of_birth: date | None = None
    whatsapp_number: str | None = None
    address: str | None = None
    academic_year_id: uuid.UUID | None = None
    class_id: uuid.UUID | None = None
    section_id: uuid.UUID | None = None
    profile_pic: str | None = None
    is_active: bool = True

    @field_validator("whatsapp_number")
    @classmethod
    def validate_phone(cls, v: str | None) -> str | None:
        if v is None:
            return v
        if not re.match(r"^\+?[1-9]\d{1,14}$", v):
            raise ValueError("Invalid phone number format (E.164 required)")
        return v


class StudentCreate(StudentBase):
    full_name: str
    email: str
    password: str | None = None


class StudentUpdate(BaseModel):
    roll_number: str | None = None
    parent_name: str | None = None
    date_of_birth: date | None = None
    whatsapp_number: str | None = None
    address: str | None = None
    academic_year_id: uuid.UUID | None = None
    class_id: uuid.UUID | None = None
    section_id: uuid.UUID | None = None
    is_active: bool | None = None


class StudentResponse(StudentBase):
    id: uuid.UUID
    user_id: uuid.UUID
    school_id: uuid.UUID
    full_name: str
    email: str | None = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
