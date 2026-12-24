# LexiLibre — Nền tảng Học Tiếng Anh 5 Phân hệ & Từ điển Mở Không Giới Hạn Vĩnh Viễn

> **5-Module Dark-Teal English Learning & Permanent Unlimited Open Vocabulary Lookup Platform**  
> **Local-first SQLite3 (WAL + FTS5) · 235,601+ Verified Open-Source Entries · 36 Grammar Lessons (A1–C2) · 796 CEFR Vocab Lessons · 44 IPA Phonemes · SM-2 SRS · Zero Quotas · Zero Paywalls · Zero Login Gates**

---

> **Bản web tĩnh** (chạy trên GitHub Pages, không cần máy chủ) nằm ở thư mục cha. Cách tạo lại, sau khi đã có `data/dictionary.db`:
>
> ```powershell
> .\.venv\Scripts\python.exe scripts\export_static.py   # xuất dữ liệu ra frontend\web-data
> cd frontend; npm ci; npm run build:web                  # kết quả ở frontend\dist-web
> ```
>
> Muốn xuất lại thì xóa `frontend\web-data` trước, rồi chép nội dung `dist-web` đè lên thư mục web.

## 1. Tổng quan & Kiến trúc Tra cứu Không Giới Hạn Vĩnh Viễn *(Overview & Architecture)*

**LexiLibre** là nền tảng tra cứu từ vựng tiếng Anh–Việt (`EN → VI`), Anh–Anh (`EN → EN`) và Việt–Anh (`VI → EN`) được thiết kế theo nguyên lý **local-first** (ưu tiên cơ sở dữ liệu cục bộ) với cam kết kiến trúc **PERMANENT UNLIMITED VOCABULARY LOOKUP (Tra cứu không giới hạn vĩnh viễn)**:

- **Không giới hạn lượt tra cứu (Zero Quotas / Credits / Paywalls):** Mọi endpoint tra cứu (`/api/v1/lookup`, `/api/v1/words/*`, `/api/v1/suggest`, `/api/v1/audio/resolve`) luôn trả về `"lookup_policy": { "unlimited": true, "remaining": null }`. Hệ thống **không có** bảng/cột `quota`, `credit`, `daily_limit`, `paywall` hay mã lỗi `HTTP 402` / `429` đối với người dùng.
- **Không bắt buộc đăng nhập (Zero Login Gates):** Người dùng khách (*Guest Mode*) có thể tra cứu vô hạn và lưu từ vựng/lịch sử trên trình duyệt (`localStorage`) ngay lập tức. Tài khoản chỉ là tùy chọn giúp đồng bộ dữ liệu cá nhân qua nhiều phiên làm việc.
- **235,601+ mục từ thực tế đã kiểm chứng (Verified Open-Source Lexicon):** Không bịa đặt phiên âm IPA, trình độ CEFR, định nghĩa hay lỗi thường gặp. Mọi dữ liệu đều có nguồn gốc rõ ràng lưu trong bảng `dataset_versions`:
  - **235,601** mục từ (`212,186` EN–VI / EN–EN + `23,415` VI–EN), gồm `132,721` từ đơn, `92,964` cụm từ, `6,567` thành ngữ (*idioms*) và `3,349` cụm động từ (*phrasal verbs*)
  - **439,623** nghĩa được phân nhóm theo từ loại (*POS-grouped senses*)
  - **178,458** bản ghi phát âm IPA / audio (UK & US)
  - **153,989** ví dụ theo ngữ cảnh + **12,628** cặp câu song ngữ Anh–Việt (Tatoeba)
  - **656,633** liên kết ngữ nghĩa & từ vựng (đồng nghĩa, trái nghĩa, họ từ, cụm động từ, thành ngữ)
  - **10,083** ánh xạ trình độ CEFR `(headword, pos)` (A1–C2) và **5,252** mục khác biệt Anh–Anh / Anh–Mỹ (UK vs US)
- **Tách biệt hoàn toàn 2 cơ sở dữ liệu SQLite WAL:**
  - `data/dictionary.db`: Từ điển, chỉ mục toàn văn `FTS5`, phát âm, CEFR, khác biệt UK/US, ví dụ song ngữ và bộ nhớ đệm fallback. Có thể xây dựng lại nguyên tử (*atomic rebuild*) bất cứ lúc nào mà **không ảnh hưởng dữ liệu người dùng**.
  - `data/app_state.db`: Tài khoản tùy chọn (Argon2id), phiên đăng nhập JWT, từ đã lưu (*Favorites*), chủ đề (*Topics*), lịch sử tra cứu (*History*) và thống kê vận hành tổng hợp (*stats-only telemetry*, không giới hạn người dùng).
- **Chịu lỗi ngoại tuyến 100% (Offline-Resilient 3-Tier Chain):** Tra cứu cục bộ luôn chạy đầu tiên (`<25ms`). Các nguồn mở trực tuyến cấp 3 (Free Dictionary API, Datamuse, EN/VI Wiktionary, Wikimedia Commons Audio) chỉ được gọi khi thiếu dữ liệu cục bộ, có cơ chế *token bucket* + *circuit breaker*, và **lưu đệm vĩnh viễn** vào `dictionary.db`. Ngay cả khi mất mạng hoàn toàn hoặc API ngoài lỗi `429/500`, nền tảng vẫn hoạt động trơn tru.

