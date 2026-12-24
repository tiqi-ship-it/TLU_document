"""Core local-first DictionaryService implementing all 9 mandatory LexiLibre methods.

PERMANENT UNLIMITED POLICY INVARIANT:
- Zero quotas, zero credits, zero daily/monthly limits, zero login gates.
- Always queries local SQLite dictionary.db first (<15ms).
- External fallback providers are strictly secondary, cache-once, and non-fatal.
"""

from __future__ import annotations

import logging
import re
import sqlite3
import time
from collections import defaultdict
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any

from app.config import settings
from app.db.connections import app_db, dict_db
from app.models.schemas import (
    AccentPronunciation,
    AudioResolveResponse,
    CefrItem,
    CollocationItem,
    EntrySections,
    ExampleItem,
    FavoriteItem,
    FeaturedResponse,
    FeaturedWordItem,
    HistoryItem,
    LookupPolicy,
    LookupResult,
    PosDefinitionGroup,
    PronunciationBundle,
    RelationItem,
    ResolutionMeta,
    SenseItem,
    UkUsDifferenceItem,
    UsageNoteItem,
)
from app.providers.base import canonical_pos, normalize_headword
from app.providers.datamuse_api import DatamuseProvider
from app.providers.freedict_api import FreeDictProvider
from app.providers.wikimedia_audio import WikimediaAudioProvider
from app.providers.wiktionary_api import WiktionaryProvider
from app.services.favorites_service import FavoritesService
from app.services.fuzzy_service import FuzzyService

logger = logging.getLogger(__name__)

_CANONICAL_POS_ORDER = [
    "noun",
    "verb",
    "adjective",
    "adverb",
    "phrasal_verb",
    "idiom",
    "phrase",
    "preposition",
    "conjunction",
    "pronoun",
    "determiner",
    "interjection",
]
_POS_RANK = {pos: idx for idx, pos in enumerate(_CANONICAL_POS_ORDER)}
_CEFR_RANK = {"A1": 1, "A2": 2, "B1": 3, "B2": 4, "C1": 5, "C2": 6}
_STRIP_PUNCT_RE = re.compile(r"^[\s?!.,;:\"'()\[\]{}]+|[\s?!.,;:\"'()\[\]{}]+$")
_FTS_TOKEN_RE = re.compile(r"[^\w\s]", re.UNICODE)
_TRAILING_PREPOSITIONS = frozenset(
    {"of", "with", "to", "for", "from", "on", "in", "at", "about", "into", "onto"}
)

# Verified irregular English inflections for lemma fallback (only accepted when lemma exists in dictionary.db)
_IRREGULAR_LEMMAS: dict[str, str] = {
    "ate": "eat",
    "eaten": "eat",
    "began": "begin",
    "begun": "begin",
    "better": "good",
    "best": "good",
    "bit": "bite",
    "bitten": "bite",
    "blew": "blow",
    "blown": "blow",
    "bought": "buy",
    "broke": "break",
    "broken": "break",
    "brought": "bring",
    "built": "build",
    "caught": "catch",
    "children": "child",
    "chose": "choose",
    "chosen": "choose",
    "came": "come",
    "criteria": "criterion",
    "crises": "crisis",
    "dealt": "deal",
    "did": "do",
    "done": "do",
    "drank": "drink",
    "drunk": "drink",
    "drawn": "draw",
    "drew": "draw",
    "driven": "drive",
    "drove": "drive",
    "fallen": "fall",
    "fed": "feed",
    "feet": "foot",
    "fell": "fall",
    "felt": "feel",
    "flew": "fly",
    "flown": "fly",
    "forgot": "forget",
    "forgotten": "forget",
    "fought": "fight",
    "found": "find",
    "froze": "freeze",
    "frozen": "freeze",
    "gave": "give",
    "geese": "goose",
    "given": "give",
    "gone": "go",
    "got": "get",
    "gotten": "get",
    "grew": "grow",
    "grown": "grow",
    "had": "have",
    "heard": "hear",
    "held": "hold",
    "hid": "hide",
    "hidden": "hide",
    "kept": "keep",
    "knew": "know",
    "known": "know",
    "led": "lead",
    "left": "leave",
    "lit": "light",
    "lost": "lose",
    "made": "make",
    "meant": "mean",
    "men": "man",
    "met": "meet",
    "mice": "mouse",
    "oxen": "ox",
    "paid": "pay",
    "people": "person",
    "phenomena": "phenomenon",
    "proven": "prove",
    "ran": "run",
    "ridden": "ride",
    "risen": "rise",
    "rode": "ride",
    "rose": "rise",
    "said": "say",
    "sang": "sing",
    "sank": "sink",
    "sat": "sit",
    "saw": "see",
    "seen": "see",
    "sent": "send",
    "shaken": "shake",
    "shook": "shake",
    "shown": "show",
    "slept": "sleep",
    "sold": "sell",
    "sought": "seek",
    "spent": "spend",
    "spoke": "speak",
    "spoken": "speak",
    "stole": "steal",
    "stolen": "steal",
    "stood": "stand",
    "struck": "strike",
    "sung": "sing",
    "sunk": "sink",
    "swam": "swim",
    "swore": "swear",
    "sworn": "swear",
    "swum": "swim",
    "taken": "take",
    "taught": "teach",
    "teeth": "tooth",
    "theses": "thesis",
    "thought": "think",
    "threw": "throw",
    "thrown": "throw",
    "told": "tell",
    "took": "take",
    "tore": "tear",
    "torn": "tear",
    "understood": "understand",
    "went": "go",
    "woke": "wake",
    "woken": "wake",
    "women": "woman",
    "won": "win",
    "wore": "wear",
    "worn": "wear",
    "worse": "bad",
    "worst": "bad",
    "written": "write",
    "wrote": "write",
    "analyses": "analysis",
}

_FEATURED_CANDIDATES: dict[str, list[str]] = {
    "ielts_academic": [
        "ephemeral",
        "ubiquitous",
        "mitigate",
        "resilient",
        "sustainable",
        "pragmatic",
        "meticulous",
        "ambiguous",
        "coherent",
        "catalyst",
    ],
    "phrasal_verbs": [
        "give up",
        "look forward to",
        "run out of",
        "carry out",
        "come up with",
        "figure out",
        "break down",
        "put off",
        "turn down",
        "bring up",
    ],
    "idioms": [
        "break the ice",
        "piece of cake",
        "a blessing in disguise",
        "once in a blue moon",
        "hit the nail on the head",
        "bite the bullet",
        "under the weather",
        "burn the midnight oil",
    ],
    "everyday_essential": [
        "environment",
        "opportunity",
        "accomplish",
        "colleague",
        "schedule",
        "colour",
        "chips",
        "run",
        "accommodate",
        "definitely",
    ],
}

