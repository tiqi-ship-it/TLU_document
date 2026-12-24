"""Permanent Unlimited Lookup Policy, 200-Word Burst Benchmark, Total External
Outage Resilience, Database Schema Policy Audit, and Frontend/Backend Security Audit.
"""

from __future__ import annotations

import ast
import re
import sqlite3
import statistics
import time
from pathlib import Path
from typing import Any

import httpx
import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.services import auth_service, dictionary_service

FORUM_ROOT = Path(__file__).resolve().parents[2]
PROD_DICT_DB = FORUM_ROOT / "data" / "dictionary.db"
PROD_APP_DB = FORUM_ROOT / "data" / "app_state.db"

FORBIDDEN_SCHEMA_TOKENS = (
    "quota",
    "credit",
    "daily_limit",
    "monthly_limit",
    "subscription",
    "paywall",
    "trial_limit",
    "token_balance",
)

FORBIDDEN_RESPONSE_ERROR_PATTERNS = (
    re.compile(r"quota\s+exceeded", re.IGNORECASE),
    re.compile(r"daily\s+limit\s+reached", re.IGNORECASE),
    re.compile(r"rate\s+limit\s+exceeded", re.IGNORECASE),
    re.compile(r"buy\s+credits", re.IGNORECASE),
    re.compile(r"insufficient\s+credits", re.IGNORECASE),
    re.compile(r"upgrade\s+(your\s+)?(plan|account)", re.IGNORECASE),
    re.compile(r"payment\s+required", re.IGNORECASE),
)


def _sample_200_distinct_real_words() -> list[str]:
    """Select 200 distinct real English headwords from dictionary.db (preferring CEFR words)."""
    conn = sqlite3.connect(str(PROD_DICT_DB))
    try:
        rows = conn.execute(
            """
            SELECT DISTINCT e.headword_norm
            FROM entries e
            JOIN cefr_levels c ON c.headword_norm = e.headword_norm
            WHERE e.language_pair = 'en-vi'
              AND e.entry_type = 'word'
              AND length(e.headword_norm) BETWEEN 3 AND 14
              AND e.headword_norm NOT GLOB '*[^a-z]*'
            ORDER BY e.id ASC
            LIMIT 200
            """
        ).fetchall()
        words = [r[0] for r in rows]
        assert len(words) == 200, f"Expected 200 distinct words, got {len(words)}"
        assert len(set(words)) == 200
        return words
    finally:
        conn.close()


# ---------------------------------------------------------------------------
# 1. 200-Word Consecutive Rapid Unauthenticated Burst Test
# ---------------------------------------------------------------------------


def test_200_word_consecutive_burst_unlimited_and_fast(
    client: TestClient,
    capsys: pytest.CaptureFixture[str],
) -> None:
    """Execute 200 rapid consecutive unauthenticated lookups across 200 distinct real words."""
    words = _sample_200_distinct_real_words()
    latencies_ms: list[float] = []

    for idx, word in enumerate(words, start=1):
        t0 = time.perf_counter()
        resp = client.get(
            "/api/v1/lookup",
            params={"word": word, "lang": "en-vi", "enrich": "false"},
        )
        elapsed_ms = (time.perf_counter() - t0) * 1000.0
        latencies_ms.append(elapsed_ms)

        assert resp.status_code == 200, (
            f"Burst lookup #{idx} ('{word}') returned HTTP {resp.status_code} (expected 200)"
        )
        assert resp.status_code not in (402, 429)

        raw_text = resp.text
        for pat in FORBIDDEN_RESPONSE_ERROR_PATTERNS:
            assert not pat.search(raw_text), (
                f"Forbidden quota/paywall text matched on burst #{idx} ('{word}'): {pat.pattern}"
            )

        body = resp.json()
        assert body["found"] is True, f"Real word '{word}' not found in local DB"
        assert body["lookup_policy"] == {"unlimited": True, "remaining": None}
        assert body["resolution"]["tier"] in ("local_db", "external_cache")

    sorted_lat = sorted(latencies_ms)
    p50 = statistics.median(sorted_lat)
    p95 = sorted_lat[int(0.95 * len(sorted_lat)) - 1]
    mean_ms = statistics.mean(sorted_lat)
    max_ms = sorted_lat[-1]

    with capsys.disabled():
        print(
            f"\n[200-WORD BURST BENCHMARK] count=200 | http_200=200/200 | "
            f"p50={p50:.2f}ms | p95={p95:.2f}ms | mean={mean_ms:.2f}ms | max={max_ms:.2f}ms"
        )

    assert p50 < 50.0, f"Median latency {p50:.2f}ms exceeded <50ms SLA"


