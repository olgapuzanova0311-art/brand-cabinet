import os
from typing import Optional

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Falls back to local SQLite file when DATABASE_URL is not set (local dev only).
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./local.db")

    secret_key: str = os.getenv("SECRET_KEY", "dev-secret-key-change-me")
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7  # 7 days

    admin_key: str = os.getenv("ADMIN_KEY", "dev-admin-key-change-me")

    # TODO: подтвердить финальный процент кэшбэка и приветственный бонус с бизнесом.
    welcome_bonus: int = int(os.getenv("WELCOME_BONUS", "100"))
    cashback_percent: float = float(os.getenv("CASHBACK_PERCENT", "5"))

    yandex_disk_token: Optional[str] = os.getenv("YANDEX_DISK_TOKEN")

    class Config:
        env_file = ".env"


settings = Settings()
