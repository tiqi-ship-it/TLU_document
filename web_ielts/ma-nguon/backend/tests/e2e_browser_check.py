#!/usr/bin/env python3
r"""Live Headless Chrome End-to-End Browser Verification for LexiLibre.

Runs all 6 mandatory end-to-end UX, SPA, speed, AI-isolation, Dark Mode,
Favorites/History persistence, Optional Auth sync/logout/re-login, and Mobile
390x844 responsive checks against a live LexiLibre server (default:
http://127.0.0.1:8000) using the locally installed Google Chrome executable via
Playwright (no browser download required).

Run on demand:
    ".\.venv\Scripts\python.exe" backend/tests/e2e_browser_check.py
"""

from __future__ import annotations

import argparse
import re
import sqlite3
import sys
import time
from pathlib import Path

from playwright.sync_api import Page, Response, sync_playwright

FORUM_ROOT = Path(__file__).resolve().parents[2]
PROD_APP_DB = FORUM_ROOT / "data" / "app_state.db"
DEFAULT_CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
DEFAULT_ARTIFACT_DIR = Path(
    r"e2e-output"
)

FIFTEEN_WORDS = [
    "happy",
    "decision",
    "ephemeral",
    "resilient",
    "algorithm",
    "ubiquitous",
    "pragmatic",
    "meticulous",
    "catalyst",
    "ambiguous",
    "serendipity",
    "eloquent",
    "diligent",
    "tenacious",
    "vivid",
]

FORBIDDEN_QUOTA_RE = re.compile(
    r"(quota\s+exceeded|daily\s+limit\s+reached|buy\s+credits|upgrade\s+your\s+plan|paywall)",
    re.IGNORECASE,
)


def _cleanup_e2e_user(email: str) -> int:
    """Delete ONLY the temporary E2E test user from app_state.db (CASCADE cleans related rows)."""
    if not PROD_APP_DB.exists():
        return 0
    conn = sqlite3.connect(str(PROD_APP_DB), timeout=10.0)
    try:
        conn.execute("PRAGMA foreign_keys = ON;")
        cur = conn.execute("DELETE FROM users WHERE LOWER(email) = LOWER(?)", (email,))
        conn.commit()
        return cur.rowcount
    finally:
        conn.close()


def _search_word(page: Page, word: str) -> None:
    """Type word into the primary search box and submit via Enter."""
    inp = page.locator('input[aria-label="Nhập từ khóa tra cứu"]')
    inp.wait_for(state="visible", timeout=10_000)
    inp.click()
    inp.fill(word)
    inp.press("Enter")


def _wait_for_headword(page: Page, expected_headword: str, timeout_ms: int = 10_000) -> None:
    """Wait until the active LookupResultView h1 matches expected_headword (case-insensitive)."""
    page.wait_for_function(
        """(target) => {
            const h1 = document.querySelector('article h1');
            return h1 && h1.textContent && h1.textContent.trim().toLowerCase() === target.toLowerCase();
        }""",
        arg=expected_headword,
        timeout=timeout_ms,
    )


def _assert_spa_alive(page: Page, context_label: str) -> None:
    marker = page.evaluate("() => window.__spaMarker")
    assert marker == "ALIVE_E2E", (
        f"Unexpected page reload detected during {context_label}: window.__spaMarker={marker!r}"
    )


def _dismiss_toasts_and_settle(page: Page, settle_ms: int = 400) -> None:
    """Dismiss visible transient toasts and allow CSS fade-in transitions to finish."""
    for _ in range(6):
        btns = page.locator('button[aria-label="Đóng thông báo"]')
        if btns.count() == 0:
            break
        try:
            btns.first.click(timeout=1_000)
        except Exception:
            break
    page.wait_for_timeout(settle_ms)


