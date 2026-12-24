# LexiLibre — Automated QA & Verification Report

> **Platform:** LexiLibre — 5-Module Dark-Teal English Learning & Unlimited Vocabulary Platform (`forum/`)  
> **Verification Date:** 2026-12-17  
> **Overall Status:** **PASS — 56 / 56 Pytest Automated Tests (29 Core + 27 Learning Platform) + 6 / 6 Live Headless Chrome E2E Flows Passed (0 Failures, 0 Startup Warnings)**  
> **Python Runtime:** `forum\.venv\Scripts\python.exe` (Python `3.13.5`, `pytest 9.2.0`, `playwright`, local Google Chrome headless)  
> **Production DB State Verified Clean:** `data/app_state.db` (`0` test users/favorites/history/progress/decks/cards across all 10 tables, `PRAGMA integrity_check = ok`) & `data/dictionary.db` (`235,601` entries, `PRAGMA integrity_check = ok`).

---

## 1. Executive Summary

All mandatory functional, linguistic accuracy, truthfulness, 5-module learning curriculum & live hydration, permanent-unlimited policy, external outage resilience, optional authentication/sync, SM-2 spaced repetition, XP/stage/streak progression, database backup/restore, SPA routing & static asset serving, and security/policy audit requirements were verified via an automated pytest suite under `forum/backend/tests/`.

- **Strict Test Isolation:** Every test runs with an autouse `tmp_path`-isolated `app_state.db` (`conftest.py`), ensuring zero test records are ever written into production `forum/data/app_state.db`. Read-only dictionary & learning hydration queries verify the live populated `forum/data/dictionary.db` (`235,601` entries across `14` verified open-source dataset records).
- **5-Module Dark-Teal Platform Expansion Verified (`27/27` new tests):** All `/api/v1/learning/*` routes (`overview`, `grammar`, `cefr-vocab`, `topics`, `ipa-chart`, `resources`, unauthenticated `decks/enrich`, guest-safe + authenticated `progress/xp`, and SM-2 `decks`/`cards/review`), all 5-module SPA routes (`/`, `/roadmap`, `/review`, `/hoc-lieu`, `/cong-cu`, `/cong-cu/tra-cuu-tu-vung`, `/cong-cu/bang-ipa`, `/settings`), and all 4 editorial `/art/*.jpg` assets return HTTP 200 and pass strict data truthfulness and zero-quota checks.
- **2 Real Backend Defects Caught & Resolved During Initial QA:** Both genuine backend defects discovered during initial QA were fixed cleanly in `backend/app/` and remain verified passing (`56/56 PASS`).

---

## 2. Automated Test Suite Matrix

