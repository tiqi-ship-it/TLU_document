"""Unlimited vocabulary lookup, sub-resource word endpoints, autocomplete, and audio resolution.

PERMANENT UNLIMITED POLICY:
- Zero login gates, zero quotas, zero credits, zero HTTP 402/429 on any endpoint here.
"""

from __future__ import annotations

import logging
import time
from typing import Literal

from fastapi import APIRouter, Depends, Query

from app.api.v1.auth import get_optional_user
from app.models.schemas import (
    AudioResolveResponse,
    LookupPolicy,
    LookupResult,
    PronunciationBundle,
    SuggestResponse,
    UserProfile,
)
from app.services import dictionary_service, favorites_service, fuzzy_service

logger = logging.getLogger(__name__)

router = APIRouter(tags=["dictionary"])


@router.get("/lookup", response_model=LookupResult)
async def lookup_word(
    word: str = Query(..., min_length=1, max_length=200, description="Word, phrase, phrasal verb, or idiom"),
    lang: Literal["en-vi", "en-en", "vi-en"] = Query(default="en-vi"),
    enrich: bool = Query(default=True, description="Allow fast cached external collocation enrichment"),
    user: UserProfile | None = Depends(get_optional_user),
) -> LookupResult:
    result = await dictionary_service.lookupWord(word, languagePair=lang, enrich=enrich)

    # Auto-record lookup history ONLY for authenticated users (non-fatal, zero lookup gates)
    if user is not None and result.headword_norm:
        try:
            favorites_service.record_history(
                user.id,
                result.headword if result.found else result.query,
                language_pair=lang,
                found=result.found,
            )
        except Exception as exc:
            logger.debug("Non-fatal history record skipped: %s", exc)

    return result


@router.get("/suggest", response_model=SuggestResponse)
def suggest_words(
    q: str = Query(default="", max_length=120),
    lang: Literal["en-vi", "en-en", "vi-en"] = Query(default="en-vi"),
    limit: int = Query(default=10, ge=1, le=30),
) -> SuggestResponse:
    t0 = time.perf_counter()
    suggestions = fuzzy_service.suggest(q, language_pair=lang, limit=limit)
    latency_ms = max(0, int((time.perf_counter() - t0) * 1000))
    return SuggestResponse(
        query=q,
        language_pair=lang,
        suggestions=suggestions,
        latency_ms=latency_ms,
    )


@router.get("/audio/resolve", response_model=AudioResolveResponse)
async def resolve_audio(
    word: str = Query(..., min_length=1, max_length=120),
    accent: Literal["uk", "us"] = Query(default="us"),
) -> AudioResolveResponse:
    return await dictionary_service.resolve_audio(word, accent=accent)


@router.get("/words/{word}/definitions")
async def get_word_definitions(
    word: str,
    lang: Literal["en-vi", "en-en", "vi-en"] = Query(default="en-vi"),
) -> dict[str, object]:
    groups = await dictionary_service.getDefinitions(word, languagePair=lang)
    return {
        "word": word,
        "language_pair": lang,
        "meanings_by_pos": [g.model_dump() for g in groups],
        "lookup_policy": LookupPolicy().model_dump(),
    }


@router.get("/words/{word}/pronunciation", response_model=PronunciationBundle)
async def get_word_pronunciation(word: str) -> PronunciationBundle:
    return await dictionary_service.getPronunciation(word)


@router.get("/words/{word}/examples")
async def get_word_examples(
    word: str,
    limit: int = Query(default=10, ge=1, le=50),
) -> dict[str, object]:
    examples = await dictionary_service.getExamples(word, limit=limit)
    return {
        "word": word,
        "examples": [e.model_dump() for e in examples],
        "total": len(examples),
        "lookup_policy": LookupPolicy().model_dump(),
    }


@router.get("/words/{word}/synonyms")
async def get_word_synonyms(
    word: str,
    limit: int = Query(default=20, ge=1, le=50),
) -> dict[str, object]:
    synonyms = await dictionary_service.getSynonyms(word, limit=limit)
    return {
        "word": word,
        "synonyms": [s.model_dump() for s in synonyms],
        "total": len(synonyms),
        "lookup_policy": LookupPolicy().model_dump(),
    }


@router.get("/words/{word}/antonyms")
async def get_word_antonyms(
    word: str,
    limit: int = Query(default=20, ge=1, le=50),
) -> dict[str, object]:
    antonyms = await dictionary_service.getAntonyms(word, limit=limit)
    return {
        "word": word,
        "antonyms": [a.model_dump() for a in antonyms],
        "total": len(antonyms),
        "lookup_policy": LookupPolicy().model_dump(),
    }


@router.get("/words/{word}/collocations")
async def get_word_collocations(
    word: str,
    limit: int = Query(default=15, ge=1, le=40),
) -> dict[str, object]:
    collocations = await dictionary_service.getCollocations(word, limit=limit)
    return {
        "word": word,
        "collocations": [c.model_dump() for c in collocations],
        "total": len(collocations),
        "lookup_policy": LookupPolicy().model_dump(),
    }
