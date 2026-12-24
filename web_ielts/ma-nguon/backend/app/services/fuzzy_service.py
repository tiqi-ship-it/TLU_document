"""Fast <20ms local autocomplete & RapidFuzz typo-correction engine."""

from __future__ import annotations

import logging
import re
import sqlite3
import unicodedata
from collections import defaultdict
from pathlib import Path
from typing import Literal

from rapidfuzz import process
from rapidfuzz.distance import DamerauLevenshtein

from app.db.connections import dict_db
from app.models.schemas import SuggestionItem
from app.providers.base import normalize_headword

logger = logging.getLogger(__name__)

_FTS_SAFE_RE = re.compile(r"[^\w\s]", re.UNICODE)


def _strip_vi_diacritics(text: str) -> str:
    """Fold Vietnamese accents to ASCII for diacritic-tolerant VI->EN fuzzy suggestions."""
    replaced = text.replace("đ", "d").replace("Đ", "D")
    nfd = unicodedata.normalize("NFD", replaced)
    return "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn").lower()


def _next_prefix_bound(prefix: str) -> str:
    """Compute exclusive upper bound string for SQLite B-tree prefix range scan."""
    if not prefix:
        return "\uffff"
    return prefix[:-1] + chr(ord(prefix[-1]) + 1)


def _truncate_preview(text: str | None, max_len: int = 92) -> str | None:
    if not text:
        return None
    cleaned = " ".join(text.split())
    if len(cleaned) <= max_len:
        return cleaned
    return cleaned[: max_len - 1].rstrip(" ,;:-") + "…"


