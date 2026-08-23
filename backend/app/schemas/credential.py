from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.db.models.credential import CredentialStatus, CredentialType


class CredentialCreate(BaseModel):
    student_id: UUID
    institution_id: UUID
    credential_type: CredentialType
    credential_data: dict


class CredentialUpdate(BaseModel):
    status: CredentialStatus | None = None
    credential_data: dict | None = None


class CredentialResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    credential_id: str
    student_id: UUID
    institution_id: UUID
    credential_type: CredentialType
    credential_data: dict
    status: CredentialStatus
    issued_at: datetime
    created_at: datetime
    integrity_hash: str | None = None
    hash_algorithm: str | None = None
    status_reason: str | None = None
    status_changed_at: datetime | None = None


class CredentialStatusChange(BaseModel):
    reason: str = Field(min_length=2, max_length=500)


class VerificationResponse(BaseModel):
    credential_id: str
    verified: bool
    status: str
    credential_type: CredentialType | None = None
    issued_at: datetime | None = None
    student: dict | None = None
    institution: dict | None = None
    integrity: dict
    signature: dict
    blockchain: dict
