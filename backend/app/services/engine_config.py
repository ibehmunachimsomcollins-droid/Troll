"""Saved engine configuration: an ACP agent's command, an OpenAI-compatible
endpoint and its key.

Stored as one encrypted row per engine in the existing credential table
(`user_credential`, provider `engine:<id>`), through the same encryption as
every other credential, so no migration is needed and a key never sits in
plain text in the database. What the API returns about a configuration comes
from the adapter's `public_config`, which leaves secrets out.

When MODEL_API is set (Render), it is the authoritative backend credential for
openai_compat and takes precedence over browser-saved credentials.
"""

import json

from sqlalchemy import delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models.user_credential import UserCredential
from app.db.transactions import begin_write
from app.services import user_credential_service

PREFIX = "engine:"
_NOT_A_FILE = "-"


def _provider(engine_id: str) -> str:
    return PREFIX + engine_id


async def load(db: AsyncSession, owner_id: str, engine_id: str) -> dict | None:
    """The saved configuration, or None when there is none or it cannot be
    read (a key that no longer decrypts reads as no configuration)."""
    # On hosted deployments, MODEL_API is the backend-owned provider credential.
    # Prefer it over any older browser-saved credential so a stale/rejected key
    # cannot shadow the current Render environment configuration.
    if engine_id == "openai_compat":
        from app.auth.env_bootstrap import nvidia_engine_config

        seeded = nvidia_engine_config()
        if seeded:
            return seeded
    try:
        found = await user_credential_service.get_decrypted(db, owner_id, _provider(engine_id))
    except Exception:  # noqa: BLE001
        found = None
    if found is not None:
        try:
            value = json.loads(found[0])
        except (TypeError, ValueError):
            value = None
        if isinstance(value, dict):
            return value
    return None


async def save(db: AsyncSession, owner_id: str, engine_id: str, config: dict) -> None:
    await user_credential_service.save_token(
        db,
        user_id=owner_id,
        provider=_provider(engine_id),
        file_path=_NOT_A_FILE,
        plaintext=json.dumps(config, ensure_ascii=False),
    )


async def remove(db: AsyncSession, owner_id: str, engine_id: str) -> None:
    await begin_write(db)
    await db.execute(
        delete(UserCredential).where(
            UserCredential.user_id == owner_id, UserCredential.provider == _provider(engine_id)
        )
    )
    await db.commit()
