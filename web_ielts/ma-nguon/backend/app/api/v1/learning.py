"""Learning Platform API endpoints under /api/v1/learning.

PERMANENT UNLIMITED POLICY:
- Zero quotas, zero credits, zero paywalls, zero login gates on any roadmap,
  CEFR vocabulary lesson, topic list, IPA chart, study resource, or bulk deck enrich.
- Optional authenticated persistence for XP progress and SM-2 flashcard decks.
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field

from app.api.v1.auth import get_current_user, get_optional_user
from app.models.schemas import UserProfile
from app.services.learning_service import learning_service
from app.services.typing_service import typing_service

router = APIRouter(prefix="/learning", tags=["learning"])


# ---------------------------------------------------------------------------
# Request Schemas
# ---------------------------------------------------------------------------


class EnrichWordItem(BaseModel):
    word: str = Field(..., min_length=1, max_length=120)
    meaning: str | None = Field(default=None, max_length=400)


class EnrichDeckRequest(BaseModel):
    items: list[EnrichWordItem] = Field(..., min_length=1, max_length=100)


class TypingPrepareItem(BaseModel):
    word: str = Field(..., min_length=1, max_length=120)
    pos: str | None = Field(default=None, max_length=40)
    meaning: str | None = Field(default=None, max_length=500)
    definition_en: str | None = Field(default=None, max_length=500)


class TypingPrepareRequest(BaseModel):
    items: list[TypingPrepareItem] = Field(..., min_length=1, max_length=100)


class TypingCheckRequest(BaseModel):
    word: str = Field(..., min_length=1, max_length=120)
    pos: str | None = Field(default=None, max_length=40)
    meaning: str = Field(default="", max_length=500)
    answer: str = Field(..., min_length=1, max_length=300)


class RecordXpRequest(BaseModel):
    event_type: str = Field(default="lookup", max_length=40)
    xp_delta: int | None = Field(default=None, ge=1, le=200)
    lesson_id: str | None = Field(default=None, max_length=120)
    module_type: str = Field(default="grammar", max_length=32)
    score: int | None = Field(default=None, ge=0, le=1000)
    total_questions: int | None = Field(default=None, ge=0, le=1000)


class FlashcardCardInput(BaseModel):
    word: str | None = Field(default=None, max_length=120)
    headword: str | None = Field(default=None, max_length=120)
    pos: str | None = Field(default=None, max_length=40)
    cefr: str | None = Field(default=None, max_length=8)
    ipa_uk: str | None = Field(default=None, max_length=120)
    ipa_us: str | None = Field(default=None, max_length=120)
    meaning_vi: str | None = Field(default=None, max_length=500)
    meaning: str | None = Field(default=None, max_length=500)
    definition_en: str | None = Field(default=None, max_length=500)
    example_en: str | None = Field(default=None, max_length=500)
    example_vi: str | None = Field(default=None, max_length=500)
    note: str = Field(default="", max_length=500)


class CreateDeckRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=120)
    description: str = Field(default="", max_length=400)
    category: str = Field(default="custom", max_length=40)
    level: str | None = Field(default=None, max_length=12)
    color: str = Field(default="#14B8A6", max_length=20)
    cards: list[FlashcardCardInput] = Field(default_factory=list, max_length=100)


class AddCardsRequest(BaseModel):
    cards: list[FlashcardCardInput] = Field(..., min_length=1, max_length=100)


class ReviewCardRequest(BaseModel):
    quality: int | None = Field(default=None, ge=0, le=5)
    rating: str | None = Field(default=None, max_length=16)
    award_xp: bool = True


# ---------------------------------------------------------------------------
# 1. Overview (Public, Zero Login Gate)
# ---------------------------------------------------------------------------


@router.get("/overview")
def get_learning_overview() -> dict[str, Any]:
    """Return real aggregate counts from dictionary.db and learning curriculum."""
    return learning_service.get_overview()


# ---------------------------------------------------------------------------
# 2. Grammar Roadmap (Public, 100% Unlocked A1–C2)
# ---------------------------------------------------------------------------


@router.get("/grammar")
def get_grammar_roadmap(
    level: str | None = Query(default=None, description="Optional CEFR level filter (A1..C2)"),
) -> dict[str, Any]:
    """Return original bilingual CEFR Grammar Roadmap (A1–C2) with placement & lesson quizzes."""
    try:
        return learning_service.get_grammar_roadmap(level=level)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.get("/grammar/{lesson_id}")
def get_grammar_lesson(lesson_id: str) -> dict[str, Any]:
    """Return a single grammar lesson by its ID."""
    lesson = learning_service.get_grammar_lesson(lesson_id)
    if lesson is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Grammar lesson not found")
    return lesson


# ---------------------------------------------------------------------------
# 3. CEFR Vocabulary Lessons (Public, Live dictionary.db Hydration)
# ---------------------------------------------------------------------------


@router.get("/cefr-vocab")
def get_cefr_vocab(
    level: str = Query(default="A1", description="CEFR level (A1..C2)"),
    lesson: int = Query(default=1, ge=1, description="1-based lesson number"),
    lesson_size: int = Query(default=12, ge=1, le=24, description="Words per lesson (max 24)"),
    q: str | None = Query(default=None, max_length=80, description="Optional substring filter"),
) -> dict[str, Any]:
    """Return verified CEFR vocabulary lessons hydrated live from dictionary.db."""
    try:
        return learning_service.get_cefr_vocab(
            level=level, lesson=lesson, lesson_size=lesson_size, q=q
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


# ---------------------------------------------------------------------------
# 4. Curated Academic & Practical Topics (Public, Live Hydrated)
# ---------------------------------------------------------------------------


@router.get("/topics")
def list_learning_topics() -> dict[str, Any]:
    """Return all 12 curated academic & practical English vocabulary topics."""
    return learning_service.list_topics()


@router.get("/topics/{slug}")
def get_learning_topic(
    slug: str,
    lesson: int | None = Query(default=None, ge=1, description="Optional 1-based lesson slice"),
    lesson_size: int = Query(default=12, ge=1, le=36, description="Words per lesson slice"),
) -> dict[str, Any]:
    """Return a topic pack with all curated headwords hydrated live from dictionary.db."""
    data = learning_service.get_topic_detail(
        slug, lesson=lesson, lesson_size=lesson_size
    )
    if data is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Topic not found")
    return data


# ---------------------------------------------------------------------------
# 5. Complete 44 English IPA Phonemes Chart (Public, Live Hydrated Examples)
# ---------------------------------------------------------------------------


@router.get("/ipa-chart")
def get_ipa_chart(
    group: str | None = Query(
        default=None,
        description="Optional tab filter: monophthongs | diphthongs | consonants",
    ),
) -> dict[str, Any]:
    """Return all 44 standard English IPA phonemes with articulation tips and live dictionary examples."""
    try:
        return learning_service.get_ipa_chart(group=group)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


# ---------------------------------------------------------------------------
# 6. Curated Study Guides & Cheat-Sheets (Public)
# ---------------------------------------------------------------------------


@router.get("/resources")
def list_learning_resources(
    q: str | None = Query(default=None, max_length=120),
    group: str | None = Query(default=None, max_length=40),
    level: str | None = Query(default=None, max_length=20),
    format_type: str | None = Query(default=None, alias="format", max_length=40),
) -> dict[str, Any]:
    """Return filterable curated Vietnamese-English study guides and cheat-sheets."""
    return learning_service.list_resources(
        q=q, group=group, level=level, format_type=format_type
    )


@router.get("/resources/{slug}")
def get_learning_resource(slug: str) -> dict[str, Any]:
    """Return structured study guide detail with live-hydrated clickable vocab highlights."""
    data = learning_service.get_resource_detail(slug)
    if data is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Study resource not found")
    return data


# ---------------------------------------------------------------------------
# 7. Bulk Flashcard Deck Enrich (Public, Zero Login Gate, Up to 100 Items)
# ---------------------------------------------------------------------------


@router.post("/decks/enrich")
def enrich_flashcard_items(payload: EnrichDeckRequest) -> dict[str, Any]:
    """Enrich up to 100 pasted words from local dictionary.db (preserves custom user meaning)."""
    try:
        return learning_service.enrich_deck_items(
            [item.model_dump() for item in payload.items]
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.post("/typing/prepare")
def prepare_typing_review(payload: TypingPrepareRequest) -> dict[str, Any]:
    """Resolve the part of speech and answer of each card for a typed review session."""
    return {"items": typing_service.prepare([item.model_dump() for item in payload.items])}


@router.post("/typing/check")
def check_typing_answer(payload: TypingCheckRequest) -> dict[str, Any]:
    """Grade one typed Vietnamese meaning (stateless, works for guests)."""
    return typing_service.check(
        word=payload.word, pos=payload.pos, meaning=payload.meaning, answer=payload.answer
    )


# ---------------------------------------------------------------------------
# 8. Optional Synced Progress & XP Tree (Never Blocks Guests)
# ---------------------------------------------------------------------------


@router.get("/progress")
def get_learning_progress(
    user: UserProfile | None = Depends(get_optional_user),
) -> dict[str, Any]:
    """Return user's synced XP tree, streak, weekly activity (T2-CN), and completed lessons (guest-safe)."""
    return learning_service.get_progress(user.id if user else None)


