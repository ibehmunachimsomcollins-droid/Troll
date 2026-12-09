"""Backend-owned OpenAI-compatible engine configuration precedence."""

import json

import pytest

from app.core.config import settings
from app.services import engine_config


async def test_render_model_api_overrides_stale_saved_engine_credentials(monkeypatch):
    monkeypatch.setattr(settings, "MODEL_API", "nvapi-backend-secret")
    monkeypatch.setattr(settings, "NVIDIA_BASE_URL", "https://integrate.api.nvidia.com/v1")
    monkeypatch.setattr(settings, "NVIDIA_MODEL", "nvidia/nemotron-test")
    calls = []

    async def saved_credential(*args, **kwargs):
        calls.append((args, kwargs))
        return (json.dumps({
            "base_url": "https://api.openai.com/v1",
            "model": "stale-model",
            "api_key": "stale-browser-key",
        }), None)

    monkeypatch.setattr(engine_config.user_credential_service, "get_decrypted", saved_credential)

    config = await engine_config.load(None, "owner", "openai_compat")

    assert config == {
        "base_url": "https://integrate.api.nvidia.com/v1",
        "model": "nvidia/nemotron-test",
        "api_key": "nvapi-backend-secret",
    }
    assert calls == []


async def test_saved_engine_credentials_remain_fallback_without_model_api(monkeypatch):
    saved = {
        "base_url": "https://custom.example/v1",
        "model": "custom-model",
        "api_key": "saved-key",
    }
    monkeypatch.setattr(settings, "MODEL_API", "")
    called = []

    async def saved_credential(*args, **kwargs):
        called.append(True)
        return (json.dumps(saved), None)

    monkeypatch.setattr(engine_config.user_credential_service, "get_decrypted", saved_credential)

    config = await engine_config.load(None, "owner", "openai_compat")

    assert config == saved
    assert called == [True]
