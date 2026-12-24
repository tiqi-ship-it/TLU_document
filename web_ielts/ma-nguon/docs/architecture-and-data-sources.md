# Unlimited Vocabulary Lookup Platform — Environment, Architecture & Verified Open-Source Data Sources

> **Phase 2 Research & Architecture Blueprint**  
> **Target Project Root:** `forum`  
> **Core Mandate:** **PERMANENT UNLIMITED VOCABULARY LOOKUP** — Zero daily/monthly quotas, zero credits/tokens, zero paywalls, zero login gates for lookups, local-first real open-source dictionary database, zero fabricated data, and zero AI hallucinations for linguistic facts.

---

## 1. Local Windows Machine Environment Report

All checks below were executed directly on the target Windows host on **2026-12-17**.

### 1.1 Operating System, Storage & Browsers

| Component | Verified Value | Notes |
|---|---|---|
| **OS** | `Microsoft Windows NT 10.0.26300.0` (Windows 11 64-bit) | PowerShell 5.1 default shell |
| **Drive `C:`** | `81.53 GB` free / `480.02 GB` used | Sufficient for venv, datasets (~35 MB core / ~180 MB SQLite DB), and backups |
| **Drive `E:`** | `234.51 GB` free / `156.74 GB` used | Available for optional bulk archives / backups |
| **Workspace Folder** | `forum` | Exists and currently empty (note OneDrive sync path — avoid placing volatile SQLite `-wal`/`-shm` temp churn in synced subfolders or add `.gitignore` / keep runtime DB clean; see Section 6.3) |
| **Installed Browsers** | Microsoft Edge (`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`), Google Chrome (`C:\Program Files\Google\Chrome\Application\chrome.exe`) | Ready for UI & Web Speech API verification |

### 1.2 Toolchain & Runtime Inventory

| Tool | Status | Resolved Path / Version | Action / Implication |
|---|---|---|---|
| **Python 3.13.5 (CPython MSVC)** | **INSTALLED (Recommended)** | `%LOCALAPPDATA%\Programs\Python\Python313\python.exe` (via `py -0p` / `py -3.13`) | **Primary Backend Runtime.** Has `pip 25.1.1`, `venv`, `OpenSSL 3.0.16`, and **SQLite `3.49.1`** with `ENABLE_FTS3`, `ENABLE_FTS4`, **`ENABLE_FTS5`**. Full prebuilt Windows MSVC wheel support on PyPI. |
| **Python 3.14.8 (MSYS2 UCRT64)** | **INSTALLED (TRAP — DO NOT USE)** | `C:\msys64\ucrt64\bin\python.exe` (default `python` and `python3` on `PATH`!) | **Critical Warning:** Bare `python` resolves here, has **NO `pip`** (`No module named pip`), and uses MinGW GCC UCRT rather than MSVC wheels. All project setup/run scripts MUST explicitly bootstrap with **`py -3.13 -m venv .venv`** and invoke **`.venv\Scripts\python.exe`**. |
| **Python 3.13 Global Packages** | Partially populated | `pip 25.1.1`, `numpy 2.5.5`, `PyYAML 6.0.4`, `pillow 12.3.0`, `psutil 7.2.2`, `onnxruntime 1.32.0`, `pymupdf 2.2`, `networkx 3.7` | Backend packages (`fastapi`, `uvicorn`, `httpx`, `pydantic`, `rapidfuzz`, `PyJWT`, `argon2-cffi`, `pytest`, `python-multipart`) are **not yet installed** and MUST be installed cleanly inside `forum\.venv`. PyPI HTTPS verified (`HTTP 200` for `fastapi`, `rapidfuzz`, `wn`). |
| **Node.js / npm / pnpm / yarn / bun / nvm** | **NOT INSTALLED** | Not found on `PATH`, `C:\Program Files\nodejs`, `%APPDATA%`, `%LOCALAPPDATA%`, or `C:\msys64` | **`OpenJS.NodeJS.LTS` (`v26.15.0`) is available via `winget`** (verified via `winget search`). See Frontend Strategy in Section 2.2. |
| **Git** | **INSTALLED** | `C:\Program Files\Git\cmd\git.exe` (`git version 2.54.0.windows.1`) | Ready |
| **WinGet** | **INSTALLED** | `%LOCALAPPDATA%\Microsoft\WindowsApps\winget.exe` (`v1.30.320`) | Can install Node.js LTS cleanly if chosen |
| **SQLite3 CLI** | **INSTALLED** | `C:\msys64\ucrt64\bin\sqlite3.exe` | Useful for ad-hoc DB inspection |
| **Chocolatey / Scoop / uv** | **NOT INSTALLED** | — | Not required (`pip` + `venv` + `winget` suffice) |
| **VS Code** | **INSTALLED** | `%LOCALAPPDATA%\Programs\Microsoft VS Code\bin\code.cmd` | — |
| **Internet Connectivity** | **VERIFIED ONLINE** | HTTPS `200`/`206` verified against GitHub, PyPI, OEWN, ManyThings, Kaikki.org, Free Dictionary API, Datamuse API, Wikimedia APIs | Ready for dataset ingestion |

---

## 2. Recommended Full-Stack Architecture

### 2.1 High-Level System Architecture

```mermaid
flowchart TD
    UI["Web Frontend (Desktop & Mobile Responsive SPA)\nSearch + Autocomplete + Bilingual Cards + Audio + Favorites + History + Optional Auth"]
    WS["Browser Web Speech API\n(en-GB / en-US Instant Offline TTS Fallback)"]

    UI <-->|"JSON REST /api/v1/* (Same Origin)"| API["FastAPI Backend (Python 3.13 .venv + Uvicorn)"]
    UI -->|"Tier-2 Guaranteed Audio"| WS

    subgraph CoreService["DictionaryService (Zero-Quota Policy Engine)"]
        API --> DS["DictionaryService\nlookupWord / getDefinitions / getPronunciation\ngetExamples / getSynonyms / getAntonyms / getCollocations"]
        API --> US["UserStateService\nAuth (Optional) / Favorites + Tags + Export / History"]
        API --> AI["Optional Non-Blocking AI Enhancer\n(Disabled by Default, Strictly Separate Endpoint)"]
    end

    DS -->|"Step 1: Always First (<15ms)"| LDB[("data/dictionary.db\nSQLite3 WAL + FTS5\n109k EN-VI + 161k OEWN + 190k IPA\n+ CEFR + UK/US + Idioms + Examples")]
    DS -->|"Step 2: Local Typo & Fuzzy Engine"| RF["RapidFuzz + FTS5 Prefix/Trigram\n(100% Local Autocomplete & Spellcheck)"]
    DS -->|"Step 3: Cache-Backed Fallback\n(Circuit Breaker + Token Bucket)"| FB["External Live Fallback Chain\n1. Free Dictionary API (text/defs)\n2. Datamuse API (syns/ants/collocs)\n3. EN/VI Wiktionary API (rate-paced)\n4. Wikimedia Commons Audio API"]
    FB -->|"Persist Verified Result Forever"| LDB

    US --> ADB[("data/app_state.db\nSQLite3 WAL\nUsers / Sessions / Favorites / Tags / History\nStats-Only Telemetry (Zero Quotas)")]

    BK["scripts/backup_db.py\nSQLite Online Backup API + SHA256 + Rolling Snapshots"] -.-> LDB
    BK -.-> ADB
    ING["scripts/ingest_datasets.py\nReproducible Open-Source ETL Pipeline"] --> LDB
```

