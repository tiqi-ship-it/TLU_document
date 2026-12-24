"""Canonical Pydantic schemas for the LexiLibre Unlimited Vocabulary Lookup API."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

LanguagePair = Literal["en-vi", "en-en", "vi-en"]
AiMode = Literal[
    "explain",
    "confusable",
    "examples",
    "usage",
    "collocations",
    "quiz",
    "mistakes",
]


# ---------------------------------------------------------------------------
# Lookup & Dictionary Models
# ---------------------------------------------------------------------------


class LookupPolicy(BaseModel):
    """Permanent unlimited policy contract — never returns quotas or credits."""

    unlimited: bool = True
    remaining: None = None


class ResolutionMeta(BaseModel):
    tier: Literal["local_db", "external_cache", "external_fallback", "not_found"]
    latency_ms: int = 0
    sources: list[str] = Field(default_factory=list)


class CefrItem(BaseModel):
    level: Literal["A1", "A2", "B1", "B2", "C1", "C2"]
    pos: str = ""
    source: str


class AccentPronunciation(BaseModel):
    ipa: str | None = None
    ipa_variants: list[str] = Field(default_factory=list)
    audio_url: str | None = None
    audio_mime: str | None = None
    source: str | None = None
    tts_lang: str = "en-US"


class PronunciationBundle(BaseModel):
    word: str = ""
    uk: AccentPronunciation = Field(
        default_factory=lambda: AccentPronunciation(tts_lang="en-GB")
    )
    us: AccentPronunciation = Field(
        default_factory=lambda: AccentPronunciation(tts_lang="en-US")
    )
    general: AccentPronunciation | None = None


class ExampleItem(BaseModel):
    sentence_en: str
    sentence_vi: str | None = None
    source: str


class SenseItem(BaseModel):
    model_config = ConfigDict(populate_by_name=True, serialize_by_alias=True)

    order: int
    definition_en: str | None = None
    meaning_vi: str | None = None
    register_label: str | None = Field(
        default=None,
        alias="register",
        serialization_alias="register",
    )
    region: str | None = None
    domain: str | None = None
    source: str | None = None
    examples: list[ExampleItem] = Field(default_factory=list)


class PosDefinitionGroup(BaseModel):
    pos: str
    senses: list[SenseItem] = Field(default_factory=list)


class RelationItem(BaseModel):
    word: str
    pos: str | None = None
    meaning_vi: str | None = None
    definition_en: str | None = None
    score: float | None = None
    source: str


class CollocationItem(BaseModel):
    word: str
    phrase: str
    pos: str | None = None
    meaning_vi: str | None = None
    definition_en: str | None = None
    score: float | None = None
    source: str


class UkUsDifferenceItem(BaseModel):
    diff_type: str
    uk_term: str | None = None
    us_term: str | None = None
    uk_note: str | None = None
    us_note: str | None = None
    source: str


class UsageNoteItem(BaseModel):
    note_type: str
    title: str | None = None
    content_en: str
    content_vi: str | None = None
    source: str


class EntrySections(BaseModel):
    synonyms: list[RelationItem] = Field(default_factory=list)
    antonyms: list[RelationItem] = Field(default_factory=list)
    word_family: list[RelationItem] = Field(default_factory=list)
    related_words: list[RelationItem] = Field(default_factory=list)
    collocations: list[CollocationItem] = Field(default_factory=list)
    phrasal_verbs: list[RelationItem] = Field(default_factory=list)
    idioms: list[RelationItem] = Field(default_factory=list)
    common_expressions: list[RelationItem] = Field(default_factory=list)
    uk_us_differences: list[UkUsDifferenceItem] = Field(default_factory=list)
    usage_notes: list[UsageNoteItem] = Field(default_factory=list)


class SuggestionItem(BaseModel):
    word: str
    entry_type: str = "word"
    pos: str | None = None
    meaning_preview: str | None = None
    match_type: Literal["exact", "prefix", "fuzzy"] = "fuzzy"
    score: float | None = None


class LookupResult(BaseModel):
    query: str
    headword: str
    headword_norm: str
    language_pair: str = "en-vi"
    entry_type: str = "word"
    found: bool
    inflected_from: str | None = None
    lookup_policy: LookupPolicy = Field(default_factory=LookupPolicy)
    resolution: ResolutionMeta
    cefr: list[CefrItem] = Field(default_factory=list)
    pronunciation: PronunciationBundle = Field(default_factory=PronunciationBundle)
    meanings_by_pos: list[PosDefinitionGroup] = Field(default_factory=list)
    sections: EntrySections = Field(default_factory=EntrySections)
    suggestions: list[SuggestionItem] = Field(default_factory=list)


class SuggestResponse(BaseModel):
    query: str
    language_pair: str
    suggestions: list[SuggestionItem] = Field(default_factory=list)
    latency_ms: int = 0


class AudioResolveResponse(BaseModel):
    word: str
    accent: Literal["uk", "us"]
    audio_url: str | None = None
    mime: str | None = None
    source: str = "browser_tts"
    fallback_tts_lang: str
    verified: bool = False


# ---------------------------------------------------------------------------
# Auth Models
# ---------------------------------------------------------------------------


class RegisterRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=254)
    username: str = Field(..., min_length=2, max_length=40)
    password: str = Field(..., min_length=6, max_length=128)
    display_name: str | None = Field(default=None, max_length=80)


class LoginRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    identifier: str = Field(default="", max_length=254)
    password: str = Field(..., min_length=1, max_length=128)
    email: str | None = None
    username: str | None = None

    @model_validator(mode="after")
    def resolve_identifier(self) -> "LoginRequest":
        ident = (self.identifier or self.email or self.username or "").strip()
        if not ident:
            raise ValueError("identifier (email or username) is required")
        self.identifier = ident
        return self


class UserProfile(BaseModel):
    id: str
    email: str
    username: str
    display_name: str | None = None
    created_at: str
    last_login_at: str | None = None


class AuthResponse(BaseModel):
    authenticated: bool
    user: UserProfile | None = None
    access_token: str | None = None
    token_type: str = "bearer"


# ---------------------------------------------------------------------------
# Favorites, Topics & Sync Models
# ---------------------------------------------------------------------------


class TopicItem(BaseModel):
    id: int
    name: str
    color: str = "#2563EB"
    count: int = 0
    created_at: str = ""


class TopicCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=60)
    color: str = Field(default="#2563EB", max_length=20)


class TopicUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=60)
    color: str | None = Field(default=None, max_length=20)


class FavoriteItem(BaseModel):
    id: int
    headword: str
    word: str
    headword_norm: str
    language_pair: str = "en-vi"
    pos_snapshot: str | None = None
    ipa_snapshot: str | None = None
    meaning_snapshot: str | None = None
    cefr_snapshot: str | None = None
    personal_note: str = ""
    topics: list[TopicItem] = Field(default_factory=list)
    topic_names: list[str] = Field(default_factory=list)
    created_at: str
    updated_at: str


class FavoriteCreateRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    word: str = Field(default="", max_length=200)
    headword: str | None = None
    language_pair: str = Field(default="en-vi")
    topics: list[str] = Field(default_factory=list)
    personal_note: str = Field(default="", max_length=2000)
    pos_snapshot: str | None = None
    ipa_snapshot: str | None = None
    meaning_snapshot: str | None = None
    cefr_snapshot: str | None = None

    @model_validator(mode="after")
    def resolve_word(self) -> "FavoriteCreateRequest":
        w = (self.word or self.headword or "").strip()
        if not w:
            raise ValueError("word is required")
        self.word = w
        return self


class FavoriteUpdateRequest(BaseModel):
    topics: list[str] | None = None
    personal_note: str | None = Field(default=None, max_length=2000)


class FavoritesListResponse(BaseModel):
    items: list[FavoriteItem] = Field(default_factory=list)
    total: int = 0
    topics: list[TopicItem] = Field(default_factory=list)


class GuestFavoriteInput(BaseModel):
    model_config = ConfigDict(extra="ignore")

    word: str = ""
    headword: str | None = None
    language_pair: str = "en-vi"
    topics: list[str] = Field(default_factory=list)
    personal_note: str = ""
    pos_snapshot: str | None = None
    ipa_snapshot: str | None = None
    meaning_snapshot: str | None = None
    cefr_snapshot: str | None = None

    @model_validator(mode="after")
    def resolve_word(self) -> "GuestFavoriteInput":
        self.word = (self.word or self.headword or "").strip()
        return self


class GuestHistoryInput(BaseModel):
    model_config = ConfigDict(extra="ignore")

    query: str = ""
    word: str | None = None
    language_pair: str = "en-vi"
    found: bool = True
    lookup_count: int = 1
    last_searched_at: str | None = None

    @model_validator(mode="after")
    def resolve_query(self) -> "GuestHistoryInput":
        self.query = (self.query or self.word or "").strip()
        return self


class SyncGuestRequest(BaseModel):
    favorites: list[GuestFavoriteInput] = Field(default_factory=list)
    history: list[GuestHistoryInput] = Field(default_factory=list)
    topics: list[TopicCreateRequest] = Field(default_factory=list)


class SyncGuestResponse(BaseModel):
    merged_favorites: int = 0
    merged_history: int = 0
    merged_topics: int = 0
    total_favorites: int = 0
    total_history: int = 0


# ---------------------------------------------------------------------------
# History Models
# ---------------------------------------------------------------------------


class HistoryItem(BaseModel):
    id: int
    query: str
    headword_norm: str
    language_pair: str = "en-vi"
    found: bool = True
    lookup_count: int = 1
    last_searched_at: str
    is_favorite: bool = False
    ipa_preview: str | None = None
    pos_preview: str | None = None
    meaning_preview: str | None = None
    cefr_preview: str | None = None


class HistoryCreateRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=200)
    language_pair: str = "en-vi"
    found: bool = True


class HistoryListResponse(BaseModel):
    items: list[HistoryItem] = Field(default_factory=list)
    total: int = 0


# ---------------------------------------------------------------------------
# Optional AI Enhancement Models
# ---------------------------------------------------------------------------


class AiEnhanceRequest(BaseModel):
    word: str = Field(..., min_length=1, max_length=200)
    lang: str = "en-vi"
    mode: AiMode = "explain"
    context: str | None = Field(default=None, max_length=500)


class AiEnhanceResponse(BaseModel):
    available: bool
    ai_generated: bool = False
    word: str
    mode: str
    reason: str | None = None
    message: str | None = None
    title: str | None = None
    content_md: str | None = None
    bullets: list[str] = Field(default_factory=list)
    examples: list[dict[str, str]] = Field(default_factory=list)
    disclaimer: str = (
        "Nội dung do AI mở rộng — không thay thế dữ liệu từ điển chuẩn đã xác thực."
    )
    model: str | None = None


# ---------------------------------------------------------------------------
# System / Health / Stats / Featured Models
# ---------------------------------------------------------------------------


class DatasetVersionItem(BaseModel):
    dataset_key: str
    display_name: str
    license: str
    source_url: str
    record_count: int
    ingested_at: str


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    dictionary_entries: int = 0
    en_vi_entries: int = 0
    vi_en_entries: int = 0
    fts_ok: bool = False
    app_db_ok: bool = False
    ai_enabled: bool = False
    external_fallback_enabled: bool = True
    unlimited_policy: Literal["permanent_unlimited"] = "permanent_unlimited"
    datasets: list[DatasetVersionItem] = Field(default_factory=list)


class DailyTelemetryItem(BaseModel):
    stat_date: str
    total_lookups: int
    local_db_hits: int
    cache_hits: int
    fallback_hits: int
    not_found_count: int
    avg_latency_ms: float


class StatsResponse(BaseModel):
    unlimited_policy: Literal["permanent_unlimited"] = "permanent_unlimited"
    total_lookups: int = 0
    local_db_hits: int = 0
    cache_hits: int = 0
    fallback_hits: int = 0
    not_found_count: int = 0
    local_hit_ratio: float = 1.0
    avg_latency_ms: float = 0.0
    daily: list[DailyTelemetryItem] = Field(default_factory=list)
    dictionary_totals: dict[str, int] = Field(default_factory=dict)


class FeaturedWordItem(BaseModel):
    word: str
    entry_type: str = "word"
    pos: str | None = None
    ipa_uk: str | None = None
    ipa_us: str | None = None
    cefr: str | None = None
    meaning_vi: str | None = None
    definition_en: str | None = None
    category: str = "featured"


class FeaturedResponse(BaseModel):
    word_of_the_day: FeaturedWordItem | None = None
    categories: dict[str, list[FeaturedWordItem]] = Field(default_factory=dict)
    quick_try: list[str] = Field(default_factory=list)
