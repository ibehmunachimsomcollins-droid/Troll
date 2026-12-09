from pathlib import Path

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, PydanticBaseSettingsSource, SettingsConfigDict
from sqlalchemy import URL

from app.core import public_url
from app.desktop import profile


class Settings(BaseSettings):
    BOAT_BASE_URL : str = "https://boat.dev/api/v1"
    MUAPI_SANDBOX_BASE_URL : str = "https://api.muapi.ai/api/v1"
    BOAT_API_KEY : str = ""
    BOAT_ORG_ID : str = ""
    SSL_CERT_FILE: str = ""

    PARALLEL_SEARCH_ENABLED: bool = False

    DATABASE_BACKEND: str = ""
    SQLITE_PATH: str = ""
    DECISION_LOG_DIR: str = ""
    ATTACHMENTS_DIR: str = ""
    AUDIO_TRANSCRIPTION_API_KEY: str = Field(default="", repr=False)
    AUDIO_TRANSCRIPTION_MODEL: str = "gpt-transcribe"
    ENGINE_PROCESS_DIR: str = ""
    DECISION_LOG_RETENTION_DAYS: int = 180

    POSTGRES_USER: str = "vadoo"
    POSTGRES_PASSWORD: str = "vadoo"
    POSTGRES_DB: str = "vadoo"
    POSTGRES_HOST: str = "localhost"
    POSTGRES_PORT: int = 5432
    POSTGRES_SSL_MODE: str = "disable"

    TOKEN_ENCRYPTION_KEYS: str

    TELEGRAM_BOT_TOKEN: str = ""
    TELEGRAM_BOT_USERNAME: str = ""

    FRONTEND_ORIGINS: str = "http://localhost:3000"
    HOOK_TOKEN: str = ""
    PERMISSION_HOOK_BASE_URL: str = ""

    LOCAL_EXECUTION_ENABLED: bool = False
    LOCAL_ALLOWED_HOSTS: str = "localhost,127.0.0.1,[::1]"
    LOCAL_CLAUDE_CLI_PATH: str = ""
    LOCAL_CODEX_CLI_PATH: str = ""
    LOCAL_WORKSPACE_ROOT: str = ""
    LOCAL_TASK_WORKSPACE_ISOLATION: bool = False
    TURN_SANDBOX_ENABLED: bool = False
    TURN_SANDBOX_NETWORK_ENABLED: bool = False
    TURN_SANDBOX_READONLY_PATHS: str = ""
    TURN_SANDBOX_WRITABLE_PATHS: str = ""
    TEAM_ENABLED: bool = True
    TEAM_LEAD_AUTO: bool = True
    TEAM_PROFILE_AUTO: bool = False
    TEAM_ESCALATIONS: bool = False
    TEAM_MAX_CREATED_PER_TURN: int = 4
    TEAM_MAX_AGENTS: int = 50
    TEAM_MAX_DEPTH: int = 3
    TEAM_MAX_CHILDREN_PER_TURN: int = 8
    TEAM_MAX_JOBS_PER_ROOT: int = 24
    TEAM_MAX_EXECUTIONS_PER_ROOT: int = 48
    TEAM_MAX_PARALLEL: int = 3
    TEAM_JOB_WAIT_SECONDS: int = 300
    TEAM_JOB_QUEUE_SECONDS: int = 600
    TEAM_DELEGATE_QUEUE_SECONDS: int = 86400
    TEAM_QUESTION_WAIT_SECONDS: int = 1800
    ROOM_CHAIN_DEPTH: int = 2
    LOCAL_TASK_TIMEOUT_SECONDS: int = 0
    LOCAL_MAX_OUTPUT_BYTES: int = 1_000_000
    DESKTOP_ONBOARDING_COMPLETED: bool = False
    EXPERIMENTAL_ENGINES: bool = False
    LOCAL_TOOLS_ENABLED: bool = False
    LOCAL_APPROVAL_TIMEOUT_SECONDS: int = 300
    SPEND_PER_CALL_CENTS: int = 50
    SPEND_PER_RUN_CENTS: int = 200
    SPEND_PER_WORKER_MONTH_CENTS: int = 2000

    TRUSTED_HOSTS: str = "localhost,127.0.0.1,[::1]"
    SUPARAGENT_PUBLIC_URL: str = ""
    SUPARAGENT_OAUTH_CALLBACK_ORIGIN: str = ""
    SUPARAGENT_WEBHOOK_BASE: str = ""
    TENANT_SCHEMAS_ENABLED: bool = False
    HOST_EXECUTION_DISABLED: bool = False
    HOSTED_SANDBOX: bool = False
    HOSTED_DATA_VIA_BOAT: bool = True
    SUPARAGENT_CLOUD_HOME: bool = False
    SUPARAGENT_VPS_SSH_ALIAS: str = ""
    HOSTED_WORKSPACE_ID: str = ""
    HOSTED_GRANT_PUBLIC_KEYS: str = ""
    LOCAL_BROWSER_ENABLED: bool = False
    HOST_MOTION_ENABLED: bool = False
    TENANT_DATA_DIR: str = ""
    AUTH_SESSION_DAYS: int = 30
    TOOL_CALL_TIMEOUT_SECONDS: int = 120
    LARGE_TOOL_RESULT_CHARS: int = 20000
    IMAGE_API_BASE_URL: str = "https://api.openai.com/v1"
    IMAGE_API_KEY: str = ""
    IMAGE_MODEL: str = "gpt-image-2.6-flare"
    SPEECH_VOICE: str = "eleven-daniel"
    AUTH_LIMITS_DIR: str = ""
    LOOPBACK_TRUST: str = "off"
    # Render / remote deploy: when set, the owner can sign in with this password
    # through the web UI. On first start it is hashed into the owner account so
    # a shell CLI is not required. Empty means the normal first-run setup flow.
    OWNER_PASSWORD: str = Field(default="", repr=False)
    # NVIDIA Integrate (OpenAI-compatible) API key. When set, the openai_compat
    # engine is seeded with NVIDIA_BASE_URL / NVIDIA_MODEL below.
    MODEL_API: str = Field(default="", repr=False)
    NVIDIA_BASE_URL: str = "https://integrate.api.nvidia.com/v1"
    NVIDIA_MODEL: str = "nvidia/nemotron-3-ultra-550b-a55b"

    THREAD_HEARTBEAT_SECONDS: int = 10
    THREAD_LEASE_SECONDS: int = 60
    TURN_STALL_SECONDS: float = 600

    MEMORY_CAPTURE_QUIET_SECONDS: float = 120
    MEMORY_HELPER_MODEL: str = ""
    COMPACTION_MODEL_SUMMARY: bool = True
    HELPER_ENGINE: str | None = None
    HELPER_MODEL: str | None = None
    MEMORY_TIDY_HOUR: int = 3

    CACHE_KEEP_WARM: bool = False
    CACHE_KEEP_WARM_MAX_THREADS: int = Field(default=3, ge=1, le=10)
    CACHE_KEEP_WARM_IDLE_HOURS: float = Field(default=2.0, ge=0.25, le=12.0)
    CACHE_KEEP_WARM_INTERVAL_SECONDS: int = Field(default=240, ge=30, le=270)

    ROUTINE_POLL_SECONDS: float = 5.0
    ROUTINE_WEBHOOK_MAX_BYTES: int = 65_536
    ROUTINE_TELEGRAM_CHAT_ID: str = ""

    model_config = SettingsConfigDict(env_file='.env', env_file_encoding='utf-8')

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        if profile.active():
            return (init_settings,)
        return (init_settings, env_settings, dotenv_settings, file_secret_settings)

    @property
    def FRONTEND_ORIGIN_LIST(self) -> list[str]:
        return [origin.strip() for origin in self.FRONTEND_ORIGINS.split(",") if origin.strip()]

    @property
    def BOAT_ENABLED(self) -> bool:
        return bool(self.BOAT_API_KEY.strip())

    @property
    def LOCAL_ALLOWED_HOST_LIST(self) -> list[str]:
        return [host.strip().lower() for host in self.LOCAL_ALLOWED_HOSTS.split(",") if host.strip()]

    @property
    def TRUSTED_HOST_LIST(self) -> list[str]:
        hosts = [host.strip().lower() for host in self.TRUSTED_HOSTS.split(",") if host.strip()]
        public = public_url.hostname(self.SUPARAGENT_PUBLIC_URL)
        return hosts + [public] if public and public not in hosts else hosts

    @property
    def PUBLIC_ORIGIN(self) -> str:
        return self.SUPARAGENT_PUBLIC_URL

    @field_validator("SUPARAGENT_PUBLIC_URL", "SUPARAGENT_OAUTH_CALLBACK_ORIGIN")
    @classmethod
    def _check_public_url(cls, value: str) -> str:
        return public_url.normalize(value)

    @field_validator("AUTH_SESSION_DAYS")
    @classmethod
    def _session_days_bounds(cls, value: int) -> int:
        if not 1 <= value <= 90:
            raise ValueError("AUTH_SESSION_DAYS must be between 1 and 90")
        return value

    @field_validator("TOOL_CALL_TIMEOUT_SECONDS")
    @classmethod
    def _tool_timeout_bounds(cls, value: int) -> int:
        if not 5 <= value <= 1800:
            raise ValueError("TOOL_CALL_TIMEOUT_SECONDS must be between 5 and 1800")
        return value

    @field_validator("LARGE_TOOL_RESULT_CHARS")
    @classmethod
    def _large_result_bounds(cls, value: int) -> int:
        if not 2000 <= value <= 200000:
            raise ValueError("LARGE_TOOL_RESULT_CHARS must be between 2000 and 200000")
        return value

    @field_validator("LOOPBACK_TRUST")
    @classmethod
    def _check_loopback_trust(cls, value: str) -> str:
        allowed = {"off", "programs", "all"}
        normalized = (value or "off").strip().lower()
        if normalized not in allowed:
            raise ValueError("LOOPBACK_TRUST must be off, programs, or all")
        return normalized

    @property
    def DATABASE_KIND(self) -> str:
        kind = (self.DATABASE_BACKEND or "postgres").strip().lower()
        return "sqlite" if kind == "sqlite" else "postgres"

    @property
    def SQLITE_FILE(self) -> Path:
        if self.SQLITE_PATH.strip():
            return Path(self.SQLITE_PATH).expanduser()
        return Path.home() / ".suparagent" / "suparagent.db"

    @property
    def DATABASE_DESCRIPTION(self) -> str:
        if self.DATABASE_KIND == "sqlite":
            return f"sqlite ({self.SQLITE_FILE})"
        return f"postgres ({self.POSTGRES_HOST}:{self.POSTGRES_PORT}/{self.POSTGRES_DB})"

    def database_url(self, *, async_: bool = True) -> str:
        if self.DATABASE_KIND == "sqlite":
            path = self.SQLITE_FILE
            path.parent.mkdir(parents=True, exist_ok=True)
            prefix = "sqlite+aiosqlite" if async_ else "sqlite"
            return f"{prefix}:///{path}"
        driver = "postgresql+asyncpg" if async_ else "postgresql"
        ssl_mode = (self.POSTGRES_SSL_MODE or "disable").strip().lower()
        query: dict[str, str] = {}
        if ssl_mode and ssl_mode != "disable":
            query["ssl" if driver.endswith("asyncpg") else "sslmode"] = ssl_mode
        return URL.create(
            driver,
            username=self.POSTGRES_USER,
            password=self.POSTGRES_PASSWORD,
            host=self.POSTGRES_HOST,
            port=self.POSTGRES_PORT,
            database=self.POSTGRES_DB,
            query=query,
        ).render_as_string(hide_password=False)

    @property
    def ASYNC_DATABASE_URL(self) -> str:
        """Async SQLAlchemy URL (asyncpg / aiosqlite). Used by the app engine."""
        return self.database_url(async_=True)

    @property
    def SYNC_DATABASE_URL(self) -> str:
        """Sync SQLAlchemy URL (psycopg2 / sqlite3). Used by Alembic and sync helpers."""
        return self.database_url(async_=False)


settings = Settings(**profile.settings_overrides())  # type: ignore