### 2.2 Stack Choices & Frontend Node.js Decision

1. **Backend (Locked Recommendation): Python 3.13.5 (`.venv`) + FastAPI + Uvicorn + SQLite3 (WAL + FTS5)**
   - **Dependencies (`requirements.txt`):** `fastapi`, `uvicorn[standard]`, `pydantic>=2.7`, `httpx`, `rapidfuzz`, `PyJWT`, `argon2-cffi`, `python-multipart`, `pytest`.
   - **Why Python + SQLite3:** Already installed with `pip`, `venv`, and `ENABLE_FTS5`; zero external database server daemon (no PostgreSQL/Redis installation overhead); sub-10ms local FTS5 prefix/full-text lookups; single-file portable database backup via SQLite's built-in `Connection.backup()`.
2. **Database Separation (Critical Reliability Pattern): Two SQLite Databases**
   - `data/dictionary.db`: Lexicon, FTS5 search indexes, pronunciations, CEFR, UK/US differences, bilingual examples, and cached external fallback enrichments. Rebuilding or upgrading datasets replaces **only** `dictionary.db` atomically without ever risking user accounts, favorites, or history.
   - `data/app_state.db`: User accounts, auth sessions, saved favorites, topics/tags, search history, and aggregate stats-only telemetry. Backed up independently and continuously protected.
3. **Frontend Strategy (Explicit Handling of Missing Node.js):**
   - **Option A — Preferred if Node.js LTS installation is approved/permitted:** Install `OpenJS.NodeJS.LTS` (`26.15.0`) via:
     ```powershell
     winget install --id OpenJS.NodeJS.LTS --exact --accept-source-agreements --accept-package-agreements
     ```
     Build the frontend with **React 19 + TypeScript + Vite + Tailwind CSS v4**, compiling to `frontend/dist` and served by FastAPI on the same origin (`http://127.0.0.1:8000`) in production (and Vite dev server with `/api` proxy during development).
   - **Option B — Zero-Node Immediate Fallback (if UAC blocks `winget` or zero external runtime install is preferred):** Build a clean **Modular ES2022 Web App (`frontend/src/*.js` + semantic CSS design system with custom properties, CSS Grid/Flexbox, skeleton states, and responsive mobile drawer)** served directly by FastAPI static files — **zero build step, zero Node.js required**, consuming the exact same `/api/v1/*` API contract and delivering 100% of required UX, animations, audio, autocomplete, favorites/tags/export, and auth sync.
   - **Key Architectural Guarantee:** Because the backend exposes a clean, strict `/api/v1/*` REST contract, **both Option A and Option B are 100% interchangeable** without changing a single line of backend or database code.

### 2.3 Audio Pronunciation Architecture (Backed by Live Verification)

> [!WARNING]
> **Critical Empirical Finding from Live Testing (2026-12-17):**  
> Although `https://api.dictionaryapi.dev/api/v2/entries/en/{word}` returns `HTTP 200` JSON containing audio strings such as `https://api.dictionaryapi.dev/media/pronunciations/en/hello-uk.mp3`, `hello-au.mp3`, `ephemeral-us.mp3`, and `run-au.mp3`, **ALL tested audio URLs on `api.dictionaryapi.dev/media/...` currently return `HTTP 404 Not Found` on both `HEAD` and `GET`!**  
> Relying directly on Free Dictionary API audio URLs would produce broken silent audio buttons.

Therefore, audio playback MUST use a **verified 3-tier resilient playback chain**:

1. **Tier 1 — Verified Open Human Audio (Wikimedia Commons / Lingua Libre, CC-BY-SA / CC0):**
   - Live testing confirmed `commons.wikimedia.org/w/api.php` serves real, verified (`HTTP 206`) UK/US human recordings (e.g., `En-uk-hello.ogg`, `En-us-hello.ogg`, `En-us-run.ogg`, `LL-Q1860_(eng)-Back_ache-run.wav`).
   - Backend endpoint `GET /api/v1/audio/resolve?word={w}&accent=uk|us` checks local `pronunciations.audio_url` cache first; if uncached, performs a single rate-limited lookup against Wikimedia Commons API, verifies reachability (`HEAD` 200/206), and caches the verified URL (or negative-cache TTL) in `dictionary.db`.
2. **Tier 2 — Instant Zero-Limit Browser Web Speech API (`window.speechSynthesis`):**
   - Whenever a human recording is absent, loading, fails playback (`onerror`), or when speaking multi-word idioms, phrasal verbs, or full example sentences, the frontend plays immediately via `SpeechSynthesisUtterance` with explicit locale voice matching:
     - **UK button:** prefers `en-GB` voices (`Google UK English Female/Male`, `Microsoft Libby/Ryan/Hazel Online/Desktop`), falls back to any `en-*` voice.
     - **US button:** prefers `en-US` voices (`Google US English`, `Microsoft Aria/Guy/Zira/David`), falls back to any `en-*` voice.
   - 100% offline-capable, zero rate limits, zero API quotas, works on every single word, phrase, idiom, and sentence.
3. **Tier 3 — Graceful Playback Feedback:**
   - Every audio button displays active speaking animation, accent badge (`UK` / `US`), audio source tooltip (`Native Recording` vs `Browser Speech`), and cleanly handles browsers without TTS voices (disabling gracefully with a clear notice rather than throwing unhandled errors).

### 2.4 Optional Non-Blocking AI Enhancement Layer

- **Strict Isolation Rule:** Core dictionary lookups (`GET /api/v1/lookup`) **NEVER** call an LLM and **NEVER** wait on AI. AI is **NEVER** permitted to invent, overwrite, or fill in IPA, definitions, CEFR levels, or dictionary facts.
- **Trigger & Feature Flag:** Controlled by `AI_ENHANCE_ENABLED` (default `false`) and optional `AI_API_KEY` / `AI_BASE_URL` / `AI_MODEL` environment variables.
- **Allowed Scope (`POST /api/v1/ai/enhance` — explicit user click or async secondary panel only):**
  - Contextual study tip / mnemonic for remembering the word
  - Extra learner-level example sentences explicitly labeled **"AI-Generated Study Example (Verify with Dictionary)"**
  - Usage nuance comparison between two real synonyms already returned by the local dictionary
- **Failure Isolation:** If disabled, unconfigured, timed out (`<= 8s`), or failing, returns `{ "available": false, "reason": "disabled_or_unavailable" }` with HTTP 200/503 handled silently in the optional side-card while the full dictionary result remains 100% intact.

### 2.5 Optional User Accounts, Guest Mode & Cross-Session Sync

- **Guest Mode (Default, Zero Friction):**
  - Every user can perform **unlimited** lookups immediately without signing up or logging in.
  - Guest favorites (with topics/tags) and recent search history persist in browser `localStorage` (namespaced under `vocab_guest_v1_*`).
