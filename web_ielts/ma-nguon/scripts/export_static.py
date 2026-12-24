"""Xuất dữ liệu cho bản web tĩnh (GitHub Pages) từ data/dictionary.db.

Bản tĩnh không có máy chủ, nên mọi thứ backend vẫn trả lời được tính sẵn thành các tệp
JSON nén gzip. Trình duyệt chỉ tải đúng tệp nhỏ chứa từ đang tra.

    python scripts/export_static.py <thư-mục-đích>      # mặc định: frontend/web-data

Cần đã cài backend/requirements.txt và có data/dictionary.db (scripts/ingest_datasets.py).
Script chỉ đọc dictionary.db và không đọc app_state.db (tài khoản, từ đã lưu).
"""

from __future__ import annotations

import gzip
import json
import multiprocessing as mp
import os
import sqlite3
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
os.environ.setdefault("VOCAB_JWT_SECRET", "export-only")  # không tạo tệp bí mật khi xuất

from app.config import settings  # noqa: E402
from app.db.connections import dict_db  # noqa: E402
from app.providers.base import _POS_MAP  # noqa: E402
from app.providers.datamuse_api import _STOP_FOLLOWERS  # noqa: E402
from app.services.dictionary_service import (  # noqa: E402
    _CANONICAL_POS_ORDER,
    _IRREGULAR_LEMMAS,
    _TRAILING_PREPOSITIONS,
    _WOTD_POOL,
    DictionaryService,
)
from app.services.learning_service import CEFR_ORDER, LearningService  # noqa: E402

SHARD_SIZE = 200  # số mục từ mỗi tệp chi tiết
PREVIEW_SIZE = 1500  # số mục từ mỗi tệp nghĩa rút gọn (dùng cho ô gợi ý)
TYPES = ["word", "phrase", "phrasal_verb", "idiom"]
MAX_RELATIONS = 25
MAX_COLLOCATIONS = 20


