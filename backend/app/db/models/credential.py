from datetime import datetime, timezone
from enum import Enum
from uuid import UUID, uuid4

from sqlalchemy import DateTime, Enum as SQLEnum, ForeignKey, JSON, String
from sqlalchemy.dialects.postgresql import UUID as PGUUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


class CredentialType(str, Enum):
    TRANSCRIPT = "TRANSCRIPT"
    DEGREE = "DEGREE"
    MIGRATION_CERTIFICATE = "MIGRATION_CERTIFICATE"


class CredentialStatus(str, Enum):
    ACTIVE = "ACTIVE"
    REVOKED = "REVOKED"
    SUSPENDED = "SUSPENDED"


class Credential(Base):
    __tablename__ = "credentials"

    id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        primary_key=True,
        default=uuid4,
    )

    credential_id: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False,
        index=True,
    )

    student_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("students.id"),
        nullable=False,
        index=True,
    )

    institution_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("institutions.id"),
        nullable=False,
        index=True,
    )

    credential_type: Mapped[CredentialType] = mapped_column(
        SQLEnum(CredentialType),
        nullable=False,
    )

    credential_data: Mapped[dict] = mapped_column(
        JSON,
        nullable=False,
    )

    status: Mapped[CredentialStatus] = mapped_column(
        SQLEnum(CredentialStatus),
        nullable=False,
        default=CredentialStatus.ACTIVE,
    )

    integrity_hash: Mapped[str | None] = mapped_column(String(64), nullable=True)
    hash_algorithm: Mapped[str | None] = mapped_column(String(32), nullable=True)
    status_reason: Mapped[str | None] = mapped_column(String(500), nullable=True)
    status_changed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    status_changed_by_user_id: Mapped[UUID | None] = mapped_column(
        PGUUID(as_uuid=True), ForeignKey("users.id"), nullable=True, index=True
    )

    issued_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    student: Mapped["Student"] = relationship(back_populates="credentials")
    institution: Mapped["Institution"] = relationship(back_populates="credentials")
    status_changed_by: Mapped["User | None"] = relationship(foreign_keys=[status_changed_by_user_id])
    consents: Mapped[list["Consent"]] = relationship(back_populates="credential")
