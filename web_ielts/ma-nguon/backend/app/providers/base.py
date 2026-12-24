"""Shared resilience primitives: token bucket, circuit breaker, and SQLite provider cache."""

from __future__ import annotations

import asyncio
import json
import logging
import re
import sqlite3
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import httpx

from app.config import settings
from app.db.connections import dict_db

logger = logging.getLogger(__name__)

_WHITESPACE_RE = re.compile(r"\s+")
_POS_MAP: dict[str, str] = {
    "n": "noun",
    "noun": "noun",
    "proper noun": "noun",
    "v": "verb",
    "verb": "verb",
    "transitive verb": "verb",
    "intransitive verb": "verb",
    "auxiliary verb": "verb",
    "a": "adjective",
    "s": "adjective",
    "adj": "adjective",
    "adjective": "adjective",
    "r": "adverb",
    "adv": "adverb",
    "adverb": "adverb",
    "pron": "pronoun",
    "pronoun": "pronoun",
    "prep": "preposition",
    "preposition": "preposition",
    "conj": "conjunction",
    "conjunction": "conjunction",
    "interj": "interjection",
    "intj": "interjection",
    "interjection": "interjection",
    "exclamation": "interjection",
    "det": "determiner",
    "determiner": "determiner",
    "article": "determiner",
    "phrasal verb": "phrasal_verb",
    "phrasal_verb": "phrasal_verb",
    "idiom": "idiom",
    "proverb": "idiom",
    "phrase": "phrase",
    "expression": "phrase",
    "numeral": "determiner",
    "number": "determiner",
    "contraction": "phrase",
    "abbreviation": "noun",
}


def normalize_headword(text: str) -> str:
    """Normalize a dictionary query/headword consistently across services."""
    cleaned = text.replace("\u2019", "'").replace("\u2018", "'").replace("\u2013", "-")
    cleaned = _WHITESPACE_RE.sub(" ", cleaned.strip())
    return cleaned.lower()


def canonical_pos(raw_pos: str | None) -> str:
    """Map raw external/dataset POS strings into canonical LexiLibre POS tags."""
    if not raw_pos:
        return "phrase"
    key = _WHITESPACE_RE.sub(" ", raw_pos.strip().lower().replace("_", " "))
    if key in _POS_MAP:
        return _POS_MAP[key]
    for prefix, mapped in (
        ("phrasal", "phrasal_verb"),
        ("idiom", "idiom"),
        ("noun", "noun"),
        ("verb", "verb"),
        ("adj", "adjective"),
        ("adv", "adverb"),
        ("prep", "preposition"),
        ("conj", "conjunction"),
        ("pron", "pronoun"),
        ("interj", "interjection"),
        ("det", "determiner"),
    ):
        if prefix in key:
            return mapped
    return "phrase"


class TokenBucket:
    """Outbound per-provider async pacer to respect upstream API rate limits."""

    def __init__(self, min_interval_sec: float = 0.2) -> None:
        self.min_interval_sec = max(0.0, float(min_interval_sec))
        self._last_ts: float = 0.0
        self._lock: asyncio.Lock | None = None

    def _get_lock(self) -> asyncio.Lock:
        if self._lock is None:
            self._lock = asyncio.Lock()
        return self._lock

    async def acquire(self) -> None:
        if self.min_interval_sec <= 0:
            return
        async with self._get_lock():
            now = time.monotonic()
            wait = self._last_ts + self.min_interval_sec - now
            if wait > 0:
                await asyncio.sleep(wait)
            self._last_ts = time.monotonic()


class CircuitBreaker:
    """Per-provider circuit breaker opening on 429 or repeated failures."""

    def __init__(self, cooldown_sec: float = 60.0, failure_threshold: int = 3) -> None:
        self.cooldown_sec = cooldown_sec
        self.failure_threshold = failure_threshold
        self._failures = 0
        self._open_until = 0.0

    def is_open(self) -> bool:
        now = time.monotonic()
        if self._open_until > now:
            return True
        if self._open_until > 0 and now >= self._open_until:
            self._open_until = 0.0
            self._failures = 0
        return False

    def record_success(self) -> None:
        self._failures = 0
        self._open_until = 0.0

    def record_failure(self, status_code: int | None = None) -> None:
        if status_code == 429:
            self._open_until = time.monotonic() + self.cooldown_sec
            self._failures = self.failure_threshold
            return
        self._failures += 1
        if self._failures >= self.failure_threshold:
            self._open_until = time.monotonic() + self.cooldown_sec

    def reset(self) -> None:
        self._failures = 0
        self._open_until = 0.0