- **Optional Account Registration & Login (`/api/v1/auth/*`):**
  - Passwords hashed with **Argon2id** (`argon2-cffi`).
  - Session tokens issued via `HttpOnly; SameSite=Lax` signed JWT cookie (plus Bearer header support for API tests).
  - **Idempotent Merge on Login:** On login/register, client optionally sends `POST /api/v1/sync/import-guest` to merge guest favorites/history into the user's server account in `app_state.db` without duplicating existing entries.
  - **Logout Preservation Guarantee:** Logging out revokes the session token and switches the UI back to Guest Mode. **Server-stored favorites, tags, and search history remain untouched in `app_state.db`** and reappear immediately upon next login. Lookup functionality remains 100% unlimited in both logged-in and logged-out states.

---

## 3. Verified Open-Source Dictionary Data Sources

Every URL, file size, license, and payload structure below was **live-tested via HTTP on 2026-12-17**.

### 3.1 Tier 1 — Default Local Core Build (~32.6 MB Total Download, Builds in <60s)

| # | Dataset / Source | Verified License | Verified Direct Download URL | Verified Size & Coverage | HTTP Test | Role in Pipeline |
|---|---|---|---|---|---|---|
| 1 | **FVDP English–Vietnamese (`anhviet109K.txt`)** (Hồ Ngọc Đức / Free Vietnamese Dictionary Project) | **GPL-2.0-or-later** (FVDP Open Dictionary) | `https://raw.githubusercontent.com/yenthanh132/avdict-database-sqlite-converter/master/anhviet109K.txt` | **14.83 MB** (`14,828,109` B), ~109,000 EN→VI entries + POS + IPA + bilingual `=` examples + `!` idioms/phrases | **HTTP 200** | Primary **Vietnamese meanings**, bilingual example pairs, embedded `!` phrasal verbs/idioms/expressions, EN→VI index |
| 2 | **FVDP Vietnamese–English (`vietanh.txt`)** (Hồ Ngọc Đức / FVDP) | **GPL-2.0-or-later** (explicit header in `@00-database-info`) | `https://raw.githubusercontent.com/yenthanh132/avdict-database-sqlite-converter/master/vietanh.txt` | **1.95 MB** (`1,952,346` B), ~23,400+ VI→EN entries + examples | **HTTP 200** | Enables real **`vi-en`** lookup in `lookupWord(word, "vi-en")` |
| 3 | **Open English WordNet 2026+ Edition** (`globalwordnet/english-wordnet`, tag `2026-edition`) | **CC-BY 4.0** + Princeton WordNet License | `https://github.com/globalwordnet/english-wordnet/releases/download/2026-edition/english-wordnet-2026-plus-json.zip` *(XML mirror: `...plus.xml.gz`, 12.87 MB)* | **10.65 MB** (`10,646,204` B), **161,925 words**, **120,579 synsets** (incl. modern 2026 terms, phrasal verbs, multi-word idioms, proper names) | **HTTP 200** | Primary **English definitions**, **natural examples**, **synonyms** (synset lemmas), **antonyms**, **word families** (`derivation` links), **related words** (hypernyms/hyponyms/similar), multi-word **phrasal verbs & idioms** |
| 4 | **`open-dict-data/ipa-dict` (US English)** | **MIT License** | `https://raw.githubusercontent.com/open-dict-data/ipa-dict/master/data/en_US.txt` | **3.18 MB** (`3,180,267` B), ~125,000 US English words with `/IPA/` | **HTTP 200** | Authoritative **US IPA** (`/ˈ.../`), multi-pronunciation support |
| 5 | **`open-dict-data/ipa-dict` (UK English)** | **MIT License** | `https://raw.githubusercontent.com/open-dict-data/ipa-dict/master/data/en_UK.txt` | **1.68 MB** (`1,684,124` B), ~65,000 UK English words with `/IPA/` | **HTTP 200** | Authoritative **UK IPA** (`/ˈ.../`), enables true side-by-side UK vs US pronunciation |
| 6 | **CEFR-J Vocabulary Profile v1.5** (`openlanguageprofiles/olp-en-cefrj`, Tono Lab TUFS) | **Free for Research & Commercial Use with Attribution** | `https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/cefrj-vocabulary-profile-1.5.csv` | **233 KB** (`233,214` B), ~7,800 headword+POS entries (**A1–B2**) | **HTTP 200** | **Verified CEFR levels (A1–B2)** matched by `(headword, pos)` |
| 7 | **Octanove Vocabulary Profile C1/C2 v1.0** (`openlanguageprofiles/olp-en-cefrj`) | **CC-BY-SA 4.0** | `https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/octanove-vocabulary-profile-c1c2-1.0.csv` | **46.5 KB** (`46,462` B), ~1,900 headword+POS entries (**C1–C2**) | **HTTP 200** | **Verified CEFR levels (C1–C2)** matched by `(headword, pos)` |
| 8 | **Tatoeba / ManyThings EN–VI Bilingual Sentences** (`vie-eng.zip`) | **CC-BY 2.0 FR** (Tatoeba Project) | `https://www.manythings.org/anki/vie-eng.zip` *(Note: requires standard non-default `User-Agent` header)* | **492 KB** (`491,769` B), ~12,600+ human-translated EN–VI sentence pairs | **HTTP 200 / 206** | Additional **bilingual contextual example sentences** indexed by FTS5 for words/phrases lacking translated examples |
| 9 | **UK vs US English Translator Datasets** (`hyperreality/American-British-English-Translator`) | **MIT License** | Base: `https://raw.githubusercontent.com/hyperreality/American-British-English-Translator/master/data/` — 5 files: `british_spellings.json` (55 KB), `american_spellings.json` (54.5 KB), `different_meanings.json` (206.5 KB), `british_only.json` (74.3 KB), `american_only.json` (38.7 KB) | **429 KB total** across 5 structured JSON files | **HTTP 200** (all 5 verified) | Verified **UK vs US spelling equivalents**, region-specific terms (`lift`/`elevator`), and cross-Atlantic meaning divergences (`chips`, `flat`, `biscuit`, `a&e`) |
| 10 | **English Idioms Dataset** (`baiango/english_idioms`) | **Unlicense** (Public Domain) | `https://raw.githubusercontent.com/baiango/english_idioms/main/idioms.csv` | **49.8 KB** (`49,818` B), ~500+ curated common English idioms (`{Idiom}>>{Meaning}`) | **HTTP 200** | Enriches **Idioms & Common Expressions** alongside OEWN multi-word entries and FVDP `!` blocks |

**Total Core Local Download Footprint:** **`~33.5 MB`** compressed/raw text → builds into an estimated **`~110–180 MB`** fully indexed SQLite3 FTS5 database (`data/dictionary.db`) with **160,000+ unique headwords & multi-word expressions**, **109,000+ English→Vietnamese entries**, **23,400+ Vietnamese→English entries**, **190,000+ UK/US IPA records**, **~9,700 verified CEFR `(word, pos)` mappings**, **100,000+ synonyms/antonyms/word-family links**, **50,000+ bilingual examples**, and **thousands of verified UK/US differences & idioms**.

