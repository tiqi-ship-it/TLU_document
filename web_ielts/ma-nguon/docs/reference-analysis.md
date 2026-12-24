# Phase 1: Reference Website Analysis — Vocabulary Lookup UX & Architecture Benchmark

- **Reference URL Inspected:** `https://www.forumflashstudy.com/cong-cu/tra-cuu-tu-vung`
- **Inspection Method:** Live browser rendering via Antigravity built-in `browser` subagent (host-verified origin `https://www.forumflashstudy.com`, `blocked_origins: none`), visual inspection across desktop (`1440×900`) and mobile (`390×844`) viewports, interactive input/validation testing, and direct visual verification of captured full-window screenshots.
- **Target Project:** Unlimited Vocabulary Lookup Platform (`forum/`)

---

## 0. Executive Summary & Critical Factual Disclosure (Honesty Report)

> **CRITICAL TRANSPARENCY NOTICE — AUTHENTICATION & QUOTA GATE OBSERVED:**
> The public tool landing page at `https://www.forumflashstudy.com/cong-cu/tra-cuu-tu-vung` loaded cleanly without CAPTCHA or network blocks. **However, live vocabulary lookup results are strictly gated behind Google OAuth sign-in AND a hard daily quota of 20 lookups/day per account.**
>
> - Clicking the primary CTA (`"Đăng nhập để tra từ"`) opens a Google OAuth modal (`"Tiếp tục với Google"`) requiring two mandatory consent checkboxes.
> - Submitting a word via the `Enter` key dispatches `POST /api/vocab-lookup`, which briefly renders a loading skeleton (`"Đang soạn mục tra cứu cho \"run\", thường mất 5 đến 15 giây."`) and then fails with **HTTP 401 Unauthorized**.
> - **What WAS directly observed:** Full desktop & mobile UI layout, navigation bar, color system, typography, 2-step onboarding spotlight tour, search box & client-side validation rules, async loading state + skeleton card structure (showing a teal header band, elapsed timer, 4 tab pills, and 3-column sub-cards), Google OAuth modal, floating `Sản phẩm` / `Hỗ trợ` drawers, and mobile responsive defects.
> - **What was NOT directly observable (and is NOT fabricated here):** Populated authenticated result cards for `run`, `ephemeral`, `give up`, and `enviroment` — specifically rendered IPA/audio players, sense lists, example formatting, bookmark/copy/share controls, and populated related-word interactions. Wherever items (5)–(8) reference onboarding copy or skeleton cues, those cues are explicitly labeled as verified indirect evidence rather than observed populated results.

### Strategic Takeaway for Our Platform
The reference site's loading copy (`"Đang soạn mục tra cứu... thường mất 5 đến 15 giây"`) and hard **20 words/day** quota reveal an architecture reliant on on-demand LLM generation per query, which forces both **slow latency (5–15 seconds)** and **strict account/quota walls**. Our platform will leapfrog this completely by running a **local SQLite FTS5 open-source dictionary database + smart caching + multi-provider fallback**, delivering **<50ms instant lookups**, **zero login walls**, and **Permanent Unlimited Lookups** (with optional non-blocking AI enrichment).

---

## 1. Live Lookup & Interaction Test Matrix

| Test Query / Action | Category | Autocomplete Dropdown | Client-Side Validation | Submitted Request / Observed Live Outcome |
|---|---|---|---|---|
| `run` (typed & `Enter`) | Common polysemous word | None (`autocomplete="off"`, no dropdown) | Passed | Fired `POST /api/vocab-lookup` -> mounted spinner (`"Đang tra..."`) + skeleton card (`0 giây`, `"Đang soạn mục tra cứu cho \"run\", thường mất 5 đến 15 giây."`) -> returned **HTTP 401**, dismissed skeleton, turned helper text coral-red (`"Đăng nhập để tra từ. Mỗi tài khoản tra được 20 từ mỗi ngày."`). |
| `ephemeral` | Academic word | None | Passed | Blocked by identical unauthenticated **HTTP 401** / Google OAuth login gate; populated result card not observable without signing into Google. |
| `give up` | Phrasal verb (2 words) | None | Passed (≤4 words) | Blocked by identical unauthenticated **HTTP 401** / Google OAuth login gate; populated result card not observable without signing into Google. |
| `enviroment` | Misspelled word | None while typing | Passed; clicking CTA opens OAuth modal | Blocked by **HTTP 401** / Google OAuth gate before typo-correction API response could be seen. Onboarding Step 1/2 states post-submit correction exists (`"Gõ sai chính tả thì công cụ gợi ý từ đúng để bấm tra luôn."`). |
| `12345` / empty | Invalid non-English / empty | None | **Rejected client-side** | Inline validation message: `"Chỉ nhập một từ hoặc cụm từ tiếng Anh, tối đa 4 chữ."` |
| `one two three four five` | >4-word phrase / idiom | None | **Rejected client-side** | Rejected by 4-word hard limit (`maxlength="40"` + word-count validator) with `"Chỉ nhập một từ hoặc cụm từ tiếng Anh, tối đa 4 chữ."` — blocks longer idioms and expressions. |