```mermaid
flowchart TD
    UI["LexiLibre Web SPA (React 19 + TypeScript + Vite + Tailwind v4)\nLight/Dark · Responsive Desktop & Mobile · LocalStorage Guest Mode"]
    WS["Browser Web Speech API\n(en-GB / en-US Instant Offline TTS Fallback)"]

    UI <-->|"REST JSON /api/v1/* (Same Origin :8000)"| API["FastAPI Backend (Python 3.13 .venv + Uvicorn)"]
    UI -->|"Tier-2 Guaranteed Audio"| WS

    subgraph Core["Zero-Quota Service Layer"]
        API --> DS["DictionaryService\n9 Core Methods + Lemmatization + Truthful Sections"]
        API --> FS["FuzzyService\nSQLite FTS5 Prefix + In-Memory RapidFuzz (<25ms)"]
        API --> US["AuthService & FavoritesService\nOptional Argon2id + HttpOnly JWT · Topics · CSV/JSON Export"]
        API --> AI["Optional Non-Blocking AI Enhancer\n(Disabled by Default · Strictly Isolated POST /api/v1/ai/enhance)"]
    end

    DS -->|"Tier 1: Always First (<15ms)"| LDB[("data/dictionary.db\nSQLite3 WAL + FTS5\n235,601 Entries · 439k Senses · 656k Relations")]
    FS --> LDB
    DS -->|"Tier 3: Cache-Once Fallback\n(Token Bucket + Circuit Breaker)"| EXT["Open External Fallback\nFreeDict (text) · Datamuse · Wiktionary · Wikimedia Audio"]
    EXT -->|"Persist Verified Cache"| LDB

    US --> ADB[("data/app_state.db\nSQLite3 WAL\nUsers · Sessions · Favorites · Topics · History")]

    ING["scripts/ingest_datasets.py\n(Atomic Tier-1 Builder)"] --> LDB
    KAI["scripts/ingest_kaikki.py\n(Optional Tier-2 Wiktionary Enricher)"] -.-> LDB
    BKP["scripts/backup_db.py\n(Online SQLite Backup + SHA-256 + Restore)"] -.-> LDB
    BKP -.-> ADB
```

### Nền tảng học tiếng Anh 5 phân hệ giao diện Dark-Teal *(5-Module Dark-Teal Platform)*

Bên cạnh lõi tra cứu từ điển `<15ms`, **LexiLibre** cung cấp hệ sinh thái học tiếng Anh toàn diện gồm **5 phân hệ mở khóa 100%** (giao diện **Dark-Teal** mặc định kèm chuyển đổi **Light Mode** tức thì, điều hướng SPA không tải lại trang, hỗ trợ đầy đủ chế độ Khách lẫn đồng bộ tài khoản tùy chọn):

| # | Phân hệ *(Module)* | Đường dẫn SPA *(Routes)* | Chức năng chính *(Verified Capabilities)* |
|---|---|---|---|
| **1** | **Trang chủ** *(Home Dashboard)* | `/` | Banner tổng quan số liệu thực (`235,601` mục từ, `36` bài ngữ pháp, `796` bài CEFR, `44` âm IPA), **Cây tăng trưởng XP 6 giai đoạn** (*Hạt giống → Kết trái*), chuỗi ngày học (**Streak**) & biểu đồ hoạt động `T2–CN`. |
| **2** | **Lộ trình** *(Learning Roadmap)* | `/roadmap` | 3 lộ trình song song mở khóa hoàn toàn: **Ngữ pháp A1–C2** (`36` bài + bài kiểm tra xếp lớp & quiz từng bài), **Từ vựng theo 12 chủ đề học thuật/IELTS** (`432` từ nạp trực tiếp từ DB), và **Từ vựng CEFR A1–C2** (`796` bài / `9,513` từ xác thực) với 4 chế độ luyện tập: *Học thẻ 3D*, *Bài tập trắc nghiệm*, *Nghe viết (Dictation)* và *Tra cứu chi tiết*. |
| **3** | **Ôn tập SRS** *(Spaced Repetition)* | `/review` | Hai kiểu ôn: **Lật thẻ** và **Điền từ** (gõ nghĩa tiếng Việt vào chỗ trống, sai thì điền lại). Thuật toán lặp lại ngắt quãng **SM-2** (`Quên` / `Khó` / `Tốt` / `Dễ`), tạo bộ thẻ tùy chỉnh bằng **dán hàng loạt tự điền IPA + nghĩa + ví dụ** (`POST /api/v1/learning/decks/enrich`, không cần đăng nhập), bộ thẻ tự động *"Từ đã lưu"*, quản lý Từ yêu thích, Lịch sử tra cứu và xuất Excel CSV (UTF-8 BOM) / JSON. |
| **4** | **Học liệu** *(Study Resources)* | `/hoc-lieu`, `/hoc-lieu/:slug` | `8` bộ cẩm nang & bảng tra cứu nhanh biên soạn song ngữ (*12 thì tiếng Anh*, *44 âm IPA*, *Phrasal Verbs*, *UK vs US*, *SRS*, *Collocations*, *Câu phức & Đảo ngữ*, *Cẩm nang LexiLibre*) có tìm kiếm, lọc theo Nhóm/Trình độ/Định dạng và thẻ từ vựng bấm tra cứu 1 chạm. |
| **5** | **Công cụ & Bảng 44 âm IPA** *(Tools Hub)* | `/cong-cu`, `/cong-cu/tra-cuu-tu-vung`, `/cong-cu/bang-ipa` | Trung tâm công cụ không giới hạn gồm **Tra cứu từ điển EN–VI / EN–EN / VI–EN `<15ms`** (IPA UK/US, âm thanh 3 tầng, collocations, trợ lý AI tùy chọn) và **Bảng 44 âm IPA tiếng Anh tương tác** (`12` nguyên âm đơn, `8` nguyên âm đôi, `24` phụ âm kèm hướng dẫn đặt lưỡi/môi/luồng hơi & `176` từ ví dụ nạp trực tiếp từ DB). |

### Cấu trúc thư mục *(Project Structure)*