### 3.2 Tier 2 — Optional Bulk Wiktionary Upgrade (Offline Full-Scale Enrichment)

| Dataset | License | Verified Direct URL | Verified Size | Role |
|---|---|---|---|---|
| **Kaikki.org English Wiktionary JSONL (gzip)** | **CC-BY-SA 4.0 / GFDL** | `https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl.gz` | **534.2 MB** compressed (`3.43 GB` uncompressed) — **HTTP 200** | Optional offline importer (`scripts/ingest_kaikki.py`) adding formal/informal register tags, etymologies, usage notes, extra phrasal verbs, idioms, collocations, and Wikimedia Commons audio filenames for >1M English senses |
| **Kaikki.org Vietnamese Wiktionary JSONL (gzip)** | **CC-BY-SA 4.0 / GFDL** | `https://kaikki.org/dictionary/Vietnamese/kaikki.org-dictionary-Vietnamese.jsonl.gz` | **12.8 MB** compressed (`83.4 MB` uncompressed) — **HTTP 200** | Optional enrichment for Vietnamese lexical entries & cross-translations |

### 3.3 Tier 3 — Cached Live External Fallback Providers (Strictly Secondary)

External APIs are **ONLY** invoked on local cache miss or to enrich missing optional fields (e.g., statistical collocations or newly coined slang). Every external response is **persisted to `dictionary.db`** so repeated lookups NEVER hit the network again.

| Provider | Endpoint | License / Terms | Verified Live Behavior & Rate Limits | Role & Safeguards |
|---|---|---|---|---|
| **Free Dictionary API** (`meetDeveloper/freeDictionaryAPI`) | `GET https://api.dictionaryapi.dev/api/v2/entries/en/{word}` | **GPL-3.0** (Wiktionary-sourced data, CC-BY-SA) | **HTTP 200** for `run`, `ephemeral`, `give up`, `hello`. IP rate limit ~450 req / 5 min. **CRITICAL: Media audio URLs (`.../media/pronunciations/en/*.mp3`) currently return HTTP 404 — DO NOT trust unverified audio links.** | Fallback for missing English definitions, IPA text, examples, and synonyms; ignore/verify audio URLs before storing |
| **Datamuse API** | `GET https://api.datamuse.com/words?rel_jjb={w}`, `rel_jja={w}`, `rel_bga={w}`, `rel_syn={w}`, `rel_ant={w}`, `sp={w}` | **Free up to 100,000 req/day** (non-commercial; attribution requested; no API key) | **HTTP 200** across all 7 tested queries (`rel_syn`, `rel_ant`, `rel_jjb`, `rel_jja`, `rel_bga`, `sp`, `sug`). Very fast (<150ms). | Primary live enrichment for **statistical collocations** (`rel_jjb` adj+noun, `rel_jja` noun+adj, `rel_bga` frequent followers) and secondary synonym/antonym enrichment; permanently cached per headword in `dictionary.db` |
| **English Wiktionary REST API** | `GET https://en.wiktionary.org/api/rest_v1/page/definition/{word}` | **CC-BY-SA 4.0 / GFDL** | **HTTP 200** with descriptive Wikimedia `User-Agent` and `>=1.5s` pacing; **returns `HTTP 429 Too Many Requests` immediately on burst calls!** | Strictly rate-paced (`1 req / 1.5s` token bucket + 60s circuit breaker on `429`) fallback for rare words, idioms, and phrasal verbs missing locally |
| **Vietnamese Wiktionary MediaWiki Action API** | `GET https://vi.wiktionary.org/w/api.php?action=parse&page={word}&prop=wikitext&format=json` | **CC-BY-SA 4.0 / GFDL** | **HTTP 200** when paced (`>=1.5s`) with Wikimedia `User-Agent`; `rest_v1/page/definition` hit `429` in bursts. | Rate-paced secondary fallback for Vietnamese definitions not present in `anhviet109K.txt` |
| **Wikimedia Commons Audio API** | `GET https://commons.wikimedia.org/w/api.php?action=query&titles=File:En-uk-{w}.ogg\|File:En-us-{w}.ogg&prop=imageinfo&iiprop=url\|mime\|size&format=json` | **CC-BY-SA / CC0 / Public Domain** | **HTTP 200** metadata + **HTTP 206** audio stream verified (`En-uk-hello.ogg`, `En-us-hello.ogg`, `En-us-run.ogg`, Lingua Libre `.wav`). | Tier-1 human pronunciation audio resolver with local URL caching; always backed by Tier-2 Web Speech API |

### 3.4 Explicitly Excluded / Flagged Sources (Compliance & Honesty Audit)

| Candidate Source | Live Audit Result | Reason Excluded from Core Build |
|---|---|---|
| `WithEnglishWeCan/generated-english-phrasal-verbs` (`phrasal.verbs.build.json`) | HTTP 200 (`2.11 MB`) | **No `LICENSE` file** in repository (`license: None` on GitHub → legally All Rights Reserved). Replaced by legally clean **OEWN 2026+ (CC-BY 4.0)** + **FVDP `!` phrasal entries (GPL)** + optional **Kaikki/Wiktionary (CC-BY-SA)**. |
| Oxford 3000 / 5000 official lists | Proprietary | Copyrighted by Oxford University Press (not open-licensed). Replaced by peer-reviewed open **CEFR-J v1.5 (TUFS) + Octanove C1/C2 (CC-BY-SA 4.0)**. |
| `freedict/fd-dictionaries` (`eng-vie`) | **HTTP 404** | No `eng-vie` directory in upstream FreeDict repo. Replaced by verified **FVDP `anhviet109K.txt` & `vietanh.txt`**. |
| `api.dictionaryapi.dev/media/pronunciations/en/*.mp3` | **HTTP 404** | Upstream media proxy broken in live test. Replaced by **Wikimedia Commons Audio API + Browser Web Speech API (`en-GB`/`en-US`)**. |

### 3.5 Ingestion Parsing Specifications (Key Formats Verified)

1. **`anhviet109K.txt` & `vietanh.txt` (FVDP Markup):**
   - `@headword /ipa/` → Starts a new entry (strip UTF-8 BOM `\ufeff` on line 1; skip `@00-database-*` metadata headers after recording attribution).
   - `*  danh từ` / `*  ngoại động từ` / `*  tính từ` / `*  phó từ` / `*  giới từ` → Maps Vietnamese POS labels to normalized canonical POS (`noun`, `verb`, `adjective`, `adverb`, `preposition`, `conjunction`, `interjection`, `pronoun`, `determiner`, `phrase`).
   - `- (ngữ cảnh/chuyên ngành) nghĩa tiếng Việt` → Sense gloss (extract optional register/domain tag in leading parentheses like `(thông tục)` → `informal`, `(từ Mỹ,nghĩa Mỹ)` → `US`, `(từ cổ)` → `archaic` into verified `usage_notes` / `register` column!).
   - `=English sentence+ Vietnamese translation` → Split on `+` into verified bilingual `examples(sentence_en, sentence_vi)`.
   - `!idiom or phrasal expression` → Creates a linked sub-entry (`entry_type='idiom'` or `'phrasal_verb'`) AND inserts a `relations` edge from the parent headword so searching EITHER the base verb (`give`) OR the full expression (`give up`) finds it immediately!
