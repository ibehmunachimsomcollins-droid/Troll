"""Bootstrap owner auth and NVIDIA model defaults from Render environment variables."""

from __future__ import annotations

import logging

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings

logger = logging.getLogger(__name__)


async def ensure_owner_from_env(db: AsyncSession) -> bool:
    """Hash OWNER_PASSWORD into the owner account when no passphrase is set yet."""
    from app.auth import store

    try:
        return await store.ensure_owner_from_env(db)
    except Exception:
        logger.exception("Failed to configure owner from OWNER_PASSWORD")
        return False


def nvidia_engine_config() -> dict | None:
    """Return the backend-owned openai_compat config from MODEL_API, or None."""
    key = (settings.MODEL_API or "").strip()
    if not key:
        return None
    base = (settings.NVIDIA_BASE_URL or "https://integrate.api.nvidia.com/v1").strip().rstrip("/")
    model = (settings.NVIDIA_MODEL or "nvidia/nemotron-3-ultra-550b-a55b").strip()
    return {"base_url": base, "model": model, "api_key": key}