```text
forum/
├── README.md                           # Tài liệu hướng dẫn song ngữ (tệp này)
├── .env.example                        # Mẫu biến môi trường tùy chọn (không cần API key cho lõi)
├── run.bat                             # Khởi chạy nhanh 1 chạm trên Windows (tự gọi run.ps1 với Bypass)
├── run.ps1                             # Khởi chạy 1 lệnh (Production SPA + FastAPI trên cổng 8000)
├── run_dev.ps1                         # Khởi chạy chế độ phát triển (Uvicorn --reload + Vite HMR :5173)
├── backend/
│   ├── requirements.txt                # Thư viện Python cho .venv
│   ├── app/
│   │   ├── main.py                     # FastAPI entrypoint + phục vụ SPA frontend/dist
│   │   ├── config.py                   # Cấu hình biến môi trường (DATA_DIR, JWT, Fallback, AI)
│   │   ├── api/v1/                     # REST routes: lookup, learning, auth, favorites, history, ai, system
│   │   ├── db/                         # SQLite WAL connections & idempotent migrations
│   │   ├── models/                     # Pydantic v2 schemas
│   │   ├── providers/                  # Token-bucket + circuit-breaker external providers
│   │   └── services/                   # DictionaryService, LearningService, FuzzyService, Auth, Favorites, AI
│   └── tests/                          # Bộ kiểm thử tự động pytest (56 tests: core, learning, policy, auth, backup)
├── frontend/                           # React 19 + TypeScript + Vite + Tailwind CSS v4
│   ├── package.json
│   ├── vite.config.ts                  # Dev proxy /api -> http://127.0.0.1:8000
│   ├── src/                            # Giao diện LexiLibre gốc (Light/Dark)
│   └── dist/                           # Bản build tĩnh được FastAPI phục vụ trực tiếp
├── scripts/
│   ├── ingest_datasets.py              # Tải & nhập 10 nguồn mở Tier-1 (atomic swap)
│   ├── ingest_kaikki.py                # Tùy chọn nâng cấp Tier-2 từ Kaikki.org Wiktionary (.jsonl.gz)
│   └── backup_db.py                    # Sao lưu trực tuyến SQLite + SHA-256 + phục hồi an toàn
├── docs/                               # Tài liệu kiến trúc, design system & báo cáo kiểm thử
├── .tools/node/                        # Node.js v22.14.0 portable tích hợp sẵn (không cần cài toàn cục)
├── .venv/                              # Môi trường ảo Python 3.13 (git-ignored)
└── data/                               # dictionary.db, app_state.db, raw/, backups/ (git-ignored)
```

---

## 2. Tính năng nổi bật *(Key Features)*

| Nhóm tính năng *(Category)* | Chi tiết triển khai *(Verified Capabilities)* |
|---|---|
| **Gợi ý & Sửa lỗi tức thì (`<25ms`)** | Chỉ mục `FTS5` tiền tố kết hợp `RapidFuzz` trong bộ nhớ (`GET /api/v1/suggest`) tự động gợi ý khi gõ và khôi phục lỗi chính tả cục bộ (`enviroment` → `environment`, `definately` → `definitely`, `accomodate` → `accommodate`), hỗ trợ biến thể chia động từ/danh từ (`gave up` → `give up`). |
| **Đa chiều tra cứu** | Hỗ trợ đầy đủ 3 chế độ: **Anh → Việt (`en-vi`)**, **Anh → Anh (`en-en`)**, và **Việt → Anh (`vi-en`)** (tra được từ đơn, cụm từ, cụm động từ, thành ngữ). |
| **Phiên âm IPA kép & Phát âm 3 tầng** | Hiển thị song song **UK IPA** và **US IPA** bằng phông chữ `JetBrains Mono`. Hệ thống phát âm 3 tầng: **(1)** Bản thu giọng người bản xứ đã xác thực qua Wikimedia Commons / Lingua Libre (`GET /api/v1/audio/resolve`); **(2)** Giọng đọc ngoại tuyến `Browser Web Speech API` (`en-GB` / `en-US`) không giới hạn; **(3)** Phản hồi trực quan an toàn (loại bỏ hoàn toàn liên kết hỏng `404` từ `api.dictionaryapi.dev/media/*`). |
| **Nghĩa phân nhóm theo từ loại (POS)** | Tự động gom nghĩa theo từng từ loại (`noun`, `verb`, `adjective`, `adverb`, `phrasal_verb`, `idiom`,...) với số thứ tự rõ ràng, thẻ lọc POS động, nhãn sắc thái/vùng miền (`formal`, `informal`, `UK`, `US`, chuyên ngành) và huy hiệu **CEFR (A1–C2)** chỉ hiển thị khi có trong `cefr_levels`. |
| **Ví dụ song ngữ nổi bật** | Tự động **in đậm** từ/cụm từ đang tra trong câu ví dụ, hiển thị bản dịch tiếng Việt xác thực đi kèm nút phát âm từng câu và nguồn dữ liệu. |
| **Khối mở rộng có điều kiện (Zero Noise)** | Chỉ hiển thị các mục khi có dữ liệu thực tế từ DB/nguồn xác thực (không bao giờ tạo hộp rỗng hay dữ liệu giả): **Synonyms**, **Antonyms**, **Word Family**, **Related Words**, **Collocations**, **Phrasal Verbs**, **Idioms & Common Expressions**, **UK vs US Differences**, và **Usage Notes**. Nhấn vào bất kỳ từ liên quan nào để tra cứu ngay tại chỗ. |
| **Từ đã lưu, Chủ đề & Xuất Excel CSV/JSON** | Quản lý **Từ đã lưu (Favorites)** theo **Chủ đề tùy chỉnh có màu sắc (Topics)**, ghi chú cá nhân, tìm kiếm/lọc nhanh và xuất tệp **CSV chuẩn UTF-8 BOM** (mở trực tiếp trong Microsoft Excel không lỗi dấu tiếng Việt) hoặc **JSON**. |
| **Lịch sử tra cứu bền vững** | Ghi lại lịch sử tra cứu cùng thời gian, hướng ngôn ngữ, trạng thái tìm thấy và dấu sao yêu thích; hỗ trợ tìm kiếm, tra lại 1 chạm, **chọn nhiều mục để xóa hàng loạt**, hoặc xóa toàn bộ. |
| **Tài khoản tùy chọn & Đồng bộ an toàn** | Dùng trọn vẹn ở chế độ Khách (*Guest Mode*). Khi đăng ký/đăng nhập (băm mật khẩu **Argon2id** + cookie JWT `HttpOnly`), hỗ trợ gộp dữ liệu khách vào tài khoản **không trùng lặp** (`POST /api/v1/favorites/sync-guest`). **Cam kết bảo toàn khi đăng xuất:** đăng xuất chỉ thu hồi phiên, **không bao giờ** xóa từ đã lưu/lịch sử trên máy chủ và không ảnh hưởng quyền tra cứu vô hạn. |
| **Trợ lý AI tùy chọn (Không chặn lõi)** | **Tắt mặc định** (`AI_ENHANCE_ENABLED=false`). Chỉ chạy khi người dùng chủ động nhấn mở bảng phụ (`POST /api/v1/ai/enhance`) với 7 chế độ học tập (`explain`, `confusable`, `examples`, `usage`, `collocations`, `quiz`, `mistakes`). Khóa `AI_API_KEY` chỉ lưu phía máy chủ; khi tắt hoặc lỗi mạng, API trả về HTTP 200 `{ "available": false }` êm ái. |
| **Giao diện Light/Dark chuẩn học thuật** | Thiết kế gốc bằng React 19 + TypeScript + Tailwind CSS v4 (nền sáng **Light Mode** mặc định + nút chuyển **Dark Mode**), 3 cỡ chữ đọc, phím tắt bàn phím (`/` focus ô tìm kiếm, `↑`/`↓`/`Enter`/`Esc`), thanh điều hướng 1 hàng + ngăn kéo trượt (*slide-over drawer*) tối ưu cho di động. |

