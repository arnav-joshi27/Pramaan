from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user, require_roles
from app.db.database import get_db
from app.db.models.user import User, UserRole
from app.schemas.consent import ConsentCreate, ConsentResponse
from app.services.consent_service import create_consent, get_consents_for_user, revoke_consent

router = APIRouter(prefix="/api/v1/consents", tags=["Consents"])


@router.post("", response_model=ConsentResponse, status_code=status.HTTP_201_CREATED)
def grant_consent(data: ConsentCreate, db: Session = Depends(get_db), current_user: User = Depends(require_roles(UserRole.STUDENT))):
    if not current_user.student:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Student profile not found")
    return create_consent(db, current_user.student, data)


@router.get("", response_model=list[ConsentResponse])
def list_consents(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return get_consents_for_user(db, current_user)


@router.post("/{consent_id}/revoke", response_model=ConsentResponse)
def revoke_consent_endpoint(consent_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return revoke_consent(db, consent_id, current_user)
