"""Application configuration loaded from environment variables."""

from functools import lru_cache
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "BizFlow AI"
    APP_ENV: str = "development"
    DEBUG: bool = True
    SECRET_KEY: str = "bizflow-dev-secret-key-change-in-production-32chars"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    DATABASE_URL: str = "sqlite:///./bizflow.db"
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Shared Groq AI Service (never exposed to frontend)
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama-3.3-70b-versatile"
    AI_GLOBAL_ENABLED: bool = False

    # WhatsApp Integration (OFF by default)
    WHATSAPP_LIVE_ENABLED: bool = False
    WHATSAPP_DEFAULT_MODE: str = "DISABLED"
    WHATSAPP_VERIFY_TOKEN: str = "bizflow-dev-verify-token"

    # Default seeded System Admin for local dev
    DEFAULT_ADMIN_EMAIL: str = "admin@bizflow.ai"
    DEFAULT_ADMIN_PASSWORD: str = "Admin@123456"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
