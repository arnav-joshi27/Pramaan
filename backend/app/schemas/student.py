from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class StudentCreate(BaseModel):
    user_id: UUID
    institution_id: UUID
    roll_number: str = Field(min_length=1, max_length=100)
    registration_number: str = Field(min_length=1, max_length=100)
    program: str = Field(min_length=1, max_length=255)
    department: str = Field(min_length=1, max_length=255)
    graduation_year: int = Field(ge=2000, le=2100)


class StudentUpdate(BaseModel):
    institution_id: UUID | None = None
    roll_number: str | None = Field(default=None, min_length=1, max_length=100)
    registration_number: str | None = Field(
        default=None,
        min_length=1,
        max_length=100,
    )
    program: str | None = Field(default=None, min_length=1, max_length=255)
    department: str | None = Field(default=None, min_length=1, max_length=255)
    graduation_year: int | None = Field(default=None, ge=2000, le=2100)


class StudentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    institution_id: UUID
    roll_number: str
    registration_number: str
    program: str
    department: str
    graduation_year: int