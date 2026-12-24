"""Idempotent SQLite schema initializers for dictionary.db and app_state.db."""

from __future__ import annotations

import sqlite3

from app.config import settings
from app.db.connections import app_db, dict_db

DICTIONARY_SCHEMA_SQL = """
-- 1. Core Dictionary Headwords (single words, phrases, phrasal verbs, collocations, idioms)
CREATE TABLE IF NOT EXISTS entries (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    headword        TEXT NOT NULL,
    headword_norm   TEXT NOT NULL,
    language_pair   TEXT NOT NULL DEFAULT 'en-vi',
    entry_type      TEXT NOT NULL DEFAULT 'word',
    word_count      INTEGER NOT NULL DEFAULT 1,
    frequency_rank  INTEGER,
    primary_source  TEXT NOT NULL,
    is_cached_ext   INTEGER NOT NULL DEFAULT 0,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(headword_norm, language_pair)
);
CREATE INDEX IF NOT EXISTS idx_entries_norm ON entries(headword_norm);
CREATE INDEX IF NOT EXISTS idx_entries_type ON entries(entry_type, headword_norm);
CREATE INDEX IF NOT EXISTS idx_entries_lang_norm ON entries(language_pair, headword_norm);

-- 2. FTS5 Full-Text & Prefix Autocomplete Index
CREATE VIRTUAL TABLE IF NOT EXISTS entries_fts USING fts5(
    headword,
    headword_norm,
    language_pair UNINDEXED,
    entry_type UNINDEXED,
    content='entries',
    content_rowid='id',
    tokenize='unicode61 remove_diacritics 0',
    prefix='1 2 3 4'
);

-- 3. Pronunciations (UK / US / General IPA + Verified Audio URLs)
CREATE TABLE IF NOT EXISTS pronunciations (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_id          INTEGER NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
    accent            TEXT NOT NULL,
    ipa               TEXT,
    audio_url         TEXT,
    audio_mime        TEXT,
    audio_verified_at TEXT,
    source            TEXT NOT NULL,
    UNIQUE(entry_id, accent, ipa, source)
);
CREATE INDEX IF NOT EXISTS idx_pron_entry ON pronunciations(entry_id, accent);

-- 4. Grouped Senses (POS, English Definition, Vietnamese Meaning, Register, Domain)
CREATE TABLE IF NOT EXISTS senses (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_id        INTEGER NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
    pos             TEXT NOT NULL,
    sense_order     INTEGER NOT NULL DEFAULT 1,
    definition_en   TEXT,
    meaning_vi      TEXT,
    register        TEXT,
    region          TEXT,
    domain          TEXT,
    synset_id       TEXT,
    source          TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_senses_entry_pos ON senses(entry_id, pos, sense_order);
CREATE INDEX IF NOT EXISTS idx_senses_synset ON senses(synset_id);

-- 5. Contextual Examples (Attached to Sense or Entry, with Optional Verified Vietnamese Translation)
CREATE TABLE IF NOT EXISTS examples (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_id        INTEGER NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
    sense_id        INTEGER REFERENCES senses(id) ON DELETE CASCADE,
    sentence_en     TEXT NOT NULL,
    sentence_vi     TEXT,
    source          TEXT NOT NULL,
    UNIQUE(entry_id, sentence_en)
);
CREATE INDEX IF NOT EXISTS idx_examples_entry ON examples(entry_id);
CREATE INDEX IF NOT EXISTS idx_examples_sense ON examples(sense_id);

-- 6. Bilingual Example Corpus (Tatoeba / ManyThings vie-eng.zip for on-demand phrase/word example matching)
CREATE TABLE IF NOT EXISTS bilingual_corpus (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    sentence_en     TEXT NOT NULL,
    sentence_vi     TEXT NOT NULL,
    word_count      INTEGER NOT NULL,
    source          TEXT NOT NULL DEFAULT 'tatoeba_manythings_cc_by'
);
CREATE VIRTUAL TABLE IF NOT EXISTS bilingual_corpus_fts USING fts5(
    sentence_en,
    content='bilingual_corpus',
    content_rowid='id',
    tokenize='unicode61'
);

-- 7. Lexical & Semantic Relations (Only Stored When Verified Real Data Exists)
CREATE TABLE IF NOT EXISTS relations (
    id                   INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_id             INTEGER NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
    relation_type        TEXT NOT NULL,
    target_word          TEXT NOT NULL,
    target_pos           TEXT,
    target_meaning_vi    TEXT,
    target_definition_en TEXT,
    score                REAL DEFAULT 1.0,
    source               TEXT NOT NULL,
    UNIQUE(entry_id, relation_type, target_word)
);
CREATE INDEX IF NOT EXISTS idx_relations_entry_type ON relations(entry_id, relation_type, score DESC);

-- 8. Verified CEFR Levels (STRICTLY from CEFR-J v1.5 & Octanove C1/C2 — NEVER guessed)
CREATE TABLE IF NOT EXISTS cefr_levels (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    headword_norm   TEXT NOT NULL,
    pos             TEXT NOT NULL DEFAULT '',
    cefr_level      TEXT NOT NULL CHECK (cefr_level IN ('A1','A2','B1','B2','C1','C2')),
    source          TEXT NOT NULL,
    UNIQUE(headword_norm, pos, source)
);
CREATE INDEX IF NOT EXISTS idx_cefr_norm ON cefr_levels(headword_norm);

-- 9. Verified UK vs US Differences (Spelling, Vocabulary & Meaning Divergences)
CREATE TABLE IF NOT EXISTS uk_us_differences (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    headword_norm   TEXT NOT NULL,
    diff_type       TEXT NOT NULL,
    uk_term         TEXT,
    us_term         TEXT,
    uk_note         TEXT,
    us_note         TEXT,
    source          TEXT NOT NULL DEFAULT 'hyperreality_mit',
    UNIQUE(headword_norm, diff_type, uk_term, us_term)
);
CREATE INDEX IF NOT EXISTS idx_ukus_norm ON uk_us_differences(headword_norm);

-- 10. Verified Usage Notes (Common Mistakes, Formal/Informal Contrasts — Populated ONLY from Verified Sources)
CREATE TABLE IF NOT EXISTS usage_notes (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_id        INTEGER NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
    note_type       TEXT NOT NULL,
    title           TEXT,
    content_en      TEXT NOT NULL,
    content_vi      TEXT,
    source          TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_usage_notes_entry ON usage_notes(entry_id, note_type);

-- 11. External Provider Enrichment & Negative Cache (Prevents Repeated Upstream Calls)
CREATE TABLE IF NOT EXISTS provider_cache (
    cache_key       TEXT PRIMARY KEY,
    provider        TEXT NOT NULL,
    status          TEXT NOT NULL,
    payload_json    TEXT,
    fetched_at      TEXT NOT NULL DEFAULT (datetime('now')),
    expires_at      TEXT
);
CREATE INDEX IF NOT EXISTS idx_pcache_provider ON provider_cache(provider, expires_at);

-- 12. Dataset Provenance & Attribution Ledger
CREATE TABLE IF NOT EXISTS dataset_versions (
    dataset_key     TEXT PRIMARY KEY,
    display_name    TEXT NOT NULL,
    license         TEXT NOT NULL,
    source_url      TEXT NOT NULL,
    record_count    INTEGER NOT NULL,
    sha256          TEXT,
    ingested_at     TEXT NOT NULL DEFAULT (datetime('now'))
);
"""


