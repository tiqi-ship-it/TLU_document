"""Automated verification of all 9 DictionaryService methods, REST /api/v1/* endpoints,
linguistic accuracy, polysemy, typo recovery, idioms/phrasal verbs, truthfulness,
autocomplete latency, and optional non-blocking AI isolation.
"""

from __future__ import annotations

import asyncio
import sqlite3
import time

import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.services import auth_service, dictionary_service, favorites_service


# ---------------------------------------------------------------------------
# 1. All 9 Mandatory DictionaryService Methods (Direct + REST /api/v1/*)
# ---------------------------------------------------------------------------


def test_all_nine_dictionary_service_methods_direct_and_rest(client: TestClient) -> None:
    """Verify all 9 required DictionaryService methods directly AND via REST /api/v1/*."""
    # Direct method existence check (exact camelCase contract)
    for method_name in (
        "lookupWord",
        "getDefinitions",
        "getPronunciation",
        "getExamples",
        "getSynonyms",
        "getAntonyms",
        "getCollocations",
        "saveFavorite",
        "getSearchHistory",
    ):
        assert callable(getattr(dictionary_service, method_name, None)), (
            f"Missing mandatory DictionaryService.{method_name}"
        )

    # 1. lookupWord + GET /api/v1/lookup
    direct_lookup = asyncio.run(dictionary_service.lookupWord("happy", "en-vi", enrich=False))
    assert direct_lookup.found is True
    assert direct_lookup.headword_norm == "happy"
    assert direct_lookup.lookup_policy.unlimited is True
    assert direct_lookup.lookup_policy.remaining is None

    resp = client.get("/api/v1/lookup", params={"word": "happy", "lang": "en-vi", "enrich": "false"})
    assert resp.status_code == 200
    rest_lookup = resp.json()
    assert rest_lookup["found"] is True
    assert rest_lookup["headword"] == direct_lookup.headword
    assert rest_lookup["lookup_policy"] == {"unlimited": True, "remaining": None}

    # 2. getDefinitions + GET /api/v1/words/{word}/definitions
    direct_defs = asyncio.run(dictionary_service.getDefinitions("happy", "en-vi"))
    assert len(direct_defs) >= 1
    assert any(g.pos == "adjective" for g in direct_defs)

    resp = client.get("/api/v1/words/happy/definitions", params={"lang": "en-vi"})
    assert resp.status_code == 200
    rest_defs = resp.json()
    assert rest_defs["lookup_policy"] == {"unlimited": True, "remaining": None}
    assert len(rest_defs["meanings_by_pos"]) == len(direct_defs)

    # 3. getPronunciation + GET /api/v1/words/{word}/pronunciation
    direct_pron = asyncio.run(dictionary_service.getPronunciation("happy"))
    assert direct_pron.uk.ipa is not None and "/" in direct_pron.uk.ipa
    assert direct_pron.us.ipa is not None and "/" in direct_pron.us.ipa

    resp = client.get("/api/v1/words/happy/pronunciation")
    assert resp.status_code == 200
    rest_pron = resp.json()
    assert rest_pron["uk"]["ipa"] == direct_pron.uk.ipa
    assert rest_pron["us"]["ipa"] == direct_pron.us.ipa
    assert rest_pron["uk"]["tts_lang"] == "en-GB"
    assert rest_pron["us"]["tts_lang"] == "en-US"

    # 4. getExamples + GET /api/v1/words/{word}/examples
    direct_exs = asyncio.run(dictionary_service.getExamples("run", limit=8))
    assert len(direct_exs) >= 3
    assert all(e.sentence_en for e in direct_exs)

    resp = client.get("/api/v1/words/run/examples", params={"limit": 8})
    assert resp.status_code == 200
    rest_exs = resp.json()
    assert rest_exs["total"] == len(direct_exs)
    assert rest_exs["lookup_policy"] == {"unlimited": True, "remaining": None}

    # 5. getSynonyms + GET /api/v1/words/{word}/synonyms
    direct_syns = asyncio.run(dictionary_service.getSynonyms("happy", limit=15))
    assert len(direct_syns) >= 1
    assert all(s.word and s.source for s in direct_syns)

    resp = client.get("/api/v1/words/happy/synonyms", params={"limit": 15})
    assert resp.status_code == 200
    rest_syns = resp.json()
    assert rest_syns["total"] == len(direct_syns)
    assert rest_syns["lookup_policy"] == {"unlimited": True, "remaining": None}

    # 6. getAntonyms + GET /api/v1/words/{word}/antonyms
    direct_ants = asyncio.run(dictionary_service.getAntonyms("happy", limit=15))
    assert len(direct_ants) >= 1
    assert any(a.word.lower() == "unhappy" for a in direct_ants)

    resp = client.get("/api/v1/words/happy/antonyms", params={"limit": 15})
    assert resp.status_code == 200
    rest_ants = resp.json()
    assert rest_ants["total"] == len(direct_ants)
    assert any(a["word"].lower() == "unhappy" for a in rest_ants["antonyms"])

    # 7. getCollocations + GET /api/v1/words/{word}/collocations
    direct_collocs = asyncio.run(dictionary_service.getCollocations("decision", limit=10))
    assert isinstance(direct_collocs, list)

    resp = client.get("/api/v1/words/decision/collocations", params={"limit": 10})
    assert resp.status_code == 200
    rest_collocs = resp.json()
    assert isinstance(rest_collocs["collocations"], list)
    assert rest_collocs["total"] == len(direct_collocs)
    assert rest_collocs["lookup_policy"] == {"unlimited": True, "remaining": None}

    # 8. saveFavorite + POST /api/v1/favorites
    user, token = auth_service.register(
        email="qa_methods@example.com",
        username="qa_methods_user",
        password="StrongPassword123!",
    )
    direct_fav = dictionary_service.saveFavorite(
        user.id,
        "ephemeral",
        languagePair="en-vi",
        topics=["IELTS"],
        personalNote="Ngắn ngủi, phù du",
    )
    assert direct_fav.headword_norm == "ephemeral"
    assert "IELTS" in direct_fav.topic_names
    assert direct_fav.personal_note == "Ngắn ngủi, phù du"

    headers = {"Authorization": f"Bearer {token}"}
    resp = client.post(
        "/api/v1/favorites",
        json={
            "word": "decision",
            "language_pair": "en-vi",
            "topics": ["Work"],
            "personal_note": "Quyết định quan trọng",
        },
        headers=headers,
    )
    assert resp.status_code == 201
    rest_fav = resp.json()
    assert rest_fav["headword_norm"] == "decision"
    assert "Work" in rest_fav["topic_names"]

    # 9. getSearchHistory + GET /api/v1/history
    favorites_service.record_history(user.id, "ephemeral", language_pair="en-vi", found=True)
    # Also verify authenticated GET /api/v1/lookup auto-records history
    resp_lookup_auth = client.get(
        "/api/v1/lookup",
        params={"word": "decision", "lang": "en-vi", "enrich": "false"},
        headers=headers,
    )
    assert resp_lookup_auth.status_code == 200

    direct_hist = dictionary_service.getSearchHistory(user.id, limit=20)
    assert len(direct_hist) >= 2
    hist_words = {h.headword_norm for h in direct_hist}
    assert {"ephemeral", "decision"}.issubset(hist_words)
    assert all(h.is_favorite for h in direct_hist if h.headword_norm in ("ephemeral", "decision"))

    resp = client.get("/api/v1/history", params={"limit": 20}, headers=headers)
    assert resp.status_code == 200
    rest_hist = resp.json()
    assert rest_hist["total"] == len(direct_hist)
    assert {"ephemeral", "decision"}.issubset({item["headword_norm"] for item in rest_hist["items"]})


