import secrets
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.db.models.credential import Credential
from app.db.models.institution import Institution
from app.db.models.student import Student
from app.schemas.credential import CredentialCreate, CredentialUpdate


def generate_credential_id() -> str:
    return f"PRM-{secrets.token_hex(8).upper()}"


def create_credential(
    db: Session,
    data: CredentialCreate,
) -> Credential:

    student = (
        db.query(Student)
        .filter(Student.id == data.student_id)
        .first()
    )

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found",
        )

    institution = (
        db.query(Institution)
        .filter(Institution.id == data.institution_id)
        .first()
    )

    if not institution:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Institution not found",
        )

    credential_id = generate_credential_id()

    credential = Credential(
        credential_id=credential_id,
        student_id=data.student_id,
        institution_id=data.institution_id,
        credential_type=data.credential_type,
        credential_data=data.credential_data,
    )

    db.add(credential)
    db.commit()
    db.refresh(credential)

    return credential


def get_credential(
    db: Session,
    credential_id: str,
) -> Credential | None:

    return (
        db.query(Credential)
        .filter(Credential.credential_id == credential_id)
        .first()
    )


def get_credentials(
    db: Session,
) -> list[Credential]:

    return (
        db.query(Credential)
        .order_by(Credential.created_at.desc())
        .all()
    )


def update_credential(
    db: Session,
    credential: Credential,
    data: CredentialUpdate,
) -> Credential:

    update_data = data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(credential, field, value)

    db.commit()
    db.refresh(credential)

    return credential