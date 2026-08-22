"""create students table

Revision ID: b4f4bb7dc04e
Revises: f0785c707def
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "b4f4bb7dc04e"
down_revision: Union[str, Sequence[str], None] = "f0785c707def"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "students",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("user_id", sa.UUID(), nullable=False),
        sa.Column("institution_id", sa.UUID(), nullable=False),
        sa.Column("roll_number", sa.String(length=100), nullable=False),
        sa.Column(
            "registration_number",
            sa.String(length=100),
            nullable=False,
        ),
        sa.Column("program", sa.String(length=255), nullable=False),
        sa.Column("department", sa.String(length=255), nullable=False),
        sa.Column("graduation_year", sa.Integer(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id"),
        sa.UniqueConstraint("roll_number"),
        sa.UniqueConstraint("registration_number"),
    )

    op.create_index(
        "ix_students_user_id",
        "students",
        ["user_id"],
    )

    op.create_index(
        "ix_students_institution_id",
        "students",
        ["institution_id"],
    )


def downgrade() -> None:
    op.drop_index(
        "ix_students_institution_id",
        table_name="students",
    )

    op.drop_index(
        "ix_students_user_id",
        table_name="students",
    )

    op.drop_table("students")