_WOTD_POOL: list[str] = [
    "ephemeral",
    "resilient",
    "ubiquitous",
    "meticulous",
    "pragmatic",
    "eloquent",
    "serendipity",
    "catalyst",
    "mitigate",
    "sustainable",
    "lucid",
    "diligent",
    "versatile",
    "candid",
    "alleviate",
    "ambiguous",
    "coherent",
    "inevitable",
    "proficient",
    "innovative",
]


def _generate_english_lemmas(word: str) -> list[str]:
    """Generate candidate English base lemmas in priority order (never fabricated; verified against DB)."""
    candidates: list[str] = []
    seen: set[str] = {word}

    def add(c: str) -> None:
        c = c.strip()
        if c and len(c) >= 2 and c not in seen:
            seen.add(c)
            candidates.append(c)

    if word in _IRREGULAR_LEMMAS:
        add(_IRREGULAR_LEMMAS[word])

    # Multi-word phrase / phrasal verb: try lemmatizing the first word (e.g. "gave up" -> "give up")
    if " " in word:
        parts = word.split(" ", 1)
        head_lemmas = _generate_english_lemmas(parts[0])
        for hl in head_lemmas:
            add(f"{hl} {parts[1]}")
        return candidates

    # Regular suffix rules
    if len(word) > 4 and word.endswith("ies"):
        add(word[:-3] + "y")
    if len(word) > 4 and word.endswith("ves"):
        add(word[:-3] + "f")
        add(word[:-3] + "fe")
    if len(word) > 3 and word.endswith("es"):
        add(word[:-2])
        add(word[:-1])
    if len(word) > 3 and word.endswith("s") and not word.endswith("ss"):
        add(word[:-1])
    if len(word) > 5 and word.endswith("ying"):
        add(word[:-4] + "ie")
    if len(word) > 4 and word.endswith("ing"):
        stem = word[:-3]
        add(stem)
        add(stem + "e")
        if len(stem) >= 3 and stem[-1] == stem[-2]:
            add(stem[:-1])
    if len(word) > 4 and word.endswith("ied"):
        add(word[:-3] + "y")
    if len(word) > 3 and word.endswith("ed"):
        stem = word[:-2]
        add(stem)
        add(word[:-1])
        if len(stem) >= 3 and stem[-1] == stem[-2]:
            add(stem[:-1])
    if len(word) > 4 and word.endswith("ier"):
        add(word[:-3] + "y")
    if len(word) > 4 and word.endswith("er"):
        stem = word[:-2]
        add(stem)
        add(stem + "e")
        if len(stem) >= 3 and stem[-1] == stem[-2]:
            add(stem[:-1])
    if len(word) > 5 and word.endswith("iest"):
        add(word[:-4] + "y")
    if len(word) > 4 and word.endswith("est"):
        stem = word[:-3]
        add(stem)
        add(stem + "e")
        if len(stem) >= 3 and stem[-1] == stem[-2]:
            add(stem[:-1])

    return candidates