---

## 2. Detailed 10-Area UI/UX & Functional Audit

### (1) Bố cục trang (Page Layout, Grid, Containers, Visual Hierarchy, Color Palette, Typography)
- **Overall Structure:** Single-column centered workspace inside a `~1176px` max-width container on `1440×900` desktop, framed by a full-width top header (`1440×80px`) and a rounded bottom promotional footer banner.
- **Vertical Hierarchy (top to bottom):**
  1. Top navigation bar (`80px` height).
  2. Back breadcrumb (`< Công cụ`).
  3. Split page header: Left column has `H1` (`"Tra cứu từ vựng"`) + 1-line IELTS-focused subtitle (`"Gõ một từ hoặc cụm từ tiếng Anh để xem cách dùng trong bài thi IELTS."`); Right column has a secondary pill button (`"? Hướng dẫn"`).
  4. Elevated rounded search card containing field label (`"Từ cần tra"`), horizontal input + CTA row, and 1-line quota/helper status underneath.
  5. Result zone: completely blank dark void on initial load (no discovery chips, no sample word, no saved/recent section visible pre-login). On query submit, a full-width rounded result card mounts directly underneath the search card.
  6. Rounded dark-teal promotional banner (`"Bắt đầu hành trình tiếng Anh với ForumFlash"`, mascot illustration holding an `"Aa"` card, brand lockup, social links, legal links, copyright).
  7. Two fixed bottom-right floating pills: `"Sản phẩm"` (coral-pink) and `"Hỗ trợ"` (dark teal).
- **Color Palette (Dark-Only Mode — No Light Theme Switcher):**
  - Page canvas: Deep charcoal-teal (`#0E1414` / `#111817`).
  - Card surfaces: Dark slate (`#192323`) with subtle low-contrast hairline borders.
  - Accent / Primary CTA / Focus / Active indicator: Mint-teal (`#4ED1C5` / `#5FD3C6`) with dark ink text (`#0E1414`) for strong contrast.
  - Promotional & result-header band: Deep emerald-teal (`#073539` / `#0F3B3A`).
  - Error / validation & `"Sản phẩm"` highlight: Coral-pink (`#EA7E83` / `#F18C8E`).
  - Auth modal warning callout: Muted dark amber container with yellow exclamation badge.
- **Typography:** Clean geometric sans-serif with full Vietnamese diacritic clarity; tight letter-spacing and heavy weight on display headings (`Tra cứu từ vựng`), medium weight for labels/nav, high-legibility off-white primary copy and muted cool-gray secondary copy.

### (2) Thanh điều hướng (Navigation Bar)
- **Desktop Layout (`1440×80px`):** Three-zone horizontal flex bar:
  - **Left:** Brand wordmark + subtitle (`"ForumFlash."` with coral dot + uppercase `"TỪ THE FORUM CENTER"`).
  - **Center:** 5 horizontal navigation links: `Trang chủ`, `Lộ trình`, `Ôn tập`, `Học liệu`, `Công cụ`.
    - Active tab (`Công cụ`) uses bright white bold text and a crisp mint-teal bottom underline bar.
    - *Note:* On the homepage, only 4 tabs are shown (`Công cụ` dynamically appears as the 5th tab on `/cong-cu/*` routes).
  - **Right:** Outlined pill button (`Đăng nhập`) with a circular dark-teal northeast-arrow icon on the left and a small downward chevron on the right.
- **Missing Navigation Features:** No dedicated quick links to `Favorites / Từ đã lưu`, `History / Lịch sử tra cứu`, or `Theme Toggle (Light/Dark)`.

