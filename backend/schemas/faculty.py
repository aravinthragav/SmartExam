from pydantic import BaseModel, EmailStr
from uuid import UUID
from typing import List, Optional

class SectionBrief(BaseModel):
    id: UUID
    class_id: UUID
    name: str

    class Config:
        from_attributes = True

class FacultyBase(BaseModel):
    full_name: str
    email: EmailStr
    department: Optional[str] = None
    is_active: bool = True

class FacultyCreate(FacultyBase):
    password: str
    section_ids: List[UUID] = []

class FacultyUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    department: Optional[str] = None
    is_active: Optional[bool] = None
    section_ids: Optional[List[UUID]] = None

class FacultyResponse(FacultyBase):
    id: UUID
    role: str
    assigned_sections: List[SectionBrief] = []

    class Config:
        from_attributes = True