class DictionaryService:
    """Primary local-first vocabulary service exposing all 9 mandatory LexiLibre methods."""

    def __init__(
        self,
        *,
        dict_db_path: Path | None = None,
        app_db_path: Path | None = None,
        fuzzy_service: FuzzyService | None = None,
        favorites_service: FavoritesService | None = None,
        freedict_provider: FreeDictProvider | None = None,
        datamuse_provider: DatamuseProvider | None = None,
        wiktionary_provider: WiktionaryProvider | None = None,
        wikimedia_audio_provider: WikimediaAudioProvider | None = None,
    ) -> None:
        self.dict_db_path = dict_db_path
        self.app_db_path = app_db_path
        self.fuzzy = fuzzy_service or FuzzyService(db_path=dict_db_path)
        self.favorites = favorites_service or FavoritesService(
            app_db_path=app_db_path, dict_db_path=dict_db_path
        )
        self.freedict = freedict_provider or FreeDictProvider(db_path=dict_db_path)
        self.datamuse = datamuse_provider or DatamuseProvider(db_path=dict_db_path)
        self.wiktionary = wiktionary_provider or WiktionaryProvider(db_path=dict_db_path)
        self.wikimedia_audio = wikimedia_audio_provider or WikimediaAudioProvider(
            db_path=dict_db_path
        )

    # ------------------------------------------------------------------
    # 1. lookupWord / lookup_word
    # ------------------------------------------------------------------

    async def lookupWord(
        self,
        word: str,
        languagePair: str = "en-vi",
        enrich: bool = True,
    ) -> LookupResult:
        """Look up a single word, phrase, phrasal verb, collocation, or idiom.

        Local SQLite is ALWAYS queried first (<15ms). Zero quotas or login gates.
        """
        t0 = time.perf_counter()
        raw_query = (word or "").strip()
        lang = languagePair if languagePair in ("en-vi", "en-en", "vi-en") else "en-vi"
        q_norm = normalize_headword(raw_query)

        if not q_norm:
            return LookupResult(
                query=raw_query,
                headword=raw_query,
                headword_norm="",
                language_pair=lang,
                entry_type="word",
                found=False,
                lookup_policy=LookupPolicy(unlimited=True, remaining=None),
                resolution=ResolutionMeta(tier="not_found", latency_ms=0, sources=[]),
            )

        entry_row, inflected_from = self._find_local_entry(q_norm, lang)
        resolution_tier = "local_db"

        if entry_row is not None:
            if entry_row["is_cached_ext"]:
                resolution_tier = "external_cache"
        elif lang != "vi-en" and settings.EXTERNAL_FALLBACK_ENABLED:
            # Tier-3 cache-once fallback (strictly secondary & non-fatal)
            promoted = await self._external_fallback_lookup(q_norm, lang)
            if promoted is not None:
                entry_row = promoted
                resolution_tier = "external_fallback"

        if entry_row is None:
            suggestions = self.fuzzy.fuzzy_match(q_norm, language_pair=lang, limit=8)
            latency_ms = max(1, int((time.perf_counter() - t0) * 1000))
            self._record_telemetry("not_found", latency_ms)
            return LookupResult(
                query=raw_query,
                headword=raw_query,
                headword_norm=q_norm,
                language_pair=lang,
                entry_type="phrase" if " " in q_norm else "word",
                found=False,
                lookup_policy=LookupPolicy(unlimited=True, remaining=None),
                resolution=ResolutionMeta(
                    tier="not_found", latency_ms=latency_ms, sources=[]
                ),
                pronunciation=PronunciationBundle(word=raw_query),
                suggestions=suggestions,
            )

        result = self._hydrate_entry(
            entry_row=entry_row,
            raw_query=raw_query,
            q_norm=q_norm,
            requested_lang=lang,
            inflected_from=inflected_from,
            resolution_tier=resolution_tier,
        )

        # Optional fast statistical collocations enrichment (non-fatal, cache-once)
        if (
            enrich
            and lang != "vi-en"
            and result.entry_type == "word"
            and not result.sections.collocations
            and settings.EXTERNAL_FALLBACK_ENABLED
        ):
            collocs = await self.datamuse.fetch_collocations(
                result.headword_norm,
                entry_id=int(entry_row["id"]),
                limit=12,
                timeout=1.2,
            )
            if collocs:
                result.sections.collocations = [
                    CollocationItem(
                        word=c["word"],
                        phrase=c["phrase"],
                        score=c.get("score"),
                        source=c.get("source", "datamuse_api"),
                    )
                    for c in collocs
                ]
                if "datamuse_api" not in result.resolution.sources:
                    result.resolution.sources.append("datamuse_api")

        latency_ms = max(1, int((time.perf_counter() - t0) * 1000))
        result.resolution.latency_ms = latency_ms
        self._record_telemetry(resolution_tier, latency_ms)
        return result

    lookup_word = lookupWord

    # ------------------------------------------------------------------
    # 2. getDefinitions / get_definitions
    # ------------------------------------------------------------------

    async def getDefinitions(
        self, word: str, languagePair: str = "en-vi"
    ) -> list[PosDefinitionGroup]:
        res = await self.lookupWord(word, languagePair=languagePair, enrich=False)
        return res.meanings_by_pos

    get_definitions = getDefinitions

    # ------------------------------------------------------------------
    # 3. getPronunciation / get_pronunciation
    # ------------------------------------------------------------------

    async def getPronunciation(self, word: str) -> PronunciationBundle:
        q_norm = normalize_headword(word)
        if not q_norm:
            return PronunciationBundle(word=word.strip())
        entry_row, _ = self._find_local_entry(q_norm, "en-vi")
        if entry_row is None:
            return PronunciationBundle(word=word.strip())
        with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
            bundle, _sources = self._load_pronunciation(
                conn, int(entry_row["id"]), entry_row["headword"]
            )
            return bundle

    get_pronunciation = getPronunciation

    # ------------------------------------------------------------------
    # 4. getExamples / get_examples
    # ------------------------------------------------------------------

    async def getExamples(self, word: str, limit: int = 10) -> list[ExampleItem]:
        limit = max(1, min(int(limit), 50))
        q_norm = normalize_headword(word)
        if not q_norm:
            return []

        items: list[ExampleItem] = []
        seen: set[str] = set()
        entry_row, _ = self._find_local_entry(q_norm, "en-vi")
        lookup_norm = entry_row["headword_norm"] if entry_row is not None else q_norm

        try:
            with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
                if entry_row is not None:
                    rows = conn.execute(
                        """
                        SELECT sentence_en, sentence_vi, source
                        FROM examples
                        WHERE entry_id = ?
                        ORDER BY CASE WHEN sentence_vi IS NOT NULL AND sentence_vi != '' THEN 0 ELSE 1 END, id ASC
                        LIMIT ?
                        """,
                        (int(entry_row["id"]), limit),
                    ).fetchall()
                    for r in rows:
                        key = r["sentence_en"].strip().lower()
                        if key in seen:
                            continue
                        seen.add(key)
                        items.append(
                            ExampleItem(
                                sentence_en=r["sentence_en"],
                                sentence_vi=r["sentence_vi"],
                                source=r["source"],
                            )
                        )

                if len(items) < limit:
                    corpus_examples = self._search_bilingual_corpus(
                        conn, lookup_norm, limit=limit - len(items)
                    )
                    for ex in corpus_examples:
                        key = ex.sentence_en.strip().lower()
                        if key in seen:
                            continue
                        seen.add(key)
                        items.append(ex)
        except sqlite3.Error as exc:
            logger.debug("getExamples error for %s: %s", word, exc)

        return items[:limit]

    get_examples = getExamples

    # ------------------------------------------------------------------
    # 5. getSynonyms / get_synonyms
    # ------------------------------------------------------------------

    async def getSynonyms(self, word: str, limit: int = 20) -> list[RelationItem]:
        limit = max(1, min(int(limit), 50))
        q_norm = normalize_headword(word)
        if not q_norm:
            return []
        entry_row, _ = self._find_local_entry(q_norm, "en-vi")
        entry_id = int(entry_row["id"]) if entry_row is not None else None
        target_norm = entry_row["headword_norm"] if entry_row is not None else q_norm

        items = self._load_relations_by_type(entry_id, "synonym", target_norm, limit)
        if not items and settings.EXTERNAL_FALLBACK_ENABLED:
            dm = await self.datamuse.fetch_relations(
                target_norm, "synonym", entry_id=entry_id, limit=limit
            )
            items = [
                RelationItem(
                    word=d["word"],
                    score=d.get("score"),
                    source=d.get("source", "datamuse_api"),
                )
                for d in dm
            ]
        return items[:limit]

    get_synonyms = getSynonyms

    # ------------------------------------------------------------------
    # 6. getAntonyms / get_antonyms
    # ------------------------------------------------------------------

    async def getAntonyms(self, word: str, limit: int = 20) -> list[RelationItem]:
        limit = max(1, min(int(limit), 50))
        q_norm = normalize_headword(word)
        if not q_norm:
            return []
        entry_row, _ = self._find_local_entry(q_norm, "en-vi")
        entry_id = int(entry_row["id"]) if entry_row is not None else None
        target_norm = entry_row["headword_norm"] if entry_row is not None else q_norm

        items = self._load_relations_by_type(entry_id, "antonym", target_norm, limit)
        if not items and settings.EXTERNAL_FALLBACK_ENABLED:
            dm = await self.datamuse.fetch_relations(
                target_norm, "antonym", entry_id=entry_id, limit=limit
            )
            items = [
                RelationItem(
                    word=d["word"],
                    score=d.get("score"),
                    source=d.get("source", "datamuse_api"),
                )
                for d in dm
            ]
        return items[:limit]

    get_antonyms = getAntonyms

    # ------------------------------------------------------------------
    # 7. getCollocations / get_collocations
    # ------------------------------------------------------------------

    async def getCollocations(
        self, word: str, limit: int = 15
    ) -> list[CollocationItem]:
        limit = max(1, min(int(limit), 40))
        q_norm = normalize_headword(word)
        if not q_norm:
            return []
        entry_row, _ = self._find_local_entry(q_norm, "en-vi")
        entry_id = int(entry_row["id"]) if entry_row is not None else None
        target_norm = entry_row["headword_norm"] if entry_row is not None else q_norm

        local_items = self._load_relations_by_type(
            entry_id, "collocation", target_norm, limit
        )
        collocs = [
            CollocationItem(
                word=r.word,
                phrase=r.word,
                pos=r.pos,
                meaning_vi=r.meaning_vi,
                definition_en=r.definition_en,
                score=r.score,
                source=r.source,
            )
            for r in local_items
        ]
        if not collocs and settings.EXTERNAL_FALLBACK_ENABLED:
            dm = await self.datamuse.fetch_collocations(
                target_norm, entry_id=entry_id, limit=limit, timeout=2.0
            )
            collocs = [
                CollocationItem(
                    word=d["word"],
                    phrase=d["phrase"],
                    score=d.get("score"),
                    source=d.get("source", "datamuse_api"),
                )
                for d in dm
            ]
        return collocs[:limit]

    get_collocations = getCollocations

    # ------------------------------------------------------------------
    # 8. saveFavorite / save_favorite
    # ------------------------------------------------------------------

    def saveFavorite(
        self,
        userId: str,
        word: str,
        *,
        languagePair: str = "en-vi",
        topics: list[str] | None = None,
        personalNote: str = "",
    ) -> FavoriteItem:
        return self.favorites.save_favorite(
            userId,
            word,
            language_pair=languagePair,
            topics=topics,
            personal_note=personalNote,
        )

    save_favorite = saveFavorite

    # ------------------------------------------------------------------
    # 9. getSearchHistory / get_search_history
    # ------------------------------------------------------------------

    def getSearchHistory(
        self,
        userId: str,
        *,
        query: str | None = None,
        limit: int = 50,
    ) -> list[HistoryItem]:
        return self.favorites.get_search_history(userId, query=query, limit=limit)

    get_search_history = getSearchHistory

    # ------------------------------------------------------------------
    # Audio Resolution & Curated Real Featured Words
    # ------------------------------------------------------------------

    async def resolve_audio(
        self, word: str, accent: str = "us"
    ) -> AudioResolveResponse:
        res = await self.wikimedia_audio.resolve(word, accent=accent)
        return AudioResolveResponse(**res)

    def get_featured(self) -> FeaturedResponse:
        """Build featured discovery cards strictly from verified records in dictionary.db."""
        all_candidates = list(
            dict.fromkeys(
                _WOTD_POOL
                + [w for words in _FEATURED_CANDIDATES.values() for w in words]
            )
        )
        cards: dict[str, FeaturedWordItem] = {}

        try:
            with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
                placeholders = ",".join("?" for _ in all_candidates)
                entry_rows = conn.execute(
                    f"""
                    SELECT id, headword, headword_norm, entry_type
                    FROM entries
                    WHERE headword_norm IN ({placeholders})
                      AND language_pair IN ('en-vi', 'en-en')
                    ORDER BY CASE language_pair WHEN 'en-vi' THEN 0 ELSE 1 END
                    """,
                    all_candidates,
                ).fetchall()

                by_norm: dict[str, sqlite3.Row] = {}
                for row in entry_rows:
                    if row["headword_norm"] not in by_norm:
                        by_norm[row["headword_norm"]] = row

                if by_norm:
                    entry_ids = [int(r["id"]) for r in by_norm.values()]
                    id_ph = ",".join("?" for _ in entry_ids)

                    senses_by_eid: dict[int, tuple[str | None, str | None, str | None]] = {}
                    for sr in conn.execute(
                        f"""
                        SELECT entry_id, pos, meaning_vi, definition_en
                        FROM senses
                        WHERE entry_id IN ({id_ph})
                        ORDER BY entry_id,
                                 CASE WHEN meaning_vi IS NOT NULL AND meaning_vi != '' THEN 0 ELSE 1 END,
                                 sense_order ASC, id ASC
                        """,
                        entry_ids,
                    ).fetchall():
                        eid = int(sr["entry_id"])
                        if eid not in senses_by_eid:
                            senses_by_eid[eid] = (
                                sr["pos"],
                                sr["meaning_vi"],
                                sr["definition_en"],
                            )
                        else:
                            p, vi, en = senses_by_eid[eid]
                            if not en and sr["definition_en"]:
                                senses_by_eid[eid] = (p, vi, sr["definition_en"])
                            elif not vi and sr["meaning_vi"]:
                                senses_by_eid[eid] = (p, sr["meaning_vi"], en)

                    ipa_by_eid: dict[int, dict[str, str]] = defaultdict(dict)
                    for pr in conn.execute(
                        f"""
                        SELECT entry_id, accent, ipa
                        FROM pronunciations
                        WHERE entry_id IN ({id_ph})
                          AND ipa IS NOT NULL AND ipa != ''
                        """,
                        entry_ids,
                    ).fetchall():
                        eid = int(pr["entry_id"])
                        acc = pr["accent"]
                        if acc not in ipa_by_eid[eid]:
                            ipa_by_eid[eid][acc] = pr["ipa"]

                    norms_found = list(by_norm.keys())
                    n_ph = ",".join("?" for _ in norms_found)
                    cefr_by_norm: dict[str, str] = {}
                    for cr in conn.execute(
                        f"""
                        SELECT headword_norm, cefr_level
                        FROM cefr_levels
                        WHERE headword_norm IN ({n_ph})
                        ORDER BY CASE cefr_level
                            WHEN 'A1' THEN 1 WHEN 'A2' THEN 2 WHEN 'B1' THEN 3
                            WHEN 'B2' THEN 4 WHEN 'C1' THEN 5 WHEN 'C2' THEN 6 ELSE 7 END
                        """,
                        norms_found,
                    ).fetchall():
                        if cr["headword_norm"] not in cefr_by_norm:
                            cefr_by_norm[cr["headword_norm"]] = cr["cefr_level"]

                    for norm, row in by_norm.items():
                        eid = int(row["id"])
                        pos, vi, en = senses_by_eid.get(eid, (None, None, None))
                        ipas = ipa_by_eid.get(eid, {})
                        cards[norm] = FeaturedWordItem(
                            word=row["headword"],
                            entry_type=row["entry_type"],
                            pos=pos,
                            ipa_uk=ipas.get("uk"),
                            ipa_us=ipas.get("us") or ipas.get("general"),
                            cefr=cefr_by_norm.get(norm),
                            meaning_vi=vi,
                            definition_en=en,
                        )
        except sqlite3.Error as exc:
            logger.debug("get_featured query failed: %s", exc)

        # Deterministic Word of the Day based on calendar date
        available_wotd = [cards[w] for w in _WOTD_POOL if w in cards]
        wotd: FeaturedWordItem | None = None
        if available_wotd:
            idx = date.today().toordinal() % len(available_wotd)
            wotd = available_wotd[idx].model_copy(update={"category": "word_of_the_day"})

        categories: dict[str, list[FeaturedWordItem]] = {}
        for cat_key, word_list in _FEATURED_CANDIDATES.items():
            items = [
                cards[w].model_copy(update={"category": cat_key})
                for w in word_list
                if w in cards
            ][:6]
            if items:
                categories[cat_key] = items

        quick_try = [
            w
            for w in ["run", "ephemeral", "give up", "break the ice", "colour", "environment"]
            if w in cards
        ] or ["run", "ephemeral", "give up", "break the ice", "colour", "environment"]

        return FeaturedResponse(
            word_of_the_day=wotd,
            categories=categories,
            quick_try=quick_try,
        )

    # ------------------------------------------------------------------
    # Internal Local Lookup, Hydration, External Promotion & Telemetry
    # ------------------------------------------------------------------

    def _query_entry_row(
        self, conn: sqlite3.Connection, norm: str, lang: str
    ) -> sqlite3.Row | None:
        if lang == "vi-en":
            return conn.execute(
                "SELECT * FROM entries WHERE headword_norm = ? AND language_pair = 'vi-en' LIMIT 1",
                (norm,),
            ).fetchone()

        preferred = "en-en" if lang == "en-en" else "en-vi"
        return conn.execute(
            """
            SELECT * FROM entries
            WHERE headword_norm = ? AND language_pair IN ('en-vi', 'en-en')
            ORDER BY CASE language_pair WHEN ? THEN 0 ELSE 1 END
            LIMIT 1
            """,
            (norm, preferred),
        ).fetchone()

    def _find_local_entry(
        self, q_norm: str, lang: str
    ) -> tuple[sqlite3.Row | None, str | None]:
        try:
            with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
                # 1. Exact match
                row = self._query_entry_row(conn, q_norm, lang)
                if row is not None:
                    return row, None

                # 2. Punctuation / hyphen / spacing variants
                variants: list[str] = []
                stripped = _STRIP_PUNCT_RE.sub("", q_norm).strip()
                if stripped and stripped != q_norm:
                    variants.append(stripped)
                base_for_punct = stripped or q_norm
                if "-" in base_for_punct:
                    variants.append(base_for_punct.replace("-", " "))
                    variants.append(base_for_punct.replace("-", ""))
                elif " " in base_for_punct:
                    variants.append(base_for_punct.replace(" ", "-"))

                for variant in variants:
                    row = self._query_entry_row(conn, variant, lang)
                    if row is not None:
                        return row, None

                # 3. English inflection lemmatization fallback (verified against real DB entries only)
                if lang != "vi-en":
                    for lemma in _generate_english_lemmas(base_for_punct):
                        row = self._query_entry_row(conn, lemma, lang)
                        if row is not None:
                            return row, q_norm

                    # 4. 3+ word prepositional phrasal verb fallback (e.g. "run out of" -> "run out",
                    #    "ran out of" -> "run out", "come up with" -> "come up")
                    tokens = base_for_punct.split()
                    if len(tokens) >= 3 and tokens[-1] in _TRAILING_PREPOSITIONS:
                        trimmed = " ".join(tokens[:-1])
                        pv_candidates = [trimmed, *_generate_english_lemmas(trimmed)]
                        for cand in pv_candidates:
                            row = self._query_entry_row(conn, cand, lang)
                            if (
                                row is not None
                                and int(row["word_count"] or 1) >= 2
                                and row["entry_type"] in ("phrasal_verb", "phrase", "idiom")
                            ):
                                return row, q_norm
        except sqlite3.Error as exc:
            logger.warning("Local dictionary query error for %r: %s", q_norm, exc)
        return None, None

    def _hydrate_entry(
        self,
        *,
        entry_row: sqlite3.Row,
        raw_query: str,
        q_norm: str,
        requested_lang: str,
        inflected_from: str | None,
        resolution_tier: str,
    ) -> LookupResult:
        entry_id = int(entry_row["id"])
        headword = entry_row["headword"]
        headword_norm = entry_row["headword_norm"]
        entry_type = entry_row["entry_type"]
        sources: list[str] = []

        def add_source(src: str | None) -> None:
            if src and src not in sources:
                sources.append(src)

        add_source(entry_row["primary_source"])

        with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
            # 1. Pronunciations
            pronunciation, pron_sources = self._load_pronunciation(
                conn, entry_id, headword
            )
            for s in pron_sources:
                add_source(s)

            # 2. Verified CEFR levels
            cefr_rows = conn.execute(
                """
                SELECT cefr_level, pos, source
                FROM cefr_levels
                WHERE headword_norm = ?
                """,
                (headword_norm,),
            ).fetchall()
            cefr_items: list[CefrItem] = []
            seen_cefr: set[tuple[str, str]] = set()
            sorted_cefr = sorted(
                cefr_rows,
                key=lambda r: (_CEFR_RANK.get(r["cefr_level"], 9), r["pos"] or ""),
            )
            for cr in sorted_cefr:
                key = (cr["cefr_level"], cr["pos"] or "")
                if key in seen_cefr:
                    continue
                seen_cefr.add(key)
                cefr_items.append(
                    CefrItem(
                        level=cr["cefr_level"],
                        pos=cr["pos"] or "",
                        source=cr["source"],
                    )
                )
                add_source(cr["source"])

            # 3. Senses & Examples grouped by canonical POS
            meanings_by_pos, sense_sources = self._load_meanings_by_pos(
                conn, entry_id, headword_norm, requested_lang
            )
            for s in sense_sources:
                add_source(s)

            # 4. Verified Lexical & Semantic Relations
            sections, sec_sources = self._load_sections(
                conn, entry_id, headword_norm, q_norm
            )
            for s in sec_sources:
                add_source(s)

        return LookupResult(
            query=raw_query,
            headword=headword,
            headword_norm=headword_norm,
            language_pair=requested_lang,
            entry_type=entry_type,
            found=True,
            inflected_from=inflected_from,
            lookup_policy=LookupPolicy(unlimited=True, remaining=None),
            resolution=ResolutionMeta(
                tier=resolution_tier,  # type: ignore[arg-type]
                latency_ms=0,
                sources=sources,
            ),
            cefr=cefr_items,
            pronunciation=pronunciation,
            meanings_by_pos=meanings_by_pos,
            sections=sections,
            suggestions=[],
        )

    def _load_pronunciation(
        self, conn: sqlite3.Connection, entry_id: int, headword: str
    ) -> tuple[PronunciationBundle, list[str]]:
        rows = conn.execute(
            """
            SELECT accent, ipa, audio_url, audio_mime, source
            FROM pronunciations
            WHERE entry_id = ?
            ORDER BY id ASC
            """,
            (entry_id,),
        ).fetchall()

        uk = AccentPronunciation(tts_lang="en-GB")
        us = AccentPronunciation(tts_lang="en-US")
        general: AccentPronunciation | None = None
        sources: list[str] = []

        for r in rows:
            acc = (r["accent"] or "general").lower()
            ipa = (r["ipa"] or "").strip() or None
            audio_url = (r["audio_url"] or "").strip() or None
            audio_mime = (r["audio_mime"] or "").strip() or None
            src = r["source"]
            if src and src not in sources:
                sources.append(src)

            if acc == "uk":
                target = uk
            elif acc == "us":
                target = us
            else:
                if general is None:
                    general = AccentPronunciation(tts_lang="en-US")
                target = general

            if ipa:
                if target.ipa is None:
                    target.ipa = ipa
                    target.source = src
                if ipa not in target.ipa_variants:
                    target.ipa_variants.append(ipa)
            if audio_url and target.audio_url is None:
                target.audio_url = audio_url
                target.audio_mime = audio_mime
                if target.source is None:
                    target.source = src

        return PronunciationBundle(word=headword, uk=uk, us=us, general=general), sources

    def _load_meanings_by_pos(
        self,
        conn: sqlite3.Connection,
        entry_id: int,
        headword_norm: str,
        requested_lang: str,
    ) -> tuple[list[PosDefinitionGroup], list[str]]:
        sense_rows = conn.execute(
            """
            SELECT id, pos, sense_order, definition_en, meaning_vi, register, region, domain, source
            FROM senses
            WHERE entry_id = ?
            ORDER BY pos, sense_order ASC, id ASC
            """,
            (entry_id,),
        ).fetchall()

        example_rows = conn.execute(
            """
            SELECT sense_id, sentence_en, sentence_vi, source
            FROM examples
            WHERE entry_id = ?
            ORDER BY id ASC
            """,
            (entry_id,),
        ).fetchall()

        examples_by_sense: dict[int, list[ExampleItem]] = defaultdict(list)
        unattached_examples: list[ExampleItem] = []
        total_bilingual_examples = 0
        total_examples = 0
        sources: list[str] = []

        for er in example_rows:
            ex = ExampleItem(
                sentence_en=er["sentence_en"],
                sentence_vi=er["sentence_vi"],
                source=er["source"],
            )
            if er["source"] and er["source"] not in sources:
                sources.append(er["source"])
            total_examples += 1
            if ex.sentence_vi:
                total_bilingual_examples += 1
            if er["sense_id"] is not None:
                examples_by_sense[int(er["sense_id"])].append(ex)
            else:
                unattached_examples.append(ex)

        grouped_rows: dict[str, list[sqlite3.Row]] = defaultdict(list)
        for sr in sense_rows:
            pos = canonical_pos(sr["pos"])
            grouped_rows[pos].append(sr)
            if sr["source"] and sr["source"] not in sources:
                sources.append(sr["source"])

        sorted_pos_keys = sorted(
            grouped_rows.keys(), key=lambda p: (_POS_RANK.get(p, 99), p)
        )

        groups: list[PosDefinitionGroup] = []
        for pos in sorted_pos_keys:
            rows = grouped_rows[pos]
            if requested_lang == "en-en":
                en_only = [r for r in rows if (r["definition_en"] or "").strip()]
                active_rows = en_only if en_only else rows
            elif requested_lang == "en-vi":
                # Keep merged (both VI+EN) first, then FVDP Vietnamese senses, then OEWN English definitions
                active_rows = sorted(
                    rows,
                    key=lambda r: (
                        0
                        if (r["meaning_vi"] and r["definition_en"])
                        else (1 if r["meaning_vi"] else 2),
                        r["sense_order"],
                        r["id"],
                    ),
                )
            else:
                active_rows = rows

            sense_items: list[SenseItem] = []
            seen_texts: set[tuple[str, str]] = set()

            for r in active_rows:
                def_en = (r["definition_en"] or "").strip() or None
                mean_vi = (
                    None
                    if requested_lang == "en-en"
                    else ((r["meaning_vi"] or "").strip() or None)
                )
                if not def_en and not mean_vi:
                    continue
                dedup_key = (
                    (def_en or "").lower(),
                    (mean_vi or "").lower(),
                )
                if dedup_key in seen_texts:
                    continue
                seen_texts.add(dedup_key)

                s_examples = list(examples_by_sense.get(int(r["id"]), []))[:6]
                sense_items.append(
                    SenseItem(
                        order=len(sense_items) + 1,
                        definition_en=def_en,
                        meaning_vi=mean_vi,
                        register=r["register"],
                        region=r["region"],
                        domain=r["domain"],
                        source=r["source"],
                        examples=s_examples,
                    )
                )
                if len(sense_items) >= 40:
                    break

            if sense_items:
                groups.append(PosDefinitionGroup(pos=pos, senses=sense_items))

        # Attach entry-level examples to the first sense cleanly (deduplicated)
        if groups and unattached_examples:
            first_sense = groups[0].senses[0]
            existing_ex = {e.sentence_en.lower() for e in first_sense.examples}
            for ex in unattached_examples:
                if ex.sentence_en.lower() not in existing_ex and len(first_sense.examples) < 5:
                    first_sense.examples.append(ex)
                    existing_ex.add(ex.sentence_en.lower())

        # Supplement real bilingual examples from Tatoeba/ManyThings corpus when entry lacks them
        if (
            groups
            and requested_lang != "vi-en"
            and (
                (requested_lang == "en-vi" and total_bilingual_examples == 0)
                or total_examples == 0
            )
        ):
            supplement = self._search_bilingual_corpus(conn, headword_norm, limit=3)
            if supplement:
                first_sense = groups[0].senses[0]
                existing_ex = {e.sentence_en.lower() for e in first_sense.examples}
                for ex in supplement:
                    if requested_lang == "en-en":
                        ex = ExampleItem(
                            sentence_en=ex.sentence_en,
                            sentence_vi=None,
                            source=ex.source,
                        )
                    if ex.sentence_en.lower() not in existing_ex:
                        first_sense.examples.append(ex)
                        existing_ex.add(ex.sentence_en.lower())
                        if ex.source not in sources:
                            sources.append(ex.source)

        return groups, sources

    def _search_bilingual_corpus(
        self, conn: sqlite3.Connection, phrase_norm: str, *, limit: int = 3
    ) -> list[ExampleItem]:
        cleaned = _FTS_TOKEN_RE.sub(" ", phrase_norm).strip()
        if not cleaned or len(cleaned) < 2:
            return []
        safe_fts = f'"{cleaned}"'
        try:
            rows = conn.execute(
                """
                SELECT bc.sentence_en, bc.sentence_vi, bc.source
                FROM bilingual_corpus_fts f
                JOIN bilingual_corpus bc ON bc.id = f.rowid
                WHERE bilingual_corpus_fts MATCH ?
                ORDER BY CASE WHEN bc.word_count BETWEEN 5 AND 16 THEN 0 ELSE 1 END,
                         bc.word_count ASC, bc.id ASC
                LIMIT ?
                """,
                (safe_fts, limit),
            ).fetchall()
            return [
                ExampleItem(
                    sentence_en=r["sentence_en"],
                    sentence_vi=r["sentence_vi"],
                    source=r["source"],
                )
                for r in rows
            ]
        except sqlite3.Error:
            return []

    def _load_sections(
        self,
        conn: sqlite3.Connection,
        entry_id: int,
        headword_norm: str,
        q_norm: str,
    ) -> tuple[EntrySections, list[str]]:
        sections = EntrySections()
        sources: list[str] = []

        def add_src(src: str | None) -> None:
            if src and src not in sources:
                sources.append(src)

        rel_rows = conn.execute(
            """
            SELECT relation_type, target_word, target_pos, target_meaning_vi,
                   target_definition_en, score, source
            FROM relations
            WHERE entry_id = ?
            ORDER BY relation_type, score DESC, id ASC
            """,
            (entry_id,),
        ).fetchall()

        seen_rel: dict[str, set[str]] = defaultdict(set)
        for r in rel_rows:
            rtype = r["relation_type"]
            tw = (r["target_word"] or "").strip()
            tw_norm = tw.lower()
            if not tw or tw_norm == headword_norm or tw_norm in seen_rel[rtype]:
                continue
            seen_rel[rtype].add(tw_norm)
            add_src(r["source"])

            if rtype == "collocation":
                if len(sections.collocations) < 20:
                    sections.collocations.append(
                        CollocationItem(
                            word=tw,
                            phrase=tw,
                            pos=r["target_pos"],
                            meaning_vi=r["target_meaning_vi"],
                            definition_en=r["target_definition_en"],
                            score=r["score"],
                            source=r["source"],
                        )
                    )
                continue

            item = RelationItem(
                word=tw,
                pos=r["target_pos"],
                meaning_vi=r["target_meaning_vi"],
                definition_en=r["target_definition_en"],
                score=r["score"],
                source=r["source"],
            )
            if rtype == "synonym" and len(sections.synonyms) < 25:
                sections.synonyms.append(item)
            elif rtype == "antonym" and len(sections.antonyms) < 25:
                sections.antonyms.append(item)
            elif rtype == "word_family" and len(sections.word_family) < 25:
                sections.word_family.append(item)
            elif rtype == "related" and len(sections.related_words) < 25:
                sections.related_words.append(item)
            elif rtype == "phrasal_verb" and len(sections.phrasal_verbs) < 25:
                sections.phrasal_verbs.append(item)
            elif rtype == "idiom" and len(sections.idioms) < 25:
                sections.idioms.append(item)
            elif rtype == "common_expression" and len(sections.common_expressions) < 25:
                sections.common_expressions.append(item)

        # Verified UK vs US differences (match resolved headword or original query)
        lookup_norms = list({headword_norm, q_norm})
        ukus_ph = ",".join("?" for _ in lookup_norms)
        ukus_rows = conn.execute(
            f"""
            SELECT diff_type, uk_term, us_term, uk_note, us_note, source
            FROM uk_us_differences
            WHERE headword_norm IN ({ukus_ph})
            ORDER BY id ASC
            """,
            lookup_norms,
        ).fetchall()
        seen_ukus: set[tuple[str, str, str]] = set()
        for u in ukus_rows:
            key = (u["diff_type"], u["uk_term"] or "", u["us_term"] or "")
            if key in seen_ukus:
                continue
            seen_ukus.add(key)
            add_src(u["source"])
            sections.uk_us_differences.append(
                UkUsDifferenceItem(
                    diff_type=u["diff_type"],
                    uk_term=u["uk_term"],
                    us_term=u["us_term"],
                    uk_note=u["uk_note"],
                    us_note=u["us_note"],
                    source=u["source"],
                )
            )

        # Verified usage notes (ONLY when populated from real dictionary sources)
        note_rows = conn.execute(
            """
            SELECT note_type, title, content_en, content_vi, source
            FROM usage_notes
            WHERE entry_id = ?
            ORDER BY id ASC
            """,
            (entry_id,),
        ).fetchall()
        for n in note_rows:
            add_src(n["source"])
            sections.usage_notes.append(
                UsageNoteItem(
                    note_type=n["note_type"],
                    title=n["title"],
                    content_en=n["content_en"],
                    content_vi=n["content_vi"],
                    source=n["source"],
                )
            )

        return sections, sources

    def _load_relations_by_type(
        self,
        entry_id: int | None,
        relation_type: str,
        headword_norm: str,
        limit: int,
    ) -> list[RelationItem]:
        if entry_id is None:
            return []
        try:
            with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
                rows = conn.execute(
                    """
                    SELECT target_word, target_pos, target_meaning_vi,
                           target_definition_en, score, source
                    FROM relations
                    WHERE entry_id = ? AND relation_type = ?
                    ORDER BY score DESC, id ASC
                    LIMIT ?
                    """,
                    (entry_id, relation_type, limit + 5),
                ).fetchall()
                items: list[RelationItem] = []
                seen: set[str] = set()
                for r in rows:
                    tw = (r["target_word"] or "").strip()
                    if not tw or tw.lower() == headword_norm or tw.lower() in seen:
                        continue
                    seen.add(tw.lower())
                    items.append(
                        RelationItem(
                            word=tw,
                            pos=r["target_pos"],
                            meaning_vi=r["target_meaning_vi"],
                            definition_en=r["target_definition_en"],
                            score=r["score"],
                            source=r["source"],
                        )
                    )
                    if len(items) >= limit:
                        break
                return items
        except sqlite3.Error:
            return []

    async def _external_fallback_lookup(
        self, q_norm: str, lang: str
    ) -> sqlite3.Row | None:
        """Query cache-once external providers when word misses locally, then promote into dictionary.db."""
        if not q_norm or len(q_norm) > 60 or not any(ch.isalpha() for ch in q_norm):
            return None

        payload: dict[str, Any] | None = await self.freedict.lookup(q_norm)
        if payload is None:
            payload = await self.wiktionary.lookup_en(q_norm)
        if payload is None and lang == "en-vi":
            payload = await self.wiktionary.lookup_vi(q_norm)
        if payload is None:
            return None

        return self._promote_external_payload(payload, lang)

    def _promote_external_payload(
        self, payload: dict[str, Any], lang: str
    ) -> sqlite3.Row | None:
        headword = payload.get("headword") or payload.get("headword_norm") or ""
        norm = payload.get("headword_norm") or normalize_headword(headword)
        source = payload.get("source") or "external_fallback"
        entry_type = payload.get("entry_type") or ("phrase" if " " in norm else "word")
        target_lang = "en-vi" if lang != "vi-en" else "vi-en"

        if not norm:
            return None

        try:
            with dict_db(readonly=False, db_path=self.dict_db_path) as conn:
                existing = conn.execute(
                    "SELECT * FROM entries WHERE headword_norm = ? AND language_pair = ?",
                    (norm, target_lang),
                ).fetchone()
                if existing is not None:
                    return existing

                cur = conn.execute(
                    """
                    INSERT INTO entries (
                        headword, headword_norm, language_pair, entry_type,
                        word_count, primary_source, is_cached_ext
                    ) VALUES (?, ?, ?, ?, ?, ?, 1)
                    """,
                    (
                        headword,
                        norm,
                        target_lang,
                        entry_type,
                        len(norm.split()),
                        source,
                    ),
                )
                entry_id = int(cur.lastrowid)

                # Sync FTS5 virtual table for instant subsequent autocomplete
                try:
                    conn.execute(
                        """
                        INSERT INTO entries_fts (rowid, headword, headword_norm, language_pair, entry_type)
                        VALUES (?, ?, ?, ?, ?)
                        """,
                        (entry_id, headword, norm, target_lang, entry_type),
                    )
                except sqlite3.Error as fts_exc:
                    logger.debug("FTS5 incremental insert skipped: %s", fts_exc)

                # Pronunciations (IPA only — never unverified FreeDict audio URLs!)
                for p in payload.get("pronunciations") or []:
                    ipa = (p.get("ipa") or "").strip()
                    if not ipa:
                        continue
                    conn.execute(
                        """
                        INSERT OR IGNORE INTO pronunciations (
                            entry_id, accent, ipa, audio_url, source
                        ) VALUES (?, ?, ?, NULL, ?)
                        """,
                        (entry_id, p.get("accent") or "general", ipa, source),
                    )

                # Senses & examples
                pos_counters: dict[str, int] = defaultdict(int)
                for s in payload.get("senses") or []:
                    pos = canonical_pos(s.get("pos"))
                    pos_counters[pos] += 1
                    s_cur = conn.execute(
                        """
                        INSERT INTO senses (
                            entry_id, pos, sense_order, definition_en, meaning_vi, source
                        ) VALUES (?, ?, ?, ?, ?, ?)
                        """,
                        (
                            entry_id,
                            pos,
                            pos_counters[pos],
                            s.get("definition_en"),
                            s.get("meaning_vi"),
                            source,
                        ),
                    )
                    sense_id = int(s_cur.lastrowid)
                    for ex in s.get("examples") or []:
                        sent_en = (ex.get("sentence_en") or "").strip()
                        if not sent_en:
                            continue
                        conn.execute(
                            """
                            INSERT OR IGNORE INTO examples (
                                entry_id, sense_id, sentence_en, sentence_vi, source
                            ) VALUES (?, ?, ?, ?, ?)
                            """,
                            (
                                entry_id,
                                sense_id,
                                sent_en,
                                ex.get("sentence_vi"),
                                source,
                            ),
                        )

                # Relations
                for syn in payload.get("synonyms") or []:
                    conn.execute(
                        """
                        INSERT OR IGNORE INTO relations (
                            entry_id, relation_type, target_word, score, source
                        ) VALUES (?, 'synonym', ?, 1.0, ?)
                        """,
                        (entry_id, syn, source),
                    )
                for ant in payload.get("antonyms") or []:
                    conn.execute(
                        """
                        INSERT OR IGNORE INTO relations (
                            entry_id, relation_type, target_word, score, source
                        ) VALUES (?, 'antonym', ?, 1.0, ?)
                        """,
                        (entry_id, ant, source),
                    )

                row = conn.execute(
                    "SELECT * FROM entries WHERE id = ?", (entry_id,)
                ).fetchone()

            self.fuzzy.add_entry(entry_id, headword, norm, target_lang, entry_type)
            return row
        except sqlite3.Error as exc:
            logger.warning("Failed to promote external entry %s: %s", norm, exc)
            return None

    def _record_telemetry(self, tier: str, latency_ms: int) -> None:
        """Anonymous daily operational telemetry ONLY — never enforces any limit."""
        today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        local_inc = 1 if tier == "local_db" else 0
        cache_inc = 1 if tier == "external_cache" else 0
        fb_inc = 1 if tier == "external_fallback" else 0
        nf_inc = 1 if tier == "not_found" else 0
        try:
            with app_db(db_path=self.app_db_path) as conn:
                conn.execute(
                    """
                    INSERT INTO lookup_telemetry_daily (
                        stat_date, total_lookups, local_db_hits, cache_hits,
                        fallback_hits, not_found_count, total_latency_ms
                    ) VALUES (?, 1, ?, ?, ?, ?, ?)
                    ON CONFLICT(stat_date) DO UPDATE SET
                        total_lookups = total_lookups + 1,
                        local_db_hits = local_db_hits + excluded.local_db_hits,
                        cache_hits = cache_hits + excluded.cache_hits,
                        fallback_hits = fallback_hits + excluded.fallback_hits,
                        not_found_count = not_found_count + excluded.not_found_count,
                        total_latency_ms = total_latency_ms + excluded.total_latency_ms
                    """,
                    (today, local_inc, cache_inc, fb_inc, nf_inc, latency_ms),
                )
        except sqlite3.Error:
            pass