2. **OEWN 2026+ (`english-wordnet-2026-plus-json.zip`):**
   - Extract `synsets` (`id`, `partOfSpeech`, `definition`, `example`, `members`, `hypernym`, `hyponym`, `similar`, `also`) and `entries` (`lemma`, `pos`, `sense`, `derivation`, `antonym`).
   - Multi-word lemmas with spaces (e.g. `give up`, `run out of`, `kick the bucket`) are tagged `entry_type='phrasal_verb'` (when `pos='v'` and space-separated) or `entry_type='phrase'`/`'idiom'` and linked back to their root verb/headword via `relations`.
   - `derivation` edges populate verified **Word Family** (`relation_type='word_family'`).
   - `antonym` edges populate verified **Antonyms** (`relation_type='antonym'`).
   - Same-synset sibling lemmas populate verified **Synonyms** (`relation_type='synonym'`).
3. **CEFR-J + Octanove CSV:**
   - Normalize `headword` (expand slash-variants like `a.m./A.M./am/AM` cleanly), normalize `pos`, upsert into `cefr_levels(headword_norm, pos, cefr_level, source_name)`. Never infer or assign CEFR when absent.
4. **Tatoeba / ManyThings `vie-eng.zip`:**
   - Extract `vie.txt` (`sentence_en \t sentence_vi \t attribution`), store in `bilingual_corpus` + `bilingual_corpus_fts` (FTS5) so `getExamples(word)` can supplement entries that lack bilingual examples using exact token/phrase match (prioritizing concise 5–18 word natural sentences).

---

## 4. Concrete Database Schema (SQLite3 WAL + FTS5)

All connections enforce:
```sql
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;
PRAGMA foreign_keys = ON;
PRAGMA temp_store = MEMORY;
PRAGMA cache_size = -64000; -- 64 MB page cache
```

### 4.1 `data/dictionary.db` (Lexicon, FTS5 Index & Enrichment Cache)

```sql
-- 1. Core Dictionary Headwords (single words, phrases, phrasal verbs, collocations, idioms)
CREATE TABLE IF NOT EXISTS entries (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    headword        TEXT NOT NULL,                -- Display form, e.g. "give up", "run", "a&e"
    headword_norm   TEXT NOT NULL,                -- Lowercased, whitespace-normalized key
    language_pair   TEXT NOT NULL DEFAULT 'en-vi',-- 'en-vi', 'en-en', 'vi-en'
    entry_type      TEXT NOT NULL DEFAULT 'word', -- 'word' | 'phrase' | 'phrasal_verb' | 'idiom' | 'collocation'
    word_count      INTEGER NOT NULL DEFAULT 1,
    frequency_rank  INTEGER,                      -- Optional verified frequency/CEFR sort rank
    primary_source  TEXT NOT NULL,                -- e.g. 'oewn_2026_plus', 'fvdp_anhviet109k', 'wiktionary_cache'
    is_cached_ext   INTEGER NOT NULL DEFAULT 0,   -- 0 = local open dataset, 1 = promoted from external fallback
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
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_id        INTEGER NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
    accent          TEXT NOT NULL,                -- 'uk' | 'us' | 'general'
    ipa             TEXT,                         -- e.g. '/ˈrʌn/' (NEVER fabricated)
    audio_url       TEXT,                         -- Verified non-404 URL (e.g. Wikimedia Commons) or NULL
    audio_mime      TEXT,                         -- 'audio/ogg' | 'audio/wav' | 'audio/mpeg'
    audio_verified_at TEXT,                       -- Timestamp when URL returned HTTP 200/206
    source          TEXT NOT NULL,                -- 'ipa_dict_uk', 'ipa_dict_us', 'fvdp', 'wikimedia_commons'
    UNIQUE(entry_id, accent, ipa, source)
);
CREATE INDEX IF NOT EXISTS idx_pron_entry ON pronunciations(entry_id, accent);

-- 4. Grouped Senses (POS, English Definition, Vietnamese Meaning, Register, Domain)
CREATE TABLE IF NOT EXISTS senses (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_id        INTEGER NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
    pos             TEXT NOT NULL,                -- 'noun','verb','adjective','adverb','preposition','idiom','phrasal_verb', etc.
    sense_order     INTEGER NOT NULL DEFAULT 1,
    definition_en   TEXT,                         -- Verified English definition (OEWN / Wiktionary / FreeDict)
    meaning_vi      TEXT,                         -- Verified Vietnamese meaning (FVDP / vi.wiktionary)
    register        TEXT,                         -- 'formal' | 'informal' | 'slang' | 'archaic' | 'literary' | 'technical' | NULL
    region          TEXT,                         -- 'UK' | 'US' | 'AU' | NULL
    domain          TEXT,                         -- e.g. 'computing', 'medicine', 'music' | NULL
    synset_id       TEXT,                         -- OEWN synset ID for semantic linking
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
    sentence_vi     TEXT,                         -- Only populated when real human translation exists
    source          TEXT NOT NULL,                -- 'fvdp_anhviet109k', 'oewn_2026_plus', 'tatoeba_vie_eng'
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
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_id        INTEGER NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
    relation_type   TEXT NOT NULL,                -- 'synonym' | 'antonym' | 'word_family' | 'related'
                                                  -- | 'collocation' | 'phrasal_verb' | 'idiom' | 'common_expression'
    target_word     TEXT NOT NULL,
    target_pos      TEXT,
    target_meaning_vi TEXT,                       -- Optional brief VI gloss (e.g. from FVDP '!' sub-entries)
    target_definition_en TEXT,                    -- Optional brief EN gloss
    score           REAL DEFAULT 1.0,
    source          TEXT NOT NULL,
    UNIQUE(entry_id, relation_type, target_word)
);
CREATE INDEX IF NOT EXISTS idx_relations_entry_type ON relations(entry_id, relation_type, score DESC);

-- 8. Verified CEFR Levels (STRICTLY from CEFR-J v1.5 & Octanove C1/C2 — NEVER guessed)
CREATE TABLE IF NOT EXISTS cefr_levels (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    headword_norm   TEXT NOT NULL,
    pos             TEXT NOT NULL DEFAULT '',     -- Empty string if POS-agnostic
    cefr_level      TEXT NOT NULL CHECK (cefr_level IN ('A1','A2','B1','B2','C1','C2')),
    source          TEXT NOT NULL,                -- 'cefrj_v1.5' | 'octanove_c1c2_v1.0'
    UNIQUE(headword_norm, pos, source)
);
CREATE INDEX IF NOT EXISTS idx_cefr_norm ON cefr_levels(headword_norm);

-- 9. Verified UK vs US Differences (Spelling, Vocabulary & Meaning Divergences)
CREATE TABLE IF NOT EXISTS uk_us_differences (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    headword_norm   TEXT NOT NULL,
    diff_type       TEXT NOT NULL,                -- 'spelling' | 'different_meaning' | 'british_only' | 'american_only'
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
    note_type       TEXT NOT NULL,                -- 'register_contrast' | 'common_mistake' | 'grammar_note'
    title           TEXT,
    content_en      TEXT NOT NULL,
    content_vi      TEXT,
    source          TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_usage_notes_entry ON usage_notes(entry_id, note_type);

-- 11. External Provider Enrichment & Negative Cache (Prevents Repeated Upstream Calls)
CREATE TABLE IF NOT EXISTS provider_cache (
    cache_key       TEXT PRIMARY KEY,             -- e.g. 'datamuse:colloc:decision', 'wikimedia:audio:run'
    provider        TEXT NOT NULL,                -- 'freedict_api' | 'datamuse' | 'wiktionary_en' | 'wiktionary_vi' | 'wikimedia_audio'
    status          TEXT NOT NULL,                -- 'hit' | 'not_found' | 'error'
    payload_json    TEXT,                         -- Raw normalized JSON payload
    fetched_at      TEXT NOT NULL DEFAULT (datetime('now')),
    expires_at      TEXT                          -- NULL = permanent cache for verified dictionary data; e.g. +7d for 'not_found'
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
```

