"""Automated QA & Verification for the 5-Module LexiLibre Learning Platform.

Covers ALL `/api/v1/learning/*` endpoints, live `dictionary.db` hydration,
unauthenticated bulk deck enrichment, guest-safe defaults, authenticated XP/stage/streak
progression, SM-2 spaced repetition flashcard deck CRUD & intervals, SPA route serving,
static `/art/*.jpg` assets, and zero-quota policy invariants.

ISOLATION:
- Uses `conftest.py`'s autouse `isolated_app_db` fixture (`tmp_path/app_state.db`) so
  production `forum/data/app_state.db` is NEVER modified or polluted.
"""

from __future__ import annotations

import ast
import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

FORUM_ROOT = Path(__file__).resolve().parents[2]
PROD_DICT_DB = FORUM_ROOT / "data" / "dictionary.db"

EXPECTED_TOPIC_SLUGS = (
    "education",
    "environment",
    "technology",
    "health",
    "economy",
    "science",
    "culture",
    "work",
    "travel",
    "media",
    "society",
    "law",
)


def _register_and_auth_headers(
    client: TestClient,
    *,
    email: str,
    username: str,
    password: str = "LearningPass#2026",
) -> tuple[str, dict[str, str]]:
    """Register a fresh user on the isolated tmp_path DB and return (user_id, auth_headers)."""
    resp = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "username": username,
            "password": password,
            "display_name": "QA Learner",
        },
    )
    assert resp.status_code == 201, f"Register failed: {resp.status_code} {resp.text}"
    body = resp.json()
    assert body["authenticated"] is True
    token = body["access_token"]
    assert token
    return str(body["user"]["id"]), {"Authorization": f"Bearer {token}"}


# ---------------------------------------------------------------------------
# 1. Overview (Real Aggregate Counts + Permanent Unlimited Policy)
# ---------------------------------------------------------------------------


def test_learning_overview_counts_and_unlimited_policy(client: TestClient) -> None:
    """Verify GET /api/v1/learning/overview returns real live counts & unlimited policy."""
    resp = client.get("/api/v1/learning/overview")
    assert resp.status_code == 200
    data = resp.json()

    assert data["grammar_lessons_count"] == 49
    assert data["grammar_levels_count"] == 6
    assert data["cefr_vocab_lessons_count"] == 796
    assert data["cefr_vocab_words_count"] == 9513
    assert data["topic_vocab_count"] == 12
    assert data["topic_vocab_words_count"] == 432
    assert data["dictionary_entries_count"] == 235_601
    assert data["ipa_phonemes_count"] == 44
    assert data["resources_count"] == 8
    assert data["unlimited_policy"] == "permanent_unlimited"

    breakdown = data["cefr_breakdown"]
    assert [row["level"] for row in breakdown] == ["A1", "A2", "B1", "B2", "C1", "C2"]
    assert all(row["total_words"] > 0 and row["total_lessons"] > 0 for row in breakdown)
    assert sum(row["total_words"] for row in breakdown) == data["cefr_vocab_words_count"]
    assert sum(row["total_lessons"] for row in breakdown) == data["cefr_vocab_lessons_count"]


# ---------------------------------------------------------------------------
# 2. Grammar Roadmap (6 Levels A1–C2, 49 Lessons, Quizzes + Placement)
# ---------------------------------------------------------------------------


