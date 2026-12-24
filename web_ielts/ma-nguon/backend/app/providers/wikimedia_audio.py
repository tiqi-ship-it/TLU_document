"""Verified Wikimedia Commons UK/US human audio resolver with local DB caching."""

from __future__ import annotations

import logging
import sqlite3
from pathlib import Path
from typing import Any

from app.db.connections import dict_db
from app.providers.base import BaseExternalProvider, normalize_headword

logger = logging.getLogger(__name__)


class WikimediaAudioProvider(BaseExternalProvider):
    """Resolves verified Wikimedia Commons / Lingua Libre UK & US audio URLs.

    Every resolved URL is verified via HTTP 200/206 before being cached in
    dictionary.db (`pronunciations` + `provider_cache`). Always provides
    `fallback_tts_lang` (`en-GB` or `en-US`) for guaranteed zero-limit playback.
    """

    provider_name = "wikimedia_audio"
    API_URL = "https://commons.wikimedia.org/w/api.php"

    def __init__(self, db_path: Path | None = None) -> None:
        super().__init__(min_interval_sec=1.5, cooldown_sec=60.0, db_path=db_path)

    async def resolve(self, word: str, accent: str = "us") -> dict[str, Any]:
        acc = "uk" if accent.lower() in ("uk", "gb", "en-gb", "british") else "us"
        tts_lang = "en-GB" if acc == "uk" else "en-US"
        norm = normalize_headword(word)

        base_fallback = {
            "word": word.strip(),
            "accent": acc,
            "audio_url": None,
            "mime": None,
            "source": "browser_tts",
            "fallback_tts_lang": tts_lang,
            "verified": False,
        }
        if not norm:
            return base_fallback

        # 1. Check local pronunciations table for an already-verified audio URL
        local_audio = self._lookup_local_audio(norm, acc)
        if local_audio:
            url_str = str(local_audio["audio_url"])
            src = (
                "wikimedia_commons"
                if "wikimedia.org" in url_str.lower()
                else (local_audio["source"] or "wikimedia_commons")
            )
            return {
                "word": word.strip(),
                "accent": acc,
                "audio_url": url_str,
                "mime": local_audio["audio_mime"] or "audio/ogg",
                "source": src,
                "fallback_tts_lang": tts_lang,
                "verified": True,
            }

        # 2. Check provider_cache (positive hit or 7-day negative cache)
        cache_key = f"wikimedia:audio:{norm}:{acc}"
        cached = self.cache.get(cache_key)
        if cached is not None:
            if cached["status"] == "hit" and isinstance(cached["payload"], dict):
                payload = cached["payload"]
                return {
                    "word": word.strip(),
                    "accent": acc,
                    "audio_url": payload.get("audio_url"),
                    "mime": payload.get("mime"),
                    "source": payload.get("source", "wikimedia_commons"),
                    "fallback_tts_lang": tts_lang,
                    "verified": bool(payload.get("audio_url")),
                }
            return base_fallback

        # Single words and short phrases only for Wikimedia file naming
        if not self.is_available() or len(norm) > 60:
            return base_fallback

        # 3. Query Wikimedia Commons API for canonical En-uk/En-us filenames
        slug_lower = norm.replace(" ", "_")
        slug_cap = slug_lower[:1].upper() + slug_lower[1:] if slug_lower else slug_lower
        prefix = "En-uk-" if acc == "uk" else "En-us-"
        candidate_titles = [
            f"File:{prefix}{slug_lower}.ogg",
            f"File:{prefix}{slug_lower}.oga",
            f"File:{prefix}{slug_cap}.ogg",
            f"File:{prefix}{slug_lower}.wav",
        ]

        ok_titles, found = await self._query_titles(candidate_titles)
        any_http_ok = ok_titles
        any_upstream_error = not ok_titles

        # 4. If not found via canonical names, try Lingua Libre search on Commons (single word)
        if not found and " " not in norm and self.is_available():
            ok_ll, found = await self._search_lingua_libre(norm, acc)
            any_http_ok = any_http_ok or ok_ll
            if not ok_ll:
                any_upstream_error = True

        if found:
            audio_url = found["url"]
            mime = found.get("mime") or "audio/ogg"
            ok, content_type = await self.verify_media_url(audio_url)
            if ok:
                final_mime = (content_type or mime).split(";")[0].strip()
                payload = {
                    "audio_url": audio_url,
                    "mime": final_mime,
                    "source": "wikimedia_commons",
                }
                self.cache.set(cache_key, self.provider_name, "hit", payload, ttl_days=None)
                self._persist_audio_to_pronunciations(norm, acc, audio_url, final_mime)
                return {
                    "word": word.strip(),
                    "accent": acc,
                    "audio_url": audio_url,
                    "mime": final_mime,
                    "source": "wikimedia_commons",
                    "fallback_tts_lang": tts_lang,
                    "verified": True,
                }
            # Media verification failed transiently or URL unavailable; do not poison negative cache
            return base_fallback

        # Negative-cache misses for 7 days ONLY when Wikimedia genuinely responded HTTP 200
        # with no matching file (NEVER on ConnectError, HTTP 429, HTTP 5xx, or open circuit breaker)
        if any_http_ok and not any_upstream_error:
            self.cache.set(cache_key, self.provider_name, "not_found", None, ttl_days=7)
        return base_fallback

    async def _query_titles(
        self, titles: list[str]
    ) -> tuple[bool, dict[str, str] | None]:
        st, data = await self.request_json(
            self.API_URL,
            params={
                "action": "query",
                "titles": "|".join(titles),
                "prop": "imageinfo",
                "iiprop": "url|mime|size",
                "format": "json",
            },
        )
        if st != 200 or not isinstance(data, dict):
            return False, None
        pages = (data.get("query") or {}).get("pages") or {}
        for page in pages.values():
            if not isinstance(page, dict) or page.get("missing") is not None:
                continue
            infos = page.get("imageinfo") or []
            if not infos:
                continue
            info = infos[0]
            url = info.get("url")
            mime = str(info.get("mime") or "")
            if url and (mime.startswith("audio/") or url.endswith((".ogg", ".wav", ".mp3"))):
                return True, {"url": str(url), "mime": mime or "audio/ogg"}
        return True, None

    async def _search_lingua_libre(
        self, norm: str, accent: str
    ) -> tuple[bool, dict[str, str] | None]:
        # Search Wikimedia Commons File namespace (ns=6) for Lingua Libre English recordings
        st, data = await self.request_json(
            self.API_URL,
            params={
                "action": "query",
                "list": "search",
                "srnamespace": "6",
                "srsearch": f'intitle:"LL-Q1860 (eng)" intitle:"-{norm}.wav"',
                "srlimit": "5",
                "format": "json",
            },
        )
        if st != 200 or not isinstance(data, dict):
            return False, None
        hits = (data.get("query") or {}).get("search") or []
        candidate_titles = [
            str(h.get("title"))
            for h in hits
            if isinstance(h, dict)
            and str(h.get("title") or "").lower().endswith(f"-{norm}.wav")
        ]
        if not candidate_titles:
            return True, None
        return await self._query_titles(candidate_titles[:3])

    def _lookup_local_audio(self, norm: str, accent: str) -> dict[str, Any] | None:
        try:
            with dict_db(readonly=True, db_path=self.db_path) as conn:
                row = conn.execute(
                    """
                    SELECT p.audio_url, p.audio_mime, p.source
                    FROM pronunciations p
                    JOIN entries e ON e.id = p.entry_id
                    WHERE e.headword_norm = ?
                      AND p.accent = ?
                      AND p.audio_url IS NOT NULL
                      AND p.audio_url != ''
                    LIMIT 1
                    """,
                    (norm, accent),
                ).fetchone()
                return dict(row) if row else None
        except sqlite3.Error:
            return None

    def _persist_audio_to_pronunciations(
        self, norm: str, accent: str, audio_url: str, mime: str
    ) -> None:
        try:
            with dict_db(readonly=False, db_path=self.db_path) as conn:
                entry = conn.execute(
                    """
                    SELECT id FROM entries
                    WHERE headword_norm = ? AND language_pair IN ('en-vi', 'en-en')
                    ORDER BY CASE language_pair WHEN 'en-vi' THEN 0 ELSE 1 END
                    LIMIT 1
                    """,
                    (norm,),
                ).fetchone()
                if not entry:
                    return
                entry_id = entry["id"]
                existing = conn.execute(
                    """
                    SELECT id FROM pronunciations
                    WHERE entry_id = ? AND accent = ?
                    LIMIT 1
                    """,
                    (entry_id, accent),
                ).fetchone()
                if existing:
                    conn.execute(
                        """
                        UPDATE pronunciations
                        SET audio_url = ?, audio_mime = ?, audio_verified_at = datetime('now')
                        WHERE id = ?
                        """,
                        (audio_url, mime, existing["id"]),
                    )
                else:
                    conn.execute(
                        """
                        INSERT OR IGNORE INTO pronunciations (
                            entry_id, accent, ipa, audio_url, audio_mime, audio_verified_at, source
                        ) VALUES (?, ?, NULL, ?, ?, datetime('now'), 'wikimedia_commons')
                        """,
                        (entry_id, accent, audio_url, mime),
                    )
        except sqlite3.Error as exc:
            logger.debug("Failed to cache Wikimedia audio in pronunciations: %s", exc)
