"""Add application upload fields and contact submissions.

Revision ID: 20260525_0001
Revises: None
Create Date: 2026-05-25
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "20260525_0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("applications", sa.Column("resume_path", sa.String(length=500), nullable=True))
    op.add_column("applications", sa.Column("cover_letter_text", sa.Text(), nullable=True))
    op.alter_column(
        "applications",
        "certificates_path",
        existing_type=sa.String(length=500),
        type_=sa.Text(),
        existing_nullable=True,
        postgresql_using="certificates_path::text",
    )

    op.create_table(
        "contact_submissions",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("company", sa.String(length=255), nullable=True),
        sa.Column("subsidiary", sa.String(length=255), nullable=True),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("status", sa.String(length=50), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=True),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_contact_submissions_email"), "contact_submissions", ["email"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_contact_submissions_email"), table_name="contact_submissions")
    op.drop_table("contact_submissions")
    op.alter_column(
        "applications",
        "certificates_path",
        existing_type=sa.Text(),
        type_=sa.String(length=500),
        existing_nullable=True,
        postgresql_using="certificates_path::varchar(500)",
    )
    op.drop_column("applications", "cover_letter_text")
    op.drop_column("applications", "resume_path")
