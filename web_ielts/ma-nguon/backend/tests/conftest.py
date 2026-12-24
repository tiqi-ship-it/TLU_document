"""Shared pytest fixtures for LexiLibre QA & Verification.

ISOLATION GUARANTEES:
- Every test runs against a fresh, isolated `tmp_path/app_state.db` so production
  `forum/data/app_state.db` is NEVER modified or polluted with test users,
  favorites, history, or telemetry.
- Read-only dictionary queries run against the real populated
  `forum/data/dictionary.db` (235,601 entries).
- Outbound external fallback is disabled by default in local-first tests unless
  a test explicitly enables it with mocked `httpx` responses.
"""

from __future__ import annotations

import sys
from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

# Ensure `forum/backend` is importable regardless of pytest working directory
TESTS_DIR = Path(__file__).resolve().parent
BACKEND_DIR = TESTS_DIR.parent
FORUM_ROOT = BACKEND_DIR.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.config import settings  # noqa: E402
from app.db.connections import app_db  # noqa: E402
from app.db.migrations import init_app_state_db  # noqa: E402
from app.main import app  # noqa: E402
from app.services import dictionary_service, fuzzy_service  # noqa: E402

PROD_DICT_DB_PATH = FORUM_ROOT / "data" / "dictionary.db"
PROD_APP_DB_PATH = FORUM_ROOT / "data" / "app_state.db"


def _reset_external_providers() -> None:
    """Reset in-memory token buckets and circuit breakers between tests."""
    for provider in (
        dictionary_service.freedict,
        dictionary_service.datamuse,
        dictionary_service.wiktionary,
        dictionary_service.wikimedia_audio,
    ):
        provider.breaker.reset()
        provider.bucket._last_ts = 0.0


@pytest.fixture(scope="session")
def _session_app_client(tmp_path_factory: pytest.TempPathFactory) -> Iterator[TestClient]:
    """Start FastAPI lifespan once per session using a temporary app_state.db."""
    orig_app_db = settings.APP_DB_PATH
    orig_dict_db = settings.DICT_DB_PATH
    orig_ext = settings.EXTERNAL_FALLBACK_ENABLED
    orig_ai = settings.AI_ENHANCE_ENABLED

    session_tmp = tmp_path_factory.mktemp("lexilibre_session")
    boot_app_db = session_tmp / "boot_app_state.db"
    settings.APP_DB_PATH = boot_app_db
    settings.DICT_DB_PATH = PROD_DICT_DB_PATH
    settings.EXTERNAL_FALLBACK_ENABLED = False
    settings.AI_ENHANCE_ENABLED = False

    with TestClient(app) as tc:
        assert fuzzy_service.total_indexed > 100_000, (
            "Expected FuzzyService to index >100k headwords from real dictionary.db"
        )
        yield tc

    settings.APP_DB_PATH = orig_app_db
    settings.DICT_DB_PATH = orig_dict_db
    settings.EXTERNAL_FALLBACK_ENABLED = orig_ext
    settings.AI_ENHANCE_ENABLED = orig_ai


@pytest.fixture(autouse=True)
def isolated_app_db(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> Path:
    """Provide every single test with a clean, isolated tmp_path app_state.db.

    Production `forum/data/app_state.db` is never touched.
    """
    test_app_db = tmp_path / "app_state.db"
    monkeypatch.setattr(settings, "APP_DB_PATH", test_app_db)
    monkeypatch.setattr(settings, "DICT_DB_PATH", PROD_DICT_DB_PATH)
    monkeypatch.setattr(settings, "EXTERNAL_FALLBACK_ENABLED", False)
    monkeypatch.setattr(settings, "AI_ENHANCE_ENABLED", False)
    monkeypatch.setattr(settings, "AI_API_KEY", "")

    with app_db(db_path=test_app_db) as conn:
        init_app_state_db(conn)

    _reset_external_providers()
    yield test_app_db
    _reset_external_providers()


@pytest.fixture()
def client(_session_app_client: TestClient, isolated_app_db: Path) -> Iterator[TestClient]:
    """Return the shared FastAPI TestClient with cleared cookies and isolated app_state.db."""
    _session_app_client.cookies.clear()
    yield _session_app_client
    _session_app_client.cookies.clear()