# ---------------------------------------------------------------------------
# 2. Common Words (POS, EN definition, VI meaning, UK/US IPA)
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("word", "expected_pos", "expected_cefr"),
    [
        ("happy", "adjective", "A1"),
        ("decision", "noun", "B1"),
        ("ephemeral", "adjective", "C2"),
    ],
)
def test_common_words_full_bilingual_and_ipa(
    client: TestClient,
    word: str,
    expected_pos: str,
    expected_cefr: str,
) -> None:
    resp = client.get("/api/v1/lookup", params={"word": word, "lang": "en-vi", "enrich": "false"})
    assert resp.status_code == 200
    data = resp.json()

    assert data["found"] is True
    assert data["headword_norm"] == word
    assert data["lookup_policy"] == {"unlimited": True, "remaining": None}

    # Verified UK + US IPA
    assert data["pronunciation"]["uk"]["ipa"], f"Missing UK IPA for {word}"
    assert data["pronunciation"]["us"]["ipa"], f"Missing US IPA for {word}"

    # Verified CEFR level
    assert any(c["level"] == expected_cefr for c in data["cefr"]), (
        f"Expected CEFR {expected_cefr} for {word}, got {data['cefr']}"
    )

    # Verified POS, EN definition, and VI meaning
    pos_groups = {g["pos"]: g["senses"] for g in data["meanings_by_pos"]}
    assert expected_pos in pos_groups, f"Expected POS {expected_pos} in {list(pos_groups.keys())}"
    senses = pos_groups[expected_pos]
    assert any(s.get("definition_en") for s in senses), f"Missing EN definition for {word}"
    assert any(s.get("meaning_vi") for s in senses), f"Missing VI meaning for {word}"