def write(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    raw = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    path.write_bytes(gzip.compress(raw, 9, mtime=0))


def trim(row: list[Any]) -> list[Any]:
    while row and row[-1] is None:
        row.pop()
    return row


def clean(text: str | None) -> str | None:
    return (text or "").strip() or None


def preview(text: str | None, limit: int = 92) -> str | None:
    if not text:
        return None
    flat = " ".join(text.split())
    return flat if len(flat) <= limit else flat[: limit - 1].rstrip(" ,;:-") + "…"


def grouped(conn: sqlite3.Connection, sql: str, ids: list[int]) -> dict[int, list[sqlite3.Row]]:
    out: dict[int, list[sqlite3.Row]] = defaultdict(list)
    marks = ",".join("?" * len(ids))
    for row in conn.execute(sql.format(ids=marks), ids):
        out[int(row["entry_id"])].append(row)
    return out


def export_shard(job: tuple[str, str, int, list[int]]) -> list[list[Any]]:
    """Ghi một tệp chi tiết và trả về nghĩa rút gọn của từng mục."""
    out_dir, lang, number, ids = job
    english = lang == "en"
    service = DictionaryService()
    learning = LearningService()
    with dict_db(readonly=True) as conn:
        marks = ",".join("?" * len(ids))
        entries = {
            int(r["id"]): r
            for r in conn.execute(f"SELECT * FROM entries WHERE id IN ({marks})", ids)
        }
        prons = grouped(
            conn,
            "SELECT entry_id, accent, ipa, audio_url, audio_mime, source FROM pronunciations "
            "WHERE entry_id IN ({ids}) ORDER BY id",
            ids,
        )
        senses = grouped(
            conn, "SELECT * FROM senses WHERE entry_id IN ({ids}) ORDER BY id", ids
        )
        examples = grouped(
            conn,
            "SELECT entry_id, sense_id, sentence_en, sentence_vi, source FROM examples "
            "WHERE entry_id IN ({ids}) ORDER BY id",
            ids,
        )
        relations = grouped(
            conn,
            "SELECT * FROM relations WHERE entry_id IN ({ids}) "
            "ORDER BY relation_type, score DESC, id",
            ids,
        )
        cards = (
            learning._hydrate_entries_by_ids(conn, [entries[i] for i in ids]) if english else {}
        )

        shard: list[dict[str, Any]] = []
        previews: list[list[Any]] = []
        for eid in ids:
            entry = entries[eid]
            norm = entry["headword_norm"]
            rows = senses[eid]
            index_of = {int(r["id"]): i for i, r in enumerate(rows)}
            item: dict[str, Any] = {"o": entry["primary_source"]}

            if entry["is_cached_ext"]:
                item["ext"] = 1
            if prons[eid]:
                item["p"] = [
                    trim([p["accent"], clean(p["ipa"]), p["source"], clean(p["audio_url"]), clean(p["audio_mime"])])
                    for p in prons[eid]
                ]
            cefr = conn.execute(
                "SELECT cefr_level, pos, source FROM cefr_levels WHERE headword_norm = ?", (norm,)
            ).fetchall()
            if cefr:
                seen_cefr: dict[tuple[str, str], list[str]] = {}
                for c in sorted(cefr, key=lambda c: (c["cefr_level"], c["pos"] or "")):
                    seen_cefr.setdefault(
                        (c["cefr_level"], c["pos"] or ""),
                        [c["cefr_level"], c["pos"] or "", c["source"]],
                    )
                item["c"] = list(seen_cefr.values())
            if rows:
                item["s"] = [
                    trim([
                        r["pos"], r["sense_order"], clean(r["definition_en"]), clean(r["meaning_vi"]),
                        r["source"], r["register"], r["region"], r["domain"],
                    ])
                    for r in rows
                ]
            if examples[eid]:
                item["x"] = [
                    [
                        -1 if x["sense_id"] is None else index_of.get(int(x["sense_id"]), -2),
                        x["sentence_en"], x["sentence_vi"], x["source"],
                    ]
                    for x in examples[eid]
                ]
            has_bilingual = any(x["sentence_vi"] for x in examples[eid])
            if english and not has_bilingual:
                extra = service._search_bilingual_corpus(conn, norm, limit=3)
                if extra:
                    item["b"] = [[x.sentence_en, x.sentence_vi, x.source] for x in extra]

            rels: list[list[Any]] = []
            rel_sources: list[str] = []
            seen_rel: dict[str, set[str]] = defaultdict(set)
            count: dict[str, int] = defaultdict(int)
            for r in relations[eid]:
                kind, target = r["relation_type"], (r["target_word"] or "").strip()
                low = target.lower()
                if not target or low == norm or low in seen_rel[kind]:
                    continue
                seen_rel[kind].add(low)
                if r["source"] not in rel_sources:
                    rel_sources.append(r["source"])
                if count[kind] >= (MAX_COLLOCATIONS if kind == "collocation" else MAX_RELATIONS):
                    continue
                count[kind] += 1
                rels.append([
                    kind, target, r["target_pos"], r["target_meaning_vi"],
                    r["target_definition_en"], r["score"], r["source"],
                ])
            if rels:
                item["r"] = rels
                item["rs"] = rel_sources
            ukus = conn.execute(
                "SELECT diff_type, uk_term, us_term, uk_note, us_note, source "
                "FROM uk_us_differences WHERE headword_norm = ? ORDER BY id",
                (norm,),
            ).fetchall()
            if ukus:
                item["u"] = [list(u) for u in ukus]
            if eid in cards:
                card = cards[eid]
                item["k"] = [
                    card[key]
                    for key in (
                        "pos", "cefr", "ipa_uk", "ipa_us", "meaning_vi",
                        "definition_en", "example_en", "example_vi",
                    )
                ]
            shard.append(item)

            ordered = sorted(rows, key=lambda r: (0 if r["meaning_vi"] else 1, r["sense_order"], r["id"]))
            first = ordered[0] if ordered else None
            previews.append(
                trim([first["pos"], preview(first["meaning_vi"] or first["definition_en"])])
                if first
                else []
            )
    write(Path(out_dir) / lang / f"{number}.json.gz", shard)
    return previews


def export_dictionary(out: Path, pool: Any) -> None:
    with dict_db(readonly=True) as conn:
        for lang, pairs in (("en", "('en-vi','en-en')"), ("vi", "('vi-en')")):
            rows: dict[str, sqlite3.Row] = {}
            for r in conn.execute(
                f"SELECT id, headword, headword_norm, entry_type, frequency_rank FROM entries "
                f"WHERE language_pair IN {pairs} "
                "ORDER BY CASE language_pair WHEN 'en-vi' THEN 0 ELSE 1 END, id"
            ):
                rows.setdefault(r["headword_norm"], r)
            norms = sorted(rows)
            write(out / f"{lang}-index.json.gz", {
                "shard": SHARD_SIZE,
                "preview": PREVIEW_SIZE,
                "norms": "\n".join(norms),
                "types": "".join(str(TYPES.index(rows[n]["entry_type"])) for n in norms),
                "ranks": "".join(str((rows[n]["frequency_rank"] or 9000) // 1000) for n in norms),
                "heads": {i: rows[n]["headword"] for i, n in enumerate(norms) if rows[n]["headword"] != n},
            })
            ids = [int(rows[n]["id"]) for n in norms]
            jobs = [
                (str(out), lang, i // SHARD_SIZE, ids[i : i + SHARD_SIZE])
                for i in range(0, len(ids), SHARD_SIZE)
            ]
            previews: list[list[Any]] = []
            for chunk in pool.imap(export_shard, jobs, chunksize=8):
                previews.extend(chunk)
            for i in range(0, len(previews), PREVIEW_SIZE):
                write(out / f"{lang}-preview" / f"{i // PREVIEW_SIZE}.json.gz", previews[i : i + PREVIEW_SIZE])
            if lang == "en":
                extra: dict[str, list[list[Any]]] = defaultdict(list)
                for u in conn.execute(
                    "SELECT headword_norm, diff_type, uk_term, us_term, uk_note, us_note, source "
                    "FROM uk_us_differences ORDER BY id"
                ):
                    if u["headword_norm"] not in rows:
                        extra[u["headword_norm"]].append(list(u)[1:])
                write(out / "ukus-extra.json.gz", extra)
            print(f"{lang}: {len(norms)} mục từ, {len(jobs)} tệp")


def export_learning(out: Path) -> None:
    learning = LearningService()
    write(out / "overview.json.gz", learning.get_overview())
    write(out / "grammar.json.gz", learning.get_grammar_roadmap())
    write(out / "ipa.json.gz", learning.get_ipa_chart())
    topics = learning.list_topics()
    write(out / "topics.json.gz", topics)
    for topic in topics["topics"]:
        write(out / "topics" / f"{topic['slug']}.json.gz", learning.get_topic_detail(topic["slug"]))
    resources = learning.list_resources()
    write(out / "resources.json.gz", resources)
    for res in resources["items"]:
        write(out / "resources" / f"{res['slug']}.json.gz", learning.get_resource_detail(res["slug"]))
    for level in CEFR_ORDER:
        first = learning.get_cefr_vocab(level=level, lesson=1, lesson_size=24)
        words = list(first["words"])
        for lesson in range(2, first["total_lessons"] + 1):
            words += learning.get_cefr_vocab(level=level, lesson=lesson, lesson_size=24)["words"]
        assert len(words) == first["total_words"]
        write(out / "cefr" / f"{level}.json.gz", {"levels": first["levels"], "words": words})


def export_rules(out: Path) -> None:
    """Bảng quy tắc dùng chung với backend, để hai bản luôn tra giống nhau."""
    write(out / "rules.json.gz", {
        "pos_map": _POS_MAP,
        "pos_order": _CANONICAL_POS_ORDER,
        "irregular": _IRREGULAR_LEMMAS,
        "prepositions": sorted(_TRAILING_PREPOSITIONS),
        "stop_followers": sorted(_STOP_FOLLOWERS),
    })


def export_system(out: Path) -> None:
    service = DictionaryService()
    featured = service.get_featured().model_dump()
    # "Từ của ngày" đổi theo ngày nên trình duyệt tự chọn trong danh sách này
    module = sys.modules[DictionaryService.__module__]

    pool: list[dict[str, Any]] = []
    original = module.date
    size = len(_WOTD_POOL)

    class FixedDate(original):  # type: ignore[misc, valid-type]
        offset = 0

        @classmethod
        def today(cls) -> Any:
            return original.fromordinal(size * 1000 + cls.offset)

    module.date = FixedDate  # type: ignore[misc]
    try:
        for i in range(size):
            FixedDate.offset = i
            card = service.get_featured().model_dump()["word_of_the_day"]
            if card is None or card in pool:
                break
            pool.append(card)
    finally:
        module.date = original  # type: ignore[misc]
    write(out / "featured.json.gz", {
        "wotd": pool, "categories": featured["categories"], "quick_try": featured["quick_try"],
    })

    with dict_db(readonly=True) as conn:
        count = dict(conn.execute("SELECT language_pair, COUNT(*) FROM entries GROUP BY 1").fetchall())
        datasets = [
            dict(r)
            for r in conn.execute(
                "SELECT dataset_key, display_name, license, source_url, record_count, ingested_at "
                "FROM dataset_versions ORDER BY dataset_key"
            )
        ]
    vi_en = count.get("vi-en", 0)
    write(out / "health.json.gz", {
        "status": "ok",
        "dictionary_entries": sum(count.values()),
        "en_vi_entries": sum(count.values()) - vi_en,
        "vi_en_entries": vi_en,
        "fts_ok": True,
        "app_db_ok": True,
        "ai_enabled": False,
        "external_fallback_enabled": True,
        "unlimited_policy": "permanent_unlimited",
        "datasets": datasets,
    })


def main() -> None:
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "frontend" / "web-data"
    if not settings.DICT_DB_PATH.exists():
        sys.exit(f"Chưa có {settings.DICT_DB_PATH}. Chạy scripts/ingest_datasets.py trước.")
    if out.exists() and any(out.iterdir()):
        sys.exit(f"{out} đã có dữ liệu. Xoá hoặc chọn thư mục khác rồi chạy lại.")
    export_learning(out)
    export_system(out)
    export_rules(out)
    with mp.get_context("spawn").Pool() as pool:
        export_dictionary(out, pool)
    total = sum(f.stat().st_size for f in out.rglob("*") if f.is_file())
    print(f"Xong: {total / 1e6:.1f} MB tại {out}")


if __name__ == "__main__":
    main()
