"""End-to-end verification of optional Auth (Argon2id + revocable JWT sessions),
Favorites + Topics + Personal Notes, UTF-8 BOM CSV & JSON exports, Search History
(with is_favorite annotation and multi-delete), Logout Preservation Guarantee,
and idempotent Guest Sync.
"""

from __future__ import annotations

import csv
import io
import json
import sqlite3
from pathlib import Path

from fastapi.testclient import TestClient


def test_full_auth_favorites_export_history_logout_and_relogin_persistence(
    client: TestClient,
    isolated_app_db: Path,
) -> None:
    """Full lifecycle: register -> Argon2id verify -> login -> favorites/topics/notes ->
    search/filter -> UTF-8 BOM CSV & JSON export -> history & delete -> LOGOUT ->
    session revoked & unlimited lookup still works -> RE-LOGIN -> all data preserved!
    """
    email = "learner.vn@example.com"
    username = "minh_ielts"
    password = "SecureLexiPassword#2026"

    # 1. Register user
    reg_resp = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "username": username,
            "password": password,
            "display_name": "Minh Nguyễn",
        },
    )
    assert reg_resp.status_code == 201
    reg_data = reg_resp.json()
    assert reg_data["authenticated"] is True
    assert reg_data["user"]["email"] == email
    assert reg_data["user"]["username"] == username
    user_id = reg_data["user"]["id"]
    assert reg_data["access_token"]

    # 2. Verify Argon2id password hash directly in isolated app_state.db
    conn = sqlite3.connect(str(isolated_app_db))
    try:
        row = conn.execute(
            "SELECT password_hash FROM users WHERE id = ?", (user_id,)
        ).fetchone()
        assert row is not None
        assert str(row[0]).startswith("$argon2id$"), f"Expected Argon2id hash, got {row[0][:16]!r}"
        assert password not in str(row[0])
    finally:
        conn.close()

    # 3. Verify wrong password is rejected, then valid login succeeds
    bad_login = client.post(
        "/api/v1/auth/login",
        json={"identifier": email, "password": "WrongPassword!"},
    )
    assert bad_login.status_code == 401

    client.cookies.clear()
    login_resp = client.post(
        "/api/v1/auth/login",
        json={"identifier": username, "password": password},
    )
    assert login_resp.status_code == 200
    login_data = login_resp.json()
    assert login_data["authenticated"] is True
    token_v1 = login_data["access_token"]
    assert token_v1
    auth_headers = {"Authorization": f"Bearer {token_v1}"}

    # 4. Create custom topic & save favorites with Vietnamese topics and personal notes
    topic_resp = client.post(
        "/api/v1/favorites/topics",
        json={"name": "Từ vựng IELTS", "color": "#059669"},
        headers=auth_headers,
    )
    assert topic_resp.status_code == 201
    assert topic_resp.json()["name"] == "Từ vựng IELTS"

    fav1 = client.post(
        "/api/v1/favorites",
        json={
            "word": "ephemeral",
            "language_pair": "en-vi",
            "topics": ["Từ vựng IELTS", "Academic"],
            "personal_note": "Tính từ học thuật: ngắn ngủi, chóng tàn (C2).",
        },
        headers=auth_headers,
    )
    assert fav1.status_code == 201
    fav1_data = fav1.json()
    assert fav1_data["headword_norm"] == "ephemeral"
    assert set(fav1_data["topic_names"]) == {"Academic", "Từ vựng IELTS"}
    assert "ngắn ngủi" in fav1_data["personal_note"]

    fav2 = client.post(
        "/api/v1/favorites",
        json={
            "word": "give up",
            "language_pair": "en-vi",
            "topics": ["Cụm động từ"],
            "personal_note": "Từ bỏ một thói quen hoặc nỗ lực.",
        },
        headers=auth_headers,
    )
    assert fav2.status_code == 201

    fav3 = client.post(
        "/api/v1/favorites",
        json={
            "word": "decision",
            "language_pair": "en-vi",
            "topics": ["Từ vựng IELTS"],
            "personal_note": "Đi kèm động từ: make a decision.",
        },
        headers=auth_headers,
    )
    assert fav3.status_code == 201

    # 5. Search & filter favorites by query and topic
    list_all = client.get("/api/v1/favorites", headers=auth_headers)
    assert list_all.status_code == 200
    assert list_all.json()["total"] == 3

    by_topic = client.get(
        "/api/v1/favorites",
        params={"topic": "Từ vựng IELTS"},
        headers=auth_headers,
    )
    assert by_topic.status_code == 200
    assert {i["headword_norm"] for i in by_topic.json()["items"]} == {"ephemeral", "decision"}

    by_query = client.get(
        "/api/v1/favorites",
        params={"q": "chóng tàn"},
        headers=auth_headers,
    )
    assert by_query.status_code == 200
    assert [i["headword_norm"] for i in by_query.json()["items"]] == ["ephemeral"]

    # 6. Export UTF-8 BOM CSV (Excel-safe Vietnamese) & JSON
    csv_resp = client.get(
        "/api/v1/favorites/export",
        params={"format": "csv"},
        headers=auth_headers,
    )
    assert csv_resp.status_code == 200
    assert "text/csv" in csv_resp.headers["content-type"]
    raw_csv = csv_resp.content
    assert raw_csv.startswith(b"\xef\xbb\xbf"), "CSV export MUST start with UTF-8 BOM (\\ufeff) for Excel"

    decoded_csv = raw_csv.decode("utf-8-sig")
    rows = list(csv.reader(io.StringIO(decoded_csv)))
    assert rows[0][0] == "Word"
    assert len(rows) == 4  # header + 3 favorites
    full_csv_text = decoded_csv
    assert "Từ vựng IELTS" in full_csv_text
    assert "ngắn ngủi, chóng tàn" in full_csv_text
    assert "Cụm động từ" in full_csv_text

    json_resp = client.get(
        "/api/v1/favorites/export",
        params={"format": "json"},
        headers=auth_headers,
    )
    assert json_resp.status_code == 200
    exported_json = json.loads(json_resp.content.decode("utf-8"))
    assert exported_json["source"] == "LexiLibre"
    assert exported_json["total"] == 3
    assert {item["headword_norm"] for item in exported_json["items"]} == {
        "ephemeral",
        "give up",
        "decision",
    }

    # 7. Record & query search history (verify is_favorite flag!)
    for word in ("ephemeral", "run", "light", "decision"):
        lk = client.get(
            "/api/v1/lookup",
            params={"word": word, "lang": "en-vi", "enrich": "false"},
            headers=auth_headers,
        )
        assert lk.status_code == 200

    hist_resp = client.get("/api/v1/history", params={"limit": 20}, headers=auth_headers)
    assert hist_resp.status_code == 200
    hist_items = hist_resp.json()["items"]
    assert len(hist_items) == 4
    hist_by_word = {h["headword_norm"]: h for h in hist_items}
    assert hist_by_word["ephemeral"]["is_favorite"] is True
    assert hist_by_word["decision"]["is_favorite"] is True
    assert hist_by_word["run"]["is_favorite"] is False
    assert hist_by_word["light"]["is_favorite"] is False

    # 8. Delete selected history items (multi-select ids) and verify remaining
    del_ids = f"{hist_by_word['run']['id']},{hist_by_word['light']['id']}"
    del_resp = client.delete(
        "/api/v1/history",
        params={"ids": del_ids},
        headers=auth_headers,
    )
    assert del_resp.status_code == 200
    assert del_resp.json()["deleted"] == 2

    hist_after_del = client.get("/api/v1/history", headers=auth_headers)
    assert hist_after_del.status_code == 200
    assert {h["headword_norm"] for h in hist_after_del.json()["items"]} == {
        "ephemeral",
        "decision",
    }

    # 9. LOGOUT -> verify session revoked AND lookup still works 100% unlimited while logged out
    logout_resp = client.post("/api/v1/auth/logout", headers=auth_headers)
    assert logout_resp.status_code == 200
    assert logout_resp.json()["logged_out"] is True

    # Old token & cookie must now be rejected
    me_after = client.get("/api/v1/auth/me", headers=auth_headers)
    assert me_after.status_code == 200
    assert me_after.json()["authenticated"] is False

    fav_after_logout = client.get("/api/v1/favorites", headers=auth_headers)
    assert fav_after_logout.status_code == 401

    # Core vocabulary lookup MUST continue working 100% unlimited without login
    client.cookies.clear()
    for word in ("ephemeral", "run", "break the ice"):
        anon_lk = client.get(
            "/api/v1/lookup",
            params={"word": word, "lang": "en-vi", "enrich": "false"},
        )
        assert anon_lk.status_code == 200
        ldata = anon_lk.json()
        assert ldata["found"] is True
        assert ldata["lookup_policy"] == {"unlimited": True, "remaining": None}

    # 10. RE-LOGIN -> verify ALL favorites, topics, personal notes, and history are STILL PRESENT!
    relogin = client.post(
        "/api/v1/auth/login",
        json={"identifier": email, "password": password},
    )
    assert relogin.status_code == 200
    token_v2 = relogin.json()["access_token"]
    assert token_v2 and token_v2 != token_v1
    headers_v2 = {"Authorization": f"Bearer {token_v2}"}

    persisted_favs = client.get("/api/v1/favorites", headers=headers_v2)
    assert persisted_favs.status_code == 200
    pf_data = persisted_favs.json()
    assert pf_data["total"] == 3
    pf_by_word = {item["headword_norm"]: item for item in pf_data["items"]}
    assert set(pf_by_word.keys()) == {"ephemeral", "give up", "decision"}
    assert set(pf_by_word["ephemeral"]["topic_names"]) == {"Academic", "Từ vựng IELTS"}
    assert "ngắn ngủi, chóng tàn" in pf_by_word["ephemeral"]["personal_note"]
    assert "Cụm động từ" in pf_by_word["give up"]["topic_names"]
    assert "make a decision" in pf_by_word["decision"]["personal_note"]

    persisted_topics = {t["name"] for t in pf_data["topics"]}
    assert {"Từ vựng IELTS", "Academic", "Cụm động từ"}.issubset(persisted_topics)

    persisted_hist = client.get("/api/v1/history", headers=headers_v2)
    assert persisted_hist.status_code == 200
    assert {h["headword_norm"] for h in persisted_hist.json()["items"]} == {
        "ephemeral",
        "decision",
    }


