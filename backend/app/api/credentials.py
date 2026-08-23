from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.dependencies import ensure_institution_access, get_current_user, require_roles
from app.db.models.credential import CredentialStatus
from app.db.models.user import User, UserRole
from app.schemas.credential import (
    CredentialCreate,
    CredentialResponse,
    CredentialStatusChange,
    CredentialUpdate,
)
from app.services.credential_service import (
    create_credential,
    get_credential,
    get_credentials,
    update_credential,
    transition_credential_status,
)
from app.services.consent_service import has_active_consent
from app.services.audit_service import record_audit_event


router = APIRouter(
    prefix="/api/v1/credentials",
    tags=["Credentials"],
)


@router.post(
    "",
    response_model=CredentialResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_credential_endpoint(
    data: CredentialCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.INSTITUTION_ADMIN, UserRole.SYSTEM_ADMIN)),
):
    ensure_institution_access(current_user, data.institution_id)
    return create_credential(db, data, current_user)


@router.get(
    "",
    response_model=list[CredentialResponse],
)
def list_credentials(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    credentials = get_credentials(db)
    if current_user.role == UserRole.SYSTEM_ADMIN:
        return credentials
    if current_user.role == UserRole.INSTITUTION_ADMIN:
        return [credential for credential in credentials if credential.institution_id == current_user.institution_id]
    if current_user.role == UserRole.STUDENT:
        return [credential for credential in credentials if credential.student_id == current_user.student.id] if current_user.student else []
    return []


@router.get(
    "/{credential_id}",
    response_model=CredentialResponse,
)
def get_credential_endpoint(
    credential_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    credential = get_credential(db, credential_id)

    if not credential:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Credential not found",
        )

    if current_user.role == UserRole.SYSTEM_ADMIN:
        return credential
    if current_user.role == UserRole.INSTITUTION_ADMIN and current_user.institution_id == credential.institution_id:
        return credential
    if current_user.role == UserRole.STUDENT and current_user.student and current_user.student.id == credential.student_id:
        return credential
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to view this credential")


@router.get("/{credential_id}/consented", response_model=CredentialResponse)
def get_consented_credential(
    credential_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.VERIFIER)),
):
    credential = get_credential(db, credential_id)
    if not credential:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Credential not found")
    if not has_active_consent(db, credential, current_user):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Active consent is required")
    record_audit_event(db, action="CREDENTIAL_CONSENTED_VIEW", entity_type="CREDENTIAL", entity_id=credential.credential_id, actor_user_id=current_user.id)
    db.commit()
    return credential


@router.put(
    "/{credential_id}",
    response_model=CredentialResponse,
)
def update_credential_endpoint(
    credential_id: str,
    data: CredentialUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.INSTITUTION_ADMIN, UserRole.SYSTEM_ADMIN)),
):
    credential = get_credential(db, credential_id)

    if not credential:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Credential not found",
        )

    ensure_institution_access(current_user, credential.institution_id)
    return update_credential(db, credential, data, current_user)


def _transition(credential_id: str, target: CredentialStatus, data: CredentialStatusChange, db: Session, current_user: User):
    credential = get_credential(db, credential_id)
    if not credential:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Credential not found")
    ensure_institution_access(current_user, credential.institution_id)
    return transition_credential_status(db, credential, target, data.reason, current_user)


@router.post("/{credential_id}/suspend", response_model=CredentialResponse)
def suspend_credential(credential_id: str, data: CredentialStatusChange, db: Session = Depends(get_db), current_user: User = Depends(require_roles(UserRole.INSTITUTION_ADMIN, UserRole.SYSTEM_ADMIN))):
    return _transition(credential_id, CredentialStatus.SUSPENDED, data, db, current_user)


@router.post("/{credential_id}/revoke", response_model=CredentialResponse)
def revoke_credential(credential_id: str, data: CredentialStatusChange, db: Session = Depends(get_db), current_user: User = Depends(require_roles(UserRole.INSTITUTION_ADMIN, UserRole.SYSTEM_ADMIN))):
    return _transition(credential_id, CredentialStatus.REVOKED, data, db, current_user)


@router.post("/{credential_id}/reactivate", response_model=CredentialResponse)
def reactivate_credential(credential_id: str, data: CredentialStatusChange, db: Session = Depends(get_db), current_user: User = Depends(require_roles(UserRole.INSTITUTION_ADMIN, UserRole.SYSTEM_ADMIN))):
    return _transition(credential_id, CredentialStatus.ACTIVE, data, db, current_user)