| Test Module | Test Case(s) | Count | Status | Coverage Summary |
|---|---|---:|---|---|
| `backend/tests/test_dictionary_service.py` | `test_all_nine_dictionary_service_methods_direct_and_rest` | 1 | **PASS** | Directly & via REST `/api/v1/*`: `lookupWord`, `getDefinitions`, `getPronunciation`, `getExamples`, `getSynonyms`, `getAntonyms`, `getCollocations`, `saveFavorite`, `getSearchHistory` |
| `backend/tests/test_dictionary_service.py` | `test_common_words_full_bilingual_and_ipa` (`happy`, `decision`, `ephemeral`) | 3 | **PASS** | Verified POS, English definitions, Vietnamese meanings, UK & US IPA, verified CEFR (`A1`, `B1`, `C2`) |
| `backend/tests/test_dictionary_service.py` | `test_polysemous_words_grouped_by_pos_numbered_senses` (`run`, `set`, `light`) | 3 | **PASS** | Canonical POS grouping (`noun`, `verb`, `adjective`), `>=3` distinct sequentially numbered senses (`1..N`), zero duplicate blobs |
| `backend/tests/test_dictionary_service.py` | `test_misspelled_words_fuzzy_suggestions` (`enviroment`, `definately`, `accomodate`) | 3 | **PASS** | `found: false`, zero fabricated definitions/CEFR, exact target word ranked in top-3 local RapidFuzz `suggestions[]` |
| `backend/tests/test_dictionary_service.py` | `test_phrases_phrasal_verbs_idioms_ukus_and_language_pairs` | 1 | **PASS** | `give up`, lemmatized `gave up` -> `give up`, `break the ice` (`idiom`), `run out of` & `ran out of` -> `run out` (`phrasal_verb`), `colour` UK/US spelling diff, `chips` UK/US meaning diff, `máy tính` (`vi-en`), `run` (`en-en` EN-only) |
| `backend/tests/test_dictionary_service.py` | `test_gibberish_never_fabricates_data` (`xyzqwkjhgf123`) | 1 | **PASS** | `found: false`, `tier: "not_found"`, `cefr: []`, `meanings_by_pos: []`, `uk/us/general` IPA all `null`, every `sections` key strictly `[]` |
| `backend/tests/test_dictionary_service.py` | `test_truthfulness_cefr_and_sections_strictly_grounded_in_db` | 1 | **PASS** | Cross-checks 5 words in `cefr_levels` + 5 real words absent from `cefr_levels` directly against SQLite; asserts CEFR only appears when verified in DB and empty `sections` keys remain `[]` |
| `backend/tests/test_dictionary_service.py` | `test_autocomplete_fast_and_accurate` (`ephem`, `give u`, `enviro`, `may tinh` `vi-en`) | 4 | **PASS** | Accurate prefix/fuzzy hits for EN & diacritic-folded VI queries, all `< 20ms` |
| `backend/tests/test_dictionary_service.py` | `test_optional_ai_enhance_disabled_cleanly_and_never_breaks_lookup` | 1 | **PASS** | `GET /api/v1/ai/status` + all 7 `POST /api/v1/ai/enhance` modes return HTTP 200 `{available: false, ai_generated: false, reason: "ai_not_configured"}`; core lookup unaffected |
| `backend/tests/test_dictionary_service.py` | `test_system_health_featured_and_stats_endpoints` | 1 | **PASS** | `/api/v1/health` (`status=ok`, `fts_ok=True`, `>=200k` entries, `14` datasets), `/api/v1/featured`, `/api/v1/stats`, exact `"register"` wire key on `SenseItem`, and built SPA serving (`GET /`, `GET /favorites`) |
| `backend/tests/test_learning_platform.py` | `test_learning_overview_counts_and_unlimited_policy` | 1 | **PASS** | `GET /api/v1/learning/overview`: `36` grammar lessons (`6` levels), `796` CEFR lessons (`9,513` words across A1–C2), `12` topics (`432` words), `235,601` dict entries, `44` IPA phonemes, `8` resources, `unlimited_policy == "permanent_unlimited"` |
| `backend/tests/test_learning_platform.py` | `test_grammar_roadmap_all_levels_unlocked_quizzes_and_detail` | 1 | **PASS** | `GET /api/v1/learning/grammar` & `/grammar/{id}`: 6 levels A1–C2, 36 unlocked lessons (`all_unlocked: true`), 5 placement quiz questions/level, `>=3` lesson quiz questions/lesson, level filtering + 400/404 checks |
| `backend/tests/test_learning_platform.py` | `test_cefr_vocab_live_db_hydration_across_a1_and_c2` + `test_cefr_vocab_search_filter_and_validation` | 3 | **PASS** | `GET /api/v1/learning/cefr-vocab` across A1 & C2: live DB-hydrated IPA, VI meanings, EN defs, examples ground-truthed against `cefr_levels`, deterministic lesson 2 pagination, `q="happy"` filter, 400 on invalid level |
| `backend/tests/test_learning_platform.py` | `test_topics_catalog_and_education_live_hydration` | 1 | **PASS** | `GET /api/v1/learning/topics` (12 topics) & `/topics/education` (36 live-hydrated words, 3 lessons, `?lesson=2` slicing) + verified all 12 topics (`432/432` words hydrated with VI meanings) + 404 on unknown slug |
| `backend/tests/test_learning_platform.py` | `test_ipa_chart_44_phonemes_and_live_hydrated_examples` | 1 | **PASS** | `GET /api/v1/learning/ipa-chart`: 44 phonemes (`12` monophthongs, `8` diphthongs, `24` consonants), `176/176` examples live-hydrated with IPA & VI meanings, group filters + 400 validation |
| `backend/tests/test_learning_platform.py` | `test_resources_catalog_filters_and_12_thi_detail` | 1 | **PASS** | `GET /api/v1/learning/resources` (8 guides) + `q`/`group`/`level`/`format` filters + `/resources/12-thi-tieng-anh` sections, tables & live-hydrated `vocab_highlights` + 404 on unknown slug |
| `backend/tests/test_learning_platform.py` | `test_bulk_deck_enrich_unauthenticated_with_custom_meaning_override` | 1 | **PASS** | Unauthenticated `POST /api/v1/learning/decks/enrich` for `["ephemeral", "run", "give up", "running", "xyzqwkjhgf123"]`: preserves custom `run` meaning while retaining `dict_meaning_vi`, hydrates IPA/CEFR/examples, never fabricates gibberish |
| `backend/tests/test_learning_platform.py` | `test_guest_safe_progress_and_decks_without_login` | 1 | **PASS** | Unauthenticated `GET /progress`, `POST /progress/xp`, `GET /decks` return HTTP 200 guest-safe payloads with `0` DB writes; protected mutations return HTTP 401 |
| `backend/tests/test_learning_platform.py` | `test_authenticated_progress_xp_stages_streak_and_lesson_completions` | 1 | **PASS** | Isolated DB: XP events (`+5`/`+30`/custom), botanical Stage 1→2→3 (`Hạt giống` → `Nảy mầm` → `Phát triển thân`), `T2–CN` weekly activity, multi-day streak `1→2`, completed lessons, and logout/re-login persistence |
| `backend/tests/test_learning_platform.py` | `test_authenticated_sm2_flashcard_deck_crud_and_review_intervals` | 1 | **PASS** | Isolated DB: Deck CRUD, auto-hydrated card creation + idempotent upsert, exact SM-2 intervals (`1d → 6d → 16d` mastered, lapse reset `reps=0, 1d, EF=2.06`), card/deck deletion |
| `backend/tests/test_learning_platform.py` | `test_spa_routes_return_http_200_html` (`/`, `/roadmap`, `/review`, `/hoc-lieu`, `/hoc-lieu/12-thi-tieng-anh`, `/cong-cu`, `/cong-cu/tra-cuu-tu-vung`, `/cong-cu/bang-ipa`, `/settings`) | 9 | **PASS** | Every 5-module SPA route serves built `frontend/dist/index.html` with HTTP 200 & `<div id="root">` |
| `backend/tests/test_learning_platform.py` | `test_static_art_assets_return_http_200_jpeg` (`hero-study`, `card-grammar`, `card-topic-vocab`, `card-cefr-vocab`) | 4 | **PASS** | All 4 dark-teal editorial `/art/*.jpg` assets serve HTTP 200 `image/jpeg` with valid JPEG magic bytes |
| `backend/tests/test_learning_platform.py` | `test_unknown_api_route_returns_404_not_spa_html` & `test_learning_router_ast_zero_quota_status_codes` | 2 | **PASS** | Unknown `/api/*` paths return JSON 404 (not SPA HTML); AST audit of `learning.py` confirms zero HTTP `402`/`429` |
| `backend/tests/test_unlimited_policy.py` | `test_200_word_consecutive_burst_unlimited_and_fast` | 1 | **PASS** | 200 consecutive rapid unauthenticated lookups across 200 distinct real words: `200/200 HTTP 200`, `0` HTTP 402/429, `lookup_policy == {unlimited: true, remaining: null}`, median `15.61ms` (`< 50ms`), zero quota/paywall text |
| `backend/tests/test_unlimited_policy.py` | `test_total_external_outage_fallback_resilience` (`connect_error`, `http_429`) | 2 | **PASS** | All outbound `httpx` methods monkeypatched to raise `httpx.ConnectError` and return `HTTP 429`: `run`, `ephemeral`, `give up`, `break the ice`, `enviroment` (suggestions), and `/api/v1/audio/resolve` (`uk`->`en-GB`, `us`->`en-US`) all return HTTP 200 via local SQLite + TTS fallback with `0` poisoned `provider_cache` writes |
| `backend/tests/test_unlimited_policy.py` | `test_schema_policy_audit_zero_quota_or_paywall_tables_or_columns` | 1 | **PASS** | Audited `sqlite_master` + `PRAGMA table_info` across production `dictionary.db`, production `app_state.db` (including all 4 new learning tables), and isolated `app_state.db`: `0` forbidden quota/credit/paywall/subscription tables or columns |
| `backend/tests/test_unlimited_policy.py` | `test_frontend_src_and_dist_zero_hardcoded_keys_and_zero_paywall_prompts` | 1 | **PASS** | Scanned all `41` files (`32` in `frontend/src`, `9` in rebuilt dark-teal `frontend/dist`): `0` API key patterns (`sk-`, `AIza`, `AI_API_KEY`) and `0` paywall/quota prompts (`upgrade`, `buy credits`, `daily limit reached`) |
| `backend/tests/test_unlimited_policy.py` | `test_backend_auth_service_argon2id_and_parameterized_sql` | 1 | **PASS** | AST-verified every `conn.execute()` call in `auth_service.py` uses literal parameterized `?` SQL, runtime password hashes start with `$argon2id$`, and `lookup.py` AST contains zero `402`/`429` status codes |
| `backend/tests/test_favorites_auth_sync.py` | `test_full_auth_favorites_export_history_logout_and_relogin_persistence` | 1 | **PASS** | Register -> `$argon2id$` DB check -> login -> save favorites w/ Vietnamese topics & notes -> search/filter -> UTF-8 BOM (`\ufeff`) CSV & JSON export -> history (`is_favorite`) & multi-delete -> **LOGOUT** (session revoked, unlimited anonymous lookup intact) -> **RE-LOGIN** (all favorites, topics, notes, history preserved) |
| `backend/tests/test_favorites_auth_sync.py` | `test_sync_guest_idempotency_creates_zero_duplicates` | 1 | **PASS** | Calling `POST /api/v1/favorites/sync-guest` twice with identical guest topics, favorites, and history produces `0` duplicate rows |
| `backend/tests/test_backup_restore.py` | `test_backup_checksum_integrity_mutate_restore_and_pre_restore_snapshot` | 1 | **PASS** | `scripts/backup_db.py` CLI on isolated `tmp_path` DBs: `.db` + `.sha256` match, `--verify` OK, `PRAGMA integrity_check == ok`, live DB mutated, `--restore` recovers all original rows and creates verified `*_pre_restore.db` safety snapshot |
| `backend/tests/test_backup_restore.py` | `test_restore_refuses_tampered_checksum_backup` | 1 | **PASS** | Tampered `.sha256` checksum causes `--restore` to abort with non-zero exit code, leaving live DB untouched |
| **Total** | **5 Test Modules (`conftest.py` + 5 suites)** | **56** | **100% PASS** | **56 passed, 0 failed in 13.09s** |