# ---------------------------------------------------------------------------
# 2. Total External Outage Fallback Test (ConnectError AND HTTP 429)
# ---------------------------------------------------------------------------


@pytest.mark.parametrize("outage_mode", ["connect_error", "http_429"])
def test_total_external_outage_fallback_resilience(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    outage_mode: str,
) -> None:
    """When ALL outbound httpx calls fail with ConnectError or HTTP 429, core local
    lookups, typo suggestions, and audio TTS fallback MUST succeed cleanly with HTTP 200.
    """
    monkeypatch.setattr(settings, "EXTERNAL_FALLBACK_ENABLED", True)

    async def _fail_get(self: Any, url: Any, *args: Any, **kwargs: Any) -> httpx.Response:
        req = httpx.Request("GET", str(url))
        if outage_mode == "connect_error":
            raise httpx.ConnectError("Simulated total external outage", request=req)
        return httpx.Response(429, request=req, json={"error": "Too Many Requests"})

    async def _fail_head(self: Any, url: Any, *args: Any, **kwargs: Any) -> httpx.Response:
        req = httpx.Request("HEAD", str(url))
        if outage_mode == "connect_error":
            raise httpx.ConnectError("Simulated total external outage", request=req)
        return httpx.Response(429, request=req)

    async def _fail_post(self: Any, url: Any, *args: Any, **kwargs: Any) -> httpx.Response:
        req = httpx.Request("POST", str(url))
        if outage_mode == "connect_error":
            raise httpx.ConnectError("Simulated total external outage", request=req)
        return httpx.Response(429, request=req)

    monkeypatch.setattr(httpx.AsyncClient, "get", _fail_get)
    monkeypatch.setattr(httpx.AsyncClient, "head", _fail_head)
    monkeypatch.setattr(httpx.AsyncClient, "post", _fail_post)

    # Spy on provider_cache.set so outage tests NEVER write poisoned cache entries to dictionary.db
    poisoned_cache_writes: list[tuple[str, str, str]] = []

    def _spy_cache_set(
        cache_key: str,
        provider: str,
        status: str,
        payload: Any = None,
        ttl_days: int | None = None,
    ) -> None:
        poisoned_cache_writes.append((cache_key, provider, status))

    for prov in (
        dictionary_service.freedict,
        dictionary_service.datamuse,
        dictionary_service.wiktionary,
        dictionary_service.wikimedia_audio,
    ):
        prov.breaker.reset()
        prov.bucket._last_ts = 0.0
        monkeypatch.setattr(prov.cache, "set", _spy_cache_set)

    # 1. Core words, phrasal verbs, idioms still resolve via local SQLite (even with enrich=true!)
    for word, expected_type in (
        ("run", "word"),
        ("ephemeral", "word"),
        ("give up", "phrasal_verb"),
        ("break the ice", "idiom"),
    ):
        resp = client.get("/api/v1/lookup", params={"word": word, "lang": "en-vi", "enrich": "true"})
        assert resp.status_code == 200, f"Outage ({outage_mode}) broke lookup for '{word}'"
        data = resp.json()
        assert data["found"] is True
        assert data["entry_type"] == expected_type
        assert data["lookup_policy"] == {"unlimited": True, "remaining": None}
        assert len(data["meanings_by_pos"]) >= 1

    # 2. Misspelled word still returns local RapidFuzz suggestions cleanly
    resp_typo = client.get(
        "/api/v1/lookup",
        params={"word": "enviroment", "lang": "en-vi", "enrich": "true"},
    )
    assert resp_typo.status_code == 200
    typo_data = resp_typo.json()
    assert typo_data["found"] is False
    assert typo_data["lookup_policy"] == {"unlimited": True, "remaining": None}
    assert "environment" in [s["word"].lower() for s in typo_data["suggestions"]]

    # 3. Audio resolution falls back cleanly to browser TTS (en-GB / en-US) without 500 or 429
    for accent, expected_tts in (("uk", "en-GB"), ("us", "en-US")):
        resp_audio = client.get(
            "/api/v1/audio/resolve",
            params={"word": "serendipity", "accent": accent},
        )
        assert resp_audio.status_code == 200
        adata = resp_audio.json()
        assert adata["accent"] == accent
        assert adata["fallback_tts_lang"] == expected_tts
        assert adata["source"] in ("browser_tts", "wikimedia_commons")

    # 4. Transient outages (ConnectError / HTTP 429) must NEVER poison provider_cache with 'not_found'
    assert poisoned_cache_writes == [], (
        f"Transient external outage ({outage_mode}) wrongly wrote to provider_cache: {poisoned_cache_writes}"
    )