---

## 3. Cài đặt & Khởi chạy nhanh trên Windows *(Quick Start on Windows)*

> [!WARNING]
> **Cảnh báo quan trọng về Python trên Windows (`py -3.13` vs MSYS2 `python`)**  
> Trên máy Windows có cài MSYS2, lệnh `python` hoặc `python3` mặc định trên `PATH` có thể trỏ tới `C:\msys64\ucrt64\bin\python.exe` — phiên bản này **KHÔNG có `pip`** và dùng MinGW thay vì MSVC wheel.  
> **LUÔN LUÔN** khởi tạo môi trường ảo bằng **`py -3.13 -m venv .venv`** và chạy mọi lệnh Python qua **`.\.venv\Scripts\python.exe`**!

> [!NOTE]
> **Lưu ý PowerShell ExecutionPolicy trên Windows**  
> Nếu PowerShell báo lỗi `running scripts is disabled on this system` khi chạy `.\run.ps1`, hãy chạy bằng một trong hai cách sau:
> - Chạy trực tiếp 1 lần không đổi chính sách hệ thống: `powershell -ExecutionPolicy Bypass -File .\run.ps1`
> - Hoặc cho phép chạy script cục bộ cho tài khoản hiện tại (chỉ làm 1 lần): `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

### Bước 1 — Tạo môi trường ảo Python 3.13 & cài thư viện Backend

Mở PowerShell tại thư mục dự án (`forum/`):

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

### Bước 2 — Tải & xây dựng cơ sở dữ liệu từ điển mở Tier-1 (`data\dictionary.db`)

Tải 10 bộ dữ liệu mở đã kiểm chứng (~33.5 MB) vào `data\raw\`, tạo `data\dictionary.db` (~243 MB với 235,601 mục từ & chỉ mục `FTS5`), kiểm tra `PRAGMA integrity_check` và thay thế nguyên tử (*atomic swap*, không đụng tới `app_state.db`):

```powershell
.\.venv\Scripts\python.exe scripts\ingest_datasets.py
```

*Tùy chọn CLI của `ingest_datasets.py`:* `--raw-dir <dir>`, `--output <db_path>`, `--force` (tải lại toàn bộ tệp gốc).

### Bước 3 — (Tùy chọn) Cấu hình `.env`

**Không bắt buộc!** Tra cứu không giới hạn hoạt động ngay lập tức với **0 API key**. Nếu muốn thay đổi thư mục dữ liệu (ví dụ tách khỏi OneDrive), tắt fallback mạng ngoài, hoặc bật trợ lý AI tùy chọn:

```powershell
Copy-Item .env.example .env
# Chỉnh sửa .env — các script run.ps1 và run_dev.ps1 tự động nạp tệp .env nếu tồn tại
```

### Bước 4 — Khởi chạy ứng dụng bằng 1 lệnh (`.\run.bat` hoặc `.\run.ps1`)

Cách nhanh nhất trên Windows (không lo lỗi `ExecutionPolicy` của PowerShell): chạy **`.\run.bat`** (hoặc nhấp đúp tệp `run.bat` trong `forum\`). Script sẽ gọi `run.ps1` tự kiểm tra `.\.venv\Scripts\python.exe`, kiểm tra `data\dictionary.db`, tự build `frontend\dist` bằng `.\.tools\node` (Node.js v22.14.0 portable tích hợp sẵn) nếu thiếu, và khởi động Uvicorn phục vụ trọn bộ 5 phân hệ Web SPA + REST API trên cùng nguồn:

```powershell
# Cách 1 (Khuyến nghị — hoạt động ngay trên CMD & PowerShell):
.\run.bat

# Cách 2 (Chạy trực tiếp PowerShell trên http://127.0.0.1:8000):
powershell -ExecutionPolicy Bypass -File .\run.ps1