---

## 3. Performance & Latency Benchmarks

Measured live through FastAPI `TestClient` against the full `235,601`-entry `forum/data/dictionary.db` (SQLite WAL + FTS5 + in-memory RapidFuzz index).

### 3.1 200-Word Consecutive Unauthenticated Burst Benchmark

| Metric | Measured Value | Target / SLA | Status |
|---|---:|---:|---|
| Consecutive Distinct Lookups | `200 / 200` | `200` | **PASS** |
| HTTP 200 Rate | `100.0%` (`200/200`) | `100%` | **PASS** |
| HTTP 402 / 429 Responses | `0` | `0` | **PASS** |
| `lookup_policy` Verified | `{"unlimited": true, "remaining": null}` (`200/200`) | `100%` | **PASS** |
| **Median Latency (p50)** | **`15.61 ms`** | `< 50.0 ms` | **PASS** |
| **95th Percentile (p95)** | **`17.39 ms`** | `< 50.0 ms` | **PASS** |
| Mean Latency | `15.89 ms` | — | **PASS** |
| Max Latency | `55.73 ms` | — | **PASS** |

### 3.2 Local Autocomplete Latency (`/api/v1/suggest`)

| Query | Language Pair | Verified Top Hit | Measured Latency | Target SLA | Status |
|---|---|---|---:|---:|---|
| `ephem` | `en-vi` | `ephemeral` | `5.29 ms` | `< 50 ms` | **PASS** |
| `give u` | `en-vi` | `give up` | `5.24 ms` | `< 50 ms` | **PASS** |
| `enviro` | `en-vi` | `environment` | `4.91 ms` | `< 50 ms` | **PASS** |
| `may tinh` | `vi-en` | `máy tính` (diacritic-folded) | `16.08 ms` | `< 50 ms` | **PASS** |

