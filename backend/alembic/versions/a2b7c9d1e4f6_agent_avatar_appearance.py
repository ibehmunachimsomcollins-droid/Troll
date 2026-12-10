"""Persist generated agent avatar identity.

Revision ID: a2b7c9d1e4f6
Revises: f9a6c1e4d850
"""
from typing import Sequence, Union

from alembic import context, op
import sqlalchemy as sa

revision: str = "a2b7c9d1e4f6"
down_revision: Union[str, Sequence[str], None] = "c2d4e6f8a0b2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    if context.is_offline_mode() or "avatar_seed" not in {c["name"] for c in sa.inspect(op.get_bind()).get_columns("agent")}:
        op.add_column("agent", sa.Column("avatar_seed", sa.String(length=128), nullable=False, server_default=""))
    if context.is_offline_mode() or "avatar_hue" not in {c["name"] for c in sa.inspect(op.get_bind()).get_columns("agent")}:
        op.add_column("agent", sa.Column("avatar_hue", sa.Integer(), nullable=True))


def downgrade() -> None:
    if context.is_offline_mode() or "avatar_hue" in {c["name"] for c in sa.inspect(op.get_bind()).get_columns("agent")}:
        op.drop_column("agent", "avatar_hue")
    if context.is_offline_mode() or "avatar_seed" in {c["name"] for c in sa.inspect(op.get_bind()).get_columns("agent")}:
        op.drop_column("agent", "avatar_seed")