### (3) Khu vực nhập từ khóa (Search Input Area)
- **Container:** Rounded dark card (`#192323`), generous internal padding, bold small label `"Từ cần tra"` pinned top-left.
- **Input Element:** Native `<input type="search">` spanning full remaining flex width beside the CTA button:
  - Leading monochrome magnifying-glass icon inside the input.
  - Placeholder text: `"mitigate"` (single academic IELTS verb).
  - Attributes: `maxlength="40"`, `autocomplete="off"`.
  - Clear button: Uses **only the browser-native `<input type="search">` `×` icon** when non-empty (inconsistent appearance across browsers/OS, no custom accessible `aria-label` button).
- **Notable Omissions:**
  - **No real-time autocomplete / typeahead dropdown** while typing (`run`, `enviro`, etc.).
  - **No voice / microphone or quick-pronunciation button** inside the search box.
  - **No example/trending word chips** to invite instant 1-click exploration.
  - **Hard 4-word / 40-char cap** blocks multi-word idioms (e.g., `"beat around the bush"`, `"a blessing in disguise"`, `"kill two birds with one stone"`).

### (4) Nút tra cứu (Lookup Button, Enter Behavior & Loading States)
- **Button Styling:** High-contrast mint-teal rounded rectangle (`#4ED1C5`/`#5FD3C6`), dark bold text, leading search icon. Unauthenticated label reads `"Đăng nhập để tra từ"`.
- **Observed Click vs. Enter UX Bug (Friction Point):**
  - **Clicking CTA:** Immediately opens the `"Tiếp tục với Google"` modal (with 2 required checkboxes + separate `Đăng nhập` and `Đăng ký` buttons).
  - **Pressing `Enter` in the input:** Does **not** open the login modal; instead fires `POST /api/vocab-lookup`, briefly triggers the full loading skeleton, receives **HTTP 401**, collapses the skeleton, and merely turns the helper text coral-red (`"Đăng nhập để tra từ. Mỗi tài khoản tra được 20 từ mỗi ngày."`). This leaves keyboard users stuck with an error and no direct login trigger.
- **Loading State (Directly Observed during `run` Enter submit):**
  - Button switches to a circular spinner + `"Đang tra..."`.
  - Helper text swaps to: `Đang soạn mục tra cứu cho "run", thường mất 5 đến 15 giây.`
  - A full result-card skeleton mounts below the search card, displaying the queried headword (`run`), a live elapsed-seconds counter badge (`0 giây`), and shimmer placeholders for the entire result layout.

### (5) Cách hiển thị kết quả (Result Display) — *Partially Gated (HTTP 401)*
- **Accessibility Disclosure:** Populated result cards could **not** be inspected live because `POST /api/vocab-lookup` returns **HTTP 401** without Google OAuth login.
- **Directly Verified Evidence:**
  1. **Empty State:** Large empty dark space between search card and footer banner; zero onboarding sample preview, zero suggested words, zero recent lookup shortcuts until authenticated.
  2. **Structural Blueprint Observed via Live Skeleton Loader:**
     - Full-width rounded card directly under the search box.
     - **Header Band (deep teal):** Large bold headword on left + 2 horizontal meta/phonetic bars beneath + top-right pill slot (timer during load; likely badge/action slot when loaded).
     - **Body (dark slate):** Horizontal row of **4 tab/filter pills**, followed by a **3-column grid of rounded mini-cards** (4 text lines each), followed by stacked full-width prose/list lines.
  3. **Post-Submit Typo Suggestion & History Strip (Verified from Onboarding Copy):**
     - Tour Step 1/2: `"Gõ sai chính tả thì công cụ gợi ý từ đúng để bấm tra luôn."` (confirms clickable "Did you mean?" suggestions after submitting a typo).
     - Tour Step 2/2: `"Tra hỏng hoặc gõ từ không có thật thì không trừ lượt. Từ đã tra nằm ở dòng Đã tra, mở lại không tốn lượt."` (confirms a `"Đã tra"` history strip with free reopen of cached entries and non-deduction on failed lookups).
  4. **Client Validation State:** Inline coral-red text below the input box.