---

## 4. Policy, Security & Production Database Audit

### 4.1 Database Schema Policy & Integrity Audit

- **Forbidden tokens audited across all tables & columns:** `quota`, `credit`, `daily_limit`, `monthly_limit`, `subscription`, `paywall`, `trial_limit`, `token_balance`.
- **`forum/data/dictionary.db`:** `PRAGMA integrity_check = ok` | `0` policy violations | `235,601` entries, `439,623` senses, `178,458` pronunciations, `153,989` examples, `12,628` bilingual corpus sentences, `656,944` relations, `10,083` verified CEFR rows, `5,252` UK/US differences, `14` dataset provenance entries.
- **`forum/data/app_state.db`:** `PRAGMA integrity_check = ok` | `0` policy violations across all 10 tables (`users`, `user_sessions`, `favorites`, `favorite_topics`, `favorite_topic_map`, `search_history`, `lookup_telemetry_daily`, `user_learning_progress`, `user_lesson_completions`, `flashcard_decks`, `flashcard_cards`) | Confirmed clean post-test state (`0` test rows in `users`, `user_sessions`, `favorites`, `favorite_topics`, `favorite_topic_map`, `search_history`, `user_learning_progress`, `user_lesson_completions`, `flashcard_decks`, `flashcard_cards`).