### 4.2 `data/app_state.db` (Users, Favorites, Tags, History & Stats-Only Telemetry)

> **Policy Invariant:** Notice there are **ZERO** `quota`, `daily_limit`, `remaining_credits`, `plan_tier`, or `paywall` columns anywhere in `app_state.db`.

```sql
-- 1. Optional User Accounts (Lookup works 100% identically without an account)
CREATE TABLE IF NOT EXISTS users (
    id              TEXT PRIMARY KEY,             -- UUIDv4
    email           TEXT NOT NULL UNIQUE,
    username        TEXT NOT NULL UNIQUE,
    display_name    TEXT,
    password_hash   TEXT NOT NULL,                -- Argon2id hash
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    last_login_at   TEXT
);

-- 2. Auth Sessions (Revocable on Logout; Logout NEVER deletes user favorites/history)
CREATE TABLE IF NOT EXISTS user_sessions (
    id              TEXT PRIMARY KEY,             -- Session UUID / jti
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash      TEXT NOT NULL UNIQUE,
    expires_at      TEXT NOT NULL,
    revoked_at      TEXT,
    created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON user_sessions(user_id);

-- 3. Persistent Saved Favorites (Per User)
CREATE TABLE IF NOT EXISTS favorites (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    headword        TEXT NOT NULL,
    headword_norm   TEXT NOT NULL,
    language_pair   TEXT NOT NULL DEFAULT 'en-vi',
    pos_snapshot    TEXT,                         -- Quick-view POS summary
    ipa_snapshot    TEXT,                         -- Quick-view IPA summary
    meaning_snapshot TEXT,                        -- Quick-view short meaning
    cefr_snapshot   TEXT,                         -- Verified CEFR badge if available
    personal_note   TEXT DEFAULT '',
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now')),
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
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    query           TEXT NOT NULL,
    headword_norm   TEXT NOT NULL,
    language_pair   TEXT NOT NULL DEFAULT 'en-vi',
    found           INTEGER NOT NULL DEFAULT 1,
    lookup_count    INTEGER NOT NULL DEFAULT 1,
    last_searched_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, headword_norm, language_pair)
);
CREATE INDEX IF NOT EXISTS idx_history_user_time ON search_history(user_id, last_searched_at DESC);

-- 6. Aggregate Stats-Only Telemetry (Observability ONLY — NEVER enforces any limit or gate)
CREATE TABLE IF NOT EXISTS lookup_telemetry_daily (
    stat_date       TEXT PRIMARY KEY,             -- YYYY-MM-DD
    total_lookups   INTEGER NOT NULL DEFAULT 0,
    local_db_hits   INTEGER NOT NULL DEFAULT 0,
    cache_hits      INTEGER NOT NULL DEFAULT 0,
    fallback_hits   INTEGER NOT NULL DEFAULT 0,
    not_found_count INTEGER NOT NULL DEFAULT 0,
    total_latency_ms INTEGER NOT NULL DEFAULT 0
);
```

---

## 5. Concrete Dictionary Service Interface & REST API Contract

### 5.1 Required `DictionaryService` Interface (Backend Python Service Layer)

All 9 mandatory methods are exposed cleanly on `DictionaryService` (in `backend/app/services/dictionary_service.py`) and mapped 1-to-1 to REST endpoints:

```python
class DictionaryService(Protocol):
    async def lookupWord(self, word: str, languagePair: str = "en-vi") -> LookupResult: ...
    async def getDefinitions(self, word: str, languagePair: str = "en-vi") -> list[PosDefinitionGroup]: ...
    async def getPronunciation(self, word: str) -> PronunciationBundle: ...
    async def getExamples(self, word: str, limit: int = 10) -> list[ExampleItem]: ...
    async def getSynonyms(self, word: str, limit: int = 20) -> list[RelationItem]: ...
    async def getAntonyms(self, word: str, limit: int = 20) -> list[RelationItem]: ...
    async def getCollocations(self, word: str, limit: int = 15) -> list[CollocationItem]: ...
    def saveFavorite(self, userId: str, word: str, *, languagePair: str = "en-vi", topics: list[str] | None = None, personalNote: str = "") -> FavoriteItem: ...
    def getSearchHistory(self, userId: str, *, query: str | None = None, limit: int = 50) -> list[HistoryItem]: ...
```

*(Internal Python modules follow clean PEP 8 aliases `lookup_word`, `get_definitions`, etc., while exporting the exact camelCase contract names above so unit tests and API docs match 1-to-1.)*

### 5.2 Complete REST API Contract (`/api/v1`)

