from pathlib import Path

from pydantic_settings import BaseSettings


BACKEND_DIR = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    # Database — use JOTOFA_DATABASE_URL to avoid conflict with Next.js DATABASE_URL
    JOTOFA_DATABASE_URL: str = "postgresql+asyncpg://jotofa:jotofa2024@localhost:5432/jotofa_admin"

    # JWT
    SECRET_KEY: str = "jotofa-secret-key-change-in-production-2024"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # App
    APP_NAME: str = "JOTOFA Admin API"
    JOTOFA_DEBUG: bool = True

    # Uploads
    JOTOFA_UPLOAD_DIR: str = str(BACKEND_DIR / "uploads")

    class Config:
        env_file = ".env"
        extra = "ignore"

    @property
    def DATABASE_URL(self) -> str:
        return self.JOTOFA_DATABASE_URL

    @property
    def UPLOAD_DIR(self) -> str:
        return self.JOTOFA_UPLOAD_DIR

    @property
    def DEBUG(self) -> bool:
        return self.JOTOFA_DEBUG


settings = Settings()