def run_e2e(base_url: str, chrome_path: str, artifact_dir: Path) -> dict[str, object]:
    artifact_dir.mkdir(parents=True, exist_ok=True)
    ts = int(time.time())
    e2e_email = f"e2e_verify_{ts}@example.com"
    e2e_username = f"e2e_verify_{ts}"
    e2e_password = f"LexiE2E#{ts}!"

    console_errors: list[str] = []
    page_errors: list[str] = []
    http_errors: list[str] = []
    metrics: dict[str, object] = {}

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path=chrome_path,
                headless=True,
                args=[
                    "--no-sandbox",
                    "--disable-gpu",
                    "--disable-dev-shm-usage",
                ],
            )
            context = browser.new_context(
                viewport={"width": 1440, "height": 900},
                accept_downloads=True,
                locale="vi-VN",
            )
            page = context.new_page()

            def _on_console(msg) -> None:
                if msg.type == "error":
                    console_errors.append(msg.text)

            def _on_pageerror(err) -> None:
                page_errors.append(str(err))

            def _on_response(resp: Response) -> None:
                if resp.status >= 400:
                    http_errors.append(f"HTTP {resp.status} {resp.request.method} {resp.url}")

            page.on("console", _on_console)
            page.on("pageerror", _on_pageerror)
            page.on("response", _on_response)

            # ===============================================================
            # FLOW 1: Desktop Light Mode (1440x900) & Phase 10 Speed
            # ===============================================================
            print("[Flow 1] Opening desktop Light Mode (1440x900)...")
            page.goto(base_url, wait_until="networkidle")

            # Verify ONLY ONE "Hướng dẫn" button in top header area (0 in main lookup heading)
            header_guide_count = page.locator("header button", has_text="Hướng dẫn").count()
            main_guide_count = page.locator("main button", has_text="Hướng dẫn").count()
            assert header_guide_count == 1, f"Expected 1 'Hướng dẫn' in header, got {header_guide_count}"
            assert main_guide_count == 0, f"Expected 0 duplicate 'Hướng dẫn' in main, got {main_guide_count}"

            # Set SPA marker
            page.evaluate("() => { window.__spaMarker = 'ALIVE_E2E'; }")

            # Type "ephem" -> live autocomplete dropdown lists "ephemeral" -> click Clear (x)
            search_input = page.locator('input[aria-label="Nhập từ khóa tra cứu"]')
            search_input.click()
            search_input.fill("ephem")
            listbox = page.locator('ul[role="listbox"][aria-label="Gợi ý từ vựng"]')
            listbox.wait_for(state="visible", timeout=5_000)
            listbox_text = listbox.inner_text().lower()
            assert "ephemeral" in listbox_text, f"'ephemeral' not found in autocomplete: {listbox_text}"

            clear_btn = page.locator('button[aria-label="Xóa từ khóa"]')
            clear_btn.click()
            assert search_input.input_value() == "", "Clear button did not clear search input"

            # Search "run" via Enter
            t0 = time.perf_counter()
            _search_word(page, "run")
            _wait_for_headword(page, "run")
            run_render_ms = (time.perf_counter() - t0) * 1000.0
            _assert_spa_alive(page, "search 'run'")

            # Check URL sync
            assert "?q=run&lang=en-vi" in page.url, f"Unexpected URL after 'run': {page.url}"

            # Check latency badge (<50ms local-first!)
            prov_btn = page.locator('button[title="Xem nguồn dữ liệu và tốc độ tra cứu"]')
            prov_btn.wait_for(state="visible", timeout=5_000)
            prov_text = prov_btn.inner_text()
            lat_match = re.search(r"(\d+)\s*ms", prov_text)
            assert lat_match, f"Could not parse latency badge from {prov_text!r}"
            run_api_ms = int(lat_match.group(1))
            assert run_api_ms < 50, f"Expected local lookup latency <50ms, got {run_api_ms}ms"

            # Verify UK & US IPA, CEFR A1, POS tabs, distinct numbered senses, bolded inflections
            article_text = page.locator("article").inner_text()
            assert "UK" in article_text and "US" in article_text, "Missing UK/US pronunciation blocks"
            assert "A1" in article_text, "Missing CEFR A1 badge for 'run'"

            pos_tablist = page.locator('div[role="tablist"][aria-label="Lọc theo từ loại"]')
            pos_tablist.wait_for(state="visible", timeout=5_000)
            pos_text = pos_tablist.inner_text()
            assert "Danh từ · Noun" in pos_text, f"Missing Noun POS tab: {pos_text}"
            assert "Động từ · Verb" in pos_text, f"Missing Verb POS tab: {pos_text}"

            sense_items = page.locator("article ol li")
            assert sense_items.count() >= 5, f"Expected >=5 distinct numbered senses for 'run', got {sense_items.count()}"

            # Verify bolded inflections (run / ran / running / runs) inside examples
            bold_tokens = [
                t.strip().lower()
                for t in page.locator("article ol li strong").all_inner_texts()
            ]
            assert any(tok in ("run", "ran", "running", "runs") for tok in bold_tokens), (
                f"Expected bolded target word/inflections in examples, got {bold_tokens[:10]}"
            )

            # Verify async collocations hydrate cleanly
            colloc_section = page.locator("article section", has_text="Collocations")
            colloc_section.wait_for(state="visible", timeout=8_000)
            colloc_buttons = colloc_section.locator("button").count()
            assert colloc_buttons >= 3, f"Expected hydrated collocations for 'run', got {colloc_buttons}"

            _dismiss_toasts_and_settle(page, 450)
            shot_light = artifact_dir / "final-desktop-run-light.png"
            page.screenshot(path=str(shot_light), full_page=False)
            metrics["flow1_run_api_ms"] = run_api_ms
            metrics["flow1_run_render_ms"] = round(run_render_ms, 1)
            metrics["flow1_run_collocations"] = colloc_buttons
            metrics["flow1_bold_samples"] = sorted(set(bold_tokens))[:8]
            print(
                f"  [PASS Flow 1] run API={run_api_ms}ms, render={run_render_ms:.1f}ms, "
                f"collocs={colloc_buttons}, bold={metrics['flow1_bold_samples']}"
            )

            # ===============================================================
            # FLOW 2: Phrasal Verb, Typo Click, Gibberish & 15 Consecutive Lookups
            # ===============================================================
            print("[Flow 2] Testing 'run out of', typo click, gibberish, and 15 consecutive lookups...")

            # 2a. "run out of" -> resolves cleanly to "run out" phrasal verb
            _search_word(page, "run out of")
            _wait_for_headword(page, "run out")
            _assert_spa_alive(page, "lookup 'run out of'")
            roo_text = page.locator("article").inner_text()
            assert "Cụm động từ" in roo_text, "Expected phrasal verb badge for 'run out of'"

            # 2b. "enviroment" -> Did-You-Mean suggests "environment" -> click it
            _search_word(page, "enviroment")
            nf_section = page.locator('section[aria-label="Không tìm thấy từ"]')
            nf_section.wait_for(state="visible", timeout=8_000)
            nf_text = nf_section.inner_text()
            assert "CÓ PHẢI BẠN MUỐN TÌM?" in nf_text.upper(), f"Missing Did-You-Mean heading: {nf_text}"
            env_btn = nf_section.locator("button", has_text=re.compile(r"^environment", re.IGNORECASE)).first
            env_btn.wait_for(state="visible", timeout=5_000)
            env_btn.click()
            _wait_for_headword(page, "environment")
            _assert_spa_alive(page, "typo click 'environment'")

            # 2c. "xyzqwkjhgf123" -> clean Not-Found card without dead suggestion copy,
            #     no fabricated IPA/meanings, and excluded from "Đã tra:" strip
            _search_word(page, "xyzqwkjhgf123")
            nf_section.wait_for(state="visible", timeout=8_000)
            page.wait_for_function(
                """() => {
                    const sec = document.querySelector('section[aria-label="Không tìm thấy từ"]');
                    return sec && sec.textContent && sec.textContent.includes('xyzqwkjhgf123');
                }""",
                timeout=8_000,
            )
            gib_text = nf_section.inner_text()
            assert "hoặc nhấn vào một gợi ý gần đúng bên dưới." not in gib_text, (
                f"Stale suggestion sentence still shown when suggestions empty: {gib_text}"
            )
            assert page.locator("article").count() == 0, "Gibberish must not render a found article card"

            recent_strip = page.locator("section[aria-label='Khu vực tra cứu từ vựng'] div", has_text="Đã tra:")
            if recent_strip.count() > 0:
                strip_text = recent_strip.last.inner_text().lower()
                assert "xyzqwkjhgf123" not in strip_text, (
                    f"Gibberish leaked into 'Đã tra:' strip: {strip_text}"
                )

            # 2d. 15 consecutive rapid lookups (0 reloads, 0 quota/paywall copy)
            burst_times: list[float] = []
            for word in FIFTEEN_WORDS:
                tw0 = time.perf_counter()
                _search_word(page, word)
                _wait_for_headword(page, word)
                burst_times.append((time.perf_counter() - tw0) * 1000.0)
                _assert_spa_alive(page, f"burst lookup '{word}'")
                body_text = page.locator("main").inner_text()
                assert not FORBIDDEN_QUOTA_RE.search(body_text), (
                    f"Forbidden quota/paywall text appeared on '{word}'"
                )

            metrics["flow2_15_word_avg_ms"] = round(sum(burst_times) / len(burst_times), 1)
            metrics["flow2_15_word_max_ms"] = round(max(burst_times), 1)
            print(
                f"  [PASS Flow 2] run out of -> run out, typo click -> environment, "
                f"gibberish clean, 15/15 lookups (avg={metrics['flow2_15_word_avg_ms']}ms, "
                f"max={metrics['flow2_15_word_max_ms']}ms, 0 reloads)"
            )

            # ===============================================================
            # FLOW 3: Optional AI Panel + Dark Mode (1440x900)
            # ===============================================================
            print("[Flow 3] Testing optional AI panel on 'ephemeral' + Dark Mode...")
            _search_word(page, "ephemeral")
            _wait_for_headword(page, "ephemeral")
            _assert_spa_alive(page, "lookup 'ephemeral'")

            ai_panel = page.locator('section[aria-label="Trợ lý AI mở rộng tùy chọn"]')
            ai_panel.scroll_into_view_if_needed()
            ai_panel.locator("button[aria-expanded]").first.click()
            ai_panel.locator("button", has_text="Giải thích dễ hiểu").click()
            ai_panel.locator("text=AI đang tắt / tùy chọn").wait_for(state="visible", timeout=8_000)

            # Dictionary card must remain 100% intact
            assert page.locator("article h1").inner_text().strip().lower() == "ephemeral"

            # Toggle Dark Mode
            page.locator('button[aria-label="Chuyển sang giao diện Tối"]').click()
            page.wait_for_function(
                "() => document.documentElement.classList.contains('dark')",
                timeout=5_000,
            )
            page.evaluate("() => window.scrollTo(0, 0)")
            _dismiss_toasts_and_settle(page, 400)

            shot_dark = artifact_dir / "final-desktop-dark.png"
            page.screenshot(path=str(shot_dark), full_page=False)
            print("  [PASS Flow 3] AI optional disabled state verified; Dark Mode active & screenshot saved.")

            # ===============================================================
            # FLOW 4: Favorites, Topics, Reload Persistence & History
            # ===============================================================
            print("[Flow 4] Testing Favorites, Topics, Export, History, and Reload Persistence...")

            # Save 'ephemeral' and assign/create topic 'IELTS'
            page.locator('button[aria-label="Chọn chủ đề cho từ này"]').click()
            topic_input = page.locator('input[placeholder="Chủ đề mới..."]')
            topic_input.wait_for(state="visible", timeout=5_000)
            topic_input.fill("IELTS")
            page.locator('button[aria-label="Tạo chủ đề mới"]').click()
            page.locator("article button", has_text="Đã lưu").wait_for(state="visible", timeout=5_000)

            # Look up and save 'run'
            _search_word(page, "run")
            _wait_for_headword(page, "run")
            save_run_btn = page.locator("article button", has_text="Lưu từ")
            if save_run_btn.count() > 0:
                save_run_btn.first.click()
            page.locator("article button", has_text="Đã lưu").wait_for(state="visible", timeout=5_000)

            # Switch back to Light Mode briefly for crisp Favorites screenshot? Keep Dark or Light?
            # Wait: Flow 6 says "Switch to Light Mode, resize viewport to 390x844", so let's capture Favorites cleanly in Light Mode or Dark Mode (let's stay consistent or switch Light before Favorites? Actually Light is cleaner and matches default theme — wait: let's check Flow 6 wording: "Switch to Light Mode, resize viewport to 390x844", which expects Dark Mode is still on during Flow 4-5! Keeping Dark Mode through Flow 4-5 means Flow 6 genuinely switches Dark -> Light!).

            # Navigate to Từ đã lưu
            page.locator('header nav[aria-label="Điều hướng chính"] button', has_text="Từ đã lưu").click()
            page.locator("main h1", has_text="Từ đã lưu").wait_for(state="visible", timeout=5_000)
            fav_text = page.locator("main").inner_text().lower()
            assert "ephemeral" in fav_text and "run" in fav_text, (
                f"Both saved words should appear in Favorites: {fav_text}"
            )

            # Capture Favorites screenshot showing both saved words + IELTS topic cleanly
            _dismiss_toasts_and_settle(page, 450)
            shot_favs = artifact_dir / "final-desktop-favorites.png"
            page.screenshot(path=str(shot_favs), full_page=False)

            # Filter by 'IELTS' topic -> only ephemeral shown
            page.locator("main button", has_text=re.compile(r"IELTS")).first.click()
            page.wait_for_timeout(150)
            filtered_text = page.locator("main").inner_text().lower()
            assert "ephemeral" in filtered_text, "IELTS filter missed 'ephemeral'"
            # Reset filter back to Tất cả
            page.locator("main button", has_text=re.compile(r"^Tất cả")).first.click()

            # Test search inside Favorites
            fav_search = page.locator('input[placeholder="Tìm trong từ đã lưu, nghĩa hoặc ghi chú..."]')
            fav_search.fill("ephem")
            page.wait_for_timeout(150)
            assert "ephemeral" in page.locator("main").inner_text().lower()
            fav_search.fill("")

            # Verify CSV & JSON exports trigger cleanly
            with page.expect_download(timeout=5_000) as csv_dl_info:
                page.locator("main button", has_text="Xuất CSV (Excel)").click()
            csv_dl = csv_dl_info.value
            assert csv_dl.suggested_filename.endswith(".csv"), f"Unexpected CSV filename: {csv_dl.suggested_filename}"

            with page.expect_download(timeout=5_000) as json_dl_info:
                page.locator("main button", has_text="Xuất JSON").click()
            json_dl = json_dl_info.value
            assert json_dl.suggested_filename.endswith(".json"), f"Unexpected JSON filename: {json_dl.suggested_filename}"

            # Navigate to Lịch sử tra cứu -> verify entries + timestamps + saved indicator
            page.locator('header nav[aria-label="Điều hướng chính"] button', has_text="Lịch sử tra cứu").click()
            page.locator("main h1", has_text="Lịch sử tra cứu").wait_for(state="visible", timeout=5_000)
            hist_text = page.locator("main").inner_text().lower()
            assert "ephemeral" in hist_text and "run" in hist_text, "Missing saved words in History view"
            saved_indicator_count = page.locator('main button[aria-label^="Bỏ lưu "]').count()
            assert saved_indicator_count >= 2, f"Expected >=2 saved indicators in History, got {saved_indicator_count}"

            # RELOAD THE PAGE -> verify BOTH Favorites & History persisted across reload!
            page.reload(wait_until="networkidle")
            page.locator('header nav[aria-label="Điều hướng chính"] button', has_text="Từ đã lưu").click()
            page.locator("main h1", has_text="Từ đã lưu").wait_for(state="visible", timeout=5_000)
            fav_after_reload = page.locator("main").inner_text().lower()
            assert "ephemeral" in fav_after_reload and "run" in fav_after_reload, (
                "Favorites did not persist across full page.reload()"
            )

            page.locator('header nav[aria-label="Điều hướng chính"] button', has_text="Lịch sử tra cứu").click()
            page.locator("main h1", has_text="Lịch sử tra cứu").wait_for(state="visible", timeout=5_000)
            hist_after_reload = page.locator("main").inner_text().lower()
            assert "ephemeral" in hist_after_reload and "run" in hist_after_reload, (
                "History did not persist across full page.reload()"
            )
            print("  [PASS Flow 4] Favorites + IELTS topic + CSV/JSON exports + History + reload persistence verified.")

            # ===============================================================
            # FLOW 5: Optional Auth Register -> Guest Sync -> Logout ->
            #         Unlimited Lookup -> Re-login Persistence
            # ===============================================================
            print(f"[Flow 5] Testing Optional Auth lifecycle with {e2e_email}...")
            page.locator("header button", has_text="Đồng bộ tài khoản").click()
            auth_dialog = page.locator('div[role="dialog"][aria-label="Đồng bộ tài khoản LexiLibre"]')
            auth_dialog.wait_for(state="visible", timeout=5_000)
            auth_dialog.locator("button", has_text="Đăng ký mới").click()
            auth_dialog.locator('input[type="email"]').fill(e2e_email)
            auth_dialog.locator('input[placeholder*="minhthu"]').fill(e2e_username)
            auth_dialog.locator('input[type="password"]').fill(e2e_password)
            auth_dialog.locator("button[type='submit']", has_text="Đăng ký & Đồng bộ").click()

            # Wait for modal to close and header user pill to appear
            auth_dialog.wait_for(state="hidden", timeout=10_000)
            user_pill = page.locator("header button", has_text=e2e_username)
            user_pill.wait_for(state="visible", timeout=10_000)

            # Navigate to Từ đã lưu and verify guest favorites synced to server!
            page.locator('header nav[aria-label="Điều hướng chính"] button', has_text="Từ đã lưu").click()
            page.locator("main", has_text="Đang đồng bộ an toàn với tài khoản").wait_for(
                state="visible", timeout=10_000
            )
            synced_favs_text = page.locator("main").inner_text().lower()
            assert "ephemeral" in synced_favs_text and "run" in synced_favs_text, (
                f"Guest favorites failed to sync to server account: {synced_favs_text}"
            )

            # Log out -> verify logged out
            user_pill.click()
            page.locator("header button", has_text="Đăng xuất (giữ nguyên từ đã lưu)").click()
            page.locator("header button", has_text="Đồng bộ tài khoản").wait_for(
                state="visible", timeout=8_000
            )

            # Look up 'serendipity' while logged out (unlimited!)
            page.locator('header nav[aria-label="Điều hướng chính"] button', has_text="Tra cứu từ vựng").click()
            _search_word(page, "serendipity")
            _wait_for_headword(page, "serendipity")

            # Clear guest localStorage to prove Favorites truly come from server on re-login!
            page.evaluate(
                """() => {
                    localStorage.removeItem('lexilibre_guest_v1_favorites');
                    localStorage.removeItem('lexilibre_guest_v1_topics');
                    localStorage.removeItem('lexilibre_guest_v1_history');
                }"""
            )

            # Re-login with SAME E2E user (explicitly select 'Đăng nhập' tab since modal remembers last tab)
            page.locator("header button", has_text="Đồng bộ tài khoản").click()
            auth_dialog.wait_for(state="visible", timeout=5_000)
            auth_dialog.locator("button", has_text=re.compile(r"^Đăng nhập$")).click()
            auth_dialog.locator('input[placeholder*="student@example.com"]').fill(e2e_email)
            auth_dialog.locator('input[type="password"]').fill(e2e_password)
            auth_dialog.locator("button[type='submit']", has_text="Đăng nhập & Đồng bộ").click()
            auth_dialog.wait_for(state="hidden", timeout=10_000)
            page.locator("header button", has_text=e2e_username).wait_for(state="visible", timeout=10_000)

            # Open Từ đã lưu -> verify 'ephemeral' and 'run' are STILL PRESENT from server!
            page.locator('header nav[aria-label="Điều hướng chính"] button', has_text="Từ đã lưu").click()
            page.locator("main", has_text="Đang đồng bộ an toàn với tài khoản").wait_for(
                state="visible", timeout=10_000
            )
            page.wait_for_function(
                """() => {
                    const txt = (document.querySelector('main')?.textContent || '').toLowerCase();
                    return txt.includes('ephemeral') && txt.includes('run');
                }""",
                timeout=10_000,
            )

            # Log out cleanly before mobile check
            page.locator("header button", has_text=e2e_username).click()
            page.locator("header button", has_text="Đăng xuất (giữ nguyên từ đã lưu)").click()
            page.locator("header button", has_text="Đồng bộ tài khoản").wait_for(
                state="visible", timeout=8_000
            )
            print("  [PASS Flow 5] Register -> Guest Sync -> Logout -> Unlimited Lookup -> Re-login Persistence verified.")

            # ===============================================================
            # FLOW 6: Mobile Responsive Check (390x844, Light Mode)
            # ===============================================================
            print("[Flow 6] Testing Mobile Responsive (390x844, Light Mode)...")

            # Switch back to Light Mode
            light_toggle = page.locator('button[aria-label="Chuyển sang giao diện Sáng"]')
            if light_toggle.count() > 0:
                light_toggle.click()
            page.wait_for_function(
                "() => !document.documentElement.classList.contains('dark')",
                timeout=5_000,
            )

            # Navigate to Lookup view & view 'run'
            page.locator('header nav[aria-label="Điều hướng chính"] button', has_text="Tra cứu từ vựng").click()
            _search_word(page, "run")
            _wait_for_headword(page, "run")

            # Resize viewport to 390x844 mobile
            page.set_viewport_size({"width": 390, "height": 844})
            page.wait_for_timeout(300)
            page.evaluate("() => window.scrollTo(0, 0)")
            page.wait_for_timeout(200)

            layout_info = page.evaluate(
                """() => {
                    const header = document.querySelector('header');
                    const rect = header ? header.getBoundingClientRect() : { height: 999 };
                    return {
                        headerHeight: Math.round(rect.height),
                        scrollWidth: document.documentElement.scrollWidth,
                        innerWidth: window.innerWidth,
                    };
                }"""
            )
            assert layout_info["headerHeight"] <= 64, (
                f"Mobile header too tall (wrapping?): {layout_info['headerHeight']}px > 64px"
            )
            assert layout_info["scrollWidth"] <= layout_info["innerWidth"], (
                f"Mobile horizontal overflow: scrollWidth={layout_info['scrollWidth']} > innerWidth={layout_info['innerWidth']}"
            )

            # Click hamburger -> verify slide-over drawer opens with all 5 nav links visible -> close
            hamburger = page.locator('button[aria-label="Mở trình đơn điều hướng"]')
            hamburger.wait_for(state="visible", timeout=5_000)
            hamburger.click()

            drawer = page.locator('div[role="dialog"][aria-label="Trình đơn LexiLibre"]')
            drawer.wait_for(state="visible", timeout=5_000)
            for label in (
                "Trang chủ",
                "Tra cứu từ vựng",
                "Từ đã lưu",
                "Lịch sử tra cứu",
                "Tùy chỉnh",
            ):
                nav_btn = drawer.locator("nav button", has_text=label)
                assert nav_btn.is_visible(), f"Mobile drawer missing nav link '{label}'"

            page.locator('button[aria-label="Đóng trình đơn"]').click()
            drawer.wait_for(state="hidden", timeout=5_000)

            _dismiss_toasts_and_settle(page, 450)
            shot_mobile = artifact_dir / "final-mobile-390x844.png"
            page.screenshot(path=str(shot_mobile), full_page=False)
            metrics["flow6_mobile_header_px"] = layout_info["headerHeight"]
            metrics["flow6_mobile_overflow_px"] = (
                layout_info["scrollWidth"] - layout_info["innerWidth"]
            )
            print(
                f"  [PASS Flow 6] Mobile 390x844 header={layout_info['headerHeight']}px, "
                f"overflow={metrics['flow6_mobile_overflow_px']}px, drawer 5/5 nav links OK."
            )

            browser.close()
    finally:
        deleted_rows = _cleanup_e2e_user(e2e_email)
        metrics["cleaned_e2e_user_rows"] = deleted_rows
        print(f"[Cleanup] Removed temporary E2E user '{e2e_email}' (deleted rows={deleted_rows}).")

    # Assert zero console errors, zero uncaught page errors, zero HTTP >= 400
    assert console_errors == [], f"Console errors detected: {console_errors}"
    assert page_errors == [], f"Uncaught page errors detected: {page_errors}"
    assert http_errors == [], f"Unexpected HTTP >= 400 responses: {http_errors}"

    metrics["console_errors"] = 0
    metrics["page_errors"] = 0
    metrics["http_errors"] = 0
    return metrics


def main() -> int:
    parser = argparse.ArgumentParser(description="LexiLibre live headless Chrome E2E verification.")
    parser.add_argument("--url", default="http://127.0.0.1:8000", help="Live LexiLibre base URL.")
    parser.add_argument("--chrome", default=DEFAULT_CHROME_PATH, help="Path to local Chrome executable.")
    parser.add_argument(
        "--artifact-dir",
        type=Path,
        default=DEFAULT_ARTIFACT_DIR,
        help="Directory to write verification screenshots.",
    )
    args = parser.parse_args()

    result = run_e2e(args.url, args.chrome, args.artifact_dir)
    print("\n=== ALL 6 E2E BROWSER FLOWS PASSED (0 console/page/HTTP errors) ===")
    for k, v in result.items():
        print(f"  {k}: {v}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