class ProviderCache:
    """SQLite-backed cache reading and writing dictionary.db's provider_cache table."""

    def __init__(self, db_path: Path | None = None) -> None:
        self.db_path = db_path

    def get(self, cache_key: str) -> dict[str, Any] | None:
        try:
            with dict_db(readonly=True, db_path=self.db_path) as conn:
                row = conn.execute(
                    """
                    SELECT status, payload_json, expires_at
                    FROM provider_cache
                    WHERE cache_key = ?
                      AND (expires_at IS NULL OR expires_at > datetime('now'))
                    """,
                    (cache_key,),
                ).fetchone()
                if not row:
                    return None
                payload = None
                if row["payload_json"]:
                    try:
                        payload = json.loads(row["payload_json"])
                    except json.JSONDecodeError:
                        payload = None
                return {
                    "status": row["status"],
                    "payload": payload,
                    "expires_at": row["expires_at"],
                }
        except sqlite3.Error as exc:
            logger.debug("provider_cache get failed for %s: %s", cache_key, exc)
            return None

    def set(
        self,
        cache_key: str,
        provider: str,
        status: str,
        payload: Any = None,
        ttl_days: int | None = None,
    ) -> None:
        expires_at: str | None = None
        if ttl_days is not None:
            dt = datetime.now(timezone.utc) + timedelta(days=ttl_days)
            expires_at = dt.strftime("%Y-%m-%d %H:%M:%S")
        payload_json = (
            json.dumps(payload, ensure_ascii=False) if payload is not None else None
        )
        try:
            with dict_db(readonly=False, db_path=self.db_path) as conn:
                conn.execute(
                    """
                    INSERT INTO provider_cache (cache_key, provider, status, payload_json, fetched_at, expires_at)
                    VALUES (?, ?, ?, ?, datetime('now'), ?)
                    ON CONFLICT(cache_key) DO UPDATE SET
                        provider = excluded.provider,
                        status = excluded.status,
                        payload_json = excluded.payload_json,
                        fetched_at = datetime('now'),
                        expires_at = excluded.expires_at
                    """,
                    (cache_key, provider, status, payload_json, expires_at),
                )
        except sqlite3.Error as exc:
            logger.warning("provider_cache set failed for %s: %s", cache_key, exc)


class BaseExternalProvider:
    """Base HTTP client with token bucket pacing, circuit breaking, and cache access."""

    provider_name: str = "generic"

    def __init__(
        self,
        *,
        min_interval_sec: float = 0.2,
        cooldown_sec: float = 60.0,
        db_path: Path | None = None,
    ) -> None:
        self.bucket = TokenBucket(min_interval_sec=min_interval_sec)
        self.breaker = CircuitBreaker(cooldown_sec=cooldown_sec)
        self.cache = ProviderCache(db_path=db_path)
        self.db_path = db_path

    def is_available(self) -> bool:
        return bool(settings.EXTERNAL_FALLBACK_ENABLED) and not self.breaker.is_open()

    def _default_headers(self) -> dict[str, str]:
        return {
            "User-Agent": settings.WIKIMEDIA_USER_AGENT,
            "Accept": "application/json",
        }

    async def request_json(
        self,
        url: str,
        *,
        params: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
        timeout: float | None = None,
    ) -> tuple[int, Any | None]:
        if not self.is_available():
            return 0, None

        await self.bucket.acquire()
        req_headers = self._default_headers()
        if headers:
            req_headers.update(headers)
        req_timeout = timeout if timeout is not None else settings.PROVIDER_TIMEOUT_SEC

        try:
            async with httpx.AsyncClient(
                timeout=req_timeout,
                follow_redirects=True,
            ) as client:
                resp = await client.get(url, params=params, headers=req_headers)
        except (httpx.HTTPError, asyncio.TimeoutError, OSError) as exc:
            logger.debug("[%s] HTTP request error for %s: %s", self.provider_name, url, exc)
            self.breaker.record_failure()
            return 0, None

        if resp.status_code == 200:
            self.breaker.record_success()
            try:
                return 200, resp.json()
            except ValueError:
                return 200, None
        if resp.status_code == 404:
            self.breaker.record_success()
            return 404, None
        if resp.status_code == 429 or resp.status_code >= 500:
            logger.warning(
                "[%s] upstream HTTP %s for %s; tripping/incrementing circuit breaker",
                self.provider_name,
                resp.status_code,
                url,
            )
            self.breaker.record_failure(status_code=resp.status_code)
            return resp.status_code, None

        return resp.status_code, None

    async def verify_media_url(
        self,
        url: str,
        *,
        timeout: float | None = None,
    ) -> tuple[bool, str | None]:
        """Verify that a media URL returns HTTP 200 or 206 before storing it."""
        if not url or not self.is_available():
            return False, None
        req_timeout = timeout if timeout is not None else min(settings.PROVIDER_TIMEOUT_SEC, 3.0)
        headers = {
            "User-Agent": settings.WIKIMEDIA_USER_AGENT,
            "Range": "bytes=0-63",
        }
        try:
            async with httpx.AsyncClient(
                timeout=req_timeout,
                follow_redirects=True,
            ) as client:
                resp = await client.head(url, headers={"User-Agent": settings.WIKIMEDIA_USER_AGENT})
                if resp.status_code in (200, 206):
                    return True, resp.headers.get("content-type")
                # Some servers reject HEAD; fall back to lightweight 64-byte Range GET
                resp = await client.get(url, headers=headers)
                if resp.status_code in (200, 206):
                    return True, resp.headers.get("content-type")
                return False, None
        except (httpx.HTTPError, asyncio.TimeoutError, OSError):
            return False, None