### (6) Các thành phần thông tin từ vựng (Vocabulary Information Components) — *Gated (HTTP 401)*
- **Accessibility Disclosure:** Populated lexical fields (IPA, UK/US pronunciation audio, POS groupings, English definitions, Vietnamese meanings, CEFR tags, examples, synonyms, antonyms, collocations, word family, idioms) were **not directly observable** behind the Google OAuth gate.
- **Verified Indirect Context:**
  - Page subtitle positions the tool specifically for **IELTS usage** (`"xem cách dùng trong bài thi IELTS"`).
  - The 5–15 second `"Đang soạn mục tra cứu..."` generation time confirms server-side AI composition rather than deterministic dictionary lookup — carrying inherent cost/quota constraints and potential hallucination risk for phonetics/CEFR if unverified.
  - Platform homepage confirms ecosystem-level `CEFR A1 – C2` tagging.
- **Engineering Requirement for Our Platform:** We must NOT rely on opaque slow AI calls for core lexical data. Every word entry must come from **verified open-source dictionary datasets** (WordNet / Wiktionary / Kaikki / FVDP Anh-Việt / IPA-dict / verified CEFR lists) with real UK/US IPA + audio playback + verified Vietnamese meanings + English definitions + contextual bilingual examples + conditional advanced sections (rendered ONLY when verified data exists).

### (7) Các thao tác khi chọn một từ (Word Selection Actions) — *Gated (HTTP 401)*
- **Accessibility Disclosure:** Interactive controls inside a loaded word card (bookmark/save, unsave, copy, share, click related word to look up, flashcard export) were **not directly observable** due to the OAuth gate.
- **Directly Observed Controls Outside the Gate:**
  - `"? Hướng dẫn"` button replays the 2-step interactive spotlight tour at any time.
  - Onboarding Step 2/2 confirms clickable reopening of previously searched words via the `"Đã tra"` row.
  - Onboarding Step 1/2 confirms 1-click lookup of spelling suggestions.
  - Pre-auth visitors cannot browse history, save favorites, copy entries, or share lookup links.

### (8) Cách hiển thị nghĩa và thông tin bổ sung (Senses & Supplemental Layout) — *Gated (HTTP 401)*
- **Accessibility Disclosure:** Populated numbered senses, bolded target words inside examples, bilingual layout formatting, and collapsible/tab interactions were **not directly observable** due to HTTP 401.
- **Directly Observed Layout Hint:** The skeleton's **4-pill row + 3-column card grid + stacked content lines** indicates a clean modular separation between quick-scan highlights (top cards/pills) and deeper reading sections below — a strong visual hierarchy pattern worth adapting cleanly for our POS tabs, bilingual numbered senses, bolded headwords in examples, and collapsible advanced modules.

### (9) Responsive trên thiết bị di động (Mobile Responsiveness at `390×844`) — *Directly Verified*
- **What Works Well:**
  - Zero horizontal scroll/overflow (`body` renders cleanly at `~375.2px` inside `390px` viewport).
  - Search card adapts cleanly: input stacks above a full-width, high-target-height (`≥48px`) mint-teal CTA button.
  - `Hướng dẫn` expands to a full-width secondary button (`?` icon drops on mobile).
  - Footer banner hides the large desktop illustration and stacks branding, social icons, and links cleanly in one column.
  - `"Sản phẩm"` floating drawer opens as a clean readable overlay modal on mobile.
- **Observed Mobile UX Defects (Must NOT Repeat):**
  1. **Broken 3-Row Wrapping Navigation (`148.8px` tall!):** There is **no hamburger menu or collapsible drawer**. Instead:
     - Row 1: Logo on left + unlabeled circular arrow icon on right (`Đăng nhập` text is hidden, hurting discoverability).
     - Row 2: 4 links (`Trang chủ`, `Lộ trình`, `Ôn tập`, `Học liệu`) tightly packed.
     - Row 3: `Công cụ` wraps awkwardly onto its own full-width line with a giant full-width underline bar!
  2. **Floating Button Overlap Collision:** Bottom-right `"Sản phẩm"` and `"Hỗ trợ"` pills collapse to two `46×46px` circular FABs; at initial scroll, the pink `"Sản phẩm"` FAB **directly overlaps** the footer headline text (`"tiếng Anh với ForumFlash"`).

