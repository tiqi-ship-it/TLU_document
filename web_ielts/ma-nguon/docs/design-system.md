# LexiLibre Design System & 5-Module Dark-Teal UI Specification

> **Product:** **LexiLibre.** — *Từ điển Mở & Lộ trình Học Tiếng Anh Không Giới Hạn Vĩnh Viễn*  
> **Scope:** 100% Original Flagship 5-Tab Dark-Teal Visual System, Design Tokens, Responsive Navigation, Gamified Growth Tree, Roadmap, SRS Review, Study Resources & Unlimited Vocabulary Tools  
> **Stack:** React 19 + TypeScript + Vite + Tailwind CSS v4 (`lucide-react` icons, zero heavy UI kit bloat)

---

## 1. Brand Identity & Design Philosophy

### 1.1 Original Brand Identity
- **Wordmark:** **`LexiLibre.`** — Bold geometric display typography (`Cal Sans`, `-0.04em` tracking) paired with a signature warm coral accent period (`#ef8585`) and tracked uppercase Vietnamese sub-label: **`TỪ ĐIỂN & LỘ TRÌNH MỞ`**.
- **Permanent Unlimited Promise:** Zero login walls, zero quotas, zero daily lookup limits, zero credit meters, zero paywalls, and zero locked lessons (`KHÓA`) across every single module. Account registration is transparently optional for cross-device sync of XP, Favorites, History, and SM-2 Flashcard Decks.
- **Original Artwork:** All visual banners and module cards use 100% original LexiLibre illustrations (`/art/hero-study.jpg`, `/art/card-grammar.jpg`, `/art/card-topic-vocab.jpg`, `/art/card-cefr-vocab.jpg`) plus bespoke animated vector graphics (`GrowthPlantSvg` 6-stage botanical growth tree and themed `ResourceCoverSvg` banners).

---

## 2. Dark-Teal Color System (Default Dark-Teal + Optional Light Toggle)

First load defaults to **Dark-Teal (`dark`)** via an inline zero-FOUC `<head>` script, while preserving a 1-click **Light Mode** toggle in the header and `Tùy chỉnh`. Preferences persist in `localStorage` (`lexilibre_settings_v1`).

| CSS Variable | Role | Dark-Teal (Default) | Light Mode (Optional) |
|---|---|---|---|
| `--page` | Global page canvas | `#151e1d` | `#f4f7f6` |
| `--home-backdrop` | Home gamified panel backdrop | `#102b2d` | `#e6f0ef` |
| `--deep` | Hero banner & modal headers | `#092f35` | `#092f35` |
| `--deep-footer` | Flagship rounded footer banner | `#082e34` | `#082e34` |
| `--paper` | Elevated teal cards (Home / Featured) | `#173b3d` | `#ffffff` |
| `--surface` | Workspace cards (Roadmap / Tools / Lookup) | `#1c2827` | `#ffffff` |
| `--surface-elevated` | Secondary nested cards | `#212d2b` | `#f7fbfa` |
| `--art-frame` | Square illustration container | `#1f3a3b` | `#e5f1f0` |
| `--soft` | Chips, pills, subtle interactive surfaces | `#263331` | `#ebf3f2` |
| `--border-hairline` | Primary card borders & dividers | `#2e423f` | `#d4e3e1` |
| `--border-teal` | Accent teal panel borders | `#2f5f5e` | `#b6d3d0` |
| `--mint` / `--mint-bright` | Primary CTAs, active tab indicator, focus rings | `#2ac8bb` / `#4cc8bb` | `#169e92` / `#22b7a9` |
| `--mint-ink` | High-contrast ink on mint CTAs | `#082524` | `#ffffff` |
| `--amber` | XP badges, streak flame, today ring, favorites star | `#f6ad29` | `#d98a0b` |
| `--coral` | Wordmark dot, errors, antonym highlights | `#ef8585` | `#dc5b5b` |
| `--ink-primary` | Display headings & primary text | `#f3eee6` | `#0f2524` |
| `--ink-secondary` | Definitions, descriptions, metadata | `#bac9c8` | `#3e5755` |
| `--ink-muted` | Timestamps, secondary captions | `#93a2a3` | `#65807e` |

- **Signature Progress Gradient (`.mint-progress-bar`):** `linear-gradient(90deg, #22b7a9 0%, #55ded0 100%)`