APP_STATE_SCHEMA_SQL = """
-- 1. Optional User Accounts (Lookup works 100% identically without an account)
CREATE TABLE IF NOT EXISTS users (
    id              TEXT PRIMARY KEY,
    email           TEXT NOT NULL UNIQUE,
    username        TEXT NOT NULL UNIQUE,
    display_name    TEXT,
    password_hash   TEXT NOT NULL,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    last_login_at   TEXT
);

-- 2. Auth Sessions (Revocable on Logout; Logout NEVER deletes user favorites/history)
CREATE TABLE IF NOT EXISTS user_sessions (
    id              TEXT PRIMARY KEY,
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash      TEXT NOT NULL UNIQUE,
    expires_at      TEXT NOT NULL,
    revoked_at      TEXT,
    created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON user_sessions(user_id);

-- 3. Persistent Saved Favorites (Per User)
CREATE TABLE IF NOT EXISTS favorites (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id          TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    headword         TEXT NOT NULL,
    headword_norm    TEXT NOT NULL,
    language_pair    TEXT NOT NULL DEFAULT 'en-vi',
    pos_snapshot     TEXT,
    ipa_snapshot     TEXT,
    meaning_snapshot TEXT,
    cefr_snapshot    TEXT,
    personal_note    TEXT DEFAULT '',
    created_at       TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at       TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, headword_norm, language_pair)
);
CREATE INDEX IF NOT EXISTS idx_favorites_user_created ON favorites(user_id, created_at DESC);

-- 4. User Topics / Tags for Organizing Favorites
CREATE TABLE IF NOT EXISTS favorite_topics (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    color           TEXT DEFAULT '#2563EB',
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, name)
);

CREATE TABLE IF NOT EXISTS favorite_topic_map (
    favorite_id     INTEGER NOT NULL REFERENCES favorites(id) ON DELETE CASCADE,
    topic_id        INTEGER NOT NULL REFERENCES favorite_topics(id) ON DELETE CASCADE,
    PRIMARY KEY (favorite_id, topic_id)
);

-- 5. Persistent Search History
CREATE TABLE IF NOT EXISTS search_history (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id          TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    query            TEXT NOT NULL,
    headword_norm    TEXT NOT NULL,
    language_pair    TEXT NOT NULL DEFAULT 'en-vi',
    found            INTEGER NOT NULL DEFAULT 1,
    lookup_count     INTEGER NOT NULL DEFAULT 1,
    last_searched_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, headword_norm, language_pair)
);
CREATE INDEX IF NOT EXISTS idx_history_user_time ON search_history(user_id, last_searched_at DESC);

-- 6. Aggregate Stats-Only Telemetry (Observability ONLY — NEVER enforces any limit or gate)
CREATE TABLE IF NOT EXISTS lookup_telemetry_daily (
    stat_date        TEXT PRIMARY KEY,
    total_lookups    INTEGER NOT NULL DEFAULT 0,
    local_db_hits    INTEGER NOT NULL DEFAULT 0,
    cache_hits       INTEGER NOT NULL DEFAULT 0,
    fallback_hits    INTEGER NOT NULL DEFAULT 0,
    not_found_count  INTEGER NOT NULL DEFAULT 0,
    total_latency_ms INTEGER NOT NULL DEFAULT 0
);

-- 7. Optional Learning Progress (Gamified XP Tree, Streak, Weekly Activity — Zero Quotas)
CREATE TABLE IF NOT EXISTS user_learning_progress (
    user_id            TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    total_xp           INTEGER NOT NULL DEFAULT 0,
    stage              INTEGER NOT NULL DEFAULT 1,
    streak_days        INTEGER NOT NULL DEFAULT 0,
    longest_streak     INTEGER NOT NULL DEFAULT 0,
    last_active_date   TEXT,
    week_activity_json TEXT NOT NULL DEFAULT '{}',
    total_lookups      INTEGER NOT NULL DEFAULT 0,
    total_reviews      INTEGER NOT NULL DEFAULT 0,
    total_lessons      INTEGER NOT NULL DEFAULT 0,
    updated_at         TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 8. Completed Grammar / Vocab / Topic Lessons per User
CREATE TABLE IF NOT EXISTS user_lesson_completions (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id            TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id          TEXT NOT NULL,
    module_type        TEXT NOT NULL DEFAULT 'grammar',
    score              INTEGER,
    total_questions    INTEGER,
    completed_at       TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, lesson_id)
);
CREATE INDEX IF NOT EXISTS idx_lesson_completions_user
    ON user_lesson_completions(user_id, completed_at DESC);

-- 9. Custom Flashcard Decks (Unlimited decks & cards per user)
CREATE TABLE IF NOT EXISTS flashcard_decks (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id            TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title              TEXT NOT NULL,
    description        TEXT NOT NULL DEFAULT '',
    category           TEXT NOT NULL DEFAULT 'custom',
    level              TEXT,
    color              TEXT NOT NULL DEFAULT '#14B8A6',
    created_at         TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at         TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_flashcard_decks_user
    ON flashcard_decks(user_id, updated_at DESC);

-- 10. Flashcard Cards with SM-2 Spaced Repetition Scheduling
CREATE TABLE IF NOT EXISTS flashcard_cards (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    deck_id            INTEGER NOT NULL REFERENCES flashcard_decks(id) ON DELETE CASCADE,
    user_id            TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    headword           TEXT NOT NULL,
    headword_norm      TEXT NOT NULL,
    pos                TEXT,
    cefr               TEXT,
    ipa_uk             TEXT,
    ipa_us             TEXT,
    meaning_vi         TEXT NOT NULL DEFAULT '',
    definition_en      TEXT,
    example_en         TEXT,
    example_vi         TEXT,
    note               TEXT NOT NULL DEFAULT '',
    ease_factor        REAL NOT NULL DEFAULT 2.5,
    interval_days      INTEGER NOT NULL DEFAULT 0,
    repetitions        INTEGER NOT NULL DEFAULT 0,
    lapses             INTEGER NOT NULL DEFAULT 0,
    next_review_at     TEXT NOT NULL DEFAULT (datetime('now')),
    last_reviewed_at   TEXT,
    created_at         TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at         TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(deck_id, headword_norm)
);
CREATE INDEX IF NOT EXISTS idx_flashcard_cards_deck
    ON flashcard_cards(deck_id, id ASC);
CREATE INDEX IF NOT EXISTS idx_flashcard_cards_due
    ON flashcard_cards(user_id, next_review_at ASC);
"""


def init_dictionary_db(conn: sqlite3.Connection) -> None:
    """Create all dictionary.db tables, indexes, and FTS5 virtual tables idempotently."""
    conn.executescript(DICTIONARY_SCHEMA_SQL)
    conn.commit()


def init_app_state_db(conn: sqlite3.Connection) -> None:
    """Create all app_state.db tables and indexes idempotently (zero quota columns)."""
    conn.executescript(APP_STATE_SCHEMA_SQL)
    conn.commit()


def ensure_databases() -> None:
    """Ensure DATA_DIR exists and initialize both dictionary.db and app_state.db idempotently."""
    settings.DATA_DIR.mkdir(parents=True, exist_ok=True)
    settings.RAW_DATA_DIR.mkdir(parents=True, exist_ok=True)
    settings.BACKUP_DIR.mkdir(parents=True, exist_ok=True)

    with dict_db(readonly=False) as dconn:
        init_dictionary_db(dconn)

    with app_db() as aconn:
        init_app_state_db(aconn)
