#!/usr/bin/env python3
"""Optional Tier-2 Kaikki.org Wiktionary (.jsonl.gz) Bulk Enricher for LexiLibre.

Streams Kaikki.org English or Vietnamese Wiktionary JSONL dumps (CC-BY-SA 4.0 / GFDL)
without loading them into memory. Enriches dictionary.db with register/domain tags,
usage notes, extra synonyms/antonyms, idioms/phrasal verbs, and Wikimedia Commons audio.
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import re
import sqlite3
import sys
from pathlib import Path
from typing import Any

import httpx

PROJECT_ROOT = Path(__file__).resolve().parents[1]
BACKEND_DIR = PROJECT_ROOT / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.config import settings  # noqa: E402
from app.db.connections import dict_db  # noqa: E402
from app.db.migrations import init_dictionary_db  # noqa: E402

KAIKKI_SOURCES: dict[str, dict[str, str]] = {
    "en": {
        "dataset_key": "kaikki_en_wiktionary",
        "display_name": "Kaikki.org English Wiktionary (JSONL)",
        "license": "CC-BY-SA 4.0 / GFDL",
        "url": "https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl.gz",
        "filename": "kaikki.org-dictionary-English.jsonl.gz",
        "language_pair": "en-vi",
    },
    "vi": {
        "dataset_key": "kaikki_vi_wiktionary",
        "display_name": "Kaikki.org Vietnamese Wiktionary (JSONL)",
        "license": "CC-BY-SA 4.0 / GFDL",
        "url": "https://kaikki.org/dictionary/Vietnamese/kaikki.org-dictionary-Vietnamese.jsonl.gz",
        "filename": "kaikki.org-dictionary-Vietnamese.jsonl.gz",
        "language_pair": "vi-en",
    },
}

POS_MAP: dict[str, str] = {
    "noun": "noun",
    "name": "noun",
    "verb": "verb",
    "adj": "adjective",
    "adjective": "adjective",
    "adv": "adverb",
    "adverb": "adverb",
    "pron": "pronoun",
    "pronoun": "pronoun",
    "prep": "preposition",
    "preposition": "preposition",
    "conj": "conjunction",
    "conjunction": "conjunction",
    "intj": "interjection",
    "interjection": "interjection",
    "det": "determiner",
    "determiner": "determiner",
    "article": "determiner",
    "phrase": "phrase",
    "prep_phrase": "phrase",
    "proverb": "idiom",
    "idiom": "idiom",
}

REGISTER_TAGS: dict[str, str] = {
    "formal": "formal",
    "informal": "informal",
    "colloquial": "informal",
    "slang": "slang",
    "vulgar": "slang",
    "archaic": "archaic",
    "obsolete": "archaic",
    "dated": "archaic",
    "literary": "literary",
    "poetic": "literary",
    "technical": "technical",
}

REGION_TAGS: dict[str, str] = {
    "uk": "UK",
    "british": "UK",
    "received-pronunciation": "UK",
    "us": "US",
    "american": "US",
    "general-american": "US",
    "australia": "AU",
    "australian": "AU",
}

WHITESPACE_RE = re.compile(r"\s+")


def normalize_headword(text: str) -> str:
    return WHITESPACE_RE.sub(" ", text.strip()).lower()


def classify_entry_type(headword_norm: str, pos: str, tags: set[str]) -> str:
    if "idiomatic" in tags or pos == "idiom":
        return "idiom"
    if " " in headword_norm:
        if pos == "verb":
            return "phrasal_verb"
        return "phrase"
    return "word"


def extract_register_and_region(tags: list[str] | None) -> tuple[str | None, str | None]:
    if not tags:
        return None, None
    register: str | None = None
    region: str | None = None
    for raw_tag in tags:
        lower = raw_tag.strip().lower()
        if register is None and lower in REGISTER_TAGS:
            register = REGISTER_TAGS[lower]
        if region is None and lower in REGION_TAGS:
            region = REGION_TAGS[lower]
    return register, region


def download_kaikki(url: str, dest: Path, force: bool = False) -> Path:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and dest.stat().st_size > 0 and not force:
        print(f"[CACHE] Using existing {dest} ({dest.stat().st_size / (1024*1024):.1f} MB)")
        return dest

    tmp_dest = dest.with_suffix(dest.suffix + ".part")
    headers = {"User-Agent": settings.WIKIMEDIA_USER_AGENT}
    print(f"[DOWNLOAD] {url} -> {dest}")
    with httpx.stream("GET", url, headers=headers, follow_redirects=True, timeout=60.0) as resp:
        resp.raise_for_status()
        with tmp_dest.open("wb") as fh:
            for chunk in resp.iter_bytes(chunk_size=1024 * 1024):
                fh.write(chunk)
    tmp_dest.replace(dest)
    return dest


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def ingest_kaikki_stream(
    conn: sqlite3.Connection,
    jsonl_gz_path: Path,
    lang: str,
    *,
    only_existing: bool = True,
    limit: int | None = None,
    batch_size: int = 2000,
) -> dict[str, int]:
    meta = KAIKKI_SOURCES[lang]
    source_tag = meta["dataset_key"]
    lang_pair = meta["language_pair"]

    existing_map: dict[str, int] = {
        row["headword_norm"]: int(row["id"])
        for row in conn.execute(
            "SELECT id, headword_norm FROM entries WHERE language_pair = ?",
            (lang_pair,),
        )
    }

    stats = {
        "lines_read": 0,
        "entries_created": 0,
        "entries_enriched": 0,
        "senses_added": 0,
        "pronunciations_added": 0,
        "relations_added": 0,
        "usage_notes_added": 0,
    }

    sense_batch: list[tuple[Any, ...]] = []
    pron_batch: list[tuple[Any, ...]] = []
    rel_batch: list[tuple[Any, ...]] = []
    note_batch: list[tuple[Any, ...]] = []

    def flush_batches() -> None:
        if sense_batch:
            conn.executemany(
                """
                INSERT INTO senses
                    (entry_id, pos, sense_order, definition_en, meaning_vi, register, region, domain, synset_id, source)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?)
                """,
                sense_batch,
            )
            stats["senses_added"] += len(sense_batch)
            sense_batch.clear()

        if pron_batch:
            conn.executemany(
                """
                INSERT OR IGNORE INTO pronunciations
                    (entry_id, accent, ipa, audio_url, audio_mime, audio_verified_at, source)
                VALUES (?, ?, ?, ?, ?, NULL, ?)
                """,
                pron_batch,
            )
            stats["pronunciations_added"] += len(pron_batch)
            pron_batch.clear()

        if rel_batch:
            conn.executemany(
                """
                INSERT OR IGNORE INTO relations
                    (entry_id, relation_type, target_word, target_pos, target_meaning_vi, target_definition_en, score, source)
                VALUES (?, ?, ?, ?, NULL, NULL, 1.0, ?)
                """,
                rel_batch,
            )
            stats["relations_added"] += len(rel_batch)
            rel_batch.clear()

        if note_batch:
            conn.executemany(
                """
                INSERT INTO usage_notes
                    (entry_id, note_type, title, content_en, content_vi, source)
                VALUES (?, ?, ?, ?, NULL, ?)
                """,
                note_batch,
            )
            stats["usage_notes_added"] += len(note_batch)
            note_batch.clear()

        conn.commit()

    opener = gzip.open if jsonl_gz_path.suffix == ".gz" else open
    with opener(jsonl_gz_path, "rt", encoding="utf-8", errors="replace") as fh:
        for line in fh:
            if limit is not None and stats["lines_read"] >= limit:
                break
            line = line.strip()
            if not line:
                continue
            stats["lines_read"] += 1
            try:
                obj = json.loads(line)
            except json.JSONDecodeError:
                continue

            word = (obj.get("word") or "").strip()
            if not word:
                continue
            norm = normalize_headword(word)
            if not norm or len(norm) > 120:
                continue

            pos_raw = str(obj.get("pos") or "").strip().lower()
            pos = POS_MAP.get(pos_raw, "phrase" if " " in norm else "other")

            entry_id = existing_map.get(norm)
            if entry_id is None:
                if only_existing:
                    continue
                all_tags: set[str] = set()
                for s in obj.get("senses") or []:
                    for t in s.get("tags") or []:
                        all_tags.add(str(t).lower())
                entry_type = classify_entry_type(norm, pos, all_tags)
                cur = conn.execute(
                    """
                    INSERT OR IGNORE INTO entries
                        (headword, headword_norm, language_pair, entry_type, word_count, primary_source, is_cached_ext)
                    VALUES (?, ?, ?, ?, ?, ?, 0)
                    """,
                    (word, norm, lang_pair, entry_type, len(norm.split()), source_tag),
                )
                if cur.lastrowid:
                    entry_id = int(cur.lastrowid)
                else:
                    row = conn.execute(
                        "SELECT id FROM entries WHERE headword_norm = ? AND language_pair = ?",
                        (norm, lang_pair),
                    ).fetchone()
                    if not row:
                        continue
                    entry_id = int(row["id"])
                existing_map[norm] = entry_id
                stats["entries_created"] += 1
            else:
                stats["entries_enriched"] += 1

            # Pronunciations (IPA + verified Wikimedia Commons URLs only)
            for sound in obj.get("sounds") or []:
                sound_tags = [str(t).lower() for t in (sound.get("tags") or [])]
                _, region = extract_register_and_region(sound_tags)
                accent = "uk" if region == "UK" else "us" if region == "US" else "general"
                ipa = (sound.get("ipa") or "").strip() or None
                ogg_url = (sound.get("ogg_url") or "").strip()
                audio_url = ogg_url if ogg_url.startswith("https://upload.wikimedia.org/") else None
                audio_mime = "audio/ogg" if audio_url else None
                if ipa or audio_url:
                    pron_batch.append((entry_id, accent, ipa, audio_url, audio_mime, source_tag))

            # Senses, register/region/domain, synonyms & antonyms
            for idx, sense in enumerate(obj.get("senses") or [], start=1):
                glosses = [g.strip() for g in (sense.get("glosses") or []) if isinstance(g, str) and g.strip()]
                tags = [str(t) for t in (sense.get("tags") or [])]
                topics = [str(t).strip().lower() for t in (sense.get("topics") or []) if isinstance(t, str)]
                register, region = extract_register_and_region(tags)
                domain = topics[0] if topics else None

                if glosses and (not only_existing or register or region or domain):
                    gloss_text = glosses[-1]
                    if lang == "en":
                        sense_batch.append(
                            (entry_id, pos, idx, gloss_text, None, register, region, domain, source_tag)
                        )
                    else:
                        sense_batch.append(
                            (entry_id, pos, idx, None, gloss_text, register, region, domain, source_tag)
                        )

                for syn in sense.get("synonyms") or []:
                    target = (syn.get("word") or "").strip() if isinstance(syn, dict) else ""
                    if target and normalize_headword(target) != norm:
                        rel_batch.append((entry_id, "synonym", target, pos, source_tag))

                for ant in sense.get("antonyms") or []:
                    target = (ant.get("word") or "").strip() if isinstance(ant, dict) else ""
                    if target and normalize_headword(target) != norm:
                        rel_batch.append((entry_id, "antonym", target, pos, source_tag))

            # Verified Wiktionary usage notes (only when present in source)
            usage_text = (obj.get("usage_notes") or "").strip()
            if usage_text:
                note_batch.append((entry_id, "grammar_note", "Usage note", usage_text[:1500], source_tag))

            if stats["lines_read"] % batch_size == 0:
                flush_batches()

    flush_batches()

    if stats["entries_created"] > 0:
        conn.execute("INSERT INTO entries_fts(entries_fts) VALUES('rebuild');")

    conn.execute(
        """
        INSERT OR REPLACE INTO dataset_versions
            (dataset_key, display_name, license, source_url, record_count, sha256)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            meta["dataset_key"],
            meta["display_name"],
            meta["license"],
            meta["url"],
            stats["entries_created"] + stats["entries_enriched"],
            sha256_file(jsonl_gz_path),
        ),
    )
    conn.commit()
    return stats


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Optional Tier-2 Kaikki.org Wiktionary JSONL.gz enricher for LexiLibre."
    )
    parser.add_argument("--lang", choices=["en", "vi"], default="en", help="Kaikki language dump.")
    parser.add_argument("--input", type=Path, default=None, help="Path to local .jsonl.gz or .jsonl file.")
    parser.add_argument("--download", action="store_true", help="Download the Kaikki dump into data/raw/.")
    parser.add_argument("--force", action="store_true", help="Re-download even if cached locally.")
    parser.add_argument("--db", type=Path, default=settings.DICT_DB_PATH, help="Target dictionary.db path.")
    parser.add_argument(
        "--include-new",
        action="store_true",
        help="Also insert new headwords not yet in dictionary.db (default enriches existing entries only).",
    )
    parser.add_argument("--limit", type=int, default=None, help="Optional max JSONL lines to process.")
    parser.add_argument("--batch-size", type=int, default=2000, help="SQLite commit batch size.")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    meta = KAIKKI_SOURCES[args.lang]
    input_path = args.input

    if input_path is None:
        default_path = settings.RAW_DATA_DIR / meta["filename"]
        if args.download or not default_path.exists():
            if not args.download:
                print(
                    f"[ERROR] File not found at {default_path}. Pass --download or --input <path>.",
                    file=sys.stderr,
                )
                return 1
            input_path = download_kaikki(meta["url"], default_path, force=args.force)
        else:
            input_path = default_path

    if not input_path.exists():
        print(f"[ERROR] Input file not found: {input_path}", file=sys.stderr)
        return 1

    with dict_db(readonly=False, db_path=args.db) as conn:
        init_dictionary_db(conn)
        stats = ingest_kaikki_stream(
            conn,
            input_path,
            args.lang,
            only_existing=not args.include_new,
            limit=args.limit,
            batch_size=args.batch_size,
        )

    print("[KAIKKI ENRICH COMPLETE]", json.dumps(stats, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
