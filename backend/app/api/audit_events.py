from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.dependencies import require_roles
from app.db.database import get_db
from app.db.models.audit_event import AuditEvent
from app.db.models.user import UserRole
from app.schemas.audit_event import AuditEventResponse

router = APIRouter(prefix="/api/v1/audit-events", tags=["Audit events"])


@router.get("", response_model=list[AuditEventResponse])
def list_audit_events(
    db: Session = Depends(get_db),
    _=Depends(require_roles(UserRole.SYSTEM_ADMIN)),
):
    return list(db.scalars(select(AuditEvent).order_by(AuditEvent.occurred_at.desc())).all())