### 4.2 Frontend & Backend Security Audit

- **Frontend Source & Rebuilt Dark-Teal Production Bundle (`frontend/src`: 32 files, `frontend/dist`: 9 files — 41 total):**
  - Hardcoded API key patterns (`sk-...`, `AIza...`, `AI_API_KEY`): **0 hits**.
  - Quota/paywall/upgrade prompts (`upgrade`, `buy credits`, `daily limit reached`): **0 hits**.
- **Backend Authentication, Lookup & Learning Routes:**
  - `backend/app/services/auth_service.py`: All SQL queries AST-verified as static string literals with `?` parameterized bindings; runtime password hashes verified as `$argon2id$` (`argon2-cffi`).
  - `backend/app/api/v1/lookup.py` & `backend/app/api/v1/learning.py`: AST-verified zero HTTP `402` or user-facing `429` status codes; zero login gates on `/lookup`, `/suggest`, `/audio/resolve`, `/words/*`, or public `/learning/*` routes (`overview`, `grammar`, `cefr-vocab`, `topics`, `ipa-chart`, `resources`, `decks/enrich`, guest-safe `progress`/`decks`).
  - Zero startup warnings confirmed via `.\.venv\Scripts\python.exe -W error -c "import sys; sys.path.insert(0, 'backend'); import app.main; print('IMPORT OK')"`.

---

## 5. Defects Found During QA & Verified Fixes

| # | Defect Identified by QA | Owner | Root Cause & Verified Fix | Re-Verification |
|---|---|---|---|---|
| 1 | 3-word prepositional phrasal verb `run out of` returned `found: false` locally | `@backend-dev` | `dictionary.db` contains verified `run out` (`phrasal_verb`), `come up`, and `put up` without trailing prepositions. Added 3+ word trailing-preposition phrasal verb fallback (`of`/`with`/`to`/`for`/`from`/`on`/`in`/`at`/`about`/`into`/`onto`) with leading-verb lemmatization (`run out of` / `ran out of` -> `run out`, `inflected_from=q_norm`) in `backend/app/services/dictionary_service.py` (`_find_local_entry`). | **PASS** (`test_phrases_phrasal_verbs_idioms_ukus_and_language_pairs`) |
| 2 | `WikimediaAudioProvider` wrote 7-day `not_found` rows to `provider_cache` on transient `ConnectError` / `HTTP 429` outages | `@backend-dev` | `_query_titles()` and `_search_lingua_libre()` previously collapsed network/429 errors and genuine HTTP 200 misses to `None`. Updated `backend/app/providers/wikimedia_audio.py` to track `http_ok` (`status == 200`) and write negative cache entries ONLY on genuine HTTP 200 misses. | **PASS** (`test_total_external_outage_fallback_resilience[connect_error]` & `[http_429]`) |

---

## 6. Live Headless Chrome End-to-End Browser Verification (`http://127.0.0.1:8000`)

Executed via `backend/tests/e2e_browser_check.py` driving the locally installed Google Chrome executable (`C:\Program Files\Google\Chrome\Application\chrome.exe`, headless) via Playwright against the live LexiLibre FastAPI + React SPA server (`16s` total wall time, **0 console errors, 0 uncaught page errors, 0 unexpected HTTP >= 400 responses**).

