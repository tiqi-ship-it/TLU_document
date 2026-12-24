"""Datamuse API provider for statistical collocations, synonyms, and antonyms (cache-once)."""

from __future__ import annotations

import asyncio
import logging
import sqlite3
from pathlib import Path
from typing import Any

from app.db.connections import dict_db
from app.providers.base import BaseExternalProvider, normalize_headword

logger = logging.getLogger(__name__)

_STOP_FOLLOWERS = {
    "the",
    "a",
    "an",
    "of",
    "to",
    "in",
    "is",
    "are",
    "was",
    "were",
    "be",
    "been",
    "and",
    "or",
    "that",
    "this",
    "it",
    "as",
    "at",
    "by",
    "for",
    "from",
    "with",
    "on",
    "not",
    "but",
    "he",
    "she",
    "they",
    "we",
    "you",
    "i",
    "his",
    "her",
    "their",
    "our",
    "my",
    "its",
    "has",
    "have",
    "had",
    "will",
    "would",
    "can",
    "could",
    "should",
    "may",
    "might",
    "s",
    "t",
    "d",
    "m",
    "ll",
    "ve",
    "re",
}


class DatamuseProvider(BaseExternalProvider):
    """Fetches statistical collocations and secondary synonyms/antonyms from Datamuse API."""

    provider_name = "datamuse_api"
    BASE_URL = "https://api.datamuse.com/words"

    def __init__(self, db_path: Path | None = None) -> None:
        super().__init__(min_interval_sec=0.1, cooldown_sec=60.0, db_path=db_path)

    async def fetch_collocations(
        self,
        word: str,
        *,
        entry_id: int | None = None,
        limit: int = 15,
        timeout: float = 1.5,
    ) -> list[dict[str, Any]]:
        norm = normalize_headword(word)
        if not norm or len(norm) > 60:
            return []

        cache_key = f"datamuse:colloc:{norm}"
        cached = self.cache.get(cache_key)
        if cached is not None:
            if cached["status"] == "hit" and isinstance(cached["payload"], list):
                items = cached["payload"][:limit]
                if entry_id is not None and items:
                    self._persist_relations(entry_id, "collocation", items)
                return items
            return []

        if not self.is_available():
            return []

        # Query adj+noun (rel_jjb), noun+adj (rel_jja), and frequent followers (rel_bga) in parallel
        results = await asyncio.gather(
            self.request_json(
                self.BASE_URL, params={"rel_jjb": norm, "max": 8}, timeout=timeout
            ),
            self.request_json(
                self.BASE_URL, params={"rel_jja": norm, "max": 8}, timeout=timeout
            ),
            self.request_json(
                self.BASE_URL, params={"rel_bga": norm, "max": 10}, timeout=timeout
            ),
            return_exceptions=True,
        )

        collocations: list[dict[str, Any]] = []
        seen: set[str] = set()
        any_http_ok = False

        # 1. rel_jjb: adjectives often describing this noun -> "<adj> <word>"
        if not isinstance(results[0], Exception):
            st, data = results[0]
            if st == 200 and isinstance(data, list):
                any_http_ok = True
                for item in data:
                    w = str(item.get("word") or "").strip()
                    if not w or w.lower() == norm or len(w) <= 2 or w.lower() in _STOP_FOLLOWERS:
                        continue
                    phrase = f"{w} {norm}"
                    if phrase.lower() not in seen:
                        seen.add(phrase.lower())
                        collocations.append(
                            {
                                "word": phrase,
                                "phrase": phrase,
                                "score": float(item.get("score") or 1.0),
                                "source": self.provider_name,
                            }
                        )

        # 2. rel_jja: nouns often modified by this adjective -> "<word> <noun>"
        if not isinstance(results[1], Exception):
            st, data = results[1]
            if st == 200 and isinstance(data, list):
                any_http_ok = True
                for item in data:
                    w = str(item.get("word") or "").strip()
                    if not w or w.lower() == norm or len(w) <= 2 or w.lower() in _STOP_FOLLOWERS:
                        continue
                    phrase = f"{norm} {w}"
                    if phrase.lower() not in seen:
                        seen.add(phrase.lower())
                        collocations.append(
                            {
                                "word": phrase,
                                "phrase": phrase,
                                "score": float(item.get("score") or 1.0),
                                "source": self.provider_name,
                            }
                        )

        # 3. rel_bga: frequent immediate followers -> "<word> <follower>"
        if not isinstance(results[2], Exception):
            st, data = results[2]
            if st == 200 and isinstance(data, list):
                any_http_ok = True
                for item in data:
                    w = str(item.get("word") or "").strip()
                    wl = w.lower()
                    if (
                        not w
                        or wl == norm
                        or len(w) <= 2
                        or wl in _STOP_FOLLOWERS
                        or not any(ch.isalpha() for ch in w)
                    ):
                        continue
                    phrase = f"{norm} {w}"
                    if phrase.lower() not in seen:
                        seen.add(phrase.lower())
                        collocations.append(
                            {
                                "word": phrase,
                                "phrase": phrase,
                                "score": float(item.get("score") or 1.0) * 0.8,
                                "source": self.provider_name,
                            }
                        )

        collocations.sort(key=lambda x: x["score"], reverse=True)
        collocations = collocations[:20]

        if collocations:
            self.cache.set(cache_key, self.provider_name, "hit", collocations, ttl_days=None)
            if entry_id is not None:
                self._persist_relations(entry_id, "collocation", collocations)
        elif any_http_ok:
            self.cache.set(cache_key, self.provider_name, "not_found", [], ttl_days=7)

        return collocations[:limit]

    async def fetch_relations(
        self,
        word: str,
        relation: str,
        *,
        entry_id: int | None = None,
        limit: int = 20,
        timeout: float = 1.5,
    ) -> list[dict[str, Any]]:
        """Fetch secondary synonyms ('synonym') or antonyms ('antonym') from Datamuse."""
        norm = normalize_headword(word)
        if not norm:
            return []

        param_key = "rel_syn" if relation == "synonym" else "rel_ant"
        cache_key = f"datamuse:{relation}:{norm}"
        cached = self.cache.get(cache_key)
        if cached is not None:
            if cached["status"] == "hit" and isinstance(cached["payload"], list):
                return cached["payload"][:limit]
            return []

        if not self.is_available():
            return []

        st, data = await self.request_json(
            self.BASE_URL, params={param_key: norm, "max": max(limit, 20)}, timeout=timeout
        )
        if st != 200 or not isinstance(data, list):
            return []

        items: list[dict[str, Any]] = []
        seen: set[str] = set()
        for row in data:
            w = str(row.get("word") or "").strip()
            wl = w.lower()
            if not w or wl == norm or wl in seen:
                continue
            seen.add(wl)
            items.append(
                {
                    "word": w,
                    "score": float(row.get("score") or 1.0),
                    "source": self.provider_name,
                }
            )

        if items:
            self.cache.set(cache_key, self.provider_name, "hit", items, ttl_days=None)
            if entry_id is not None:
                self._persist_relations(entry_id, relation, items)
        else:
            self.cache.set(cache_key, self.provider_name, "not_found", [], ttl_days=7)

        return items[:limit]

    def _persist_relations(
        self,
        entry_id: int,
        relation_type: str,
        items: list[dict[str, Any]],
    ) -> None:
        try:
            with dict_db(readonly=False, db_path=self.db_path) as conn:
                conn.executemany(
                    """
                    INSERT OR IGNORE INTO relations (
                        entry_id, relation_type, target_word, score, source
                    ) VALUES (?, ?, ?, ?, ?)
                    """,
                    [
                        (
                            entry_id,
                            relation_type,
                            item["word"],
                            float(item.get("score") or 1.0),
                            self.provider_name,
                        )
                        for item in items
                    ],
                )
        except sqlite3.Error as exc:
            logger.debug("Datamuse persist relations error: %s", exc)