# Tùy chọn đổi cổng / buộc build lại frontend:
.\run.bat -Port 8080 -RebuildFrontend
```

Sau khi khởi động, mở trình duyệt tại:
- **Ứng dụng Web LexiLibre:** `http://127.0.0.1:8000`
- **Tài liệu API tương tác (Swagger UI):** `http://127.0.0.1:8000/docs`
- **Kiểm tra trạng thái hệ thống (Health):** `http://127.0.0.1:8000/api/v1/health`

### Chế độ phát triển *(Development Mode: FastAPI `--reload` + Vite HMR)*

Dùng `run_dev.ps1` để chạy song song Backend tự nạp lại (cổng `8000`) và Vite Dev Server có Hot Module Replacement (cổng `5173`, tự proxy `/api/*` sang `http://127.0.0.1:8000`):

```powershell
# Khởi chạy cả Backend (--reload) + Frontend Vite HMR (Ctrl+C dừng sạch cả hai)
powershell -ExecutionPolicy Bypass -File .\run_dev.ps1

# Xem câu lệnh chạy riêng cho 2 cửa sổ terminal:
powershell -ExecutionPolicy Bypass -File .\run_dev.ps1 -PrintCommands

# Chỉ chạy Backend hoặc chỉ chạy Frontend:
powershell -ExecutionPolicy Bypass -File .\run_dev.ps1 -BackendOnly
powershell -ExecutionPolicy Bypass -File .\run_dev.ps1 -FrontendOnly
```

### Chạy bộ kiểm thử tự động *(Automated Verification Suite)*

```powershell
.\.venv\Scripts\python.exe -m pytest -v backend\tests
```

---

## 4. Sao lưu, Phục hồi CSDL & Nâng cấp Wiktionary Tier-2 *(Backup, Restore & Tier-2 Kaikki)*

### Lưu ý lưu trữ với OneDrive *(OneDrive Tip)*
Nếu thư mục dự án nằm trong OneDrive, bạn có thể đặt `VOCAB_DATA_DIR=C:\LexiLibreData` trong tệp `.env` để đặt `dictionary.db` và `app_state.db` (cùng tệp `-wal`/`-shm`) ở ổ cục bộ không đồng bộ OneDrive, tránh xung đột khóa tệp.

### 4.1 Sao lưu & Phục hồi trực tuyến an toàn (`scripts/backup_db.py`)

`scripts/backup_db.py` sử dụng API sao lưu trực tuyến gốc **`sqlite3.Connection.backup()`** (an toàn tuyệt đối ngay cả khi Uvicorn đang chạy chế độ WAL), tự động kiểm tra `PRAGMA integrity_check`, tạo tệp kiểm tổng **`.sha256`**, xoay vòng lưu giữ (**14 bản gần nhất** mặc định) và tự tạo bản chụp an toàn `*_pre_restore.db` trước khi phục hồi:

```powershell
# 1. Sao lưu cả hai CSDL (app_state.db + dictionary.db) vào data\backups\
.\.venv\Scripts\python.exe scripts\backup_db.py

# 2. Chỉ sao lưu dữ liệu người dùng (favorites, topics, history, users) — rất nhanh (<1s)
.\.venv\Scripts\python.exe scripts\backup_db.py --target app --keep 30

# 3. Liệt kê các bản sao lưu hiện có kèm trạng thái kiểm tổng SHA-256
.\.venv\Scripts\python.exe scripts\backup_db.py --list

# 4. Kiểm tra tính toàn vẹn + SHA-256 của một tệp sao lưu cụ thể
.\.venv\Scripts\python.exe scripts\backup_db.py --verify data\backups\app_state_YYYYMMDD_HHMMSS.db

# 5. Phục hồi an toàn (tự kiểm tra SHA-256 + integrity + chụp pre_restore trước khi ghi đè)
.\.venv\Scripts\python.exe scripts\backup_db.py --restore data\backups\app_state_YYYYMMDD_HHMMSS.db
```

### 4.2 Tùy chọn nâng cấp dữ liệu Wiktionary Tier-2 (`scripts/ingest_kaikki.py`)

Dành cho nhu cầu làm giàu ngoại tuyến quy mô lớn từ các gói **Kaikki.org Wiktionary JSONL** (`CC-BY-SA 4.0 / GFDL`, đọc dạng luồng *streaming* không tốn RAM): bổ sung nhãn sắc thái (*formal/informal/slang/technical*), chuyên ngành, ghi chú cách dùng (*usage notes*), thêm đồng nghĩa/trái nghĩa và liên kết âm thanh Wikimedia Commons:

```powershell
# Tải & làm giàu các mục từ tiếng Anh hiện có trong dictionary.db (~534 MB .jsonl.gz)
.\.venv\Scripts\python.exe scripts\ingest_kaikki.py --lang en --download

# Làm giàu thêm từ điển Wiktionary tiếng Việt (~12.8 MB .jsonl.gz)
.\.venv\Scripts\python.exe scripts\ingest_kaikki.py --lang vi --download

# Dùng tệp .jsonl.gz đã tải sẵn, đồng thời thêm cả từ mới chưa có trong DB (tùy chọn --limit để thử nghiệm):
.\.venv\Scripts\python.exe scripts\ingest_kaikki.py --lang en --input data\raw\kaikki.org-dictionary-English.jsonl.gz --include-new --limit 50000
```

> **Khuyến nghị:** Nên chạy `scripts\backup_db.py --target dict` trước khi chạy `ingest_kaikki.py --include-new`.

---

## 5. Tham chiếu `DictionaryService`, REST API & Biến môi trường *(API Reference)*

### 5.1 Giao diện `DictionaryService` (`backend/app/services/dictionary_service.py`)