| Method & Path | Maps to Service Method | Query / Body | Response Summary | Auth Required? |
|---|---|---|---|---|
| `GET /api/v1/lookup` | `lookupWord(word, languagePair)` | `?word=run&lang=en-vi&enrich=true` | Full structured word entry (grouped by POS, UK/US IPA, CEFR, definitions, examples, verified relations, UK/US diffs, attribution) OR `found: false` with fuzzy `suggestions[]` | **NO (Always Unlimited)** |
| `GET /api/v1/words/{word}/definitions` | `getDefinitions(word)` | `?lang=en-vi` | POS-grouped EN definitions & VI meanings | **NO** |
| `GET /api/v1/words/{word}/pronunciation` | `getPronunciation(word)` | — | UK/US/General IPA + verified audio URLs + Web Speech config | **NO** |
| `GET /api/v1/words/{word}/examples` | `getExamples(word)` | `?limit=10` | Natural EN examples + VI translations (when verified) | **NO** |
| `GET /api/v1/words/{word}/synonyms` | `getSynonyms(word)` | `?limit=20` | Verified synonyms from OEWN / cached Datamuse | **NO** |
| `GET /api/v1/words/{word}/antonyms` | `getAntonyms(word)` | `?limit=20` | Verified antonyms from OEWN / cached Datamuse | **NO** |
| `GET /api/v1/words/{word}/collocations` | `getCollocations(word)` | `?limit=15` | Verified collocations (local corpus + cached Datamuse `rel_jjb`/`rel_jja`/`rel_bga`) | **NO** |
| `GET /api/v1/suggest` | Local FTS5 + RapidFuzz | `?q=enviro&lang=en-vi&limit=10` | Fast `<20ms` autocomplete (`exact`, `prefix`, `fuzzy_typo` items with preview POS & short VI gloss) | **NO** |
| `GET /api/v1/audio/resolve` | Tier-1 Audio Resolver | `?word=hello&accent=uk` | `{ audio_url, mime, source, fallback_tts_lang }` (never returns unverified 404 link) | **NO** |
| `POST /api/v1/ai/enhance` | Optional Non-Blocking AI | `{ word, lang, mode }` | Optional study tip / extra clearly-labeled AI example, or `{ available: false }` when disabled | **NO** |
| `POST /api/v1/auth/register` | `AuthService` | `{ email, username, password }` | Creates user, sets HttpOnly JWT cookie, returns user profile | NO |
| `POST /api/v1/auth/login` | `AuthService` | `{ identifier, password }` | Authenticates user, sets cookie, returns user profile | NO |
| `POST /api/v1/auth/logout` | `AuthService` | — | Revokes session cookie; preserves all server favorites/history | Optional |
| `GET /api/v1/auth/me` | `AuthService` | — | Returns current user or `{ authenticated: false }` | Optional |
| `GET /api/v1/favorites` | `FavoritesService` | `?q=&topic=&limit=100` | User's saved favorites + topics/tags | Yes (Guest uses `localStorage`) |
| `POST /api/v1/favorites` | `saveFavorite(userId, word)` | `{ word, language_pair, topics[], personal_note }` | Idempotently saves/updates favorite + topics | Yes |
| `DELETE /api/v1/favorites/{id}` | `FavoritesService` | — | Removes favorite | Yes |
| `GET /api/v1/favorites/export` | `FavoritesService` | `?format=csv\|json&topic=` | Downloads UTF-8 BOM CSV (Excel-safe Vietnamese!) or formatted JSON | Yes (Guest exports client-side with identical schema) |
| `POST /api/v1/favorites/sync-guest` | `FavoritesService` | `{ favorites[], history[] }` | Idempotently merges guest `localStorage` data on login | Yes |
| `GET /api/v1/history` | `getSearchHistory(userId)` | `?q=&limit=50` | Recent lookup history ordered by `last_searched_at DESC` | Yes (Guest uses `localStorage`) |
| `DELETE /api/v1/history` | `HistoryService` | `?id=` (optional) | Deletes one item or clears user history | Yes |
| `GET /api/v1/health` | System Health | — | `{ status, dictionary_entries, fts_ok, unlimited_policy: "permanent_unlimited", datasets[] }` | **NO** |
| `GET /api/v1/stats` | Stats-Only Telemetry | — | Aggregate lookup counts & cache-hit ratio (zero user quotas) | **NO** |

### 5.3 Canonical `lookupWord` Response Payload (Truthfulness & Conditional Sections)

```json
{
  "query": "give up",
  "headword": "give up",
  "headword_norm": "give up",
  "language_pair": "en-vi",
  "entry_type": "phrasal_verb",
  "found": true,
  "lookup_policy": {
    "unlimited": true,
    "remaining": null
  },
  "resolution": {
    "tier": "local_db",
    "latency_ms": 6,
    "sources": ["fvdp_anhviet109k", "oewn_2026_plus", "cefrj_v1.5"]
  },
  "cefr": [
    { "level": "B1", "pos": "phrasal_verb", "source": "cefrj_v1.5" }
  ],
  "pronunciation": {
    "uk": { "ipa": "/ɡɪv ʌp/", "audio_url": null, "tts_lang": "en-GB" },
    "us": { "ipa": "/ɡɪv ʌp/", "audio_url": null, "tts_lang": "en-US" }
  },
  "meanings_by_pos": [
    {
      "pos": "phrasal_verb",
      "senses": [
        {
          "order": 1,
          "definition_en": "stop trying to do something before finishing",
          "meaning_vi": "từ bỏ, bỏ cuộc",
          "register": null,
          "region": null,
          "domain": null,
          "examples": [
            {
              "sentence_en": "They gave up the search when it got dark.",
              "sentence_vi": "Họ đã từ bỏ cuộc tìm kiếm khi trời tối.",
              "source": "fvdp_anhviet109k"
            }
          ]
        }
      ]
    }
  ],
  "sections": {
    "synonyms": [{ "word": "surrender", "source": "oewn_2026_plus" }],
    "antonyms": [{ "word": "persevere", "source": "oewn_2026_plus" }],
    "word_family": [],
    "related_words": [],
    "collocations": [],
    "phrasal_verbs": [],
    "idioms": [],
    "common_expressions": [],
    "uk_us_differences": [],
    "usage_notes": []
  },
  "suggestions": []
}
```

**Strict UI Rendering Rule:** For every key inside `sections` (and `cefr`), **if the array is empty (`[]`), the frontend MUST NOT render that section or tab**. No empty placeholder boxes, no `"Coming soon"`, and no synthetic/AI-guessed entries.

---

## 6. Permanent Unlimited Lookup Policy Architecture

This section defines the **non-negotiable engineering invariants** proving that unlimited vocabulary lookup is structural, permanent, and impossible to break accidentally.

### 6.1 Five Structural Guarantees

1. **Local-First Resolution (`dictionary.db` First, Always):**
   - `lookupWord` queries local SQLite `dictionary.db` (FTS5 + normalized tables) FIRST in `<15ms`.
   - Even with the machine **100% disconnected from the internet** or if **every external API returns HTTP 429/500**, lookups across all **160,000+ English/phrase/idiom/phrasal-verb entries** and **109,000+ EN–VI / 23,400+ VI–EN entries**, autocomplete, fuzzy typo correction (`rapidfuzz` against local headword index), UK/US IPA, and Web Speech API pronunciation continue working **indefinitely with zero degradation**.
2. **Zero Quotas, Zero Credits, Zero Paywalls, Zero Login Gates:**
   - **No quota middleware** exists on any `/api/v1/lookup`, `/api/v1/words/*`, `/api/v1/suggest`, or `/api/v1/audio/*` endpoint.
   - HTTP `402 Payment Required` and user-facing `429 Quota Exceeded` are **explicitly banned** in application code.
   - `lookup_telemetry_daily` records anonymous aggregate operational counts (`total_lookups`, `local_db_hits`, `cache_hits`, `avg_latency_ms`) purely for health diagnostics — never keyed by user/IP for throttling.
3. **Cache-Once External Fallback with Upstream Protection:**
   - When a rare word/slang/collocation triggers Tier-3 external fallback (Free Dictionary API, Datamuse, Wiktionary REST/Action), the backend enforces an **outbound-only per-provider token bucket & circuit breaker** (`1 req / 1.5s` for Wikimedia APIs, `60s` cooldown on upstream `429`) and **writes verified results permanently into `dictionary.db` (`provider_cache` + normalized tables)**.
   - Upstream rate limits NEVER block or fail a user's lookup; the service simply skips the tripped external provider and immediately returns local DB results + local fuzzy suggestions.
