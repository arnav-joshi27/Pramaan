import secrets
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.db.models.credential import Credential, CredentialStatus
from app.db.models.institution import Institution
from app.db.models.student import Student
from app.db.models.user import User
from app.schemas.credential import CredentialCreate, CredentialUpdate
from app.services.audit_service import record_audit_event
from app.services.integrity_service import calculate_credential_hash, verify_credential_hash

VALID_TRANSITIONS = {
    CredentialStatus.ACTIVE: {CredentialStatus.SUSPENDED, CredentialStatus.REVOKED},
    CredentialStatus.SUSPENDED: {CredentialStatus.ACTIVE, CredentialStatus.REVOKED},
    CredentialStatus.REVOKED: set(),
}


def generate_credential_id() -> str:
    return f"PRM-{secrets.token_hex(8).upper()}"


def create_credential(db: Session, data: CredentialCreate, actor: User | None = None) -> Credential:
    student = db.get(Student, data.student_id)
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")
    institution = db.get(Institution, data.institution_id)
    if not institution:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Institution not found")
    if not institution.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Institution is inactive")
    if student.institution_id != institution.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Student does not belong to this institution")
    for _ in range(5):
        credential_id = generate_credential_id()
        if not get_credential(db, credential_id):
            break
    else:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Unable to allocate credential identifier")
    credential = Credential(
        credential_id=credential_id, student_id=data.student_id, institution_id=data.institution_id,
        credential_type=data.credential_type, credential_data=data.credential_data,
        integrity_hash=calculate_credential_hash(data.credential_data), hash_algorithm="SHA-256",
    )
    try:
        db.add(credential)
        db.flush()
        record_audit_event(db, action="CREDENTIAL_ISSUED", entity_type="CREDENTIAL", entity_id=credential.credential_id, actor_user_id=actor.id if actor else None)
        db.commit()
        db.refresh(credential)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Credential already exists") from exc
    return credential


def get_credential(db: Session, credential_id: str) -> Credential | None:
    return db.scalar(select(Credential).where(Credential.credential_id == credential_id))


def get_credential_with_context(db: Session, credential_id: str) -> Credential | None:
    return db.scalar(select(Credential).options(
        selectinload(Credential.student).selectinload(Student.user), selectinload(Credential.institution)
    ).where(Credential.credential_id == credential_id))


def get_credentials(db: Session) -> list[Credential]:
    return list(db.scalars(select(Credential).order_by(Credential.created_at.desc())).all())


def update_credential(db: Session, credential: Credential, data: CredentialUpdate, actor: User | None = None) -> Credential:
    update_data = data.model_dump(exclude_unset=True)
    if "status" in update_data and update_data["status"] != credential.status:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Use credential lifecycle endpoints to change status")
    if "credential_data" in update_data:
        credential.credential_data = update_data["credential_data"]
        credential.integrity_hash = calculate_credential_hash(credential.credential_data)
        credential.hash_algorithm = "SHA-256"
    try:
        record_audit_event(db, action="CREDENTIAL_UPDATED", entity_type="CREDENTIAL", entity_id=credential.credential_id, actor_user_id=actor.id if actor else None)
        db.commit()
        db.refresh(credential)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Credential update conflicts with an existing record")
    return credential


def transition_credential_status(db: Session, credential: Credential, new_status: CredentialStatus, reason: str, actor: User) -> Credential:
    if new_status not in VALID_TRANSITIONS[credential.status]:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Cannot transition {credential.status.value} to {new_status.value}")
    credential.status, credential.status_reason = new_status, reason
    credential.status_changed_at, credential.status_changed_by_user_id = datetime.now(timezone.utc), actor.id
    record_audit_event(db, action=f"CREDENTIAL_{new_status.value}", entity_type="CREDENTIAL", entity_id=credential.credential_id, actor_user_id=actor.id, metadata={"reason": reason})
    db.commit()
    db.refresh(credential)
    return credential


def verification_result(db: Session, credential_id: str) -> dict:
    credential = get_credential_with_context(db, credential_id)
    if not credential:
        return {"credential_id": credential_id, "verified": False, "status": "NOT_FOUND", "credential_type": None, "issued_at": None, "student": None, "institution": None, "integrity": {"hash_valid": False, "algorithm": None, "status": "NOT_FOUND"}, "signature": {"status": "NOT_CONFIGURED"}, "blockchain": {"status": "NOT_CONFIGURED", "verified": False}}
    from app.services.blockchain_service import BlockchainService
    hash_valid = verify_credential_hash(credential.credential_data, credential.integrity_hash)
    integrity_status = "LEGACY_UNVERIFIED" if hash_valid is None else ("VALID" if hash_valid else "TAMPERED")
    record_audit_event(db, action="CREDENTIAL_VERIFIED", entity_type="CREDENTIAL", entity_id=credential.credential_id, metadata={"result": integrity_status})
    db.commit()
    return {
        "credential_id": credential.credential_id, "verified": credential.status == CredentialStatus.ACTIVE and hash_valid is True,
        "status": "TAMPERED" if hash_valid is False else credential.status.value, "credential_type": credential.credential_type,
        "issued_at": credential.issued_at, "student": {"name": credential.credential_data.get("student_name") or credential.student.user.full_name},
        "institution": {"name": credential.institution.name, "code": credential.institution.code},
        "integrity": {"hash_valid": hash_valid, "algorithm": credential.hash_algorithm, "status": integrity_status},
        "signature": {"status": "NOT_CONFIGURED"}, "blockchain": BlockchainService().verify_hash(credential.integrity_hash),
    }
