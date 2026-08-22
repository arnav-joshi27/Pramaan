from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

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