# ---------------------------------------------------------------------------
# 3. Polysemous Words Grouped by POS with Multiple Numbered Senses
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("word", "required_pos"),
    [
        ("run", {"noun", "verb"}),
        ("set", {"noun", "verb", "adjective"}),
        ("light", {"noun", "verb", "adjective"}),
    ],
)
def test_polysemous_words_grouped_by_pos_numbered_senses(
    client: TestClient,
    word: str,
    required_pos: set[str],
) -> None:
    resp = client.get("/api/v1/lookup", params={"word": word, "lang": "en-vi", "enrich": "false"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["found"] is True

    groups = data["meanings_by_pos"]
    found_pos = {g["pos"] for g in groups}
    assert required_pos.issubset(found_pos), (
        f"Expected {required_pos} for {word}, got {found_pos}"
    )

    # Every required POS group must have multiple distinct numbered senses (never lumped into 1 blob)
    for g in groups:
        if g["pos"] in required_pos:
            senses = g["senses"]
            assert len(senses) >= 3, (
                f"Polysemous word '{word}' ({g['pos']}) should have >=3 distinct senses, got {len(senses)}"
            )
            orders = [s["order"] for s in senses]
            assert orders == list(range(1, len(senses) + 1)), (
                f"Expected sequential sense numbering 1..N for {word} ({g['pos']}), got {orders[:10]}"
            )
            # Ensure distinct glosses (no identical duplicates)
            gloss_keys = [
                ((s.get("definition_en") or "").lower(), (s.get("meaning_vi") or "").lower())
                for s in senses
            ]
            assert len(gloss_keys) == len(set(gloss_keys)), (
                f"Duplicate senses found in {word} ({g['pos']})"
            )


# ---------------------------------------------------------------------------
# 4. Misspelled Words -> found=False + Accurate Fuzzy Suggestions
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("typo", "expected_target"),
    [
        ("enviroment", "environment"),
        ("definately", "definitely"),
        ("accomodate", "accommodate"),
    ],
)
def test_misspelled_words_fuzzy_suggestions(
    client: TestClient,
    typo: str,
    expected_target: str,
) -> None:
    resp = client.get("/api/v1/lookup", params={"word": typo, "lang": "en-vi", "enrich": "false"})
    assert resp.status_code == 200
    data = resp.json()

    assert data["found"] is False
    assert data["lookup_policy"] == {"unlimited": True, "remaining": None}
    assert data["meanings_by_pos"] == []
    assert data["cefr"] == []

    suggestions = [s["word"].lower() for s in data["suggestions"]]
    assert suggestions, f"Expected fuzzy suggestions for typo '{typo}'"
    assert expected_target in suggestions[:3], (
        f"Expected '{expected_target}' in top-3 suggestions for '{typo}', got {suggestions}"
    )


# ---------------------------------------------------------------------------
# 5. Phrases, Phrasal Verbs, Idioms, Lemmatization, UK/US Diff, VI-EN & EN-EN
# ---------------------------------------------------------------------------


def test_phrases_phrasal_verbs_idioms_ukus_and_language_pairs(client: TestClient) -> None:
    # 5a. Phrasal verb exact: "give up"
    r_gu = client.get("/api/v1/lookup", params={"word": "give up", "lang": "en-vi", "enrich": "false"})
    assert r_gu.status_code == 200
    d_gu = r_gu.json()
    assert d_gu["found"] is True
    assert d_gu["entry_type"] == "phrasal_verb"
    assert any(g["pos"] == "phrasal_verb" for g in d_gu["meanings_by_pos"])
    assert any(s.get("meaning_vi") for g in d_gu["meanings_by_pos"] for s in g["senses"])

    # 5b. Lemmatized phrasal verb: "gave up" -> "give up"
    r_gave = client.get("/api/v1/lookup", params={"word": "gave up", "lang": "en-vi", "enrich": "false"})
    assert r_gave.status_code == 200
    d_gave = r_gave.json()
    assert d_gave["found"] is True
    assert d_gave["headword_norm"] == "give up"
    assert d_gave["inflected_from"] == "gave up"
    assert d_gave["entry_type"] == "phrasal_verb"

    # 5c. Idiom: "break the ice"
    r_idiom = client.get("/api/v1/lookup", params={"word": "break the ice", "lang": "en-vi", "enrich": "false"})
    assert r_idiom.status_code == 200
    d_idiom = r_idiom.json()
    assert d_idiom["found"] is True
    assert d_idiom["entry_type"] == "idiom"
    assert any(s.get("definition_en") for g in d_idiom["meanings_by_pos"] for s in g["senses"])
    assert any(s.get("meaning_vi") for g in d_idiom["meanings_by_pos"] for s in g["senses"])

    # 5d. 3-word phrasal verb: "run out of" & inflected "ran out of" -> "run out"
    r_roo = client.get("/api/v1/lookup", params={"word": "run out of", "lang": "en-vi", "enrich": "false"})
    assert r_roo.status_code == 200
    d_roo = r_roo.json()
    assert d_roo["found"] is True, (
        "Expected 'run out of' to resolve cleanly to a local phrasal verb entry"
    )
    assert d_roo["entry_type"] == "phrasal_verb"
    assert d_roo["inflected_from"] == "run out of"
    assert len(d_roo["meanings_by_pos"]) >= 1

    r_ran_out = client.get("/api/v1/lookup", params={"word": "ran out of", "lang": "en-vi", "enrich": "false"})
    assert r_ran_out.status_code == 200
    d_ran_out = r_ran_out.json()
    assert d_ran_out["found"] is True
    assert d_ran_out["headword_norm"] == "run out"
    assert d_ran_out["inflected_from"] == "ran out of"

    # 5e. UK/US spelling difference: "colour"
    r_col = client.get("/api/v1/lookup", params={"word": "colour", "lang": "en-vi", "enrich": "false"})
    assert r_col.status_code == 200
    d_col = r_col.json()
    assert d_col["found"] is True
    ukus_col = d_col["sections"]["uk_us_differences"]
    assert len(ukus_col) >= 1
    assert any(
        u["diff_type"] == "spelling" and u["uk_term"] == "colour" and u["us_term"] == "color"
        for u in ukus_col
    )

    # 5f. UK/US meaning difference: "chips"
    r_chips = client.get("/api/v1/lookup", params={"word": "chips", "lang": "en-vi", "enrich": "false"})
    assert r_chips.status_code == 200
    d_chips = r_chips.json()
    assert d_chips["found"] is True
    ukus_chips = d_chips["sections"]["uk_us_differences"]
    assert len(ukus_chips) >= 1
    assert any(u["diff_type"] == "different_meaning" for u in ukus_chips)

    # 5g. Vietnamese -> English: "máy tính"
    r_vi = client.get("/api/v1/lookup", params={"word": "máy tính", "lang": "vi-en", "enrich": "false"})
    assert r_vi.status_code == 200
    d_vi = r_vi.json()
    assert d_vi["found"] is True
    assert d_vi["language_pair"] == "vi-en"
    assert d_vi["headword_norm"] == "máy tính"
    assert len(d_vi["meanings_by_pos"]) >= 1
    assert any(
        s.get("definition_en") or s.get("meaning_vi")
        for g in d_vi["meanings_by_pos"]
        for s in g["senses"]
    )

    # 5h. English -> English: "run" (en-en returns EN definitions without VI meanings)
    r_enen = client.get("/api/v1/lookup", params={"word": "run", "lang": "en-en", "enrich": "false"})
    assert r_enen.status_code == 200
    d_enen = r_enen.json()
    assert d_enen["found"] is True
    assert d_enen["language_pair"] == "en-en"
    assert len(d_enen["meanings_by_pos"]) >= 2
    for g in d_enen["meanings_by_pos"]:
        for s in g["senses"]:
            assert s["definition_en"], "EN-EN mode must return English definitions"
            assert s["meaning_vi"] is None, "EN-EN mode should omit Vietnamese glosses"


# ---------------------------------------------------------------------------
# 6. Non-Existent Gibberish -> Never Fabricates IPA, CEFR, or Definitions
# ---------------------------------------------------------------------------


def test_gibberish_never_fabricates_data(client: TestClient) -> None:
    gibberish = "xyzqwkjhgf123"
    resp = client.get("/api/v1/lookup", params={"word": gibberish, "lang": "en-vi", "enrich": "false"})
    assert resp.status_code == 200
    data = resp.json()

    assert data["found"] is False
    assert data["resolution"]["tier"] == "not_found"
    assert data["lookup_policy"] == {"unlimited": True, "remaining": None}
    assert data["cefr"] == []
    assert data["meanings_by_pos"] == []
    assert data["pronunciation"]["uk"]["ipa"] is None
    assert data["pronunciation"]["us"]["ipa"] is None
    assert data["pronunciation"]["general"] is None

    # Every section array must be strictly empty (zero synthetic entries)
    for sec_key, sec_val in data["sections"].items():
        assert sec_val == [], f"Gibberish fabricated non-empty section '{sec_key}': {sec_val}"


# ---------------------------------------------------------------------------
# 7. Truthfulness Audit: CEFR Strictly From cefr_levels & Empty Sections = []
# ---------------------------------------------------------------------------


def test_truthfulness_cefr_and_sections_strictly_grounded_in_db(client: TestClient) -> None:
    conn = sqlite3.connect(str(settings.DICT_DB_PATH))
    try:
        # Pick 5 words WITH cefr_levels and 5 real words WITHOUT cefr_levels
        with_cefr = [
            r[0]
            for r in conn.execute(
                """
                SELECT DISTINCT e.headword_norm
                FROM entries e
                JOIN cefr_levels c ON c.headword_norm = e.headword_norm
                WHERE e.language_pair = 'en-vi' AND e.entry_type = 'word'
                LIMIT 5
                """
            ).fetchall()
        ]
        without_cefr = [
            r[0]
            for r in conn.execute(
                """
                SELECT e.headword_norm
                FROM entries e
                LEFT JOIN cefr_levels c ON c.headword_norm = e.headword_norm
                WHERE e.language_pair = 'en-vi'
                  AND e.entry_type = 'word'
                  AND c.headword_norm IS NULL
                  AND length(e.headword_norm) BETWEEN 5 AND 12
                LIMIT 5
                """
            ).fetchall()
        ]
        assert len(with_cefr) == 5
        assert len(without_cefr) == 5

        for word in with_cefr:
            expected_levels = {
                r[0]
                for r in conn.execute(
                    "SELECT cefr_level FROM cefr_levels WHERE headword_norm = ?", (word,)
                ).fetchall()
            }
            resp = client.get("/api/v1/lookup", params={"word": word, "lang": "en-vi", "enrich": "false"})
            assert resp.status_code == 200
            data = resp.json()
            assert data["found"] is True
            returned_levels = {c["level"] for c in data["cefr"]}
            assert returned_levels == expected_levels
            assert all(c["source"] for c in data["cefr"])

        for word in without_cefr:
            resp = client.get("/api/v1/lookup", params={"word": word, "lang": "en-vi", "enrich": "false"})
            assert resp.status_code == 200
            data = resp.json()
            assert data["found"] is True
            assert data["cefr"] == [], (
                f"Fabricated CEFR for '{word}' which is absent from cefr_levels: {data['cefr']}"
            )
            # Verify sections match DB exactly (empty arrays where DB has 0 rows)
            entry_id = conn.execute(
                "SELECT id FROM entries WHERE headword_norm = ? AND language_pair = 'en-vi'",
                (word,),
            ).fetchone()[0]
            usage_cnt = conn.execute(
                "SELECT COUNT(*) FROM usage_notes WHERE entry_id = ?", (entry_id,)
            ).fetchone()[0]
            if usage_cnt == 0:
                assert data["sections"]["usage_notes"] == []
            ukus_cnt = conn.execute(
                "SELECT COUNT(*) FROM uk_us_differences WHERE headword_norm = ?", (word,)
            ).fetchone()[0]
            if ukus_cnt == 0:
                assert data["sections"]["uk_us_differences"] == []
            for sec_key, sec_list in data["sections"].items():
                assert isinstance(sec_list, list), f"Section {sec_key} must be a list"
    finally:
        conn.close()


# ---------------------------------------------------------------------------
# 8. Fast <50ms Autocomplete (/api/v1/suggest)
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("query", "lang", "expected_hit"),
    [
        ("ephem", "en-vi", "ephemeral"),
        ("give u", "en-vi", "give up"),
        ("enviro", "en-vi", "environment"),
        ("may tinh", "vi-en", "máy tính"),
    ],
)
def test_autocomplete_fast_and_accurate(
    client: TestClient,
    capsys: pytest.CaptureFixture[str],
    query: str,
    lang: str,
    expected_hit: str,
) -> None:
    # Time live FastAPI /api/v1/suggest request
    t0 = time.perf_counter()
    resp = client.get("/api/v1/suggest", params={"q": query, "lang": lang, "limit": 10})
    elapsed_ms = (time.perf_counter() - t0) * 1000.0

    assert resp.status_code == 200
    data = resp.json()
    words = [s["word"].lower() for s in data["suggestions"]]
    assert expected_hit.lower() in words, (
        f"Expected '{expected_hit}' in suggest(q={query!r}, lang={lang!r}), got {words}"
    )
    with capsys.disabled():
        print(f" [suggest {query!r} ({lang}) -> {elapsed_ms:.2f}ms]", end="")
    assert elapsed_ms < 50.0, (
        f"Autocomplete for q={query!r} ({lang}) took {elapsed_ms:.2f}ms (SLA < 50ms)"
    )


