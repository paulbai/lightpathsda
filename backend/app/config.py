"""
app/config.py — LightPath SDA centralised configuration.

All runtime configuration is read from environment variables (or the repo-root
.env in development) via Pydantic BaseSettings. Import the singleton `settings`
everywhere — never read os.environ directly in application code.

Every variable here corresponds 1:1 to Technical Architecture §13.

SECURITY INVARIANT: SUPABASE_SERVICE_ROLE_KEY is backend-only. It must never
appear in any NEXT_PUBLIC_* variable or any frontend file.
"""

from __future__ import annotations

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # NOTE: secrets default to "" so the app can boot in LOCAL_MODE with zero
    # configuration. In production, set every one of them (see .env.example).

    # -- Supabase (PostgreSQL only — no Supabase Auth) ----------------------
    NEXT_PUBLIC_SUPABASE_URL: str = ""
    NEXT_PUBLIC_SUPABASE_ANON_KEY: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""  # Backend ONLY. NEVER in NEXT_PUBLIC_.

    # -- Anthropic ----------------------------------------------------------
    ANTHROPIC_API_KEY: str = ""

    # -- OpenAI (embeddings only) -------------------------------------------
    OPENAI_API_KEY: str = ""

    # -- Pinecone -----------------------------------------------------------
    PINECONE_API_KEY: str = ""
    PINECONE_INDEX_NAME: str = "lightpath-sda-corpus"
    PINECONE_ENVIRONMENT: str = "us-east-1"

    # -- EGW Estate API -----------------------------------------------------
    EGW_API_KEY: str = ""

    # -- Bible API ----------------------------------------------------------
    BIBLE_API_KEY: str = ""
    BIBLE_ID_KJV: str = "de4e12af7f28f599-02"
    BIBLE_ID_NKJV: str = "55212e3cf5d04d49-01"

    # -- Resend (admin email only) ------------------------------------------
    RESEND_API_KEY: str = ""
    EMAIL_FROM: str = "admin@lightpathsda.com"

    # -- Web Push (VAPID) ---------------------------------------------------
    VAPID_PUBLIC_KEY: str = ""
    VAPID_PRIVATE_KEY: str = ""
    VAPID_CONTACT_EMAIL: str = "admin@lightpathsda.com"

    # -- FastAPI ------------------------------------------------------------
    FASTAPI_ENV: str = "development"
    ALLOWED_ORIGINS: list[str] = ["http://localhost:3000"]
    ADMIN_SECRET_TOKEN: str = ""
    # Shared limiter storage is mandatory in production so a fresh process
    # cannot reset an attacker's quota. Use memory:// only for local work.
    RATE_LIMIT_STORAGE_URI: str = "memory://"
    ADMIN_SESSION_TTL_SECONDS: int = 8 * 60 * 60

    # -- Local dev mode -----------------------------------------------------
    # When true, the app runs with NO external services: a local in-memory
    # vector search over a small public-domain sample corpus, an extractive
    # (non-LLM) answer generator, and an in-memory database stand-in. Lets the
    # full chat -> Chain of Evidence flow and the calendar run with zero keys.
    LOCAL_MODE: bool = False

    # -- RAG Tuning ---------------------------------------------------------
    RAG_MIN_SIMILARITY_THRESHOLD: float = 0.72
    # Lexical (TF-IDF) similarities run lower than dense-embedding cosines, so
    # the local-mode gate uses its own, lower threshold.
    RAG_LOCAL_MIN_SIMILARITY: float = 0.06
    RAG_TOP_K_RETRIEVAL: int = 20
    RAG_TOP_K_FINAL: int = 7

    # -- Frontend (read here for reference / SSR helpers) -------------------
    NEXT_PUBLIC_API_URL: str = "http://localhost:8000"
    NEXT_PUBLIC_POSTHOG_KEY: str = ""
    NEXT_PUBLIC_POSTHOG_HOST: str = "https://app.posthog.com"

    @field_validator("ALLOWED_ORIGINS", mode="before")
    @classmethod
    def _split_origins(cls, value: object) -> object:
        """Accept a comma-separated string (e.g. from .env) or a real list."""
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

    @model_validator(mode="after")
    def _require_shared_rate_limit_storage_in_production(self) -> "Settings":
        if (
            self.FASTAPI_ENV.lower() == "production"
            and not self.LOCAL_MODE
            and self.RATE_LIMIT_STORAGE_URI == "memory://"
        ):
            raise ValueError(
                "RATE_LIMIT_STORAGE_URI must use shared Redis storage in production."
            )
        return self


settings = Settings()  # import this everywhere
