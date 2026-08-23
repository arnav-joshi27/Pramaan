from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.db.models.consent import ConsentStatus


class ConsentCreate(BaseModel):
    credential_id: UUID | None = None
    verifier_user_id: UUID
    purpose: str = Field(min_length=2, max_length=500)
    expires_at: datetime | None = None


class ConsentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    student_id: UUID
    credential_id: UUID | None
    verifier_user_id: UUID
    purpose: str
    status: ConsentStatus
    granted_at: datetime
    expires_at: datetime | None
    revoked_at: datetime | None
