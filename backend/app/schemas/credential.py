from datetime import datetime
from enum import Enum
from uuid import UUID

from pydantic import BaseModel, Field


class CredentialType(str, Enum):
    TRANSCRIPT = "TRANSCRIPT"
    DEGREE = "DEGREE"
    MIGRATION_CERTIFICATE = "MIGRATION_CERTIFICATE"


class CredentialStatus(str, Enum):
    ACTIVE = "ACTIVE"
    REVOKED = "REVOKED"
    SUSPENDED = "SUSPENDED"


class CredentialCreate(BaseModel):
    student_id: UUID
    institution_id: UUID
    credential_type: CredentialType
    credential_data: dict = Field(
        ...,
        description="Academic information contained in the credential",
    )


class CredentialResponse(BaseModel):
    id: UUID
    credential_id: str
    student_id: UUID
    institution_id: UUID
    credential_type: CredentialType
    credential_data: dict
    status: CredentialStatus
    issued_at: datetime
    created_at: datetime

    model_config = {
        "from_attributes": True
    }