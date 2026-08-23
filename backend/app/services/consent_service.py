from datetime import datetime, timezone
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.consent import Consent, ConsentStatus
from app.db.models.credential import Credential
from app.db.models.student import Student
from app.db.models.user import User, UserRole
from app.schemas.consent import ConsentCreate
from app.services.audit_service import record_audit_event


def create_consent(db: Session, student: Student, data: ConsentCreate) -> Consent:
    verifier = db.get(User, data.verifier_user_id)
    if not verifier or verifier.role != UserRole.VERIFIER or not verifier.is_active:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Active verifier not found")
    if data.expires_at and data.expires_at <= datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Consent expiry must be in the future")
    if data.credential_id:
        credential = db.get(Credential, data.credential_id)
        if not credential or credential.student_id != student.id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Credential not found for this student")
    consent = Consent(student_id=student.id, **data.model_dump())
    db.add(consent)
    db.flush()
    record_audit_event(db, action="CONSENT_GRANTED", entity_type="CONSENT", entity_id=str(consent.id), actor_user_id=student.user_id)
    db.commit()
    db.refresh(consent)
    return consent


def get_consents_for_user(db: Session, user: User) -> list[Consent]:
    statement = select(Consent).order_by(Consent.granted_at.desc())
    if user.role == UserRole.STUDENT and user.student:
        statement = statement.where(Consent.student_id == user.student.id)
    elif user.role == UserRole.VERIFIER:
        statement = statement.where(Consent.verifier_user_id == user.id)
    elif user.role != UserRole.SYSTEM_ADMIN:
        return []
    consents = list(db.scalars(statement).all())
    now = datetime.now(timezone.utc)
    changed = False
    for consent in consents:
        if consent.status == ConsentStatus.ACTIVE and consent.expires_at and consent.expires_at <= now:
            consent.status, changed = ConsentStatus.EXPIRED, True
    if changed:
        db.commit()
    return consents


def revoke_consent(db: Session, consent_id: UUID, actor: User) -> Consent:
    consent = db.get(Consent, consent_id)
    if not consent:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Consent not found")
    if actor.role != UserRole.SYSTEM_ADMIN and (not actor.student or actor.student.id != consent.student_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to revoke this consent")
    if consent.status != ConsentStatus.ACTIVE:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only active consents may be revoked")
    consent.status, consent.revoked_at = ConsentStatus.REVOKED, datetime.now(timezone.utc)
    record_audit_event(db, action="CONSENT_REVOKED", entity_type="CONSENT", entity_id=str(consent.id), actor_user_id=actor.id)
    db.commit()
    db.refresh(consent)
    return consent


def has_active_consent(db: Session, credential: Credential, verifier: User) -> bool:
    now = datetime.now(timezone.utc)
    consent = db.scalar(
        select(Consent).where(
            Consent.student_id == credential.student_id,
            Consent.verifier_user_id == verifier.id,
            Consent.status == ConsentStatus.ACTIVE,
            (Consent.credential_id.is_(None)) | (Consent.credential_id == credential.id),
        ).order_by(Consent.granted_at.desc())
    )
    if not consent:
        return False
    if consent.expires_at and consent.expires_at <= now:
        consent.status = ConsentStatus.EXPIRED
        db.commit()
        return False
    return True