def test_grammar_roadmap_all_levels_unlocked_quizzes_and_detail(client: TestClient) -> None:
    """Verify GET /api/v1/learning/grammar returns 6 A1–C2 levels, 49 lessons,
    placement quizzes, lesson quizzes, level filtering, and single-lesson detail.
    """
    resp = client.get("/api/v1/learning/grammar")
    assert resp.status_code == 200
    data = resp.json()

    assert data["total_levels"] == 6
    assert data["total_lessons"] == 49
    assert data["all_unlocked"] is True
    assert len(data["levels"]) == 6
    assert len(data["lessons"]) == 49
    assert [lvl["level"] for lvl in data["levels"]] == ["A1", "A2", "B1", "B2", "C1", "C2"]

    seen_ids: set[str] = set()
    for lvl in data["levels"]:
        expected = 19 if lvl["level"] == "A1" else 6
        assert lvl["lesson_count"] == expected
        assert [ls["order"] for ls in lvl["lessons"]] == list(range(1, expected + 1))

        # Placement quiz: 5 well-formed multiple-choice questions per level
        pq = lvl["placement_quiz"]
        assert len(pq) == 5, f"Expected 5 placement quiz questions for {lvl['level']}"
        for q in pq:
            assert q["question"].strip()
            assert len(q["options"]) == 4
            assert 0 <= q["answer_index"] < len(q["options"])
            assert q["explanation_vi"].strip()

        for ls in lvl["lessons"]:
            assert ls["id"] not in seen_ids
            seen_ids.add(ls["id"])
            assert ls["unlocked"] is True
            assert ls["level"] == lvl["level"]
            assert ls["title"].strip()
            assert ls["explanation_vi"].strip()
            assert len(ls["formulas"]) >= 1
            assert len(ls["examples"]) >= 2
            assert all(ex["en"].strip() and ex["vi"].strip() for ex in ls["examples"])
            assert len(ls["common_mistakes"]) >= 1
            if "tables" in ls:
                continue  # bài ba mức, kiểm tra ở test_grammar_a1_content.py
            assert len(ls["quiz"]) >= 3
            for lq in ls["quiz"]:
                assert lq["question"].strip()
                assert len(lq["options"]) == 4
                assert 0 <= lq["answer_index"] < len(lq["options"])
                assert lq["explanation_vi"].strip()

    # Filter by single level
    b2_resp = client.get("/api/v1/learning/grammar", params={"level": "B2"})
    assert b2_resp.status_code == 200
    b2 = b2_resp.json()
    assert b2["total_levels"] == 1
    assert b2["total_lessons"] == 6
    assert b2["levels"][0]["level"] == "B2"

    # Single lesson detail
    detail_resp = client.get("/api/v1/learning/grammar/a1-01-present-simple")
    assert detail_resp.status_code == 200
    detail = detail_resp.json()
    assert detail["id"] == "a1-01-present-simple"
    assert detail["level"] == "A1"
    assert detail["unlocked"] is True

    # Invalid level -> 400; missing lesson -> 404
    assert client.get("/api/v1/learning/grammar", params={"level": "Z9"}).status_code == 400
    assert client.get("/api/v1/learning/grammar/does-not-exist").status_code == 404


# ---------------------------------------------------------------------------
# 3. CEFR Vocabulary Lessons (Live dictionary.db Hydration across A1 & C2)
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("level", "min_ipa", "min_en_def", "min_examples"),
    [
        ("A1", 12, 12, 10),
        ("C2", 10, 10, 8),
    ],
)
def test_cefr_vocab_live_db_hydration_across_a1_and_c2(
    client: TestClient,
    level: str,
    min_ipa: int,
    min_en_def: int,
    min_examples: int,
) -> None:
    """Verify GET /api/v1/learning/cefr-vocab hydrates real IPA, VI meanings, EN defs,
    and examples directly from dictionary.db across A1 and C2.
    """
    resp = client.get(
        "/api/v1/learning/cefr-vocab",
        params={"level": level, "lesson": 1, "lesson_size": 12},
    )
    assert resp.status_code == 200
    data = resp.json()

    assert data["active_level"] == level
    assert data["lesson_number"] == 1
    assert data["lesson_size"] == 12
    assert data["total_words"] > 500
    assert data["total_lessons"] > 50
    assert [lvl["level"] for lvl in data["levels"]] == ["A1", "A2", "B1", "B2", "C1", "C2"]

    words = data["words"]
    assert len(words) == 12

    # Ground-truth check against dictionary.db cefr_levels table
    conn = sqlite3.connect(str(PROD_DICT_DB))
    try:
        for w in words:
            assert w["cefr"] == level
            assert w["headword"].strip()
            assert w["meaning_vi"].strip(), f"Empty VI meaning for CEFR {level} word '{w['headword']}'"
            db_row = conn.execute(
                "SELECT 1 FROM cefr_levels WHERE headword_norm = ? AND cefr_level = ? LIMIT 1",
                (w["headword_norm"], level),
            ).fetchone()
            assert db_row is not None, (
                f"Word '{w['headword_norm']}' not verified in dictionary.db cefr_levels for {level}"
            )
    finally:
        conn.close()

    ipa_count = sum(1 for w in words if (w["ipa_uk"] or w["ipa_us"]))
    en_def_count = sum(1 for w in words if w["definition_en"])
    ex_count = sum(1 for w in words if w["example_en"])
    assert ipa_count >= min_ipa, f"Expected >={min_ipa} hydrated IPA for {level}, got {ipa_count}"
    assert en_def_count >= min_en_def, f"Expected >={min_en_def} EN defs for {level}, got {en_def_count}"
    assert ex_count >= min_examples, f"Expected >={min_examples} examples for {level}, got {ex_count}"

    # Verify deterministic pagination (lesson 2 is disjoint from lesson 1)
    resp2 = client.get(
        "/api/v1/learning/cefr-vocab",
        params={"level": level, "lesson": 2, "lesson_size": 12},
    )
    assert resp2.status_code == 200
    words2 = resp2.json()["words"]
    assert len(words2) == 12
    assert {w["headword_norm"] for w in words}.isdisjoint({w["headword_norm"] for w in words2})


