"""Application configuration for LexiLibre."""

from __future__ import annotations

import os
import secrets
from pathlib import Path


def _parse_bool(value: str | None, default: bool) -> bool:
    if value is None:
        return default
    normalized = value.strip().lower()
    if normalized in {"1", "true", "yes", "on"}:
        return True
    if normalized in {"0", "false", "no", "off"}:
        return False
    return default


def _parse_float(value: str | None, default: float) -> float:
    if value is None or not value.strip():
        return default
    try:
        return float(value.strip())
    except ValueError:
        return default


def _parse_int(value: str | None, default: int) -> int:
    if value is None or not value.strip():
        return default
    try:
        return int(value.strip())
    except ValueError:
        return default


def _load_or_create_jwt_secret(data_dir: Path) -> str:
    env_secret = os.environ.get("VOCAB_JWT_SECRET", "").strip()
    if env_secret:
        return env_secret

    data_dir.mkdir(parents=True, exist_ok=True)
    secret_file = data_dir / ".jwt_secret"
    if secret_file.exists():
        existing = secret_file.read_text(encoding="utf-8").strip()
        if existing:
            return existing

    generated = secrets.token_hex(32)
    tmp_file = data_dir / f".jwt_secret.{os.getpid()}.tmp"
    try:
        tmp_file.write_text(generated, encoding="utf-8")
        if not secret_file.exists():
            tmp_file.replace(secret_file)
        else:
            existing = secret_file.read_text(encoding="utf-8").strip()
            if existing:
                return existing
            tmp_file.replace(secret_file)
    finally:
        if tmp_file.exists():
            try:
                tmp_file.unlink()
            except OSError:
                pass
    return generated


class Settings:
    """Runtime settings with environment variable overrides."""

    PROJECT_ROOT: Path
    DATA_DIR: Path
    RAW_DATA_DIR: Path
    DICT_DB_PATH: Path
    APP_DB_PATH: Path
    BACKUP_DIR: Path
    FRONTEND_DIST_DIR: Path
    JWT_SECRET: str
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_DAYS: int = 30
    AI_ENHANCE_ENABLED: bool = False
    AI_API_KEY: str = ""
    AI_BASE_URL: str = "https://api.openai.com/v1"
    AI_MODEL: str = "gpt-4o-mini"
    EXTERNAL_FALLBACK_ENABLED: bool = True
    PROVIDER_TIMEOUT_SEC: float = 4.0
    WIKIMEDIA_USER_AGENT: str = (
        "LexiLibreVocab/1.0 (https://github.com/lexilibre; local-open-dictionary)"
    )

    def __init__(self) -> None:
        self.PROJECT_ROOT = Path(__file__).resolve().parents[2]

        env_data_dir = os.environ.get("VOCAB_DATA_DIR", "").strip()
        if env_data_dir:
            self.DATA_DIR = Path(env_data_dir).expanduser().resolve()
        else:
            self.DATA_DIR = self.PROJECT_ROOT / "data"

        self.RAW_DATA_DIR = self.DATA_DIR / "raw"
        self.DICT_DB_PATH = self.DATA_DIR / "dictionary.db"
        self.APP_DB_PATH = self.DATA_DIR / "app_state.db"
        self.BACKUP_DIR = self.DATA_DIR / "backups"
        self.FRONTEND_DIST_DIR = self.PROJECT_ROOT / "frontend" / "dist"

        self.JWT_SECRET = _load_or_create_jwt_secret(self.DATA_DIR)
        self.JWT_ALGORITHM = os.environ.get("VOCAB_JWT_ALGORITHM", "HS256").strip() or "HS256"
        self.JWT_EXPIRE_DAYS = _parse_int(os.environ.get("VOCAB_JWT_EXPIRE_DAYS"), 30)

        self.AI_ENHANCE_ENABLED = _parse_bool(os.environ.get("AI_ENHANCE_ENABLED"), False)
        self.AI_API_KEY = os.environ.get("AI_API_KEY", "").strip()
        self.AI_BASE_URL = (
            os.environ.get("AI_BASE_URL", "https://api.openai.com/v1").strip()
            or "https://api.openai.com/v1"
        )
        self.AI_MODEL = os.environ.get("AI_MODEL", "gpt-4o-mini").strip() or "gpt-4o-mini"

        self.EXTERNAL_FALLBACK_ENABLED = _parse_bool(
            os.environ.get("EXTERNAL_FALLBACK_ENABLED"),
            True,
        )
        self.PROVIDER_TIMEOUT_SEC = _parse_float(
            os.environ.get("PROVIDER_TIMEOUT_SEC"),
            4.0,
        )
        self.WIKIMEDIA_USER_AGENT = (
            os.environ.get(
                "WIKIMEDIA_USER_AGENT",
                "LexiLibreVocab/1.0 (https://github.com/lexilibre; local-open-dictionary)",
            ).strip()
            or "LexiLibreVocab/1.0 (https://github.com/lexilibre; local-open-dictionary)"
        )


settings = Settings()