9 phương thức cốt lõi được xuất theo chuẩn hợp đồng camelCase (kèm bí danh PEP 8 `snake_case`):

| Phương thức *(Contract Method)* | Bí danh Python *(PEP 8)* | Chữ ký *(Verified Signature)* | Mô tả *(Description)* |
|---|---|---|---|
| `lookupWord` | `lookup_word` | `async (word, languagePair='en-vi', enrich=True) -> LookupResult` | Tra cứu toàn diện: phân nhóm POS, IPA UK/US, CEFR, ví dụ, các khối quan hệ xác thực & gợi ý sửa lỗi |
| `getDefinitions` | `get_definitions` | `async (word, languagePair='en-vi') -> list[PosDefinitionGroup]` | Danh sách định nghĩa Anh & nghĩa Việt phân nhóm theo từ loại |
| `getPronunciation` | `get_pronunciation` | `async (word) -> PronunciationBundle` | Phiên âm IPA UK/US/General, URL audio xác thực và cấu hình TTS |
| `getExamples` | `get_examples` | `async (word, limit=10) -> list[ExampleItem]` | Câu ví dụ tự nhiên kèm bản dịch tiếng Việt xác thực (ưu tiên ngữ cảnh + Tatoeba) |
| `getSynonyms` | `get_synonyms` | `async (word, limit=20) -> list[RelationItem]` | Từ đồng nghĩa xác thực (OEWN + Datamuse cache) |
| `getAntonyms` | `get_antonyms` | `async (word, limit=20) -> list[RelationItem]` | Từ trái nghĩa xác thực (OEWN + Datamuse cache) |
| `getCollocations` | `get_collocations` | `async (word, limit=15) -> list[CollocationItem]` | Kết hợp từ tự nhiên (*collocations*) cục bộ & cache Datamuse |
| `saveFavorite` | `save_favorite` | `(userId, word, *, languagePair='en-vi', topics=None, personalNote='') -> FavoriteItem` | Lưu/cập nhật từ yêu thích theo chủ đề và ghi chú cá nhân (idempotent) |
| `getSearchHistory` | `get_search_history` | `(userId, *, query=None, limit=50) -> list[HistoryItem]` | Lịch sử tra cứu mới nhất kèm cờ `is_favorite` |

### 5.2 Danh sách REST Endpoints (`/api/v1`)

#### Tra cứu cốt lõi — **Luôn mở, Không cần đăng nhập, Không giới hạn**

| Method & Path | Tham số chính *(Query / Body)* | Mô tả *(Summary)* |
|---|---|---|
| `GET /api/v1/lookup` | `?word=run&lang=en-vi&enrich=true` | Tra cứu đầy đủ (`en-vi`, `en-en`, `vi-en`); tự động trả về `suggestions[]` nếu gõ sai chính tả |
| `GET /api/v1/suggest` | `?q=ephem&lang=en-vi&limit=10` | Tự động gợi ý `<25ms` (`exact`, `prefix`, `fuzzy_typo`) kèm xem trước từ loại & nghĩa ngắn |
| `GET /api/v1/audio/resolve` | `?word=hello&accent=uk\|us` | Giải mã URL âm thanh Wikimedia Commons đã kiểm tra HTTP 200/206 + `fallback_tts_lang` |
| `GET /api/v1/words/{word}/definitions` | `?lang=en-vi\|en-en\|vi-en` | Lấy danh sách nghĩa phân nhóm theo POS |
| `GET /api/v1/words/{word}/pronunciation` | — | Lấy gói phiên âm IPA UK/US & audio |
| `GET /api/v1/words/{word}/examples` | `?limit=10` | Lấy câu ví dụ ngữ cảnh & bản dịch tiếng Việt |
| `GET /api/v1/words/{word}/synonyms` | `?limit=20` | Lấy danh sách từ đồng nghĩa xác thực |
| `GET /api/v1/words/{word}/antonyms` | `?limit=20` | Lấy danh sách từ trái nghĩa xác thực |
| `GET /api/v1/words/{word}/collocations` | `?limit=15` | Lấy danh sách kết hợp từ (*collocations*) |
| `GET /api/v1/featured` | — | Danh sách từ tiêu biểu có thật trong DB để gợi ý khám phá |
| `GET /api/v1/health` | — | Tình trạng hệ thống, số mục từ, `fts_ok`, `unlimited_policy: "permanent_unlimited"`, `datasets[]` |
| `GET /api/v1/stats` | — | Thống kê vận hành tổng hợp & tỉ lệ trúng bộ nhớ cục bộ (chỉ phục vụ giám sát, không giới hạn) |

#### Học tập 5 phân hệ (`/api/v1/learning/*`) — **Mở khóa 100%, Không giới hạn**