class FuzzyService:
    """In-memory RapidFuzz + SQLite FTS5/B-tree local autocomplete and spellcheck engine."""

    def __init__(self, db_path: Path | None = None) -> None:
        self.db_path = db_path
        self._loaded = False
        # Bucketed by language key: "en" (en-vi/en-en) and "vi" (vi-en)
        self._by_len: dict[str, dict[int, list[str]]] = {
            "en": defaultdict(list),
            "vi": defaultdict(list),
        }
        # Fast prefilter bucket: (bucket, is_single_word, first_char, length) -> list[norm]
        self._fast_buckets: dict[tuple[str, bool, str, int], list[str]] = defaultdict(list)
        # Word-shape length bucket: (bucket, is_single_word, length) -> list[norm]
        self._shape_by_len: dict[tuple[str, bool, int], list[str]] = defaultdict(list)
        # Maps headword_norm -> (entry_id, headword, entry_type)
        self._meta: dict[str, dict[str, tuple[int, str, str]]] = {
            "en": {},
            "vi": {},
        }
        # Diacritic-folded index for Vietnamese: folded -> original headword_norm
        self._vi_folded_by_len: dict[int, list[str]] = defaultdict(list)
        self._vi_folded_to_norms: dict[str, list[str]] = defaultdict(list)

    @property
    def total_indexed(self) -> int:
        return len(self._meta["en"]) + len(self._meta["vi"])

    def _bucket_for_lang(self, language_pair: str) -> str:
        return "vi" if language_pair == "vi-en" else "en"

    def load(self, db_path: Path | None = None) -> int:
        """Load all normalized headwords from dictionary.db into memory (~8MB for 160k rows)."""
        target_path = db_path or self.db_path
        self.db_path = target_path

        new_by_len: dict[str, dict[int, list[str]]] = {
            "en": defaultdict(list),
            "vi": defaultdict(list),
        }
        new_fast_buckets: dict[tuple[str, bool, str, int], list[str]] = defaultdict(list)
        new_shape_by_len: dict[tuple[str, bool, int], list[str]] = defaultdict(list)
        new_meta: dict[str, dict[str, tuple[int, str, str]]] = {"en": {}, "vi": {}}
        new_vi_folded_by_len: dict[int, list[str]] = defaultdict(list)
        new_vi_folded_map: dict[str, list[str]] = defaultdict(list)
        seen_vi_folded: set[str] = set()

        try:
            with dict_db(readonly=True, db_path=target_path) as conn:
                cursor = conn.execute(
                    """
                    SELECT id, headword, headword_norm, language_pair, entry_type
                    FROM entries
                    ORDER BY CASE language_pair WHEN 'en-vi' THEN 0 WHEN 'en-en' THEN 1 ELSE 2 END, id
                    """
                )
                for row in cursor:
                    bucket = self._bucket_for_lang(row["language_pair"])
                    norm = row["headword_norm"]
                    if not norm or norm in new_meta[bucket]:
                        continue
                    new_meta[bucket][norm] = (
                        int(row["id"]),
                        row["headword"],
                        row["entry_type"],
                    )
                    nlen = len(norm)
                    is_single = " " not in norm
                    new_by_len[bucket][nlen].append(norm)
                    new_shape_by_len[(bucket, is_single, nlen)].append(norm)
                    new_fast_buckets[(bucket, is_single, norm[0], nlen)].append(norm)

                    if bucket == "vi":
                        folded = _strip_vi_diacritics(norm)
                        if folded:
                            new_vi_folded_map[folded].append(norm)
                            if folded not in seen_vi_folded:
                                seen_vi_folded.add(folded)
                                new_vi_folded_by_len[len(folded)].append(folded)
        except sqlite3.Error as exc:
            logger.warning("FuzzyService failed to load from dictionary.db: %s", exc)
            self._loaded = False
            return 0

        self._by_len = new_by_len
        self._fast_buckets = new_fast_buckets
        self._shape_by_len = new_shape_by_len
        self._meta = new_meta
        self._vi_folded_by_len = new_vi_folded_by_len
        self._vi_folded_to_norms = new_vi_folded_map
        self._loaded = True
        total = self.total_indexed
        logger.info(
            "FuzzyService loaded %d headwords (%d EN, %d VI)",
            total,
            len(new_meta["en"]),
            len(new_meta["vi"]),
        )
        return total

    def ensure_loaded(self) -> None:
        if not self._loaded or self.total_indexed == 0:
            self.load(self.db_path)

    def add_entry(
        self,
        entry_id: int,
        headword: str,
        headword_norm: str,
        language_pair: str,
        entry_type: str = "word",
    ) -> None:
        """Incrementally register a newly cached external entry in memory."""
        bucket = self._bucket_for_lang(language_pair)
        if not headword_norm or headword_norm in self._meta[bucket]:
            return
        self._meta[bucket][headword_norm] = (entry_id, headword, entry_type)
        nlen = len(headword_norm)
        is_single = " " not in headword_norm
        self._by_len[bucket][nlen].append(headword_norm)
        self._shape_by_len[(bucket, is_single, nlen)].append(headword_norm)
        self._fast_buckets[(bucket, is_single, headword_norm[0], nlen)].append(headword_norm)
        if bucket == "vi":
            folded = _strip_vi_diacritics(headword_norm)
            if folded:
                if folded not in self._vi_folded_to_norms:
                    self._vi_folded_by_len[len(folded)].append(folded)
                self._vi_folded_to_norms[folded].append(headword_norm)

    def suggest(
        self,
        query: str,
        *,
        language_pair: str = "en-vi",
        limit: int = 10,
    ) -> list[SuggestionItem]:
        """Return fast exact + prefix + FTS5 + RapidFuzz suggestions with POS & meaning preview."""
        q_norm = normalize_headword(query)
        if not q_norm:
            return []
        limit = max(1, min(int(limit), 30))

        lang_filter = ("vi-en",) if language_pair == "vi-en" else ("en-vi", "en-en")
        candidates: list[tuple[int, str, str, Literal["exact", "prefix", "fuzzy"], float | None]] = []
        seen_norms: set[str] = set()

        try:
            with dict_db(readonly=True, db_path=self.db_path) as conn:
                placeholders = ",".join("?" for _ in lang_filter)

                # 1. Exact match
                exact_row = conn.execute(
                    f"""
                    SELECT id, headword, headword_norm, entry_type
                    FROM entries
                    WHERE headword_norm = ? AND language_pair IN ({placeholders})
                    ORDER BY CASE language_pair WHEN ? THEN 0 ELSE 1 END
                    LIMIT 1
                    """,
                    (q_norm, *lang_filter, language_pair),
                ).fetchone()
                if exact_row:
                    candidates.append(
                        (
                            int(exact_row["id"]),
                            exact_row["headword"],
                            exact_row["entry_type"],
                            "exact",
                            1.0,
                        )
                    )
                    seen_norms.add(exact_row["headword_norm"])

                # 2. Fast B-tree prefix scan
                remaining = limit - len(candidates)
                if remaining > 0:
                    upper = _next_prefix_bound(q_norm)
                    prefix_rows = conn.execute(
                        f"""
                        SELECT id, headword, headword_norm, entry_type
                        FROM entries
                        WHERE language_pair IN ({placeholders})
                          AND headword_norm >= ?
                          AND headword_norm < ?
                        ORDER BY word_count ASC, length(headword_norm) ASC,
                                 COALESCE(frequency_rank, 999999) ASC, headword_norm ASC
                        LIMIT ?
                        """,
                        (*lang_filter, q_norm, upper, remaining + 6),
                    ).fetchall()
                    for row in prefix_rows:
                        if row["headword_norm"] in seen_norms:
                            continue
                        seen_norms.add(row["headword_norm"])
                        candidates.append(
                            (
                                int(row["id"]),
                                row["headword"],
                                row["entry_type"],
                                "prefix",
                                0.95,
                            )
                        )
                        if len(candidates) >= limit:
                            break

                # 3. FTS5 multi-word token prefix match (finds phrases containing token)
                remaining = limit - len(candidates)
                if remaining > 0 and len(q_norm) >= 2:
                    fts_query = self._build_fts_prefix_query(q_norm)
                    if fts_query:
                        try:
                            fts_rows = conn.execute(
                                f"""
                                SELECT e.id, e.headword, e.headword_norm, e.entry_type
                                FROM entries_fts f
                                JOIN entries e ON e.id = f.rowid
                                WHERE entries_fts MATCH ?
                                  AND e.language_pair IN ({placeholders})
                                ORDER BY e.word_count ASC, length(e.headword_norm) ASC
                                LIMIT ?
                                """,
                                (fts_query, *lang_filter, remaining + 6),
                            ).fetchall()
                            for row in fts_rows:
                                if row["headword_norm"] in seen_norms:
                                    continue
                                seen_norms.add(row["headword_norm"])
                                candidates.append(
                                    (
                                        int(row["id"]),
                                        row["headword"],
                                        row["entry_type"],
                                        "prefix",
                                        0.9,
                                    )
                                )
                                if len(candidates) >= limit:
                                    break
                        except sqlite3.Error:
                            pass
        except sqlite3.Error as exc:
            logger.debug("SQLite suggest error: %s", exc)

        # 4. Local RapidFuzz typo correction when exact/prefix results don't fill limit
        remaining = limit - len(candidates)
        if remaining > 0 and len(q_norm) >= 2:
            fuzzy_hits = self._fuzzy_raw_candidates(
                q_norm, language_pair=language_pair, limit=remaining + 4
            )
            for entry_id, headword, norm, entry_type, score in fuzzy_hits:
                if norm in seen_norms:
                    continue
                seen_norms.add(norm)
                candidates.append((entry_id, headword, entry_type, "fuzzy", score))
                if len(candidates) >= limit:
                    break

        return self._attach_previews(candidates, language_pair=language_pair)

    def fuzzy_match(
        self,
        query: str,
        *,
        language_pair: str = "en-vi",
        limit: int = 8,
    ) -> list[SuggestionItem]:
        """Return ranked RapidFuzz Damerau-Levenshtein typo suggestions (<20ms local)."""
        q_norm = normalize_headword(query)
        if not q_norm:
            return []
        raw = self._fuzzy_raw_candidates(q_norm, language_pair=language_pair, limit=limit)
        candidates: list[
            tuple[int, str, str, Literal["exact", "prefix", "fuzzy"], float | None]
        ] = [
            (entry_id, headword, entry_type, "fuzzy", score)
            for entry_id, headword, _norm, entry_type, score in raw
        ]
        return self._attach_previews(candidates, language_pair=language_pair)

    def _fuzzy_raw_candidates(
        self,
        q_norm: str,
        *,
        language_pair: str = "en-vi",
        limit: int = 8,
    ) -> list[tuple[int, str, str, str, float]]:
        self.ensure_loaded()
        bucket = self._bucket_for_lang(language_pair)
        meta = self._meta[bucket]
        if not meta:
            return []

        q_len = len(q_norm)
        is_single = " " not in q_norm
        max_delta = 1 if q_len <= 3 else 2
        cutoff = 0.62 if q_len <= 4 else (0.70 if q_len <= 7 else 0.74)
        results: list[tuple[int, str, str, str, float]] = []
        seen: set[str] = set()

        # 0. For VI->EN, exact diacritic-folded match ranks #1 instantaneously (<1ms)
        if bucket == "vi":
            q_folded = _strip_vi_diacritics(q_norm)
            if q_folded:
                for orig_norm in self._vi_folded_to_norms.get(q_folded, ()):
                    if orig_norm == q_norm or orig_norm in seen:
                        continue
                    seen.add(orig_norm)
                    entry_id, headword, entry_type = meta[orig_norm]
                    results.append((entry_id, headword, orig_norm, entry_type, 0.995))

        # 1. Fast first-letter + word-shape + length bucket (<8ms even on 235k entries!)
        fast_pool: list[str] = []
        first_ch = q_norm[0]
        for length in range(max(1, q_len - max_delta), q_len + max_delta + 1):
            fast_pool.extend(
                self._fast_buckets.get((bucket, is_single, first_ch, length), ())
            )

        if fast_pool:
            matches = process.extract(
                q_norm,
                fast_pool,
                scorer=DamerauLevenshtein.normalized_similarity,
                limit=limit * 2,
                score_cutoff=cutoff,
            )
            for norm, score, _idx in matches:
                if norm == q_norm or norm in seen:
                    continue
                seen.add(norm)
                entry_id, headword, entry_type = meta[norm]
                adj_score = min(0.999, float(score) + 0.02)
                results.append((entry_id, headword, norm, entry_type, adj_score))

        # 2. Broader fallback (handles first-letter typos) ONLY if fast bucket found no strong hit
        strong_hits = sum(1 for r in results if r[4] >= 0.80)
        if strong_hits == 0 and len(results) < limit:
            broad_pool: list[str] = []
            for length in range(max(1, q_len - max_delta), q_len + max_delta + 1):
                broad_pool.extend(
                    self._shape_by_len.get((bucket, is_single, length), ())
                )
            if broad_pool:
                matches = process.extract(
                    q_norm,
                    broad_pool,
                    scorer=DamerauLevenshtein.normalized_similarity,
                    limit=limit * 2,
                    score_cutoff=cutoff,
                )
                for norm, score, _idx in matches:
                    if norm == q_norm or norm in seen:
                        continue
                    seen.add(norm)
                    entry_id, headword, entry_type = meta[norm]
                    results.append((entry_id, headword, norm, entry_type, float(score)))

        # 3. For VI->EN, fuzzy match on diacritic-folded forms if still below limit
        if bucket == "vi" and len(results) < limit:
            q_folded = _strip_vi_diacritics(q_norm)
            if q_folded:
                f_len = len(q_folded)
                f_pool: list[str] = []
                for length in range(max(1, f_len - max_delta), f_len + max_delta + 1):
                    f_pool.extend(self._vi_folded_by_len.get(length, ()))
                if f_pool:
                    f_matches = process.extract(
                        q_folded,
                        f_pool,
                        scorer=DamerauLevenshtein.normalized_similarity,
                        limit=limit,
                        score_cutoff=0.74,
                    )
                    for folded_hit, score, _idx in f_matches:
                        for orig_norm in self._vi_folded_to_norms.get(folded_hit, ()):
                            if orig_norm == q_norm or orig_norm in seen:
                                continue
                            seen.add(orig_norm)
                            entry_id, headword, entry_type = meta[orig_norm]
                            results.append(
                                (entry_id, headword, orig_norm, entry_type, round(float(score), 4))
                            )

        results.sort(key=lambda item: (-item[4], len(item[2]), item[2]))
        return results[:limit]

    def _build_fts_prefix_query(self, q_norm: str) -> str:
        cleaned = _FTS_SAFE_RE.sub(" ", q_norm).strip()
        tokens = [tok for tok in cleaned.split() if len(tok) >= 2]
        if not tokens:
            return ""
        # Match every token as a prefix safely quoted for FTS5
        parts = [f'"{tok}"*' for tok in tokens[:4]]
        return " AND ".join(parts)

    def _attach_previews(
        self,
        candidates: list[
            tuple[int, str, str, Literal["exact", "prefix", "fuzzy"], float | None]
        ],
        *,
        language_pair: str,
    ) -> list[SuggestionItem]:
        if not candidates:
            return []
        entry_ids = [c[0] for c in candidates]
        previews: dict[int, tuple[str | None, str | None]] = {}

        try:
            with dict_db(readonly=True, db_path=self.db_path) as conn:
                placeholders = ",".join("?" for _ in entry_ids)
                rows = conn.execute(
                    f"""
                    SELECT entry_id, pos, meaning_vi, definition_en
                    FROM senses
                    WHERE entry_id IN ({placeholders})
                    ORDER BY entry_id,
                             CASE WHEN meaning_vi IS NOT NULL AND meaning_vi != '' THEN 0 ELSE 1 END,
                             sense_order ASC, id ASC
                    """,
                    entry_ids,
                ).fetchall()
                for row in rows:
                    eid = int(row["entry_id"])
                    if eid in previews:
                        # If we already have a preview without preferred meaning, upgrade it
                        existing_pos, existing_text = previews[eid]
                        if language_pair == "en-en" and not existing_text and row["definition_en"]:
                            previews[eid] = (existing_pos or row["pos"], row["definition_en"])
                        continue
                    if language_pair == "en-en":
                        text = row["definition_en"] or row["meaning_vi"]
                    else:
                        text = row["meaning_vi"] or row["definition_en"]
                    previews[eid] = (row["pos"], text)
        except sqlite3.Error as exc:
            logger.debug("Preview enrichment query failed: %s", exc)

        items: list[SuggestionItem] = []
        for entry_id, headword, entry_type, match_type, score in candidates:
            pos, text = previews.get(entry_id, (None, None))
            items.append(
                SuggestionItem(
                    word=headword,
                    entry_type=entry_type,
                    pos=pos,
                    meaning_preview=_truncate_preview(text),
                    match_type=match_type,
                    score=round(score, 4) if score is not None else None,
                )
            )
        return items