# ---------------------------------------------------------------------------
# 3. Database Schema Policy Audit (dictionary.db & app_state.db)
# ---------------------------------------------------------------------------


def test_schema_policy_audit_zero_quota_or_paywall_tables_or_columns(
    isolated_app_db: Path,
) -> None:
    """Inspect sqlite_master and PRAGMA table_info on BOTH dictionary.db and app_state.db."""
    dbs_to_audit = [
        ("production dictionary.db", PROD_DICT_DB),
        ("production app_state.db", PROD_APP_DB),
        ("isolated app_state.db", isolated_app_db),
    ]
    violations: list[str] = []

    for label, db_path in dbs_to_audit:
        assert db_path.exists(), f"Database missing for audit: {db_path}"
        conn = sqlite3.connect(str(db_path))
        try:
            tables = [
                row[0]
                for row in conn.execute(
                    "SELECT name FROM sqlite_master WHERE type IN ('table', 'view')"
                ).fetchall()
            ]
            assert len(tables) > 0, f"No tables found in {label}"
            for table in tables:
                t_low = table.lower()
                for forbidden in FORBIDDEN_SCHEMA_TOKENS:
                    if forbidden in t_low:
                        violations.append(f"{label}: table '{table}' matched '{forbidden}'")
                cols = [
                    row[1]
                    for row in conn.execute(f'PRAGMA table_info("{table}")').fetchall()
                ]
                for col in cols:
                    c_low = col.lower()
                    for forbidden in FORBIDDEN_SCHEMA_TOKENS:
                        if forbidden in c_low:
                            violations.append(
                                f"{label}: column '{table}.{col}' matched '{forbidden}'"
                            )
        finally:
            conn.close()

    assert violations == [], f"Schema policy audit violations found: {violations}"


# ---------------------------------------------------------------------------
# 4. Frontend & Backend Security / Policy Audit
# ---------------------------------------------------------------------------