4. **Local Autocomplete & Fuzzy Typo Suggestions (Zero API Dependency):**
   - **Autocomplete (`GET /api/v1/suggest`):** Uses SQLite FTS5 prefix index (`prefix='1 2 3 4'`) + exact/prefix B-tree scan on `entries.headword_norm` in `<10ms`.
   - **Fuzzy Typo Suggestions (e.g. `enviroment` → `environment`):** Runs 100% locally via `rapidfuzz.process.extract` (Damerau-Levenshtein / normalized indel distance) against an in-memory vocabulary list loaded once at startup from `dictionary.db` (~8 MB RAM for 160k normalized headwords, `<15ms` per typo query).
5. **Automated Architectural Regression Tests (`tests/test_unlimited_policy.py`):**
   - **Burst Test:** Execute 200 consecutive rapid `GET /api/v1/lookup` calls (unauthenticated) → assert 100% HTTP 200, zero 402/429, median latency `<50ms`.
   - **Offline Resilience Test:** Mock all outbound `httpx` requests to raise `ConnectError` / `HTTP 429` → assert `lookupWord("run")`, `lookupWord("ephemeral")`, `lookupWord("give up")`, and `lookupWord("enviroment")` (fuzzy suggestion) all succeed cleanly from local SQLite.
   - **Schema Policy Audit Test:** Inspect `sqlite_master` on both DBs → assert zero columns/tables named `quota`, `credit`, `daily_limit`, `monthly_limit`, `subscription`, `paywall`.
   - **Truthfulness Test:** Assert CEFR is ONLY returned for words present in `cefr_levels`, and empty `sections` arrays never synthesize fake synonyms/antonyms/common mistakes.

### 6.2 Database Backup, Restore & Zero-Downtime Rebuild Strategy

Because `forum` resides inside a OneDrive-synced folder, SQLite WAL files (`-wal`/`-shm`) can experience file-lock contention if OneDrive tries to sync live open DB files. Mitigation:

- **Clean Data Directory & Optional Local Override:** Default `DATA_DIR=./data` inside the repo (with `.gitignore` excluding `data/*.db*`, `data/raw/`, `data/backups/`), configurable via `VOCAB_DATA_DIR` environment variable if a user wishes to store live DBs outside OneDrive.
- **Online Safe Backup Script (`scripts/backup_db.py`):**
  - Uses Python's native `sqlite3.Connection.backup()` (safe while Uvicorn is actively serving reads/writes in WAL mode; no corrupt raw file copies).
  - Writes timestamped snapshots (`data/backups/app_state_YYYYMMDD_HHMMSS.db` and `dictionary_YYYYMMDD_HHMMSS.db`) + `.sha256` checksums.
  - Supports `--restore <backup_path>` with automatic pre-restore safety snapshot and integrity check (`PRAGMA integrity_check;`).
  - Rolling retention policy (e.g., keep last 14 snapshots) + optional scheduled backup hook.
- **Atomic Dictionary Rebuild (`scripts/ingest_datasets.py`):**
  - Downloads verified Tier-1 datasets into `data/raw/` (skipping already-verified checksums), builds into `data/dictionary.db.tmp`, runs `PRAGMA integrity_check` + smoke queries (`run`, `ephemeral`, `give up`, `máy tính`), and atomically swaps `dictionary.db.tmp` → `dictionary.db` without ever touching `app_state.db`.

---

## 7. Recommended Project Directory Layout (`forum/`)

```text
forum/
├── docs/
│   ├── reference-analysis.md           # Phase 1 UX/UI reference study
│   └── architecture-and-data-sources.md # This document
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py                     # FastAPI entry point + static frontend mount
│   │   ├── config.py                   # Env config (DATA_DIR, AI flags, provider timeouts)
│   │   ├── db/
│   │   │   ├── connections.py          # SQLite WAL connection pools (dictionary.db + app_state.db)
│   │   │   └── migrations.py           # Idempotent schema bootstrap
│   │   ├── services/
│   │   │   ├── dictionary_service.py   # lookupWord, getDefinitions, getPronunciation, getExamples, getSynonyms, getAntonyms, getCollocations, saveFavorite, getSearchHistory
│   │   │   ├── fuzzy_service.py        # In-memory RapidFuzz + FTS5 autocomplete/typo engine
│   │   │   ├── auth_service.py         # Optional Argon2id + JWT cookie auth
│   │   │   ├── favorites_service.py    # Favorites, topics/tags, CSV/JSON export, guest merge
│   │   │   └── ai_enhancer.py          # Optional non-blocking AI helper (disabled by default)
│   │   ├── providers/
│   │   │   ├── base.py                 # Token bucket + circuit breaker + cache wrapper
│   │   │   ├── freedict_api.py         # Free Dictionary API text/defs fallback (audio ignored/verified)
│   │   │   ├── datamuse_api.py         # Collocations & semantic relations enrichment
│   │   │   ├── wiktionary_api.py       # Rate-paced EN/VI Wiktionary fallback
│   │   │   └── wikimedia_audio.py      # Verified open UK/US human audio resolver
│   │   └── api/
│   │       └── v1/                     # lookup, words, suggest, audio, favorites, history, auth, ai, health
│   └── tests/
│       ├── test_dictionary_service.py
│       ├── test_unlimited_policy.py
│       ├── test_favorites_auth_sync.py
│       └── test_backup_restore.py
├── scripts/
│   ├── ingest_datasets.py              # Downloads & ingests all 10 verified Tier-1 open datasets
│   ├── ingest_kaikki.py                # Optional Tier-2 bulk Wiktionary .jsonl.gz importer
│   └── backup_db.py                    # SQLite Online Backup API + checksum + restore CLI
├── frontend/                           # Option A (React+TS+Vite+Tailwind) or Option B (Zero-Node ES Modules)
├── data/                               # Git-ignored runtime artifacts (raw/, dictionary.db, app_state.db, backups/)
└── README.md                           # Setup (`py -3.13 -m venv .venv`), ingestion, run, backup, attribution
```

---

## 8. Attribution & Open-License Compliance Summary

The application MUST include a clean **"Data Sources & Open Licenses"** modal/footer section citing:
1. **Free Vietnamese Dictionary Project (FVDP)** — Dr. Hồ Ngọc Đức & contributors (`GPL-2.0-or-later`).
2. **Open English WordNet 2026+ Edition** & **Princeton WordNet** (`CC-BY 4.0` & WordNet License).
3. **`open-dict-data/ipa-dict`** (`MIT License`).
4. **CEFR-J Vocabulary Profile v1.5** — Tono Laboratory, Tokyo University of Foreign Studies (Yukio Tono, `cefr-j.org`) & **Octanove Vocabulary Profile C1/C2 v1.0** (`CC-BY-SA 4.0`).
5. **Tatoeba Project** via ManyThings.org (`CC-BY 2.0 FR`).
6. **`American-British-English-Translator`** (`MIT License`).
7. **`baiango/english_idioms`** (`Unlicense`).
8. **Wiktionary / Wikimedia Commons** (`CC-BY-SA 4.0`) & **Datamuse API** (when cached enrichment is active).
