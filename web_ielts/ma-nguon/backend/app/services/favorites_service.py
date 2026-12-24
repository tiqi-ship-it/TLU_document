"""Favorites, custom topics, UTF-8 BOM CSV/JSON export, guest sync, and search history."""

from __future__ import annotations

import csv
import io
import json
import logging
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from app.db.connections import app_db, dict_db
from app.models.schemas import (
    FavoriteItem,
    FavoritesListResponse,
    HistoryItem,
    SyncGuestRequest,
    SyncGuestResponse,
    TopicItem,
)
from app.providers.base import normalize_headword

logger = logging.getLogger(__name__)


class FavoritesService:
    """Manages persistent saved words, topics/tags, exports, guest merge, and search history."""

    def __init__(
        self,
        *,
        app_db_path: Path | None = None,
        dict_db_path: Path | None = None,
    ) -> None:
        self.app_db_path = app_db_path
        self.dict_db_path = dict_db_path

    # ------------------------------------------------------------------
    # Dictionary Quick-Snapshot Helper (reads verified local metadata)
    # ------------------------------------------------------------------

    def _lookup_snapshots(
        self, pairs: list[tuple[str, str]]
    ) -> dict[tuple[str, str], dict[str, str | None]]:
        if not pairs:
            return {}
        unique_norms = list({norm for norm, _ in pairs if norm})
        if not unique_norms:
            return {}
        result: dict[tuple[str, str], dict[str, str | None]] = {}
        try:
            with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
                placeholders = ",".join("?" for _ in unique_norms)
                entry_rows = conn.execute(
                    f"""
                    SELECT id, headword, headword_norm, language_pair
                    FROM entries
                    WHERE headword_norm IN ({placeholders})
                    """,
                    unique_norms,
                ).fetchall()
                if not entry_rows:
                    return {}

                by_key: dict[tuple[str, str], sqlite3.Row] = {}
                by_norm_fallback: dict[str, sqlite3.Row] = {}
                entry_ids: list[int] = []
                for er in entry_rows:
                    entry_ids.append(int(er["id"]))
                    by_key[(er["headword_norm"], er["language_pair"])] = er
                    if er["headword_norm"] not in by_norm_fallback or er["language_pair"] == "en-vi":
                        by_norm_fallback[er["headword_norm"]] = er

                id_placeholders = ",".join("?" for _ in entry_ids)

                # Primary POS & short meaning
                sense_map: dict[int, tuple[str | None, str | None, str | None]] = {}
                for sr in conn.execute(
                    f"""
                    SELECT entry_id, pos, meaning_vi, definition_en
                    FROM senses
                    WHERE entry_id IN ({id_placeholders})
                    ORDER BY entry_id,
                             CASE WHEN meaning_vi IS NOT NULL AND meaning_vi != '' THEN 0 ELSE 1 END,
                             sense_order ASC, id ASC
                    """,
                    entry_ids,
                ).fetchall():
                    eid = int(sr["entry_id"])
                    if eid not in sense_map:
                        sense_map[eid] = (sr["pos"], sr["meaning_vi"], sr["definition_en"])

                # Primary IPA
                ipa_map: dict[int, str] = {}
                for pr in conn.execute(
                    f"""
                    SELECT entry_id, accent, ipa
                    FROM pronunciations
                    WHERE entry_id IN ({id_placeholders})
                      AND ipa IS NOT NULL AND ipa != ''
                    ORDER BY entry_id,
                             CASE accent WHEN 'us' THEN 0 WHEN 'uk' THEN 1 ELSE 2 END, id ASC
                    """,
                    entry_ids,
                ).fetchall():
                    eid = int(pr["entry_id"])
                    if eid not in ipa_map:
                        ipa_map[eid] = pr["ipa"]

                # Primary verified CEFR
                cefr_map: dict[str, str] = {}
                for cr in conn.execute(
                    f"""
                    SELECT headword_norm, cefr_level
                    FROM cefr_levels
                    WHERE headword_norm IN ({placeholders})
                    ORDER BY CASE cefr_level
                        WHEN 'A1' THEN 1 WHEN 'A2' THEN 2 WHEN 'B1' THEN 3
                        WHEN 'B2' THEN 4 WHEN 'C1' THEN 5 WHEN 'C2' THEN 6 ELSE 7 END
                    """,
                    unique_norms,
                ).fetchall():
                    if cr["headword_norm"] not in cefr_map:
                        cefr_map[cr["headword_norm"]] = cr["cefr_level"]

                for norm, lang in pairs:
                    er = by_key.get((norm, lang))
                    if er is None and lang == "en-en":
                        er = by_key.get((norm, "en-vi"))
                    if er is None:
                        er = by_norm_fallback.get(norm)
                    if er is None:
                        continue
                    eid = int(er["id"])
                    pos, vi, en = sense_map.get(eid, (None, None, None))
                    meaning = (en or vi) if lang == "en-en" else (vi or en)
                    if meaning and len(meaning) > 140:
                        meaning = meaning[:139].rstrip(" ,;:-") + "…"
                    result[(norm, lang)] = {
                        "headword": er["headword"],
                        "pos": pos,
                        "ipa": ipa_map.get(eid),
                        "meaning": meaning,
                        "cefr": cefr_map.get(norm),
                    }
        except sqlite3.Error as exc:
            logger.debug("Snapshot lookup failed: %s", exc)
        return result

    # ------------------------------------------------------------------
    # Topics CRUD
    # ------------------------------------------------------------------

    def list_topics(self, user_id: str) -> list[TopicItem]:
        with app_db(db_path=self.app_db_path) as conn:
            rows = conn.execute(
                """
                SELECT t.id, t.name, t.color, t.created_at,
                       COUNT(m.favorite_id) AS item_count
                FROM favorite_topics t
                LEFT JOIN favorite_topic_map m ON m.topic_id = t.id
                WHERE t.user_id = ?
                GROUP BY t.id
                ORDER BY LOWER(t.name) ASC
                """,
                (user_id,),
            ).fetchall()
            return [
                TopicItem(
                    id=int(r["id"]),
                    name=r["name"],
                    color=r["color"] or "#2563EB",
                    count=int(r["item_count"]),
                    created_at=r["created_at"],
                )
                for r in rows
            ]

    def create_topic(
        self, user_id: str, name: str, color: str = "#2563EB"
    ) -> TopicItem:
        clean_name = " ".join(name.strip().split())
        if not clean_name:
            raise ValueError("Topic name cannot be empty")
        clean_color = (color or "#2563EB").strip() or "#2563EB"

        with app_db(db_path=self.app_db_path) as conn:
            row = conn.execute(
                """
                SELECT id, name, color, created_at
                FROM favorite_topics
                WHERE user_id = ? AND LOWER(name) = LOWER(?)
                LIMIT 1
                """,
                (user_id, clean_name),
            ).fetchone()
            if row:
                topic_id = int(row["id"])
                cnt = conn.execute(
                    "SELECT COUNT(*) AS c FROM favorite_topic_map WHERE topic_id = ?",
                    (topic_id,),
                ).fetchone()["c"]
                return TopicItem(
                    id=topic_id,
                    name=row["name"],
                    color=row["color"] or "#2563EB",
                    count=int(cnt),
                    created_at=row["created_at"],
                )

            cur = conn.execute(
                """
                INSERT INTO favorite_topics (user_id, name, color)
                VALUES (?, ?, ?)
                """,
                (user_id, clean_name, clean_color),
            )
            topic_id = int(cur.lastrowid)
            created = conn.execute(
                "SELECT id, name, color, created_at FROM favorite_topics WHERE id = ?",
                (topic_id,),
            ).fetchone()
            return TopicItem(
                id=int(created["id"]),
                name=created["name"],
                color=created["color"] or "#2563EB",
                count=0,
                created_at=created["created_at"],
            )

    def update_topic(
        self,
        user_id: str,
        topic_id: int,
        *,
        name: str | None = None,
        color: str | None = None,
    ) -> TopicItem | None:
        with app_db(db_path=self.app_db_path) as conn:
            row = conn.execute(
                "SELECT id, name, color, created_at FROM favorite_topics WHERE id = ? AND user_id = ?",
                (topic_id, user_id),
            ).fetchone()
            if not row:
                return None
            new_name = " ".join(name.strip().split()) if name is not None else row["name"]
            if not new_name:
                raise ValueError("Topic name cannot be empty")
            new_color = color.strip() if color is not None and color.strip() else row["color"]

            conn.execute(
                "UPDATE favorite_topics SET name = ?, color = ? WHERE id = ? AND user_id = ?",
                (new_name, new_color, topic_id, user_id),
            )
            cnt = conn.execute(
                "SELECT COUNT(*) AS c FROM favorite_topic_map WHERE topic_id = ?",
                (topic_id,),
            ).fetchone()["c"]
            return TopicItem(
                id=topic_id,
                name=new_name,
                color=new_color or "#2563EB",
                count=int(cnt),
                created_at=row["created_at"],
            )

    def delete_topic(self, user_id: str, topic_id: int) -> bool:
        with app_db(db_path=self.app_db_path) as conn:
            cur = conn.execute(
                "DELETE FROM favorite_topics WHERE id = ? AND user_id = ?",
                (topic_id, user_id),
            )
            return cur.rowcount > 0

    def _ensure_topic_ids(
        self, conn: sqlite3.Connection, user_id: str, topic_names: list[str]
    ) -> list[int]:
        ids: list[int] = []
        seen: set[str] = set()
        for raw in topic_names:
            clean = " ".join(str(raw).strip().split())
            if not clean or clean.lower() in seen:
                continue
            seen.add(clean.lower())
            row = conn.execute(
                "SELECT id FROM favorite_topics WHERE user_id = ? AND LOWER(name) = LOWER(?) LIMIT 1",
                (user_id, clean),
            ).fetchone()
            if row:
                ids.append(int(row["id"]))
            else:
                cur = conn.execute(
                    "INSERT INTO favorite_topics (user_id, name, color) VALUES (?, ?, '#2563EB')",
                    (user_id, clean),
                )
                ids.append(int(cur.lastrowid))
        return ids

    # ------------------------------------------------------------------
    # Favorites CRUD
    # ------------------------------------------------------------------

    def save_favorite(
        self,
        user_id: str,
        word: str,
        *,
        language_pair: str = "en-vi",
        topics: list[str] | None = None,
        personal_note: str = "",
        pos_snapshot: str | None = None,
        ipa_snapshot: str | None = None,
        meaning_snapshot: str | None = None,
        cefr_snapshot: str | None = None,
        merge_topics: bool = False,
    ) -> FavoriteItem:
        headword = " ".join(word.strip().split())
        norm = normalize_headword(headword)
        if not norm:
            raise ValueError("word cannot be empty")

        if not (pos_snapshot and ipa_snapshot and meaning_snapshot):
            snaps = self._lookup_snapshots([(norm, language_pair)])
            snap = snaps.get((norm, language_pair), {})
            if snap:
                headword = snap.get("headword") or headword
                pos_snapshot = pos_snapshot or snap.get("pos")
                ipa_snapshot = ipa_snapshot or snap.get("ipa")
                meaning_snapshot = meaning_snapshot or snap.get("meaning")
                cefr_snapshot = cefr_snapshot or snap.get("cefr")

        with app_db(db_path=self.app_db_path) as conn:
            existing = conn.execute(
                """
                SELECT id, personal_note, pos_snapshot, ipa_snapshot, meaning_snapshot, cefr_snapshot
                FROM favorites
                WHERE user_id = ? AND headword_norm = ? AND language_pair = ?
                LIMIT 1
                """,
                (user_id, norm, language_pair),
            ).fetchone()

            if existing:
                fav_id = int(existing["id"])
                final_note = (
                    personal_note
                    if (personal_note or not merge_topics)
                    else (existing["personal_note"] or "")
                )
                conn.execute(
                    """
                    UPDATE favorites
                    SET headword = ?,
                        pos_snapshot = COALESCE(?, pos_snapshot),
                        ipa_snapshot = COALESCE(?, ipa_snapshot),
                        meaning_snapshot = COALESCE(?, meaning_snapshot),
                        cefr_snapshot = COALESCE(?, cefr_snapshot),
                        personal_note = ?,
                        updated_at = datetime('now')
                    WHERE id = ?
                    """,
                    (
                        headword,
                        pos_snapshot,
                        ipa_snapshot,
                        meaning_snapshot,
                        cefr_snapshot,
                        final_note,
                        fav_id,
                    ),
                )
            else:
                cur = conn.execute(
                    """
                    INSERT INTO favorites (
                        user_id, headword, headword_norm, language_pair,
                        pos_snapshot, ipa_snapshot, meaning_snapshot, cefr_snapshot,
                        personal_note
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        user_id,
                        headword,
                        norm,
                        language_pair,
                        pos_snapshot,
                        ipa_snapshot,
                        meaning_snapshot,
                        cefr_snapshot,
                        personal_note,
                    ),
                )
                fav_id = int(cur.lastrowid)

            if topics is not None:
                topic_ids = self._ensure_topic_ids(conn, user_id, topics)
                if not merge_topics:
                    conn.execute(
                        "DELETE FROM favorite_topic_map WHERE favorite_id = ?",
                        (fav_id,),
                    )
                for tid in topic_ids:
                    conn.execute(
                        "INSERT OR IGNORE INTO favorite_topic_map (favorite_id, topic_id) VALUES (?, ?)",
                        (fav_id, tid),
                    )

            return self._load_favorite_by_id(conn, fav_id)

    def update_favorite(
        self,
        user_id: str,
        favorite_id: int,
        *,
        topics: list[str] | None = None,
        personal_note: str | None = None,
    ) -> FavoriteItem | None:
        with app_db(db_path=self.app_db_path) as conn:
            row = conn.execute(
                "SELECT id FROM favorites WHERE id = ? AND user_id = ?",
                (favorite_id, user_id),
            ).fetchone()
            if not row:
                return None

            if personal_note is not None:
                conn.execute(
                    "UPDATE favorites SET personal_note = ?, updated_at = datetime('now') WHERE id = ?",
                    (personal_note, favorite_id),
                )
            if topics is not None:
                topic_ids = self._ensure_topic_ids(conn, user_id, topics)
                conn.execute(
                    "DELETE FROM favorite_topic_map WHERE favorite_id = ?",
                    (favorite_id,),
                )
                for tid in topic_ids:
                    conn.execute(
                        "INSERT OR IGNORE INTO favorite_topic_map (favorite_id, topic_id) VALUES (?, ?)",
                        (favorite_id, tid),
                    )
                conn.execute(
                    "UPDATE favorites SET updated_at = datetime('now') WHERE id = ?",
                    (favorite_id,),
                )
            return self._load_favorite_by_id(conn, favorite_id)

    def delete_favorite(self, user_id: str, favorite_id: int) -> bool:
        with app_db(db_path=self.app_db_path) as conn:
            cur = conn.execute(
                "DELETE FROM favorites WHERE id = ? AND user_id = ?",
                (favorite_id, user_id),
            )
            return cur.rowcount > 0

    def delete_favorite_by_word(
        self, user_id: str, word: str, language_pair: str = "en-vi"
    ) -> bool:
        norm = normalize_headword(word)
        with app_db(db_path=self.app_db_path) as conn:
            cur = conn.execute(
                """
                DELETE FROM favorites
                WHERE user_id = ? AND headword_norm = ? AND language_pair = ?
                """,
                (user_id, norm, language_pair),
            )
            return cur.rowcount > 0

    def list_favorites(
        self,
        user_id: str,
        *,
        query: str | None = None,
        topic: str | None = None,
        limit: int = 200,
    ) -> FavoritesListResponse:
        limit = max(1, min(int(limit), 1000))
        with app_db(db_path=self.app_db_path) as conn:
            sql = """
                SELECT DISTINCT f.id, f.headword, f.headword_norm, f.language_pair,
                       f.pos_snapshot, f.ipa_snapshot, f.meaning_snapshot,
                       f.cefr_snapshot, f.personal_note, f.created_at, f.updated_at
                FROM favorites f
            """
            params: list[Any] = []
            clauses = ["f.user_id = ?"]
            params.append(user_id)

            if topic and topic.strip():
                t_val = topic.strip()
                sql += """
                    JOIN favorite_topic_map fm ON fm.favorite_id = f.id
                    JOIN favorite_topics ft ON ft.id = fm.topic_id
                """
                if t_val.isdigit():
                    clauses.append("(ft.id = ? OR LOWER(ft.name) = LOWER(?))")
                    params.extend([int(t_val), t_val])
                else:
                    clauses.append("LOWER(ft.name) = LOWER(?)")
                    params.append(t_val)

            if query and query.strip():
                like = f"%{query.strip().lower()}%"
                clauses.append(
                    """
                    (LOWER(f.headword) LIKE ?
                     OR LOWER(COALESCE(f.meaning_snapshot, '')) LIKE ?
                     OR LOWER(COALESCE(f.personal_note, '')) LIKE ?)
                    """
                )
                params.extend([like, like, like])

            sql += " WHERE " + " AND ".join(clauses)
            sql += " ORDER BY f.created_at DESC, f.id DESC LIMIT ?"
            params.append(limit)

            rows = conn.execute(sql, params).fetchall()
            items = self._hydrate_favorites(conn, rows)
            topics = self.list_topics(user_id)
            return FavoritesListResponse(items=items, total=len(items), topics=topics)

    def _load_favorite_by_id(
        self, conn: sqlite3.Connection, favorite_id: int
    ) -> FavoriteItem:
        row = conn.execute(
            """
            SELECT id, headword, headword_norm, language_pair,
                   pos_snapshot, ipa_snapshot, meaning_snapshot,
                   cefr_snapshot, personal_note, created_at, updated_at
            FROM favorites WHERE id = ?
            """,
            (favorite_id,),
        ).fetchone()
        return self._hydrate_favorites(conn, [row])[0]

    def _hydrate_favorites(
        self, conn: sqlite3.Connection, rows: list[sqlite3.Row]
    ) -> list[FavoriteItem]:
        if not rows:
            return []
        fav_ids = [int(r["id"]) for r in rows]
        placeholders = ",".join("?" for _ in fav_ids)
        topic_map: dict[int, list[TopicItem]] = {fid: [] for fid in fav_ids}

        t_rows = conn.execute(
            f"""
            SELECT m.favorite_id, t.id, t.name, t.color, t.created_at
            FROM favorite_topic_map m
            JOIN favorite_topics t ON t.id = m.topic_id
            WHERE m.favorite_id IN ({placeholders})
            ORDER BY LOWER(t.name) ASC
            """,
            fav_ids,
        ).fetchall()
        for tr in t_rows:
            topic_map[int(tr["favorite_id"])].append(
                TopicItem(
                    id=int(tr["id"]),
                    name=tr["name"],
                    color=tr["color"] or "#2563EB",
                    created_at=tr["created_at"],
                )
            )

        items: list[FavoriteItem] = []
        for r in rows:
            fid = int(r["id"])
            t_list = topic_map.get(fid, [])
            items.append(
                FavoriteItem(
                    id=fid,
                    headword=r["headword"],
                    word=r["headword"],
                    headword_norm=r["headword_norm"],
                    language_pair=r["language_pair"],
                    pos_snapshot=r["pos_snapshot"],
                    ipa_snapshot=r["ipa_snapshot"],
                    meaning_snapshot=r["meaning_snapshot"],
                    cefr_snapshot=r["cefr_snapshot"],
                    personal_note=r["personal_note"] or "",
                    topics=t_list,
                    topic_names=[t.name for t in t_list],
                    created_at=r["created_at"],
                    updated_at=r["updated_at"],
                )
            )
        return items

    # ------------------------------------------------------------------
    # Export CSV (UTF-8 BOM Excel-safe) & JSON
    # ------------------------------------------------------------------

    def export_favorites_csv(
        self, user_id: str, *, topic: str | None = None
    ) -> bytes:
        data = self.list_favorites(user_id, topic=topic, limit=1000)
        buf = io.StringIO()
        writer = csv.writer(buf)
        writer.writerow(
            [
                "Word",
                "Language Pair",
                "POS",
                "IPA",
                "CEFR",
                "Meaning",
                "Topics",
                "Personal Note",
                "Saved At",
            ]
        )
        for item in data.items:
            writer.writerow(
                [
                    item.headword,
                    item.language_pair,
                    item.pos_snapshot or "",
                    item.ipa_snapshot or "",
                    item.cefr_snapshot or "",
                    item.meaning_snapshot or "",
                    "; ".join(item.topic_names),
                    item.personal_note or "",
                    item.created_at,
                ]
            )
        # UTF-8 with BOM so Microsoft Excel displays Vietnamese diacritics cleanly
        return ("\ufeff" + buf.getvalue()).encode("utf-8")

    def export_favorites_json(
        self, user_id: str, *, topic: str | None = None
    ) -> str:
        data = self.list_favorites(user_id, topic=topic, limit=1000)
        payload = {
            "source": "LexiLibre",
            "exported_at": datetime.now(timezone.utc).isoformat(),
            "topic_filter": topic,
            "total": data.total,
            "items": [item.model_dump() for item in data.items],
        }
        return json.dumps(payload, ensure_ascii=False, indent=2)

    # ------------------------------------------------------------------
    # Guest Sync (Idempotent Merge on Login/Register)
    # ------------------------------------------------------------------

    def sync_guest(
        self, user_id: str, payload: SyncGuestRequest
    ) -> SyncGuestResponse:
        merged_topics = 0
        merged_favorites = 0
        merged_history = 0

        for topic_req in payload.topics:
            if topic_req.name.strip():
                self.create_topic(user_id, topic_req.name, topic_req.color)
                merged_topics += 1

        for fav in payload.favorites:
            if not fav.word:
                continue
            self.save_favorite(
                user_id,
                fav.word,
                language_pair=fav.language_pair or "en-vi",
                topics=fav.topics,
                personal_note=fav.personal_note or "",
                pos_snapshot=fav.pos_snapshot,
                ipa_snapshot=fav.ipa_snapshot,
                meaning_snapshot=fav.meaning_snapshot,
                cefr_snapshot=fav.cefr_snapshot,
                merge_topics=True,
            )
            merged_favorites += 1

        for hist in payload.history:
            if not hist.query:
                continue
            self.record_history(
                user_id,
                hist.query,
                language_pair=hist.language_pair or "en-vi",
                found=hist.found,
                increment=max(1, int(hist.lookup_count or 1)),
            )
            merged_history += 1

        with app_db(db_path=self.app_db_path) as conn:
            total_favs = int(
                conn.execute(
                    "SELECT COUNT(*) AS c FROM favorites WHERE user_id = ?", (user_id,)
                ).fetchone()["c"]
            )
            total_hist = int(
                conn.execute(
                    "SELECT COUNT(*) AS c FROM search_history WHERE user_id = ?",
                    (user_id,),
                ).fetchone()["c"]
            )

        return SyncGuestResponse(
            merged_favorites=merged_favorites,
            merged_history=merged_history,
            merged_topics=merged_topics,
            total_favorites=total_favs,
            total_history=total_hist,
        )

    # ------------------------------------------------------------------
    # Search History CRUD
    # ------------------------------------------------------------------

    def record_history(
        self,
        user_id: str,
        query: str,
        *,
        language_pair: str = "en-vi",
        found: bool = True,
        increment: int = 1,
    ) -> HistoryItem:
        clean_q = " ".join(query.strip().split())
        norm = normalize_headword(clean_q)
        if not norm:
            raise ValueError("query cannot be empty")

        with app_db(db_path=self.app_db_path) as conn:
            conn.execute(
                """
                INSERT INTO search_history (
                    user_id, query, headword_norm, language_pair, found, lookup_count, last_searched_at
                ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
                ON CONFLICT(user_id, headword_norm, language_pair) DO UPDATE SET
                    query = excluded.query,
                    found = excluded.found,
                    lookup_count = search_history.lookup_count + excluded.lookup_count,
                    last_searched_at = datetime('now')
                """,
                (user_id, clean_q, norm, language_pair, 1 if found else 0, increment),
            )
            row = conn.execute(
                """
                SELECT id, query, headword_norm, language_pair, found, lookup_count, last_searched_at
                FROM search_history
                WHERE user_id = ? AND headword_norm = ? AND language_pair = ?
                """,
                (user_id, norm, language_pair),
            ).fetchone()
            fav_exists = (
                conn.execute(
                    """
                    SELECT 1 FROM favorites
                    WHERE user_id = ? AND headword_norm = ? AND language_pair = ?
                    LIMIT 1
                    """,
                    (user_id, norm, language_pair),
                ).fetchone()
                is not None
            )

        snaps = self._lookup_snapshots([(norm, language_pair)])
        snap = snaps.get((norm, language_pair), {})
        return HistoryItem(
            id=int(row["id"]),
            query=row["query"],
            headword_norm=row["headword_norm"],
            language_pair=row["language_pair"],
            found=bool(row["found"]),
            lookup_count=int(row["lookup_count"]),
            last_searched_at=row["last_searched_at"],
            is_favorite=fav_exists,
            ipa_preview=snap.get("ipa"),
            pos_preview=snap.get("pos"),
            meaning_preview=snap.get("meaning"),
            cefr_preview=snap.get("cefr"),
        )

    def get_search_history(
        self,
        user_id: str,
        *,
        query: str | None = None,
        limit: int = 50,
    ) -> list[HistoryItem]:
        limit = max(1, min(int(limit), 500))
        with app_db(db_path=self.app_db_path) as conn:
            params: list[Any] = [user_id]
            where = "user_id = ?"
            if query and query.strip():
                like = f"%{query.strip().lower()}%"
                where += " AND (LOWER(query) LIKE ? OR headword_norm LIKE ?)"
                params.extend([like, like])
            params.append(limit)

            rows = conn.execute(
                f"""
                SELECT id, query, headword_norm, language_pair, found, lookup_count, last_searched_at
                FROM search_history
                WHERE {where}
                ORDER BY last_searched_at DESC, id DESC
                LIMIT ?
                """,
                params,
            ).fetchall()

            fav_rows = conn.execute(
                "SELECT headword_norm, language_pair FROM favorites WHERE user_id = ?",
                (user_id,),
            ).fetchall()
            fav_set = {(fr["headword_norm"], fr["language_pair"]) for fr in fav_rows}

        pairs = [(r["headword_norm"], r["language_pair"]) for r in rows]
        snaps = self._lookup_snapshots(pairs)

        items: list[HistoryItem] = []
        for r in rows:
            key = (r["headword_norm"], r["language_pair"])
            snap = snaps.get(key, {})
            items.append(
                HistoryItem(
                    id=int(r["id"]),
                    query=r["query"],
                    headword_norm=r["headword_norm"],
                    language_pair=r["language_pair"],
                    found=bool(r["found"]),
                    lookup_count=int(r["lookup_count"]),
                    last_searched_at=r["last_searched_at"],
                    is_favorite=key in fav_set,
                    ipa_preview=snap.get("ipa"),
                    pos_preview=snap.get("pos"),
                    meaning_preview=snap.get("meaning"),
                    cefr_preview=snap.get("cefr"),
                )
            )
        return items

    def delete_history(
        self,
        user_id: str,
        *,
        item_id: int | None = None,
        item_ids: list[int] | None = None,
    ) -> int:
        with app_db(db_path=self.app_db_path) as conn:
            if item_id is not None:
                cur = conn.execute(
                    "DELETE FROM search_history WHERE user_id = ? AND id = ?",
                    (user_id, item_id),
                )
                return cur.rowcount
            if item_ids:
                clean_ids = [int(i) for i in item_ids]
                placeholders = ",".join("?" for _ in clean_ids)
                cur = conn.execute(
                    f"DELETE FROM search_history WHERE user_id = ? AND id IN ({placeholders})",
                    (user_id, *clean_ids),
                )
                return cur.rowcount
            cur = conn.execute(
                "DELETE FROM search_history WHERE user_id = ?",
                (user_id,),
            )
            return cur.rowcount