# ---------------------------------------------------------------------------
# 9. Optional Non-Blocking AI Endpoint Isolation + System Health/Featured
# ---------------------------------------------------------------------------


def test_optional_ai_enhance_disabled_cleanly_and_never_breaks_lookup(client: TestClient) -> None:
    status_resp = client.get("/api/v1/ai/status")
    assert status_resp.status_code == 200
    status_data = status_resp.json()
    assert status_data["enabled"] is False
    assert status_data["optional"] is True
    assert status_data["core_lookup_affected"] is False

    for mode in ("explain", "confusable", "examples", "usage", "collocations", "quiz", "mistakes"):
        resp = client.post(
            "/api/v1/ai/enhance",
            json={"word": "ephemeral", "lang": "en-vi", "mode": mode},
        )
        assert resp.status_code == 200
        body = resp.json()
        assert body["available"] is False
        assert body["ai_generated"] is False
        assert body["mode"] == mode
        assert body["reason"] == "ai_not_configured"

    # Core lookup continues working completely unaffected
    lookup_resp = client.get(
        "/api/v1/lookup",
        params={"word": "ephemeral", "lang": "en-vi", "enrich": "false"},
    )
    assert lookup_resp.status_code == 200
    assert lookup_resp.json()["found"] is True


def test_system_health_featured_and_stats_endpoints(client: TestClient) -> None:
    health = client.get("/api/v1/health")
    assert health.status_code == 200
    hdata = health.json()
    assert hdata["status"] == "ok"
    assert hdata["dictionary_entries"] >= 200_000
    assert hdata["fts_ok"] is True
    assert hdata["app_db_ok"] is True
    assert hdata["unlimited_policy"] == "permanent_unlimited"
    assert len(hdata["datasets"]) >= 10

    featured = client.get("/api/v1/featured")
    assert featured.status_code == 200
    fdata = featured.json()
    assert fdata["word_of_the_day"] is not None
    assert len(fdata["categories"]) >= 3

    stats = client.get("/api/v1/stats")
    assert stats.status_code == 200
    assert stats.json()["unlimited_policy"] == "permanent_unlimited"

    # Verify SenseItem wire schema uses exact "register" key (no Pydantic alias regression)
    sense_sample = client.get("/api/v1/lookup", params={"word": "run", "enrich": "false"}).json()[
        "meanings_by_pos"
    ][0]["senses"][0]
    assert "register" in sense_sample
    assert "register_label" not in sense_sample

    # Verify built React SPA serving on root & client-side route
    for spa_path in ("/", "/favorites"):
        spa = client.get(spa_path)
        assert spa.status_code == 200
        assert "LexiLibre" in spa.text