### (10) Các animation và tương tác (Animations & Micro-Interactions) — *Directly Verified*
- **2-Step Onboarding Spotlight Tour:** Smooth dimmed backdrop with an illuminated mint-teal focus frame around the target element (Step 1: input+CTA; Step 2: quota line) and an anchored dark-teal popover card (`Bước 1/2`, `Bỏ qua`, `Quay lại`, `Tiếp →` / `Đã hiểu`).
- **Search Input Feedback:** Crisp mint-teal focus border ring; instant coral-red error feedback on validation failure or 401 response.
- **SPA Async Lookup Flow:** Zero full-page reload on submit; immediate button spinner transition (`"Đang tra..."`) + mounted skeleton card with live `0 giây` elapsed counter.
- **Modals & Popovers:** Smooth centered modal overlay for Google OAuth (`Tiếp tục với Google`) with checkbox-gated buttons; clean anchored popover for `"Hỗ trợ"` (`Góp ý/Báo lỗi`, `Tư vấn khóa học`) with top mint accent bar and subtle hover arrow cues.
- **Missing Polish:** No toast notifications observed (e.g., on copy/save), no keyboard navigation in autocomplete (since autocomplete doesn't exist), no audio waveform/playing indicator verified.

---

## 3. Actionable Product & Engineering Blueprint (4-Part Separation)

### 3.1. Những thành phần nên tham khảo (What to Reference)
1. **Focused Single-Column Search Workspace:** Placing the search card immediately near the top with clear visual hierarchy (title -> subtitle -> elevated search card -> result canvas directly below) keeps user attention 100% on vocabulary lookup without sidebar clutter.
2. **Modular Result Card Architecture (inspired by the observed skeleton layout):** A visually distinct **headword summary header band** (word + phonetics + audio + key badges + quick actions) separated cleanly from a **tabbed/pill-filtered body** (overview highlights + structured senses + supplemental lexical modules).
3. **Lightweight Re-Triggerable Onboarding Tour (`Hướng dẫn`):** A concise 2-step spotlight tooltip for first-time visitors (dismissible, never blocking, replayable via a top-right `Hướng dẫn` button) — repurposed on our platform to highlight **Instant Unlimited Lookup**, **UK/US Audio**, and **Favorites / Export**.
4. **Recent Lookup Strip (`Đã tra`):** Surfacing recently queried words as clickable chips directly accessible near the search area for instant 1-click revisit.
5. **Clear High-Contrast CTA & Focus States:** High legibility on primary buttons, unmistakable focus rings on the search bar, and immediate inline feedback for validation errors.

### 3.2. Những trải nghiệm cần tái tạo (UX to Recreate)
1. **Zero-Reload SPA Lookup Flow:** Submitting a word updates results smoothly in-place (plus syncs URL query `/word/<slug>` or `?q=<word>` so lookups are bookmarkable, shareable, and support browser Back/Forward).
2. **Instant Visual Feedback on Every Action:** Immediate focus rings, crisp hover states, subtle loading skeletons (only briefly shown if falling back to an external provider, while local SQLite hits resolve in `<50ms`), and clear inline error/not-found recovery states.
3. **One-Click Recovery on Misspellings:** Preserving the helpful philosophy of *"Gõ sai chính tả thì gợi ý từ đúng để bấm tra luôn"* — upgraded to work **both while typing (live fuzzy autocomplete)** AND **on the Not-Found / Did-You-Mean result state**.
4. **Clean Vertical Reading Rhythm on Mobile:** Zero horizontal overflow, full-width search bar and comfortable touch targets (`≥44×44px`) stacked cleanly on narrow viewports (`390×844`).

### 3.3. Những chức năng cần nâng cấp (Features to Upgrade)
| Pain Point Observed on Reference Site | Mandatory Upgrade on Our Platform |
|---|---|
| **Login wall (`HTTP 401`) + Hard 20 words/day quota** | **PERMANENT UNLIMITED LOOKUP:** Zero login required to search, zero daily/monthly limits, zero credits/tokens/paywalls. Unlimited lookups powered by a local SQLite FTS5 dictionary DB + cache + multi-provider fallback. |
| **5–15 second AI generation wait (`"thường mất 5 đến 15 giây"`)** | **Instant `<50ms` Local-First Lookup:** Immediate deterministic results from verified open-source local datasets (Anh-Việt + English WordNet/Wiktionary/IPA/CEFR); optional AI contextual insights load strictly non-blocking in the background if toggled/configured. |
| **No real-time autocomplete while typing** | **Live Typeahead Autocomplete + Fuzzy Typo Suggestions:** Debounced prefix + FTS5 + edit-distance suggestions with keyboard navigation (`↑`, `↓`, `Enter`, `Esc`), POS/meaning previews, and instant 1-click select. |
| **Strict 4-word / 40-char query cap** | **Full Phrase, Phrasal Verb, Collocation & Idiom Support:** Accept up to ~120 chars / multi-word expressions (e.g., `"give up"`, `"take into account"`, `"a blessing in disguise"`, `"make up one's mind"`). |
| **Enter vs. Click inconsistency bug & browser-native `×`** | **Unified Keyboard + Pointer UX:** Both `Enter` and button click execute identical lookup flows; add a custom accessible Clear (`×`) button, `/` shortcut to focus search, and quick-try sample chips on empty state. |
| **Unknown/unverified phonetics & no visible audio bar** | **Verified UK/US IPA + Dual Audio Playback:** Real IPA (UK & US) from verified datasets + dictionary audio URLs with automatic Web Speech API (`en-GB` / `en-US`) fallback and animated playing state. |
| **No visible Favorites, History, Tagging, or Export pre-login** | **Full Personal Vocabulary Workspace (Guest + Optional Synced Account):** 1-click Save/Unsave Favorites with custom topics/tags, searchable Favorites & History views, CSV/JSON export, copy & share permalink — works immediately via local persistence AND syncs across login/logout without losing saved words. |
| **Broken 3-row mobile nav & overlapping FABs** | **Proper Responsive Navigation & Zero Overlap:** Clean mobile slide-over drawer (or compact single-row header with hamburger button) + dedicated safe-area layout with zero floating widgets colliding with page text. |
| **Dark-only theme** | **Polished Light + Dark Theme Support:** Modern educational palette with crisp default Light mode (optimized for extended study/reading) and carefully tuned Dark mode toggle persisted in `localStorage`. |
| **Empty blank void on initial load** | **Helpful Discovery Initial State:** Show `"Word of the Moment"` / curated sample pills (Single word, Academic, Phrasal verb, Idiom), recent search history chips, and saved-word count without cluttering the search bar. |

### 3.4. Những điểm cần thiết kế riêng (Original Design Identity — Zero Copying)
To ensure 100% intellectual property cleanliness and a superior independent product identity:
1. **100% Original Brand & Naming:** Do **NOT** reuse `ForumFlash`, `The Forum Center`, their logo, mascot illustration, `"Bắt đầu hành trình..."` copy, book promo drawer (`Sản phẩm`), or Zalo OA / IELTS center promotional banners. Create our own clean, independent brand identity (e.g., **LexiFlow** / **OpenLex** / **VocaLibre** — finalized in Phase 3 architecture/UI spec) with an original geometric SVG mark.
2. **100% Original Visual System & Color Tokens:** Move away from the reference site's dark-only `#0E1414` + `#4ED1C5` mint/coral scheme. Craft an original modern editorial-education palette (e.g., warm ivory/crisp slate surfaces in Light mode + deep indigo/slate in Dark mode, primary cobalt/emerald academic accent, semantic color coding for POS badges and CEFR levels `A1`–`C2`).
3. **100% Original Typography & Micro-Copy:** Pair an expressive, crisp Vietnamese-optimized font stack (e.g., `Be Vietnam Pro` / `Plus Jakarta Sans` for UI & headings + `Newsreader` or `Lora` serif accent for headwords/examples + `JetBrains Mono` / clean phonetic sans for IPA) with original, concise Vietnamese + English bilingual UX copy.
4. **100% Original Component Architecture & Open Data Stack:** Every React/HTML component, CSS token, SQLite schema, REST endpoint, and dictionary ingestion pipeline is authored from scratch on verified open-source datasets (zero scraped content, zero cloned layouts, zero hardcoded fake entries).

---

## 4. Reference Evidence Artifacts Captured
Full-window screenshots verified directly during this Phase 1 audit:
- Desktop initial state (`1440×900`): clean landing layout, header, search card, footer banner.
- Desktop loading skeleton (`1440×900`): async `run` lookup showing `"Đang tra..."`, 5–15s notice, teal card header (`0 giây`), 4 tab pills, and 3-column card skeleton.
- Desktop Google OAuth gate (`1440×900`): `"Tiếp tục với Google"` modal showing 2 mandatory consent checkboxes and `"20 từ mỗi ngày"` limit.
- Mobile responsive state (`390×844`): 3-row wrapped header nav defect, stacked search card, and floating `"Sản phẩm"` FAB overlapping footer text.