def test_cefr_vocab_search_filter_and_validation(client: TestClient) -> None:
    """Verify substring search `q` and invalid CEFR level handling."""
    resp = client.get(
        "/api/v1/learning/cefr-vocab",
        params={"level": "A1", "q": "happy", "lesson_size": 12},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_words"] >= 1
    assert any(w["headword_norm"] == "happy" for w in data["words"])

    bad = client.get("/api/v1/learning/cefr-vocab", params={"level": "X1"})
    assert bad.status_code == 400


# ---------------------------------------------------------------------------
# 4. Curated Academic & Practical Topics (12 Topics, 36 Live-Hydrated Words)
# ---------------------------------------------------------------------------


def test_topics_catalog_and_education_live_hydration(client: TestClient) -> None:
    """Verify GET /api/v1/learning/topics (12 topics) and /topics/education (36 live words)."""
    list_resp = client.get("/api/v1/learning/topics")
    assert list_resp.status_code == 200
    catalog = list_resp.json()

    assert catalog["total_topics"] == 12
    slugs = tuple(t["slug"] for t in catalog["topics"])
    assert slugs == EXPECTED_TOPIC_SLUGS
    for t in catalog["topics"]:
        assert t["total_words"] == 36
        assert t["total_lessons"] == 3
        assert len(t["sample_words"]) == 5

    # Deep verification of /topics/education
    edu_resp = client.get("/api/v1/learning/topics/education")
    assert edu_resp.status_code == 200
    edu = edu_resp.json()
    assert edu["slug"] == "education"
    assert edu["total_words"] == 36
    assert edu["total_lessons"] == 3
    assert len(edu["lessons"]) == 3
    assert [ls["word_count"] for ls in edu["lessons"]] == [12, 12, 12]
    assert len(edu["words"]) == 36

    assert sum(1 for w in edu["words"] if w["ipa_uk"] or w["ipa_us"]) == 36
    assert sum(1 for w in edu["words"] if w["meaning_vi"].strip()) == 36
    assert sum(1 for w in edu["words"] if w["definition_en"]) >= 30
    assert sum(1 for w in edu["words"] if w["example_en"]) >= 20

    # Verify lesson slicing query parameter
    slice_resp = client.get(
        "/api/v1/learning/topics/education",
        params={"lesson": 2, "lesson_size": 12},
    )
    assert slice_resp.status_code == 200
    sliced = slice_resp.json()
    assert sliced["active_lesson"] == 2
    assert len(sliced["words"]) == 12
    assert [w["headword_norm"] for w in sliced["words"]] == [
        w["headword_norm"] for w in edu["lessons"][1]["words"]
    ]

    # Verify all 12 topics hydrate cleanly (432/432 live words with VI meanings)
    for slug in EXPECTED_TOPIC_SLUGS:
        tr = client.get(f"/api/v1/learning/topics/{slug}")
        assert tr.status_code == 200, f"Topic '{slug}' failed with HTTP {tr.status_code}"
        td = tr.json()
        assert td["total_words"] == 36, f"Topic '{slug}' expected 36 hydrated words, got {td['total_words']}"
        assert all(w["meaning_vi"].strip() for w in td["words"]), (
            f"Topic '{slug}' had a word with empty VI meaning"
        )

    assert client.get("/api/v1/learning/topics/nonexistent-topic").status_code == 404


# ---------------------------------------------------------------------------
# 5. Complete 44 English IPA Phonemes Chart (Live Hydrated Examples)
# ---------------------------------------------------------------------------


def test_ipa_chart_44_phonemes_and_live_hydrated_examples(client: TestClient) -> None:
    """Verify GET /api/v1/learning/ipa-chart returns 44 phonemes (12+8+24) with live examples."""
    resp = client.get("/api/v1/learning/ipa-chart")
    assert resp.status_code == 200
    data = resp.json()

    assert data["total_phonemes"] == 44
    assert data["counts"] == {"monophthongs": 12, "diphthongs": 8, "consonants": 24}

    groups = data["groups"]
    assert len(groups["monophthongs"]) == 12
    assert len(groups["diphthongs"]) == 8
    assert len(groups["consonants"]) == 24

    total_examples = 0
    for grp_name, phonemes in groups.items():
        for ph in phonemes:
            assert ph["symbol"].strip(), f"Empty IPA symbol in {grp_name}"
            assert ph["name_vi"].strip()
            assert ph["tongue_position_vi"].strip()
            assert ph["lip_shape_vi"].strip()
            assert ph["airflow_tip_vi"].strip()
            assert len(ph["common_spellings"]) >= 1
            assert len(ph["examples"]) == 4
            for ex in ph["examples"]:
                total_examples += 1
                assert ex["word"].strip()
                assert ex["ipa_uk"] or ex["ipa_us"], f"Missing live IPA on example '{ex['word']}'"
                assert ex["meaning_vi"].strip(), f"Missing live VI meaning on example '{ex['word']}'"

    assert total_examples == 176

    # Group tab filters
    for grp_name, expected_len in (("monophthongs", 12), ("diphthongs", 8), ("consonants", 24)):
        g_resp = client.get("/api/v1/learning/ipa-chart", params={"group": grp_name})
        assert g_resp.status_code == 200
        g_data = g_resp.json()
        assert list(g_data["groups"].keys()) == [grp_name]
        assert len(g_data["groups"][grp_name]) == expected_len

    assert client.get("/api/v1/learning/ipa-chart", params={"group": "vowels"}).status_code == 400


# ---------------------------------------------------------------------------
# 6. Curated Study Resources & Search/Filter Query Params
# ---------------------------------------------------------------------------


def test_resources_catalog_filters_and_12_thi_detail(client: TestClient) -> None:
    """Verify GET /api/v1/learning/resources, query filters, and /resources/12-thi-tieng-anh."""
    resp = client.get("/api/v1/learning/resources")
    assert resp.status_code == 200
    data = resp.json()

    assert data["total"] == 8
    assert len(data["items"]) == 8
    assert len(data["filters"]["groups"]) >= 4
    assert len(data["filters"]["formats"]) >= 3

    # Filter by group=grammar
    g_resp = client.get("/api/v1/learning/resources", params={"group": "grammar"})
    assert g_resp.status_code == 200
    g_slugs = {r["slug"] for r in g_resp.json()["items"]}
    assert "12-thi-tieng-anh" in g_slugs
    assert all(r["group"] == "grammar" for r in g_resp.json()["items"])

    # Filter by format=cheat-sheet
    f_resp = client.get("/api/v1/learning/resources", params={"format": "cheat-sheet"})
    assert f_resp.status_code == 200
    assert f_resp.json()["total"] >= 2
    assert all(r["format"] == "cheat-sheet" for r in f_resp.json()["items"])

    # Filter by level=B2
    l_resp = client.get("/api/v1/learning/resources", params={"level": "B2"})
    assert l_resp.status_code == 200
    l_slugs = {r["slug"] for r in l_resp.json()["items"]}
    assert "12-thi-tieng-anh" in l_slugs

    # Search by keyword q=IPA
    q_resp = client.get("/api/v1/learning/resources", params={"q": "IPA"})
    assert q_resp.status_code == 200
    q_slugs = {r["slug"] for r in q_resp.json()["items"]}
    assert "44-am-ipa-trong-am" in q_slugs

    # Combined filters
    combo_resp = client.get(
        "/api/v1/learning/resources",
        params={"group": "grammar", "format": "cheat-sheet", "level": "A1", "q": "12 thì"},
    )
    assert combo_resp.status_code == 200
    assert [r["slug"] for r in combo_resp.json()["items"]] == ["12-thi-tieng-anh"]

    # Detail endpoint: /resources/12-thi-tieng-anh
    detail_resp = client.get("/api/v1/learning/resources/12-thi-tieng-anh")
    assert detail_resp.status_code == 200
    detail = detail_resp.json()
    assert detail["slug"] == "12-thi-tieng-anh"
    assert detail["group"] == "grammar"
    assert detail["format"] == "cheat-sheet"
    assert len(detail["sections"]) >= 2

    all_highlights = [
        h for sec in detail["sections"] for h in sec.get("vocab_highlights", [])
    ]
    assert len(all_highlights) >= 4
    assert any(h["meaning_vi"].strip() and (h["ipa_uk"] or h["ipa_us"]) for h in all_highlights)
    assert any(sec.get("table") for sec in detail["sections"])

    assert client.get("/api/v1/learning/resources/not-a-real-guide").status_code == 404


# ---------------------------------------------------------------------------
# 7. Unauthenticated Bulk Flashcard Deck Enrich (Custom Meaning Override)
# ---------------------------------------------------------------------------


def test_bulk_deck_enrich_unauthenticated_with_custom_meaning_override(
    client: TestClient,
) -> None:
    """Verify POST /api/v1/learning/decks/enrich works WITHOUT authentication,
    enriches ['ephemeral', 'run', 'give up'] from dictionary.db, preserves custom
    meaning overrides, handles inflections, and never fabricates data for gibberish.
    """
    custom_run_meaning = "chạy bộ rèn luyện sức khỏe (nghĩa tự nhập)"
    resp = client.post(
        "/api/v1/learning/decks/enrich",
        json={
            "items": [
                {"word": "ephemeral"},
                {"word": "run", "meaning": custom_run_meaning},
                {"word": "give up"},
                {"word": "running"},
                {"word": "xyzqwkjhgf123"},
            ]
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 5
    assert data["matched"] == 4

    by_input = {item["input_word"]: item for item in data["items"]}

    eph = by_input["ephemeral"]
    assert eph["found"] is True
    assert eph["cefr"] == "C2"
    assert eph["ipa_uk"] and "/" in eph["ipa_uk"]
    assert eph["ipa_us"] and "/" in eph["ipa_us"]
    assert eph["meaning_vi"].strip()
    assert eph["definition_en"]
    assert eph["example_en"]

    run_item = by_input["run"]
    assert run_item["found"] is True
    assert run_item["cefr"] == "A1"
    assert run_item["ipa_uk"] and run_item["ipa_us"]
    assert run_item["meaning_vi"] == custom_run_meaning
    assert run_item["dict_meaning_vi"] and run_item["dict_meaning_vi"] != custom_run_meaning
    assert run_item["definition_en"]
    assert run_item["example_en"]

    give_up = by_input["give up"]
    assert give_up["found"] is True
    assert give_up["headword_norm"] == "give up"
    assert give_up["meaning_vi"].strip()
    assert give_up["definition_en"]
    assert give_up["example_en"]

    assert by_input["running"]["found"] is True

    gib = by_input["xyzqwkjhgf123"]
    assert gib["found"] is False
    assert gib["ipa_uk"] is None
    assert gib["ipa_us"] is None
    assert gib["cefr"] is None
    assert gib["definition_en"] is None
    assert gib["example_en"] is None


# ---------------------------------------------------------------------------
# 8. Guest-Safe Calls Without Login (Zero Login Gates)
# ---------------------------------------------------------------------------


def test_guest_safe_progress_and_decks_without_login(
    client: TestClient,
    isolated_app_db: Path,
) -> None:
    """Verify progress & deck read/XP endpoints succeed cleanly for unauthenticated guests
    without writing anything to app_state.db, while protected mutations return 401.
    """
    prog_resp = client.get("/api/v1/learning/progress")
    assert prog_resp.status_code == 200
    prog = prog_resp.json()
    assert prog["authenticated"] is False
    assert prog["total_xp"] == 0
    assert prog["stage"] == 1
    assert prog["stage_name"] == "Hạt giống"
    assert prog["streak_days"] == 0
    assert len(prog["stages"]) == 6
    assert [d["day"] for d in prog["week_activity"]] == ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]
    assert sum(1 for d in prog["week_activity"] if d["is_today"]) == 1

    xp_resp = client.post(
        "/api/v1/learning/progress/xp",
        json={"event_type": "lesson_complete", "lesson_id": "a1-01-present-simple"},
    )
    assert xp_resp.status_code == 200
    xp_data = xp_resp.json()
    assert xp_data["authenticated"] is False
    assert xp_data["persisted"] is False
    assert xp_data["xp_awarded"] == 30

    decks_resp = client.get("/api/v1/learning/decks")
    assert decks_resp.status_code == 200
    assert decks_resp.json() == {"authenticated": False, "total": 0, "decks": []}

    # Protected server-side mutations cleanly return 401 when unauthenticated
    assert client.post("/api/v1/learning/decks", json={"title": "Guest Blocked"}).status_code == 401
    assert client.delete("/api/v1/learning/decks/1").status_code == 401
    assert client.post("/api/v1/learning/cards/1/review", json={"rating": "good"}).status_code == 401

    # Isolated DB stays empty for guest calls
    conn = sqlite3.connect(str(isolated_app_db))
    try:
        assert conn.execute("SELECT COUNT(*) FROM user_learning_progress").fetchone()[0] == 0
        assert conn.execute("SELECT COUNT(*) FROM flashcard_decks").fetchone()[0] == 0
    finally:
        conn.close()


# ---------------------------------------------------------------------------
# 9. Authenticated Progress XP, Stages (1..6), Streak & Lesson Completions
# ---------------------------------------------------------------------------


def test_authenticated_progress_xp_stages_streak_and_lesson_completions(
    client: TestClient,
    isolated_app_db: Path,
) -> None:
    """Verify authenticated XP awards, botanical tree stage transitions, weekly T2–CN
    tracking, multi-day streak continuation, lesson completion persistence, and logout
    preservation on isolated tmp_path app_state.db.
    """
    user_id, headers = _register_and_auth_headers(
        client,
        email="xp_tracker@example.com",
        username="xp_tracker_qa",
    )

    # Initial authenticated progress
    p0 = client.get("/api/v1/learning/progress", headers=headers)
    assert p0.status_code == 200
    d0 = p0.json()
    assert d0["authenticated"] is True
    assert d0["total_xp"] == 0
    assert d0["stage"] == 1
    assert d0["stage_name"] == "Hạt giống"
    assert d0["streak_days"] == 0

    # Event 1: lookup (+5 XP) -> streak becomes 1, today's node active
    r1 = client.post(
        "/api/v1/learning/progress/xp",
        json={"event_type": "lookup"},
        headers=headers,
    )
    assert r1.status_code == 200
    d1 = r1.json()
    assert d1["persisted"] is True
    assert d1["xp_awarded"] == 5
    assert d1["total_xp"] == 5
    assert d1["stage"] == 1
    assert d1["streak_days"] == 1
    assert d1["longest_streak"] == 1
    assert d1["total_lookups"] == 1
    today_node = next(day for day in d1["week_activity"] if day["is_today"])
    assert today_node["active"] is True
    assert today_node["xp"] == 5

    # Event 2: lesson_complete (+30 XP) with lesson_id & quiz score
    r2 = client.post(
        "/api/v1/learning/progress/xp",
        json={
            "event_type": "lesson_complete",
            "lesson_id": "a1-01-present-simple",
            "module_type": "grammar",
            "score": 3,
            "total_questions": 3,
        },
        headers=headers,
    )
    assert r2.status_code == 200
    d2 = r2.json()
    assert d2["total_xp"] == 35
    assert d2["total_lessons"] == 1
    assert d2["completed_count"] == 1
    assert "a1-01-present-simple" in d2["completed_lesson_ids"]
    assert d2["completed_lessons"][0]["score"] == 3

    # Event 3: Advance to Stage 2 ("Nảy mầm", min_xp=100)
    r3 = client.post(
        "/api/v1/learning/progress/xp",
        json={"event_type": "custom", "xp_delta": 70},
        headers=headers,
    )
    assert r3.status_code == 200
    d3 = r3.json()
    assert d3["total_xp"] == 105
    assert d3["stage"] == 2
    assert d3["stage_name"] == "Nảy mầm"
    assert d3["stage_min_xp"] == 100
    assert d3["next_stage_xp"] == 250

    # Event 4: Advance to Stage 3 ("Phát triển thân", min_xp=250)
    r4 = client.post(
        "/api/v1/learning/progress/xp",
        json={"event_type": "custom", "xp_delta": 150},
        headers=headers,
    )
    assert r4.status_code == 200
    d4 = r4.json()
    assert d4["total_xp"] == 255
    assert d4["stage"] == 3
    assert d4["stage_name"] == "Phát triển thân"
    assert d4["next_stage_xp"] == 500

    # Simulate previous active date = yesterday in isolated DB to verify streak increments 1 -> 2
    yesterday_iso = (datetime.now(timezone.utc).date() - timedelta(days=1)).isoformat()
    conn = sqlite3.connect(str(isolated_app_db))
    try:
        conn.execute(
            "UPDATE user_learning_progress SET last_active_date = ? WHERE user_id = ?",
            (yesterday_iso, user_id),
        )
        conn.commit()
    finally:
        conn.close()

    r5 = client.post(
        "/api/v1/learning/progress/xp",
        json={"event_type": "quiz_complete", "lesson_id": "a1-02-nouns-articles", "score": 3, "total_questions": 3},
        headers=headers,
    )
    assert r5.status_code == 200
    d5 = r5.json()
    assert d5["total_xp"] == 285
    assert d5["streak_days"] == 2
    assert d5["longest_streak"] == 2
    assert d5["completed_count"] == 2

    # Logout & re-login preserves all XP progress and completed lessons
    assert client.post("/api/v1/auth/logout", headers=headers).status_code == 200
    client.cookies.clear()
    relogin = client.post(
        "/api/v1/auth/login",
        json={"identifier": "xp_tracker@example.com", "password": "LearningPass#2026"},
    )
    assert relogin.status_code == 200
    headers2 = {"Authorization": f"Bearer {relogin.json()['access_token']}"}
    persisted = client.get("/api/v1/learning/progress", headers=headers2).json()
    assert persisted["total_xp"] == 285
    assert persisted["stage"] == 3
    assert persisted["streak_days"] == 2
    assert set(persisted["completed_lesson_ids"]) == {
        "a1-01-present-simple",
        "a1-02-nouns-articles",
    }


# ---------------------------------------------------------------------------
# 10. Authenticated SM-2 Flashcard Deck CRUD & Review Interval Calculation
# ---------------------------------------------------------------------------


def test_authenticated_sm2_flashcard_deck_crud_and_review_intervals(
    client: TestClient,
) -> None:
    """Verify full flashcard deck CRUD, live dictionary hydration on card creation,
    idempotent card upsert, exact SM-2 interval/EF/lapses/mastery math, and cleanup.
    """
    _, headers = _register_and_auth_headers(
        client,
        email="srs_learner@example.com",
        username="srs_learner_qa",
    )

    # 1. Create deck with 2 initial cards (1 auto-hydrated, 1 with custom meaning)
    create_resp = client.post(
        "/api/v1/learning/decks",
        json={
            "title": "IELTS Academic Core",
            "description": "Bộ thẻ ôn tập SM-2 kiểm thử QA",
            "category": "ielts",
            "level": "C1",
            "color": "#2AC8BB",
            "cards": [
                {"word": "ephemeral"},
                {"word": "run", "meaning": "vận hành, điều hành (custom)"},
            ],
        },
        headers=headers,
    )
    assert create_resp.status_code == 201
    deck = create_resp.json()
    deck_id = deck["id"]
    assert deck["title"] == "IELTS Academic Core"
    assert deck["card_count"] == 2
    assert deck["due_count"] == 2
    assert deck["mastered_count"] == 0

    cards_by_norm = {c["headword_norm"]: c for c in deck["cards"]}
    assert set(cards_by_norm.keys()) == {"ephemeral", "run"}
    assert cards_by_norm["ephemeral"]["cefr"] == "C2"
    assert cards_by_norm["ephemeral"]["ipa_uk"] and cards_by_norm["ephemeral"]["ipa_us"]
    assert cards_by_norm["ephemeral"]["meaning_vi"].strip()
    assert cards_by_norm["run"]["meaning_vi"] == "vận hành, điều hành (custom)"
    assert cards_by_norm["run"]["ipa_us"]

    # 2. List decks with cards included & get single deck detail
    list_resp = client.get(
        "/api/v1/learning/decks",
        params={"include_cards": "true"},
        headers=headers,
    )
    assert list_resp.status_code == 200
    assert list_resp.json()["authenticated"] is True
    assert list_resp.json()["total"] == 1
    assert len(list_resp.json()["decks"][0]["cards"]) == 2

    get_resp = client.get(f"/api/v1/learning/decks/{deck_id}", headers=headers)
    assert get_resp.status_code == 200
    assert get_resp.json()["id"] == deck_id

    # 3. Add a 3rd card ('give up') + idempotent upsert with personal note
    add_resp = client.post(
        f"/api/v1/learning/decks/{deck_id}/cards",
        json={"cards": [{"word": "give up"}]},
        headers=headers,
    )
    assert add_resp.status_code == 201
    assert add_resp.json()["added_count"] == 1
    give_up_card = add_resp.json()["cards"][0]
    assert give_up_card["headword_norm"] == "give up"
    assert give_up_card["meaning_vi"].strip()

    upsert_resp = client.post(
        f"/api/v1/learning/decks/{deck_id}/cards",
        json={"cards": [{"word": "give up", "note": "Cụm động từ hay gặp trong Speaking"}]},
        headers=headers,
    )
    assert upsert_resp.status_code == 201
    assert upsert_resp.json()["cards"][0]["note"] == "Cụm động từ hay gặp trong Speaking"
    assert client.get(f"/api/v1/learning/decks/{deck_id}", headers=headers).json()["card_count"] == 3

    # 4. SM-2 Spaced Repetition Progression on 'ephemeral'
    eph_id = cards_by_norm["ephemeral"]["id"]

    # Review 1: rating='good' (q=4) -> reps=1, interval=1 day, EF=2.5, +15 XP
    rv1 = client.post(
        f"/api/v1/learning/cards/{eph_id}/review",
        json={"rating": "good"},
        headers=headers,
    )
    assert rv1.status_code == 200
    r1 = rv1.json()
    assert r1["quality"] == 4
    assert r1["next_interval_days"] == 1
    assert r1["xp_awarded"] == 15
    assert r1["card"]["repetitions"] == 1
    assert r1["card"]["interval_days"] == 1
    assert r1["card"]["ease_factor"] == pytest.approx(2.5, abs=1e-3)
    assert r1["card"]["lapses"] == 0
    assert r1["card"]["is_due"] is False
    assert r1["card"]["mastered"] is False
    assert r1["progress"]["total_xp"] == 15
    assert r1["progress"]["total_reviews"] == 1

    # Review 2: rating='easy' (q=5) -> reps=2, interval=6 days, EF=2.6
    rv2 = client.post(
        f"/api/v1/learning/cards/{eph_id}/review",
        json={"rating": "easy"},
        headers=headers,
    )
    assert rv2.status_code == 200
    r2 = rv2.json()
    assert r2["quality"] == 5
    assert r2["next_interval_days"] == 6
    assert r2["card"]["repetitions"] == 2
    assert r2["card"]["interval_days"] == 6
    assert r2["card"]["ease_factor"] == pytest.approx(2.6, abs=1e-3)
    assert r2["card"]["mastered"] is False

    # Review 3: rating='good' (q=4) -> reps=3, interval=round(6 * 2.6)=16 days, mastered=True
    rv3 = client.post(
        f"/api/v1/learning/cards/{eph_id}/review",
        json={"rating": "good"},
        headers=headers,
    )
    assert rv3.status_code == 200
    r3 = rv3.json()
    assert r3["next_interval_days"] == 16
    assert r3["card"]["repetitions"] == 3
    assert r3["card"]["interval_days"] == 16
    assert r3["card"]["ease_factor"] == pytest.approx(2.6, abs=1e-3)
    assert r3["card"]["mastered"] is True

    # Verify deck reflects mastered_count == 1
    mid_deck = client.get(f"/api/v1/learning/decks/{deck_id}", headers=headers).json()
    assert mid_deck["mastered_count"] == 1

    # Review 4: rating='again' (q=1) -> lapse! reps=0, interval=1, lapses=1, EF=2.06, mastered=False
    rv4 = client.post(
        f"/api/v1/learning/cards/{eph_id}/review",
        json={"rating": "again", "award_xp": False},
        headers=headers,
    )
    assert rv4.status_code == 200
    r4 = rv4.json()
    assert r4["quality"] == 1
    assert r4["xp_awarded"] == 0
    assert r4["next_interval_days"] == 1
    assert r4["card"]["repetitions"] == 0
    assert r4["card"]["interval_days"] == 1
    assert r4["card"]["lapses"] == 1
    assert r4["card"]["ease_factor"] == pytest.approx(2.06, abs=1e-3)
    assert r4["card"]["mastered"] is False

    # Invalid rating -> 400
    assert (
        client.post(
            f"/api/v1/learning/cards/{eph_id}/review",
            json={"rating": "impossible"},
            headers=headers,
        ).status_code
        == 400
    )

    # 5. Delete a single card, then delete the deck
    del_card = client.delete(
        f"/api/v1/learning/decks/{deck_id}/cards/{give_up_card['id']}",
        headers=headers,
    )
    assert del_card.status_code == 200
    assert del_card.json()["deleted"] is True
    assert client.get(f"/api/v1/learning/decks/{deck_id}", headers=headers).json()["card_count"] == 2

    del_deck = client.delete(f"/api/v1/learning/decks/{deck_id}", headers=headers)
    assert del_deck.status_code == 200
    assert del_deck.json()["deleted"] is True
    assert client.get(f"/api/v1/learning/decks/{deck_id}", headers=headers).status_code == 404


# ---------------------------------------------------------------------------
# 11. SPA Routes & Static Art Assets Verification (HTTP 200)
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    "spa_path",
    [
        "/",
        "/roadmap",
        "/review",
        "/hoc-lieu",
        "/hoc-lieu/12-thi-tieng-anh",
        "/cong-cu",
        "/cong-cu/tra-cuu-tu-vung",
        "/cong-cu/bang-ipa",
        "/settings",
    ],
)
def test_spa_routes_return_http_200_html(client: TestClient, spa_path: str) -> None:
    """Verify all 5-module SPA routes serve built frontend/dist/index.html with HTTP 200."""
    resp = client.get(spa_path)
    assert resp.status_code == 200, f"SPA route {spa_path} returned HTTP {resp.status_code}"
    assert "text/html" in resp.headers.get("content-type", "")
    assert '<div id="root">' in resp.text
    assert "LexiLibre" in resp.text


@pytest.mark.parametrize(
    "art_path",
    [
        "/art/hero-study.jpg",
        "/art/card-grammar.jpg",
        "/art/card-topic-vocab.jpg",
        "/art/card-cefr-vocab.jpg",
    ],
)
def test_static_art_assets_return_http_200_jpeg(client: TestClient, art_path: str) -> None:
    """Verify all 4 dark-teal bespoke editorial illustrations serve with HTTP 200 JPEG."""
    resp = client.get(art_path)
    assert resp.status_code == 200, f"Asset {art_path} returned HTTP {resp.status_code}"
    assert "image/jpeg" in resp.headers.get("content-type", "")
    assert resp.content.startswith(b"\xff\xd8\xff"), f"Asset {art_path} is not a valid JPEG"
    assert len(resp.content) > 5_000, f"Asset {art_path} unexpectedly tiny ({len(resp.content)} bytes)"


def test_unknown_api_route_returns_404_not_spa_html(client: TestClient) -> None:
    """Ensure unknown /api/* routes return JSON 404 rather than falling back to SPA HTML."""
    resp = client.get("/api/v1/learning/does-not-exist-endpoint")
    assert resp.status_code == 404
    assert "application/json" in resp.headers.get("content-type", "")


# ---------------------------------------------------------------------------
# 12. Learning API Router Zero-Quota AST Policy Audit
# ---------------------------------------------------------------------------


def test_learning_router_ast_zero_quota_status_codes() -> None:
    """AST-audit backend/app/api/v1/learning.py for zero HTTP 402/429 quota status codes."""
    src_path = FORUM_ROOT / "backend" / "app" / "api" / "v1" / "learning.py"
    tree = ast.parse(src_path.read_text(encoding="utf-8"))
    for node in ast.walk(tree):
        if isinstance(node, ast.Constant) and node.value in (402, 429):
            pytest.fail(f"Forbidden quota status code {node.value} in learning.py line {node.lineno}")
        if isinstance(node, ast.Attribute) and ("402" in node.attr or "429" in node.attr):
            pytest.fail(f"Forbidden quota status constant {node.attr} in learning.py line {node.lineno}")