---

## 3. Typography & Radii

- **Display Headings (`--font-display`):** `Cal Sans` (one weight, `-0.03em` tracking, Vietnamese subset; `Alexandria` fallback).
- **UI & Reading Body (`--font-sans`):** `Alexandria`, supporting 3 reading scales (`small` `0.92x`, `medium` `1x`, `large` `1.12x`).
- **IPA Phonetics & Code (`--font-mono`):** `JetBrains Mono` (`400–600`) for exact Unicode IPA rendering (`/ˈrʌn/`, `/ɪˈfem.ər.əl/`).
- **Container Widths:** `max-w-[1340px]` for Home, Roadmap, Review & Study Resources; `max-w-[1120px]` for Tools Hub, Dictionary Lookup, IPA Chart & Settings.
- **Signature Radii:** Hero & Footer banners `rounded-[32px]`, Home module cards `rounded-[27px]` with inner `rounded-[20px]` art frames, Workspace panels `rounded-[24px]`, Buttons & pills `rounded-[11px]`.

---

## 4. 5-Tab SPA Navigation & Clean URL Architecture

Clean pathname navigation powered by `window.history.pushState` + `popstate` (zero page reloads):

- **Sticky Header:** `80px` desktop (`58px` single-row mobile with slide-over drawer, zero floating FABs):
  1. `Trang chủ` (`/`) — Hero banner, Live XP & 6-Stage Botanical Growth Tree + Streak (`T2`–`CN`), 3 Module Cards, Tools Showcase Grid, Rounded Footer Banner.
  2. `Lộ trình` (`/roadmap`) — 3-track switcher (`Ngữ pháp` A1–C2 zig-zag timeline + Placement Quiz + Lesson Theory/Quiz Modal; `Từ vựng chủ đề` 12 academic topics × 3 lessons; `Từ vựng CEFR` 9,500+ words in 12-word lessons with Flashcard, Quiz, Dictation & inline lookup grid).
  3. `Ôn tập` (`/review`) — 3 signature pills (`Ôn ngay` SM-2 3D-flip session, `+ Tạo bộ thẻ` with live `/api/v1/learning/decks/enrich` bulk paste auto-fill, `Về lộ trình`) + 3 sub-tabs (`Bộ thẻ ôn tập`, `Từ đã lưu` with UTF-8 BOM CSV/JSON export, `Lịch sử tra cứu` with batch delete).
  4. `Học liệu` (`/hoc-lieu` & `/hoc-lieu/:slug`) — Searchable & filterable library of 8 curated guides with in-app reader, comparison tables, copy/print actions, and 1-click vocabulary highlight lookup chips.
  5. `Công cụ` (`/cong-cu`, `/cong-cu/tra-cuu-tu-vung`, `/cong-cu/bang-ipa`) — Unlimited Tools Hub, full battle-tested instant Dictionary Lookup (`<15ms`, UK/US audio, CEFR, POS tabs, conditional advanced sections, non-blocking AI panel), and interactive 44-phoneme English IPA Chart.
- **Backward Compatibility:** Visiting `/?q=<word>&lang=<pair>` seamlessly routes to `/cong-cu/tra-cuu-tu-vung?q=<word>&lang=<pair>` and executes the lookup immediately.

---

## 5. Gamification & Live XP Loop

| Learning Action | XP Reward | Persistence |
|---|---|---|
| Dictionary Lookup (found entry) | `+5 XP` | Server (`/api/v1/learning/progress/xp`) when signed in; `localStorage` (`lexilibre_guest_v1_progress`) for Guests |
| Flashcard / SRS Card Review | `+15 XP` | Real SM-2 intervals (`again=1m`, `hard=1d`, `good=3d`, `easy=6d`) |
| Dictation Practice Session | `+20 XP` | Letter-by-letter spelling feedback + audio replay |
| Grammar Lesson / Placement Quiz / Vocab Quiz | `+30 XP` | Marks lesson completed in Roadmap progress bars |

6 Botanical Growth Stages: `01 Hạt giống (0 XP)` → `02 Nảy mầm (100 XP)` → `03 Phát triển thân (250 XP)` → `04 Phân cành (500 XP)` → `05 Ra lá (900 XP)` → `06 Kết trái (1500 XP)`.