| Flow | Viewport & Theme | Verified Assertions & Measured Results | Status |
|---|---|---|---|
| **1. Desktop Light Mode & Speed** | `1440×900` Light | Single `Hướng dẫn` button in header (`0` duplicate in main); live autocomplete `ephem` -> `ephemeral` + Clear `×`; `run` via Enter: `window.__spaMarker === "ALIVE_E2E"` (`0` reloads), URL `?q=run&lang=en-vi`, local lookup badge **`8 ms`** (`<50 ms`), render `186.2 ms`, UK & US IPA, CEFR `A1`, POS tabs (`Danh từ · Noun`, `Động từ · Verb`), distinct numbered senses, bolded inflections (`['ran', 'run', 'running', 'runs']`), async collocations hydrated (`19` items). | **PASS** |
| **2. Phrasal Verb, Typo Click, Gibberish & 15 Consecutive Lookups** | `1440×900` Light | `run out of` -> resolves cleanly to `run out` (`Cụm động từ`); `enviroment` -> `"CÓ PHẢI BẠN MUỐN TÌM?"` -> click `environment` loads cleanly (`0` reloads); `xyzqwkjhgf123` -> Not-Found card without stale suggestion sentence, `0` fabricated IPA/meanings, excluded from `"Đã tra:"` strip; **15 consecutive rapid lookups** (`happy`..`vivid`) `15/15` pass (avg `82.6 ms`, max `99.0 ms`, `0` reloads, `0` quota/paywall text). | **PASS** |
| **3. Optional AI Panel & Dark Mode** | `1440×900` Dark | Expanded AI panel on `ephemeral` -> clicked `Giải thích dễ hiểu` -> clean `AI đang tắt / tùy chọn` notice with dictionary card intact; Dark Mode toggle activates `html.dark` cleanly. | **PASS** |
| **4. Favorites, Topics, Export, History & Reload Persistence** | `1440×900` Dark | Saved `ephemeral` (`IELTS` topic) & `run`; verified Favorites listing, `IELTS` topic filter, in-view search, `.csv` & `.json` exports triggered cleanly, History timestamps + saved indicators (`>=2`), and full persistence of BOTH Favorites & History across `page.reload()`. | **PASS** |
| **5. Optional Auth Sync, Logout & Re-Login Persistence** | `1440×900` Dark | Registered fresh E2E account (`e2e_verify_<ts>@example.com`), verified guest Favorites (`ephemeral`, `run`) auto-synced to server; logged out; looked up `serendipity` anonymously (unlimited); cleared guest `localStorage`; re-logged in with same account -> confirmed `ephemeral` & `run` loaded from server `app_state.db`. Temporary E2E user deleted on cleanup (`deleted rows=1`; `app_state.db` verified spotless, `integrity_check = ok`). | **PASS** |
| **6. Mobile Responsive & Navigation Drawer** | `390×844` Light | Switched to Light Mode, resized to `390×844` on `run`: header height **`57 px`** (`<= 64 px`, single row), horizontal overflow **`0 px`**, hamburger opens slide-over drawer cleanly and closes cleanly. | **PASS** |

---

## 7. Exact Commands to Re-Run Verification

Run from `forum` in PowerShell 5.1:

```powershell
# Full automated pytest QA & verification suite (56 tests across 5 modules)
& ".\.venv\Scripts\python.exe" -m pytest -v backend/tests

# Individual test modules
& ".\.venv\Scripts\python.exe" -m pytest -v backend/tests/test_dictionary_service.py
& ".\.venv\Scripts\python.exe" -m pytest -v backend/tests/test_learning_platform.py
& ".\.venv\Scripts\python.exe" -m pytest -v backend/tests/test_unlimited_policy.py
& ".\.venv\Scripts\python.exe" -m pytest -v backend/tests/test_favorites_auth_sync.py
& ".\.venv\Scripts\python.exe" -m pytest -v backend/tests/test_backup_restore.py

# Verify 0 startup warnings on backend import
& ".\.venv\Scripts\python.exe" -W error -c "import sys; sys.path.insert(0, 'backend'); import app.main; print('IMPORT OK')"
```