def test_frontend_src_and_dist_zero_hardcoded_keys_and_zero_paywall_prompts() -> None:
    """Scan forum/frontend/src and forum/frontend/dist for API keys and paywall/quota copy."""
    src_dir = FORUM_ROOT / "frontend" / "src"
    dist_dir = FORUM_ROOT / "frontend" / "dist"
    assert src_dir.is_dir(), f"Missing frontend/src directory at {src_dir}"
    assert dist_dir.is_dir(), f"Missing frontend/dist directory at {dist_dir}"
    assert (dist_dir / "index.html").is_file(), "Missing built frontend/dist/index.html"

    key_patterns = [
        ("OpenAI-style sk- key", re.compile(r"(?<![A-Za-z0-9_-])sk-[A-Za-z0-9_-]{8,}")),
        ("Google AIza key", re.compile(r"AIza[0-9A-Za-z\-_]{10,}")),
        ("Server AI_API_KEY leak", re.compile(r"\bAI_API_KEY\b")),
    ]
    paywall_patterns = [
        ("upgrade prompt", re.compile(r"\bupgrade\b", re.IGNORECASE)),
        ("buy credits prompt", re.compile(r"buy\s+credits", re.IGNORECASE)),
        ("daily limit reached prompt", re.compile(r"daily\s+limit\s+reached", re.IGNORECASE)),
    ]

    findings: list[str] = []
    scanned_files = 0
    for directory in (src_dir, dist_dir):
        for file_path in sorted(directory.rglob("*")):
            if not file_path.is_file():
                continue
            scanned_files += 1
            content = file_path.read_text(encoding="utf-8", errors="ignore")
            rel = file_path.relative_to(FORUM_ROOT)
            for label, pat in key_patterns + paywall_patterns:
                match = pat.search(content)
                if match:
                    findings.append(f"{rel}: matched {label} ({match.group(0)!r})")

    assert scanned_files >= 10, f"Expected >=10 frontend files scanned, got {scanned_files}"
    assert findings == [], f"Frontend security/policy violations: {findings}"


def test_backend_auth_service_argon2id_and_parameterized_sql(isolated_app_db: Path) -> None:
    """Verify auth_service hashes passwords with Argon2id ($argon2id$) and uses
    strictly parameterized SQL queries (zero string interpolation in execute calls).
    """
    auth_src_path = FORUM_ROOT / "backend" / "app" / "services" / "auth_service.py"
    source = auth_src_path.read_text(encoding="utf-8")
    tree = ast.parse(source)

    # AST audit: every conn.execute(...) first arg must be a constant string literal (no f-string, %, or +)
    execute_calls = 0
    for node in ast.walk(tree):
        if (
            isinstance(node, ast.Call)
            and isinstance(node.func, ast.Attribute)
            and node.func.attr == "execute"
        ):
            execute_calls += 1
            assert node.args, "execute() called without SQL query"
            sql_arg = node.args[0]
            assert isinstance(sql_arg, ast.Constant) and isinstance(sql_arg.value, str), (
                f"Non-constant SQL detected in auth_service.py line {node.lineno}: {ast.dump(sql_arg)}"
            )
            assert "?" in sql_arg.value, (
                f"Expected parameterized '?' placeholder in auth_service.py line {node.lineno}"
            )
    assert execute_calls >= 5, f"Expected >=5 parameterized SQL calls in auth_service.py, got {execute_calls}"

    # Runtime Argon2id verification against isolated DB
    profile, _token = auth_service.register(
        email="argon_audit@example.com",
        username="argon_auditor",
        password="AuditPassword!99",
    )
    conn = sqlite3.connect(str(isolated_app_db))
    try:
        row = conn.execute(
            "SELECT password_hash FROM users WHERE id = ?", (profile.id,)
        ).fetchone()
        assert row is not None
        pw_hash = str(row[0])
        assert pw_hash.startswith("$argon2id$"), f"Expected Argon2id hash, got {pw_hash[:20]!r}"
        assert "AuditPassword!99" not in pw_hash
    finally:
        conn.close()

    # Verify lookup API router AST contains zero HTTP 402 or user-facing 429 status codes
    lookup_route_src = (FORUM_ROOT / "backend" / "app" / "api" / "v1" / "lookup.py").read_text(
        encoding="utf-8"
    )
    lookup_tree = ast.parse(lookup_route_src)
    for node in ast.walk(lookup_tree):
        if isinstance(node, ast.Constant) and node.value in (402, 429):
            pytest.fail(f"Forbidden status code {node.value} found in lookup.py line {node.lineno}")
        if isinstance(node, ast.Attribute) and ("402" in node.attr or "429" in node.attr):
            pytest.fail(f"Forbidden status constant {node.attr} found in lookup.py line {node.lineno}")