| Method & Path | Yêu cầu đăng nhập? | Mô tả *(Summary)* |
|---|---|---|
| `GET /api/v1/learning/overview` | Không | Thống kê tổng quan thực từ DB (`36` bài ngữ pháp, `796` bài CEFR, `12` chủ đề, `235,601` mục từ, `44` IPA, `8` học liệu) |
| `GET /api/v1/learning/grammar[/{lesson_id}]` | Không | Lộ trình ngữ pháp A1–C2 (`36` bài mở khóa 100%, quiz xếp lớp & quiz từng bài; hỗ trợ `?level=`) |
| `GET /api/v1/learning/cefr-vocab` | Không | Bài học từ vựng CEFR A1–C2 nạp trực tiếp từ `dictionary.db` (`?level=A1&lesson=1&lesson_size=12&q=`) |
| `GET /api/v1/learning/topics[/{slug}]` | Không | `12` chủ đề học thuật/IELTS (`432` từ, `3` bài/chủ đề nạp trực tiếp từ DB) |
| `GET /api/v1/learning/ipa-chart` | Không | Bảng **44 âm IPA tiếng Anh** (`12` nguyên âm đơn, `8` nguyên âm đôi, `24` phụ âm + `176` ví dụ nạp từ DB; `?group=`) |
| `GET /api/v1/learning/resources[/{slug}]` | Không | `8` cẩm nang & bảng tra cứu nhanh có lọc `?q=&group=&level=&format=` kèm thẻ từ vựng tra nhanh |
| `POST /api/v1/learning/decks/enrich` | Không | Tự động điền IPA, nghĩa Việt, định nghĩa Anh, ví dụ & CEFR cho tối đa `100` từ dán hàng loạt (giữ nguyên nghĩa tự nhập) |
| `GET/POST /api/v1/learning/progress[/xp]` | Tùy chọn *(Khách an toàn)* | Tiến độ cây XP (`6` giai đoạn), streak & lịch sử tuần `T2–CN` (trả về dữ liệu Khách nếu chưa đăng nhập) |
| `POST /api/v1/learning/typing/prepare` & `POST /typing/check` | Tùy chọn | Chuẩn bị thẻ và chấm câu trả lời của kiểu ôn **Điền từ** |
| `GET/POST/DELETE /api/v1/learning/decks` & `POST /cards/{id}/review` | Đọc: Tùy chọn · Ghi: Có | CRUD bộ thẻ flashcard & ôn tập **SM-2 Spaced Repetition** (`again`/`hard`/`good`/`easy`) |

#### Trợ lý AI tùy chọn *(Optional Non-Blocking — Tắt mặc định)*

| Method & Path | Tham số *(Body)* | Mô tả *(Summary)* |
|---|---|---|
| `GET /api/v1/ai/status` | — | Trạng thái cấu hình AI (`enabled`, `model`, `core_lookup_affected: false`) |
| `POST /api/v1/ai/enhance` | `{ word, lang, mode, context? }` | 7 chế độ học tập (`explain`, `confusable`, `examples`, `usage`, `collocations`, `quiz`, `mistakes`); trả về HTTP 200 `{ available: false }` khi tắt |

#### Tài khoản tùy chọn, Từ đã lưu & Lịch sử *(Optional Account Sync)*

| Method & Path | Yêu cầu đăng nhập? | Mô tả *(Summary)* |
|---|---|---|
| `POST /api/v1/auth/register` | Không | Đăng ký tài khoản (Argon2id), cấp cookie JWT `HttpOnly` |
| `POST /api/v1/auth/login` | Không | Đăng nhập bằng email hoặc username |
| `POST /api/v1/auth/logout` | Tùy chọn | Thu hồi phiên hiện tại; **giữ nguyên toàn bộ từ đã lưu & lịch sử trên máy chủ** |
| `GET /api/v1/auth/me` | Tùy chọn | Trả về hồ sơ hiện tại hoặc `{ authenticated: false }` |
| `GET /api/v1/favorites` | Có *(Khách dùng `localStorage`)* | Danh sách từ đã lưu (hỗ trợ `?q=`, `?topic=`, `?limit=200`) |
| `POST /api/v1/favorites` | Có | Lưu hoặc cập nhật từ yêu thích, chủ đề & ghi chú cá nhân |
| `PATCH /api/v1/favorites/{favorite_id}` | Có | Cập nhật chủ đề hoặc ghi chú cá nhân |
| `DELETE /api/v1/favorites/{favorite_id}` | Có | Xóa từ đã lưu theo ID |
| `DELETE /api/v1/favorites/by-word/{word}` | Có | Xóa từ đã lưu theo từ khóa (`?lang=en-vi`) |
| `GET/POST/PATCH/DELETE /api/v1/favorites/topics[/{topic_id}]` | Có | Quản lý chủ đề tùy chỉnh & mã màu |
| `GET /api/v1/favorites/export` | Có *(Khách xuất ngay trên trình duyệt)* | Xuất danh sách từ đã lưu dạng **UTF-8 BOM CSV** (`?format=csv`) hoặc **JSON** (`?format=json&topic=...`) |
| `POST /api/v1/favorites/sync-guest` *(bí danh: `/api/v1/sync/import-guest`)* | Có | Gộp dữ liệu từ đã lưu & lịch sử của chế độ Khách vào tài khoản (idempotent, không tạo bản trùng) |
| `GET /api/v1/history` | Có *(Khách dùng `localStorage`)* | Lấy lịch sử tra cứu (`?q=`, `?limit=50`) kèm trạng thái `is_favorite` |
| `POST /api/v1/history` | Có | Ghi nhận thủ công một mục lịch sử |
| `DELETE /api/v1/history` | Có | Xóa 1 mục (`?id=`), xóa nhiều mục (`?ids=1,2,3`), hoặc xóa toàn bộ lịch sử |

### 5.3 Biến môi trường máy chủ *(Optional Server Environment Variables)*

Xem đầy đủ ghi chú trong tệp [`.env.example`](./.env.example). **Tất cả đều tùy chọn** — tra cứu cốt lõi không cần bất kỳ biến hay API key nào:

| Biến *(Variable)* | Mặc định *(Default)* | Ý nghĩa *(Description)* |
|---|---|---|
| `VOCAB_DATA_DIR` | `./data` | Thư mục chứa `dictionary.db`, `app_state.db`, `raw/`, `backups/`, `.jwt_secret` |
| `VOCAB_JWT_SECRET` | Tự sinh vào `<DATA_DIR>/.jwt_secret` | Khóa bí mật ký cookie JWT cho tính năng đăng nhập tùy chọn (chỉ phía máy chủ) |
| `VOCAB_JWT_ALGORITHM` / `VOCAB_JWT_EXPIRE_DAYS` | `HS256` / `30` | Thuật toán & thời hạn phiên đăng nhập (ngày) |
| `EXTERNAL_FALLBACK_ENABLED` | `true` | Bật/tắt bộ làm giàu & audio cấp 3 có lưu đệm (đặt `false` để chạy ngoại tuyến 100%) |
| `PROVIDER_TIMEOUT_SEC` | `4.0` | Thời gian chờ tối đa (giây) cho các truy vấn fallback ngoài |
| `AI_ENHANCE_ENABLED` | `false` | Bật/tắt bảng trợ lý AI tùy chọn |
| `AI_BASE_URL` | `https://api.openai.com/v1` | URL endpoint tương thích OpenAI Chat Completions (hỗ trợ cả Ollama cục bộ) |
| `AI_MODEL` | `gpt-4o-mini` | Tên mô hình cho trợ lý AI tùy chọn |
| `AI_API_KEY` | *(trống)* | Khóa API **chỉ dùng phía máy chủ** (tuyệt đối không đưa vào frontend hay Git) |

---

## 6. Nguồn dữ liệu mở & Giấy phép *(Open-Source Data Attribution & Licenses)*

LexiLibre được xây dựng hoàn toàn từ các bộ dữ liệu ngôn ngữ học mở, hợp pháp và minh bạch nguồn gốc:

| # | Nguồn dữ liệu / Nhà cung cấp *(Dataset / Provider)* | Tác giả / Dự án *(Attribution)* | Giấy phép *(License)* | Phạm vi & Vai trò trong LexiLibre *(Coverage & Role)* |
|---|---|---|---|---|
| 1 | **Free Vietnamese Dictionary Project — EN–VI (`anhviet109K.txt`)** | TS. Hồ Ngọc Đức & cộng đồng FVDP | **GPL-2.0-or-later** | `108,853` mục từ Anh–Việt, nghĩa tiếng Việt, ví dụ song ngữ, cụm từ/thành ngữ `!` |
| 2 | **Free Vietnamese Dictionary Project — VI–EN (`vietanh.txt`)** | TS. Hồ Ngọc Đức & cộng đồng FVDP | **GPL-2.0-or-later** | `23,435` mục từ Việt–Anh phục vụ chế độ tra cứu `VI → EN` |
| 3 | **Open English WordNet 2026+ Edition** *(cùng Princeton WordNet)* | Global WordNet Association / Princeton University | **CC-BY 4.0** & Princeton WordNet License | `153,943` mục từ/synsets tiếng Anh: định nghĩa Anh–Anh, ví dụ, đồng nghĩa, trái nghĩa, họ từ (*derivation*), cụm động từ & thành ngữ |
| 4 | **`open-dict-data/ipa-dict` (UK & US English)** | Open Dict Data contributors | **MIT License** | `40,558` bản ghi IPA Anh–Anh (`en_UK`) + `42,414` bản ghi IPA Anh–Mỹ (`en_US`) |
| 5 | **CEFR-J Vocabulary Profile v1.5** | Tono Laboratory, Tokyo University of Foreign Studies (**TUFS**, `cefr-j.org`) | **Free for Research & Commercial Use with Attribution** | `7,967` bản ghi trình độ CEFR xác thực cấp độ **A1–B2** theo `(headword, pos)` |
| 6 | **Octanove Vocabulary Profile C1/C2 v1.0** | Octanove Labs / `openlanguageprofiles/olp-en-cefrj` | **CC-BY-SA 4.0** | `2,182` bản ghi trình độ CEFR xác thực cấp độ **C1–C2** theo `(headword, pos)` |
| 7 | **Tatoeba / ManyThings EN–VI (`vie-eng.zip`)** | Dự án Tatoeba (qua ManyThings.org) | **CC-BY 2.0 FR** | `12,628` cặp câu ví dụ song ngữ Anh–Việt đánh chỉ mục `FTS5` bổ sung ví dụ ngữ cảnh |
| 8 | **American-British English Translator** *(5 bộ dữ liệu)* | `hyperreality/American-British-English-Translator` | **MIT License** | `5,234` bản ghi nguồn (`5,252` mục UK/US hợp nhất): chính tả Anh/Mỹ, từ đặc thù từng vùng và khác biệt nghĩa (`chips`, `flat`, `colour`...) |
| 9 | **English Idioms Dataset (`idioms.csv`)** | `baiango/english_idioms` | **Unlicense** *(Public Domain)* | `1,024` thành ngữ tiếng Anh phổ biến cùng giải nghĩa |
| 10 | **Wikimedia Commons, Lingua Libre & Wiktionary (EN/VI)** *(gồm tùy chọn Kaikki.org Tier-2)* | Wikimedia Foundation & cộng đồng Wiktionary / Kaikki.org | **CC-BY-SA 4.0** / **GFDL** / **CC0** | Tệp phát âm người bản xứ UK/US đã kiểm tra HTTP 200/206 (`GET /api/v1/audio/resolve`), fallback từ hiếm có kiểm soát tốc độ và tùy chọn nạp ngoại tuyến Tier-2 |
| 11 | **Datamuse API** | OneLook / Datamuse | **Miễn phí tới 100,000 req/ngày** *(phi thương mại, ghi nguồn, không cần API key)* | Làm giàu *collocations* thống kê (`rel_jjb`, `rel_jja`, `rel_bga`) và bổ sung đồng nghĩa/trái nghĩa, lưu đệm vĩnh viễn vào `dictionary.db` |
| 12 | **Free Dictionary API** *(chỉ dùng văn bản dự phòng)* | `meetDeveloper/freeDictionaryAPI` (nguồn Wiktionary) | **GPL-3.0** *(dữ liệu CC-BY-SA 4.0)* | Dự phòng định nghĩa văn bản cho từ hiếm chưa có cục bộ (không tin cậy URL media bị 404) |

---

*Built for permanent, open, distraction-free vocabulary mastery — **LexiLibre**.*