@router.post("/progress/xp")
def record_learning_xp(
    payload: RecordXpRequest,
    user: UserProfile | None = Depends(get_optional_user),
) -> dict[str, Any]:
    """Award XP, advance tree stage (1..6), update streak/weekly activity, and record lesson completion."""
    return learning_service.record_xp(
        user.id if user else None,
        event_type=payload.event_type,
        xp_delta=payload.xp_delta,
        lesson_id=payload.lesson_id,
        module_type=payload.module_type,
        score=payload.score,
        total_questions=payload.total_questions,
    )


# ---------------------------------------------------------------------------
# 9. Flashcard Decks & SM-2 Spaced Repetition
# ---------------------------------------------------------------------------


@router.get("/decks")
def list_flashcard_decks(
    include_cards: bool = Query(default=False),
    user: UserProfile | None = Depends(get_optional_user),
) -> dict[str, Any]:
    """List authenticated user's flashcard decks (returns clean empty guest payload if not logged in)."""
    return learning_service.list_decks(
        user.id if user else None, include_cards=include_cards
    )


@router.post("/decks", status_code=status.HTTP_201_CREATED)
def create_flashcard_deck(
    payload: CreateDeckRequest,
    user: UserProfile = Depends(get_current_user),
) -> dict[str, Any]:
    """Create a custom flashcard deck (optionally with initial enriched cards)."""
    try:
        return learning_service.create_deck(
            user.id,
            title=payload.title,
            description=payload.description,
            category=payload.category,
            level=payload.level,
            color=payload.color,
            cards=[c.model_dump() for c in payload.cards] if payload.cards else None,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.get("/decks/{deck_id}")
def get_flashcard_deck(
    deck_id: int,
    user: UserProfile = Depends(get_current_user),
) -> dict[str, Any]:
    """Fetch a single flashcard deck with all cards and SM-2 due state."""
    deck = learning_service.get_deck(user.id, deck_id)
    if deck is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Deck not found")
    return deck


@router.delete("/decks/{deck_id}")
def delete_flashcard_deck(
    deck_id: int,
    user: UserProfile = Depends(get_current_user),
) -> dict[str, Any]:
    """Delete a flashcard deck owned by the current user."""
    deleted = learning_service.delete_deck(user.id, deck_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Deck not found")
    return {"deleted": True, "deck_id": deck_id}


@router.post("/decks/{deck_id}/cards", status_code=status.HTTP_201_CREATED)
def add_cards_to_deck(
    deck_id: int,
    payload: AddCardsRequest,
    user: UserProfile = Depends(get_current_user),
) -> dict[str, Any]:
    """Add one or more cards to a deck, auto-hydrating missing fields from dictionary.db."""
    try:
        cards = learning_service.add_cards_to_deck(
            user.id, deck_id, [c.model_dump() for c in payload.cards]
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    if cards is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Deck not found")
    return {"deck_id": deck_id, "added_count": len(cards), "cards": cards}


@router.delete("/decks/{deck_id}/cards/{card_id}")
def delete_deck_card(
    deck_id: int,
    card_id: int,
    user: UserProfile = Depends(get_current_user),
) -> dict[str, Any]:
    """Delete a single flashcard from a deck."""
    deleted = learning_service.delete_card(user.id, deck_id, card_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Card not found")
    return {"deleted": True, "deck_id": deck_id, "card_id": card_id}


@router.post("/cards/{card_id}/review")
def review_flashcard(
    card_id: int,
    payload: ReviewCardRequest,
    user: UserProfile = Depends(get_current_user),
) -> dict[str, Any]:
    """Record a flashcard review using SM-2 spaced repetition and award +15 XP."""
    try:
        result = learning_service.review_card(
            user.id,
            card_id,
            quality=payload.quality,
            rating=payload.rating,
            award_xp=payload.award_xp,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    if result is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Card not found")
    return result
