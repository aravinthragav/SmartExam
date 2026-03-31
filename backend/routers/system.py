"""System router — audit logs and platform settings."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models.system import AuditLog
from middleware.auth import get_current_user
from models.user import User
from pydantic import BaseModel
from datetime import datetime
from uuid import UUID

router = APIRouter(prefix="/system", tags=["System"])

class AuditLogResponse(BaseModel):
    id: UUID
    user_id: UUID | None
    school_id: UUID | None
    action: str
    entity_type: str | None
    entity_id: UUID | None
    new_values: dict | None
    ip_address: str | None
    created_at: datetime

    class Config:
        from_attributes = True

@router.get("/audit-logs", response_model=list[AuditLogResponse])
async def list_audit_logs(
    user_id: str | None = Query(None),
    action: str | None = Query(None),
    limit: int = Query(50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """List system audit logs."""
    # Only admins or authorized staff should see this in production
    query = select(AuditLog).where(AuditLog.school_id == user.school_id)
    
    if user_id:
        query = query.where(AuditLog.user_id == user_id)
    if action:
        query = query.where(AuditLog.action == action)
    
    result = await db.execute(query.order_by(AuditLog.created_at.desc()).limit(limit))
    return result.scalars().all()
