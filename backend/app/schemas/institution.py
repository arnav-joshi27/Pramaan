from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.db.models.institution import InstitutionType


class InstitutionCreate(BaseModel):
    name: str = Field(min_length=2, max_length=255)
    code: str = Field(min_length=2, max_length=100)
    institution_type: InstitutionType
    address: str = Field(min_length=2, max_length=500)


class InstitutionUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=255)
    code: str | None = Field(default=None, min_length=2, max_length=100)
    institution_type: InstitutionType | None = None
    address: str | None = Field(default=None, min_length=2, max_length=500)
    is_active: bool | None = None


class InstitutionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    code: str
    institution_type: InstitutionType
    address: str
    is_active: bool