"""add credential integrity, consent, audit and institution administrator support

Revision ID: 9a6f8c2d4e11
Revises: 417e5ad8c991
"""

from alembic import op
import sqlalchemy as sa

revision = "9a6f8c2d4e11"
down_revision = "417e5ad8c991"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("users", sa.Column("institution_id", sa.UUID(), nullable=True))
    op.create_index("ix_users_institution_id", "users", ["institution_id"], unique=False)
    op.create_foreign_key("fk_users_institution_id", "users", "institutions", ["institution_id"], ["id"])
    op.add_column("credentials", sa.Column("integrity_hash", sa.String(length=64), nullable=True))
    op.add_column("credentials", sa.Column("hash_algorithm", sa.String(length=32), nullable=True))
    op.add_column("credentials", sa.Column("status_reason", sa.String(length=500), nullable=True))
    op.add_column("credentials", sa.Column("status_changed_at", sa.DateTime(timezone=True), nullable=True))
    op.add_column("credentials", sa.Column("status_changed_by_user_id", sa.UUID(), nullable=True))
    op.create_index("ix_credentials_status_changed_by_user_id", "credentials", ["status_changed_by_user_id"], unique=False)
    op.create_foreign_key("fk_credentials_status_changed_by_user_id", "credentials", "users", ["status_changed_by_user_id"], ["id"])
    op.create_table("audit_events", sa.Column("id", sa.UUID(), nullable=False), sa.Column("actor_user_id", sa.UUID(), nullable=True), sa.Column("action", sa.String(length=100), nullable=False), sa.Column("entity_type", sa.String(length=100), nullable=False), sa.Column("entity_id", sa.String(length=100), nullable=False), sa.Column("metadata_json", sa.JSON(), nullable=False), sa.Column("ip_address", sa.String(length=64), nullable=True), sa.Column("occurred_at", sa.DateTime(timezone=True), nullable=False), sa.ForeignKeyConstraint(["actor_user_id"], ["users.id"]), sa.PrimaryKeyConstraint("id"))
    for name, columns in (("ix_audit_events_actor_user_id", ["actor_user_id"]), ("ix_audit_events_action", ["action"]), ("ix_audit_events_entity_type", ["entity_type"]), ("ix_audit_events_entity_id", ["entity_id"]), ("ix_audit_events_occurred_at", ["occurred_at"])):
        op.create_index(name, "audit_events", columns, unique=False)
    op.create_table("consents", sa.Column("id", sa.UUID(), nullable=False), sa.Column("student_id", sa.UUID(), nullable=False), sa.Column("credential_id", sa.UUID(), nullable=True), sa.Column("verifier_user_id", sa.UUID(), nullable=False), sa.Column("purpose", sa.String(length=500), nullable=False), sa.Column("status", sa.Enum("ACTIVE", "EXPIRED", "REVOKED", name="consentstatus"), nullable=False), sa.Column("granted_at", sa.DateTime(timezone=True), nullable=False), sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True), sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True), sa.ForeignKeyConstraint(["credential_id"], ["credentials.id"]), sa.ForeignKeyConstraint(["student_id"], ["students.id"]), sa.ForeignKeyConstraint(["verifier_user_id"], ["users.id"]), sa.PrimaryKeyConstraint("id"))
    for name, columns in (("ix_consents_student_id", ["student_id"]), ("ix_consents_credential_id", ["credential_id"]), ("ix_consents_verifier_user_id", ["verifier_user_id"]), ("ix_consents_status", ["status"])):
        op.create_index(name, "consents", columns, unique=False)


def downgrade() -> None:
    for name in ("ix_consents_status", "ix_consents_verifier_user_id", "ix_consents_credential_id", "ix_consents_student_id"):
        op.drop_index(name, table_name="consents")
    op.drop_table("consents")
    for name in ("ix_audit_events_occurred_at", "ix_audit_events_entity_id", "ix_audit_events_entity_type", "ix_audit_events_action", "ix_audit_events_actor_user_id"):
        op.drop_index(name, table_name="audit_events")
    op.drop_table("audit_events")
    op.drop_constraint("fk_credentials_status_changed_by_user_id", "credentials", type_="foreignkey")
    op.drop_index("ix_credentials_status_changed_by_user_id", table_name="credentials")
    for column in ("status_changed_by_user_id", "status_changed_at", "status_reason", "hash_algorithm", "integrity_hash"):
        op.drop_column("credentials", column)
    op.drop_constraint("fk_users_institution_id", "users", type_="foreignkey")
    op.drop_index("ix_users_institution_id", table_name="users")
    op.drop_column("users", "institution_id")