def test_sync_guest_idempotency_creates_zero_duplicates(client: TestClient) -> None:
    """Calling POST /api/v1/favorites/sync-guest twice with identical guest data
    MUST create zero duplicate favorites, topics, or history rows.
    """
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": "guest_sync@example.com",
            "username": "guest_sync_user",
            "password": "SyncPassword123!",
        },
    )
    assert reg.status_code == 201
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    guest_payload = {
        "topics": [
            {"name": "IELTS Reading", "color": "#2563EB"},
            {"name": "Giao tiếp", "color": "#D97706"},
        ],
        "favorites": [
            {
                "word": "ephemeral",
                "language_pair": "en-vi",
                "topics": ["IELTS Reading"],
                "personal_note": "Tạm thời, ngắn ngủi",
            },
            {
                "word": "break the ice",
                "language_pair": "en-vi",
                "topics": ["Giao tiếp"],
                "personal_note": "Phá vỡ sự ngại ngùng ban đầu",
            },
        ],
        "history": [
            {"query": "ephemeral", "language_pair": "en-vi", "found": True, "lookup_count": 1},
            {"query": "break the ice", "language_pair": "en-vi", "found": True, "lookup_count": 2},
            {"query": "run", "language_pair": "en-vi", "found": True, "lookup_count": 1},
        ],
    }

    sync1 = client.post("/api/v1/favorites/sync-guest", json=guest_payload, headers=headers)
    assert sync1.status_code == 200
    s1 = sync1.json()
    assert s1["total_favorites"] == 2
    assert s1["total_history"] == 3

    # Run identical sync a second time -> must NOT duplicate rows
    sync2 = client.post("/api/v1/favorites/sync-guest", json=guest_payload, headers=headers)
    assert sync2.status_code == 200
    s2 = sync2.json()
    assert s2["total_favorites"] == 2
    assert s2["total_history"] == 3

    favs = client.get("/api/v1/favorites", headers=headers).json()
    assert favs["total"] == 2
    assert len(favs["topics"]) == 2

    hist = client.get("/api/v1/history", headers=headers).json()
    assert hist["total"] == 3
