#!/usr/bin/env python3
"""Reproducible Tier-1 Open-Source Dataset Ingestion Pipeline for LexiLibre.

Downloads all 10 verified open-source dictionary datasets into `data/raw/`,
parses and merges them into `data/dictionary.db.tmp` using fast batched transactions,
rebuilds FTS5 full-text indexes, runs integrity checks, and atomically swaps into
`data/dictionary.db` without ever touching `data/app_state.db`.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import html
import json
import os
import re
import sqlite3
import sys
import time
import zipfile
from collections import defaultdict
from pathlib import Path
from typing import Any

import httpx

PROJECT_ROOT = Path(__file__).resolve().parents[1]
BACKEND_DIR = PROJECT_ROOT / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.config import settings  # noqa: E402
from app.db.connections import dict_db  # noqa: E402
from app.db.migrations import ensure_databases, init_dictionary_db  # noqa: E402

DOWNLOAD_USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) LexiLibreVocab/1.0"
)

DATASET_FILES: list[dict[str, str]] = [
    {
        "dataset_key": "fvdp_anhviet109k",
        "filename": "anhviet109K.txt",
        "display_name": "Free Vietnamese Dictionary Project (EN-VI 109K)",
        "license": "GPL-2.0-or-later",
        "url": "https://raw.githubusercontent.com/yenthanh132/avdict-database-sqlite-converter/master/anhviet109K.txt",
    },
    {
        "dataset_key": "fvdp_vietanh",
        "filename": "vietanh.txt",
        "display_name": "Free Vietnamese Dictionary Project (VI-EN)",
        "license": "GPL-2.0-or-later",
        "url": "https://raw.githubusercontent.com/yenthanh132/avdict-database-sqlite-converter/master/vietanh.txt",
    },
    {
        "dataset_key": "oewn_2026_plus",
        "filename": "english-wordnet-2026-plus-json.zip",
        "display_name": "Open English WordNet 2026+ Edition",
        "license": "CC-BY 4.0 & Princeton WordNet License",
        "url": "https://github.com/globalwordnet/english-wordnet/releases/download/2026-edition/english-wordnet-2026-plus-json.zip",
    },
    {
        "dataset_key": "ipa_dict_us",
        "filename": "en_US.txt",
        "display_name": "open-dict-data/ipa-dict (US English)",
        "license": "MIT License",
        "url": "https://raw.githubusercontent.com/open-dict-data/ipa-dict/master/data/en_US.txt",
    },
    {
        "dataset_key": "ipa_dict_uk",
        "filename": "en_UK.txt",
        "display_name": "open-dict-data/ipa-dict (UK English)",
        "license": "MIT License",
        "url": "https://raw.githubusercontent.com/open-dict-data/ipa-dict/master/data/en_UK.txt",
    },
    {
        "dataset_key": "cefrj_v1.5",
        "filename": "cefrj-vocabulary-profile-1.5.csv",
        "display_name": "CEFR-J Vocabulary Profile v1.5 (TUFS Tono Lab)",
        "license": "Free for Research & Commercial Use with Attribution",
        "url": "https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/cefrj-vocabulary-profile-1.5.csv",
    },
    {
        "dataset_key": "octanove_c1c2_v1.0",
        "filename": "octanove-vocabulary-profile-c1c2-1.0.csv",
        "display_name": "Octanove Vocabulary Profile C1/C2 v1.0",
        "license": "CC-BY-SA 4.0",
        "url": "https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/octanove-vocabulary-profile-c1c2-1.0.csv",
    },
    {
        "dataset_key": "tatoeba_manythings_cc_by",
        "filename": "vie-eng.zip",
        "display_name": "Tatoeba / ManyThings EN-VI Bilingual Sentences",
        "license": "CC-BY 2.0 FR",
        "url": "https://www.manythings.org/anki/vie-eng.zip",
    },
    {
        "dataset_key": "hyperreality_british_spellings",
        "filename": "british_spellings.json",
        "display_name": "American-British English Translator (British Spellings)",
        "license": "MIT License",
        "url": "https://raw.githubusercontent.com/hyperreality/American-British-English-Translator/master/data/british_spellings.json",
    },
    {
        "dataset_key": "hyperreality_american_spellings",
        "filename": "american_spellings.json",
        "display_name": "American-British English Translator (American Spellings)",
        "license": "MIT License",
        "url": "https://raw.githubusercontent.com/hyperreality/American-British-English-Translator/master/data/american_spellings.json",
    },
    {
        "dataset_key": "hyperreality_different_meanings",
        "filename": "different_meanings.json",
        "display_name": "American-British English Translator (Different Meanings)",
        "license": "MIT License",
        "url": "https://raw.githubusercontent.com/hyperreality/American-British-English-Translator/master/data/different_meanings.json",
    },
    {
        "dataset_key": "hyperreality_british_only",
        "filename": "british_only.json",
        "display_name": "American-British English Translator (British Only)",
        "license": "MIT License",
        "url": "https://raw.githubusercontent.com/hyperreality/American-British-English-Translator/master/data/british_only.json",
    },
    {
        "dataset_key": "hyperreality_american_only",
        "filename": "american_only.json",
        "display_name": "American-British English Translator (American Only)",
        "license": "MIT License",
        "url": "https://raw.githubusercontent.com/hyperreality/American-British-English-Translator/master/data/american_only.json",
    },
    {
        "dataset_key": "baiango_idioms",
        "filename": "idioms.csv",
        "display_name": "English Idioms Dataset (baiango/english_idioms)",
        "license": "Unlicense (Public Domain)",
        "url": "https://raw.githubusercontent.com/baiango/english_idioms/main/idioms.csv",
    },
]

WHITESPACE_RE = re.compile(r"\s+")
FIRST_IPA_RE = re.compile(r"/([^/]+)/")
LEADING_PAREN_RE = re.compile(r"^\(([^()]{1,60})\)\s*(.*)$")
IDIOM_LINE_RE = re.compile(r'^"?\{(.+?)\}>>\{(.+?)\}"?$')
XEM_STUB_RE = re.compile(r"^\(xem\)\s+\S+(?:\s+\S+)?$", re.IGNORECASE)

ENTRY_TYPE_PRIORITY: dict[str, int] = {
    "word": 1,
    "phrase": 2,
    "collocation": 3,
    "phrasal_verb": 4,
    "idiom": 5,
}

CEFR_RANK_MAP: dict[str, int] = {
    "A1": 1000,
    "A2": 2000,
    "B1": 3000,
    "B2": 4000,
    "C1": 5000,
    "C2": 6000,
}

OEWN_POS_MAP: dict[str, str] = {
    "n": "noun",
    "v": "verb",
    "a": "adjective",
    "s": "adjective",
    "r": "adverb",
}

CEFR_POS_MAP: dict[str, str] = {
    "noun": "noun",
    "verb": "verb",
    "vern": "verb",
    "modal auxiliary": "verb",
    "be-verb": "verb",
    "do-verb": "verb",
    "have-verb": "verb",
    "adjective": "adjective",
    "adverb": "adverb",
    "pronoun": "pronoun",
    "preposition": "preposition",
    "infinitive-to": "preposition",
    "conjunction": "conjunction",
    "interjection": "interjection",
    "determiner": "determiner",
    "number": "number",
    "": "",
}

NON_VERB_AFTER_TO: set[str] = {
    "the", "a", "an", "my", "your", "his", "her", "its", "our", "their",
    "one's", "somebody's", "someone's", "this", "that", "these", "those",
    "all", "no", "some", "any", "every", "each", "much", "many", "such",
    "date", "death", "boot", "perfection", "pieces", "bits", "shreds",
    "scale", "order", "life", "light", "mind", "heart", "hand", "foot",
    "heel", "earth", "ground", "bed", "sleep", "work", "school", "town",
    "sea", "war", "rest", "ruin", "waste", "naught", "nothing", "zero",
    "day", "night", "morning", "end", "front", "back", "side", "left",
    "right", "top", "bottom", "whom", "which", "what", "be",
}

IDIOM_STOPWORDS: set[str] = {
    "a", "an", "the", "of", "to", "in", "on", "at", "by", "for", "with",
    "from", "up", "out", "off", "over", "under", "into", "onto", "as",
    "is", "be", "are", "was", "were", "been", "being", "have", "has", "had",
    "do", "does", "did", "not", "no", "or", "and", "but", "if", "so", "it",
    "its", "one", "ones", "one's", "someone", "somebody", "something",
    "someone's", "somebody's", "your", "yours", "my", "his", "her", "their",
    "our", "you", "me", "him", "them", "us", "we", "he", "she", "they",
    "this", "that", "these", "those", "all", "both", "each", "every", "some",
    "any", "than", "then", "too", "very", "just", "like", "about", "around",
    "through", "down", "back", "away", "there", "here", "what", "when",
    "where", "who", "how", "why", "can", "will", "would", "could", "should",
    "may", "might", "must", "don't", "doesn't", "won't", "can't", "never",
    "always", "own", "self", "other", "another", "more", "most", "much",
    "many", "few", "little", "new", "old", "good", "bad", "big", "small",
}

PHRASAL_PARTICLES: set[str] = {
    "about", "across", "after", "against", "along", "apart", "around", "aside",
    "away", "back", "by", "down", "for", "forth", "forward", "in", "into",
    "of", "off", "on", "onto", "out", "over", "round", "through", "to",
    "together", "under", "up", "upon", "with", "without",
}

FVDP_DOMAIN_MAP: list[tuple[tuple[str, ...], str]] = [
    (("tin học", "máy tính", "điện toán"), "computing"),
    (("tech", "kỹ thuật", "cơ khí", "điện tử", "điện học"), "technology"),
    (("econ", "kinh tế", "thương nghiệp", "tài chính", "kế toán", "ngân hàng"), "economics"),
    (("y học", "giải phẫu", "dược học", "bệnh lý"), "medicine"),
    (("thực vật",), "botany"),
    (("động vật",), "zoology"),
    (("sinh vật", "sinh học"), "biology"),
    (("hoá học", "hóa học"), "chemistry"),
    (("vật lý",), "physics"),
    (("toán học",), "mathematics"),
    (("quân sự",), "military"),
    (("hàng hải", "hàng không"), "nautical"),
    (("pháp lý", "luật"), "law"),
    (("thể dục", "thể thao", "bóng đá"), "sports"),
    (("âm nhạc",), "music"),
    (("ngôn ngữ học", "ngữ pháp"), "linguistics"),
    (("tôn giáo",), "religion"),
    (("sử học", "lịch sử"), "history"),
    (("kiến trúc", "xây dựng"), "architecture"),
    (("triết học",), "philosophy"),
    (("thiên văn",), "astronomy"),
    (("địa lý", "địa chất"), "geography"),
    (("nghệ thuật", "hội hoạ", "hội họa", "sân khấu", "điện ảnh"), "arts"),
    (("nông nghiệp",), "agriculture"),
    (("tâm lý",), "psychology"),
]


def normalize_headword(text: str) -> str:
    return WHITESPACE_RE.sub(" ", text.strip()).lower()


def clean_text(text: str) -> str:
    return WHITESPACE_RE.sub(" ", text.strip())


def compute_sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def download_datasets(raw_dir: Path, *, force: bool = False) -> dict[str, Path]:
    """Download all 14 files from the 10 verified Tier-1 datasets into raw_dir."""
    raw_dir.mkdir(parents=True, exist_ok=True)
    paths: dict[str, Path] = {}
    headers = {"User-Agent": DOWNLOAD_USER_AGENT}

    with httpx.Client(headers=headers, follow_redirects=True, timeout=60.0) as client:
        for item in DATASET_FILES:
            dest = raw_dir / item["filename"]
            paths[item["filename"]] = dest
            if dest.exists() and dest.stat().st_size > 0 and not force:
                continue
            print(f"[DOWNLOAD] {item['filename']} <- {item['url']}")
            tmp = dest.with_suffix(dest.suffix + ".part")
            with client.stream("GET", item["url"]) as resp:
                resp.raise_for_status()
                with tmp.open("wb") as fh:
                    for chunk in resp.iter_bytes(chunk_size=1024 * 1024):
                        fh.write(chunk)
            tmp.replace(dest)
            print(f"  saved {dest.stat().st_size:,} bytes")

    return paths


def parse_fvdp_pos(raw_pos: str) -> tuple[str, str | None, str | None]:
    """Map Vietnamese FVDP `* ...` POS line to canonical POS + optional register/region."""
    s = clean_text(raw_pos)
    low = s.lower()

    register: str | None = None
    region: str | None = None
    if "từ lóng" in low or "tiếng lóng" in low:
        register = "slang"
    elif "thông tục" in low:
        register = "informal"
    elif "trang trọng" in low:
        register = "formal"
    elif "từ cổ" in low or "nghĩa cổ" in low:
        register = "archaic"

    if "từ mỹ" in low or "nghĩa mỹ" in low:
        region = "US"
    elif "từ anh" in low or "nghĩa anh" in low:
        region = "UK"

    # Strip leading parenthetical notes like "(bất qui tắc) danh từ số nhiều"
    core = re.sub(r"^\([^)]*\)\s*", "", low).strip()

    if core.startswith(("ngoại động từ", "nội động từ", "động từ")):
        pos = "verb"
    elif core.startswith("danh từ"):
        pos = "noun"
    elif core.startswith("tính từ"):
        pos = "adjective"
    elif core.startswith(("phó từ", "trạng từ")):
        pos = "adverb"
    elif core.startswith("đại từ"):
        pos = "pronoun"
    elif core.startswith("giới từ"):
        pos = "preposition"
    elif core.startswith("liên từ"):
        pos = "conjunction"
    elif core.startswith("thán từ"):
        pos = "interjection"
    elif core.startswith(("mạo từ", "từ hạn định", "định ngữ")):
        pos = "determiner"
    elif core.startswith("số từ"):
        pos = "number"
    elif "động từ" in core:
        pos = "verb"
    elif "danh từ" in core:
        pos = "noun"
    elif "tính từ" in core:
        pos = "adjective"
    elif "phó từ" in core or "trạng từ" in core:
        pos = "adverb"
    elif "giới từ" in core:
        pos = "preposition"
    elif "liên từ" in core:
        pos = "conjunction"
    elif "đại từ" in core:
        pos = "pronoun"
    elif "thán từ" in core:
        pos = "interjection"
    elif "mạo từ" in core:
        pos = "determiner"
    else:
        pos = "other"

    return pos, register, region


def parse_vietanh_pos(raw_pos: str) -> str:
    low = clean_text(raw_pos).lower()
    if low.startswith(("noun", "n.", "n ")):
        return "noun"
    if low in {"n", "noun"}:
        return "noun"
    if low.startswith(("verb", "vt", "vi", "v.")) or low == "v":
        return "verb"
    if low.startswith(("adj", "a.")) or low == "a":
        return "adjective"
    if low.startswith("adv"):
        return "adverb"
    if low.startswith("pron"):
        return "pronoun"
    if low.startswith("prep"):
        return "preposition"
    if low.startswith("conj"):
        return "conjunction"
    if low.startswith("interj") or low.startswith("int"):
        return "interjection"
    if low.startswith(("det", "art")):
        return "determiner"
    if low.startswith("num"):
        return "number"
    return "other"


def extract_fvdp_sense_meta(
    raw_gloss: str,
    default_register: str | None = None,
    default_region: str | None = None,
) -> tuple[str, str | None, str | None, str | None]:
    """Extract verified register, region, and domain tags from leading FVDP `(tag)` prefixes."""
    gloss = clean_text(raw_gloss)
    register = default_register
    region = default_region
    domain: str | None = None

    # Peel up to 2 leading metadata parentheses (e.g. "(từ Mỹ,nghĩa Mỹ) (thông tục) ...")
    for _ in range(2):
        m = LEADING_PAREN_RE.match(gloss)
        if not m:
            break
        tag_text = m.group(1).strip().lower()
        rest = m.group(2).strip()
        matched_meta = False

        if "từ lóng" in tag_text or "tiếng lóng" in tag_text:
            register = "slang"
            matched_meta = True
        elif "thông tục" in tag_text:
            register = "informal"
            matched_meta = True
        elif "trang trọng" in tag_text:
            register = "formal"
            matched_meta = True
        elif "từ cổ" in tag_text or "nghĩa cổ" in tag_text or "từ hiếm" in tag_text:
            register = "archaic"
            matched_meta = True
        elif "thơ ca" in tag_text or "văn chương" in tag_text or "văn học" in tag_text:
            register = "literary"
            matched_meta = True

        if "từ mỹ" in tag_text or "nghĩa mỹ" in tag_text:
            region = "US"
            matched_meta = True
        elif "từ anh" in tag_text or "nghĩa anh" in tag_text:
            region = "UK"
            matched_meta = True
        elif "từ úc" in tag_text or tag_text == "úc":
            region = "AU"
            matched_meta = True

        for keywords, dom in FVDP_DOMAIN_MAP:
            if any(k in tag_text for k in keywords):
                domain = dom
                if dom == "technology" and register is None:
                    register = "technical"
                matched_meta = True
                break

        if matched_meta and rest:
            gloss = rest
        else:
            break

    return gloss, register, region, domain


def classify_bang_expression(
    raw_expr: str,
    parent_norm: str,
    oewn_verbs: set[str],
) -> tuple[str, str, str, str]:
    """Normalize an FVDP `!expression` and classify it as phrasal_verb / idiom / common_expression.

    Returns (display_headword, headword_norm, entry_type, relation_type).
    """
    expr = clean_text(raw_expr)
    words = expr.split()

    # Strip infinitive 'to ' for verbal expressions (e.g. '!to give up' -> 'give up', '!to break the ice' -> 'break the ice')
    stripped_to = False
    if len(words) >= 2 and words[0].lower() == "to":
        second = words[1].lower().strip(".,;:'\"()")
        if second and second not in NON_VERB_AFTER_TO and (
            second == parent_norm or second in oewn_verbs
        ):
            expr = " ".join(words[1:])
            stripped_to = True
            words = expr.split()

    norm = normalize_headword(expr)
    w_low = [w.strip(".,;:'\"()").lower() for w in words]

    # Classify phrasal verb vs idiom vs common expression
    if (
        len(w_low) in (2, 3)
        and (stripped_to or w_low[0] in oewn_verbs)
        and w_low[-1] in PHRASAL_PARTICLES
        and all(not any(ch in tok for ch in "()") for tok in words)
    ):
        return expr, norm, "phrasal_verb", "phrasal_verb"

    if len(w_low) >= 3 or (stripped_to and len(w_low) >= 2):
        return expr, norm, "idiom", "idiom"

    return expr, norm, "phrase", "common_expression"


class EntryRegistry:
    """In-memory index of (headword_norm, language_pair) -> (entry_id, entry_type) for fast bulk merges."""

    def __init__(self, conn: sqlite3.Connection) -> None:
        self.conn = conn
        self.map: dict[tuple[str, str], tuple[int, str]] = {}
        self.next_id: int = 1
        self.pending_inserts: list[tuple[Any, ...]] = []
        self.pending_type_upgrades: dict[int, str] = {}

    def get_id(self, headword_norm: str, language_pair: str) -> int | None:
        rec = self.map.get((headword_norm, language_pair))
        return rec[0] if rec else None

    def get_or_create(
        self,
        headword: str,
        headword_norm: str,
        language_pair: str,
        entry_type: str,
        primary_source: str,
    ) -> int:
        key = (headword_norm, language_pair)
        existing = self.map.get(key)
        if existing is not None:
            entry_id, old_type = existing
            if ENTRY_TYPE_PRIORITY.get(entry_type, 0) > ENTRY_TYPE_PRIORITY.get(old_type, 0):
                self.map[key] = (entry_id, entry_type)
                self.pending_type_upgrades[entry_id] = entry_type
            return entry_id

        entry_id = self.next_id
        self.next_id += 1
        word_count = max(1, len(headword_norm.split()))
        self.map[key] = (entry_id, entry_type)
        self.pending_inserts.append(
            (entry_id, headword, headword_norm, language_pair, entry_type, word_count, primary_source)
        )
        return entry_id

    def flush(self) -> None:
        if self.pending_inserts:
            self.conn.executemany(
                """
                INSERT INTO entries
                    (id, headword, headword_norm, language_pair, entry_type, word_count, primary_source, is_cached_ext)
                VALUES (?, ?, ?, ?, ?, ?, ?, 0)
                """,
                self.pending_inserts,
            )
            self.pending_inserts.clear()
        if self.pending_type_upgrades:
            self.conn.executemany(
                "UPDATE entries SET entry_type = ? WHERE id = ?",
                [(etype, eid) for eid, etype in self.pending_type_upgrades.items()],
            )
            self.pending_type_upgrades.clear()


def load_oewn_data(zip_path: Path) -> tuple[dict[str, dict[str, Any]], dict[str, dict[str, Any]], set[str]]:
    """Read all OEWN 2026+ JSON synsets and entries from the zip archive once."""
    synsets: dict[str, dict[str, Any]] = {}
    entries: dict[str, dict[str, Any]] = {}
    oewn_verbs: set[str] = set()

    with zipfile.ZipFile(zip_path, "r") as zf:
        for name in zf.namelist():
            if not name.endswith(".json"):
                continue
            base = Path(name).name
            if base == "frames.json":
                continue
            data = json.loads(zf.read(name).decode("utf-8"))
            if base.startswith("entries-"):
                for lemma, pos_map in data.items():
                    if lemma in entries:
                        entries[lemma].update(pos_map)
                    else:
                        entries[lemma] = pos_map
                    if "v" in pos_map and " " not in lemma:
                        oewn_verbs.add(lemma.lower())
            elif base.startswith(("adj.", "adv.", "noun.", "verb.")):
                synsets.update(data)

    return synsets, entries, oewn_verbs


def ingest_fvdp_anhviet(
    conn: sqlite3.Connection,
    registry: EntryRegistry,
    file_path: Path,
    oewn_verbs: set[str],
) -> int:
    """Ingest FVDP anhviet109K.txt with full POS, register/region/domain, examples, and `!` sub-entries."""
    t0 = time.perf_counter()
    source = "fvdp_anhviet109k"

    pron_rows: list[tuple[Any, ...]] = []
    sense_rows: list[tuple[Any, ...]] = []
    example_rows: list[tuple[Any, ...]] = []
    relation_rows: list[tuple[Any, ...]] = []
    next_sense_id = 1

    # Track per-(entry_id, pos) sense order counters and first known POS per entry
    sense_order_map: dict[tuple[int, str], int] = defaultdict(int)
    entry_primary_pos: dict[int, str] = {}
    seen_examples: set[tuple[int, str]] = set()

    def add_sense(
        entry_id: int,
        pos: str,
        meaning_vi: str,
        register: str | None,
        region: str | None,
        domain: str | None,
    ) -> int:
        nonlocal next_sense_id
        sid = next_sense_id
        next_sense_id += 1
        sense_order_map[(entry_id, pos)] += 1
        sense_rows.append(
            (
                sid,
                entry_id,
                pos,
                sense_order_map[(entry_id, pos)],
                None,
                meaning_vi,
                register,
                region,
                domain,
                None,
                source,
            )
        )
        return sid

    def add_example(entry_id: int, sense_id: int | None, en: str, vi: str | None) -> None:
        key = (entry_id, en)
        if key in seen_examples:
            return
        seen_examples.add(key)
        example_rows.append((entry_id, sense_id, en, vi, source))

    entries_parsed = 0
    parent_id: int | None = None
    parent_norm = ""
    current_pos = "other"
    current_pos_reg: str | None = None
    current_pos_region: str | None = None
    current_sense_id: int | None = None

    # State for `!` idiom / phrasal verb sub-blocks
    bang_group: list[tuple[int, str, str, str]] = []  # (sub_entry_id, display, entry_type, rel_type)
    bang_has_senses = False
    bang_first_meaning_recorded: set[int] = set()
    bang_current_sense_ids: dict[int, int] = {}

    with file_path.open("r", encoding="utf-8-sig", errors="replace") as fh:
        for raw_line in fh:
            line = raw_line.strip()
            if not line:
                continue

            if line.startswith("@"):
                # Reset entry state
                bang_group.clear()
                bang_has_senses = False
                bang_first_meaning_recorded.clear()
                bang_current_sense_ids.clear()
                current_sense_id = None
                current_pos = "other"
                current_pos_reg = None
                current_pos_region = None

                body = line[1:].strip()
                if not body or body.lower().startswith("00-database"):
                    parent_id = None
                    parent_norm = ""
                    continue

                ipa_match = FIRST_IPA_RE.search(body)
                if ipa_match:
                    headword_raw = body[: ipa_match.start()].strip()
                    ipa_text = f"/{ipa_match.group(1).strip()}/"
                else:
                    headword_raw = body
                    ipa_text = None

                headword = clean_text(headword_raw)
                norm = normalize_headword(headword)
                if not norm or len(norm) > 160:
                    parent_id = None
                    parent_norm = ""
                    continue

                etype = "phrase" if " " in norm else "word"
                parent_id = registry.get_or_create(headword, norm, "en-vi", etype, source)
                parent_norm = norm
                entries_parsed += 1

                if ipa_text and len(ipa_text) <= 120:
                    pron_rows.append((parent_id, "general", ipa_text, None, None, None, "fvdp"))
                continue

            if parent_id is None:
                continue

            if line.startswith("*"):
                # Switches back to main parent entry POS
                bang_group.clear()
                bang_has_senses = False
                bang_current_sense_ids.clear()
                current_sense_id = None
                current_pos, current_pos_reg, current_pos_region = parse_fvdp_pos(line[1:])
                continue

            if line.startswith("!"):
                raw_expr = line[1:].strip()
                if not raw_expr:
                    continue
                if bang_has_senses:
                    bang_group.clear()
                    bang_has_senses = False
                    bang_current_sense_ids.clear()

                disp, sub_norm, sub_etype, rel_type = classify_bang_expression(
                    raw_expr, parent_norm, oewn_verbs
                )
                if not sub_norm or len(sub_norm) > 160 or sub_norm == parent_norm:
                    continue

                sub_id = registry.get_or_create(disp, sub_norm, "en-vi", sub_etype, source)
                bang_group.append((sub_id, disp, sub_etype, rel_type))
                continue

            if line.startswith("-"):
                raw_gloss = html.unescape(line[1:].strip())
                if not raw_gloss:
                    continue
                gloss, reg, region, domain = extract_fvdp_sense_meta(
                    raw_gloss,
                    default_register=current_pos_reg if not bang_group else None,
                    default_region=current_pos_region if not bang_group else None,
                )
                if not gloss:
                    continue

                if bang_group:
                    bang_has_senses = True
                    # Skip pure cross-reference stubs like "(xem) ice" on ! sub-entries
                    # so the real definition under the primary headword isn't polluted.
                    is_xem_stub = bool(XEM_STUB_RE.match(gloss))
                    for sub_id, disp, sub_etype, rel_type in bang_group:
                        sub_pos = "phrasal_verb" if sub_etype == "phrasal_verb" else "idiom" if sub_etype == "idiom" else "phrase"
                        if not is_xem_stub:
                            sid = add_sense(sub_id, sub_pos, gloss, reg, region, domain)
                            bang_current_sense_ids[sub_id] = sid
                        if sub_id not in bang_first_meaning_recorded:
                            bang_first_meaning_recorded.add(sub_id)
                            short_vi = None if is_xem_stub else gloss[:220]
                            relation_rows.append(
                                (parent_id, rel_type, disp, sub_pos, short_vi, None, 1.0, source)
                            )
                else:
                    pos = current_pos
                    if pos == "other":
                        if parent_id in entry_primary_pos:
                            pos = entry_primary_pos[parent_id]
                        elif " " in parent_norm:
                            pos = "phrase"
                    else:
                        entry_primary_pos.setdefault(parent_id, pos)
                    current_sense_id = add_sense(parent_id, pos, gloss, reg, region, domain)
                continue

            if line.startswith("="):
                body = html.unescape(line[1:].strip())
                if "+" in body:
                    en_part, vi_part = body.split("+", 1)
                    en_clean = clean_text(en_part)
                    vi_clean = clean_text(vi_part) or None
                else:
                    en_clean = clean_text(body)
                    vi_clean = None

                if not en_clean or len(en_clean) > 400:
                    continue

                if bang_group:
                    for sub_id, _, _, _ in bang_group:
                        add_example(sub_id, bang_current_sense_ids.get(sub_id), en_clean, vi_clean)
                else:
                    add_example(parent_id, current_sense_id, en_clean, vi_clean)

    # Flush entries first so foreign keys are satisfied
    registry.flush()

    conn.executemany(
        """
        INSERT OR IGNORE INTO pronunciations
            (entry_id, accent, ipa, audio_url, audio_mime, audio_verified_at, source)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        pron_rows,
    )
    conn.executemany(
        """
        INSERT INTO senses
            (id, entry_id, pos, sense_order, definition_en, meaning_vi, register, region, domain, synset_id, source)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        sense_rows,
    )
    conn.executemany(
        """
        INSERT OR IGNORE INTO examples
            (entry_id, sense_id, sentence_en, sentence_vi, source)
        VALUES (?, ?, ?, ?, ?)
        """,
        example_rows,
    )
    conn.executemany(
        """
        INSERT OR IGNORE INTO relations
            (entry_id, relation_type, target_word, target_pos, target_meaning_vi, target_definition_en, score, source)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        relation_rows,
    )
    conn.commit()

    elapsed = time.perf_counter() - t0
    print(
        f"[FVDP EN-VI] {entries_parsed:,} headwords, {len(sense_rows):,} senses, "
        f"{len(example_rows):,} examples, {len(relation_rows):,} idiom/phrasal links ({elapsed:.1f}s)"
    )
    return entries_parsed


def ingest_fvdp_vietanh(
    conn: sqlite3.Connection,
    registry: EntryRegistry,
    file_path: Path,
) -> int:
    """Ingest FVDP vietanh.txt into language_pair='vi-en'."""
    t0 = time.perf_counter()
    source = "fvdp_vietanh"

    sense_rows: list[tuple[Any, ...]] = []
    example_rows: list[tuple[Any, ...]] = []
    sense_order_map: dict[tuple[int, str], int] = defaultdict(int)
    seen_examples: set[tuple[int, str]] = set()

    row = conn.execute("SELECT COALESCE(MAX(id), 0) FROM senses").fetchone()
    next_sense_id = int(row[0]) + 1

    entries_parsed = 0
    current_id: int | None = None
    current_norm = ""
    current_pos = "other"
    current_sense_id: int | None = None

    with file_path.open("r", encoding="utf-8-sig", errors="replace") as fh:
        for raw_line in fh:
            line = raw_line.strip()
            if not line:
                continue

            if line.startswith("@"):
                body = line[1:].strip()
                if not body or body.lower().startswith("00-database"):
                    current_id = None
                    continue
                headword = clean_text(body)
                norm = normalize_headword(headword)
                if not norm or len(norm) > 160:
                    current_id = None
                    continue
                etype = "phrase" if " " in norm else "word"
                current_id = registry.get_or_create(headword, norm, "vi-en", etype, source)
                current_norm = norm
                current_pos = "other"
                current_sense_id = None
                entries_parsed += 1
                continue

            if current_id is None:
                continue

            if line.startswith("*"):
                current_pos = parse_vietanh_pos(line[1:])
                current_sense_id = None
                continue

            if line.startswith("-"):
                gloss_en = clean_text(line[1:])
                if not gloss_en:
                    continue
                pos = current_pos if current_pos != "other" else ("phrase" if " " in current_norm else "other")
                sid = next_sense_id
                next_sense_id += 1
                sense_order_map[(current_id, pos)] += 1
                sense_rows.append(
                    (
                        sid,
                        current_id,
                        pos,
                        sense_order_map[(current_id, pos)],
                        gloss_en,
                        None,
                        None,
                        None,
                        None,
                        None,
                        source,
                    )
                )
                current_sense_id = sid
                continue

            if line.startswith("="):
                body = line[1:].strip()
                if "+" not in body:
                    continue
                vi_part, en_part = body.split("+", 1)
                vi_clean = clean_text(vi_part)
                en_clean = clean_text(en_part)
                if not en_clean or len(en_clean) > 400:
                    continue
                key = (current_id, en_clean)
                if key not in seen_examples:
                    seen_examples.add(key)
                    example_rows.append((current_id, current_sense_id, en_clean, vi_clean or None, source))

    registry.flush()
    conn.executemany(
        """
        INSERT INTO senses
            (id, entry_id, pos, sense_order, definition_en, meaning_vi, register, region, domain, synset_id, source)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        sense_rows,
    )
    conn.executemany(
        """
        INSERT OR IGNORE INTO examples
            (entry_id, sense_id, sentence_en, sentence_vi, source)
        VALUES (?, ?, ?, ?, ?)
        """,
        example_rows,
    )
    conn.commit()

    elapsed = time.perf_counter() - t0
    print(
        f"[FVDP VI-EN] {entries_parsed:,} headwords, {len(sense_rows):,} senses, "
        f"{len(example_rows):,} examples ({elapsed:.1f}s)"
    )
    return entries_parsed


def ingest_oewn(
    conn: sqlite3.Connection,
    registry: EntryRegistry,
    synsets: dict[str, dict[str, Any]],
    entries: dict[str, dict[str, Any]],
) -> int:
    """Ingest OEWN 2026+ definitions, examples, synonyms, antonyms, word families, related & phrasal verbs."""
    t0 = time.perf_counter()
    source = "oewn_2026_plus"

    # Pass 1: Build sense_id -> (lemma, canonical_pos) map for exact derivation/antonym resolution
    sense_id_map: dict[str, tuple[str, str]] = {}
    for lemma, pos_map in entries.items():
        for pos_code, detail in pos_map.items():
            cpos = OEWN_POS_MAP.get(pos_code, "other")
            for s in detail.get("sense") or []:
                sid = s.get("id")
                if sid:
                    sense_id_map[sid] = (lemma, cpos)

    # Query existing max sense id & per-(entry, pos) order so OEWN appends cleanly after FVDP senses
    row = conn.execute("SELECT COALESCE(MAX(id), 0) FROM senses").fetchone()
    next_sense_id = int(row[0]) + 1
    sense_order_map: dict[tuple[int, str], int] = defaultdict(int)
    for r in conn.execute("SELECT entry_id, pos, MAX(sense_order) AS mx FROM senses GROUP BY entry_id, pos"):
        sense_order_map[(int(r[0]), str(r[1]))] = int(r[2])

    sense_rows: list[tuple[Any, ...]] = []
    example_rows: list[tuple[Any, ...]] = []
    relation_rows: list[tuple[Any, ...]] = []
    pron_rows: list[tuple[Any, ...]] = []
    phrasal_links_pending: list[tuple[str, str, str, str]] = []  # (root_norm, lemma, pos, first_def)

    processed_lemmas = 0

    for lemma, pos_map in entries.items():
        headword = clean_text(lemma)
        norm = normalize_headword(headword)
        if not norm or len(norm) > 160:
            continue

        is_multiword = " " in norm
        if is_multiword:
            etype = "phrasal_verb" if ("v" in pos_map and len(norm.split()) <= 4) else "phrase"
        else:
            etype = "word"

        entry_id = registry.get_or_create(headword, norm, "en-vi", etype, source)
        processed_lemmas += 1

        # Track per-entry relation caps so high-polysemy words stay high-signal & crisp
        syn_seen: set[str] = set()
        ant_seen: set[str] = set()
        fam_seen: set[str] = set()
        rel_seen: set[str] = set()
        first_verb_def: str | None = None

        for pos_code, detail in pos_map.items():
            cpos = OEWN_POS_MAP.get(pos_code, "other")
            sense_pos = "phrasal_verb" if (etype == "phrasal_verb" and cpos == "verb") else cpos

            # Optional general IPA from OEWN (complements ipa-dict uk/us)
            for pron in detail.get("pronunciation") or []:
                val = (pron.get("value") or "").strip() if isinstance(pron, dict) else ""
                if val:
                    ipa = val if (val.startswith("/") and val.endswith("/")) else f"/{val}/"
                    variety = str(pron.get("variety") or "").upper()
                    accent = "uk" if variety == "GB" else "us" if variety == "US" else "general"
                    pron_rows.append((entry_id, accent, ipa, None, None, None, source))

            for sense in detail.get("sense") or []:
                synset_id = sense.get("synset")
                if not synset_id or synset_id not in synsets:
                    continue
                syn = synsets[synset_id]

                defs = syn.get("definition") or []
                def_text = clean_text("; ".join(d for d in defs if isinstance(d, str) and d.strip()))
                if not def_text:
                    continue

                if cpos == "verb" and first_verb_def is None:
                    first_verb_def = def_text[:220]

                # Extract optional domain_topic from OEWN synset
                domain: str | None = None
                dom_topics = syn.get("domain_topic") or []
                if dom_topics and dom_topics[0] in synsets:
                    dom_members = synsets[dom_topics[0]].get("members") or []
                    if dom_members:
                        domain = clean_text(dom_members[0]).lower()

                sid = next_sense_id
                next_sense_id += 1
                sense_order_map[(entry_id, sense_pos)] += 1
                sense_rows.append(
                    (
                        sid,
                        entry_id,
                        sense_pos,
                        sense_order_map[(entry_id, sense_pos)],
                        def_text,
                        None,
                        None,
                        None,
                        domain,
                        synset_id,
                        source,
                    )
                )

                # Synset examples (handle both str and {"text": ..., "source": ...})
                for ex in syn.get("example") or []:
                    ex_text = ex.get("text", "") if isinstance(ex, dict) else ex if isinstance(ex, str) else ""
                    ex_clean = clean_text(ex_text)
                    if ex_clean and len(ex_clean) <= 400:
                        example_rows.append((entry_id, sid, ex_clean, None, source))

                # Sense-level example sentences (`sent`)
                for sent in sense.get("sent") or []:
                    if isinstance(sent, str):
                        ex_clean = clean_text(sent)
                        if ex_clean and len(ex_clean) <= 400:
                            example_rows.append((entry_id, sid, ex_clean, None, source))

                # Synonyms: sibling members of the same synset
                for member in syn.get("members") or []:
                    m_clean = clean_text(member)
                    m_norm = normalize_headword(m_clean)
                    if m_norm and m_norm != norm and m_norm not in syn_seen and len(syn_seen) < 25:
                        syn_seen.add(m_norm)
                        relation_rows.append(
                            (entry_id, "synonym", m_clean, sense_pos, None, None, 1.0, source)
                        )

                # Antonyms from sense.antonym
                for ant_sid in sense.get("antonym") or []:
                    target = sense_id_map.get(ant_sid)
                    if target:
                        t_word, t_pos = target
                        t_norm = normalize_headword(t_word)
                        if t_norm != norm and t_norm not in ant_seen and len(ant_seen) < 20:
                            ant_seen.add(t_norm)
                            relation_rows.append(
                                (entry_id, "antonym", t_word, t_pos, None, None, 1.0, source)
                            )

                # Word family from sense.derivation & sense.pertainym
                for deriv_sid in (sense.get("derivation") or []) + (sense.get("pertainym") or []):
                    target = sense_id_map.get(deriv_sid)
                    if target:
                        t_word, t_pos = target
                        t_norm = normalize_headword(t_word)
                        if t_norm != norm and t_norm not in fam_seen and len(fam_seen) < 25:
                            fam_seen.add(t_norm)
                            relation_rows.append(
                                (entry_id, "word_family", t_word, t_pos, None, None, 1.0, source)
                            )

                # Related words from synset.similar, synset.also, synset.hypernym
                for rel_key, rel_score in (("similar", 0.95), ("also", 0.90), ("hypernym", 0.80)):
                    for target_syn_id in syn.get(rel_key) or []:
                        if len(rel_seen) >= 20:
                            break
                        target_syn = synsets.get(target_syn_id)
                        if not target_syn:
                            continue
                        t_pos = OEWN_POS_MAP.get(target_syn.get("partOfSpeech", ""), cpos)
                        for m in (target_syn.get("members") or [])[:2]:
                            m_clean = clean_text(m)
                            m_norm = normalize_headword(m_clean)
                            if (
                                m_norm
                                and m_norm != norm
                                and m_norm not in syn_seen
                                and m_norm not in rel_seen
                                and len(rel_seen) < 20
                            ):
                                rel_seen.add(m_norm)
                                relation_rows.append(
                                    (entry_id, "related", m_clean, t_pos, None, None, rel_score, source)
                                )

        # Queue phrasal verb link to its root base verb (e.g. 'give' -> 'give up')
        if etype == "phrasal_verb" and first_verb_def:
            tokens = norm.split()
            if len(tokens) in (2, 3) and tokens[-1] in PHRASAL_PARTICLES:
                phrasal_links_pending.append((tokens[0], headword, "phrasal_verb", first_verb_def))

    registry.flush()

    # Attach phrasal verb relations to existing root verb entries
    for root_norm, pv_headword, pv_pos, pv_def in phrasal_links_pending:
        root_id = registry.get_id(root_norm, "en-vi")
        if root_id is not None:
            relation_rows.append(
                (root_id, "phrasal_verb", pv_headword, pv_pos, None, pv_def, 1.0, source)
            )

    conn.executemany(
        """
        INSERT OR IGNORE INTO pronunciations
            (entry_id, accent, ipa, audio_url, audio_mime, audio_verified_at, source)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        pron_rows,
    )
    conn.executemany(
        """
        INSERT INTO senses
            (id, entry_id, pos, sense_order, definition_en, meaning_vi, register, region, domain, synset_id, source)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        sense_rows,
    )
    conn.executemany(
        """
        INSERT OR IGNORE INTO examples
            (entry_id, sense_id, sentence_en, sentence_vi, source)
        VALUES (?, ?, ?, ?, ?)
        """,
        example_rows,
    )
    conn.executemany(
        """
        INSERT OR IGNORE INTO relations
            (entry_id, relation_type, target_word, target_pos, target_meaning_vi, target_definition_en, score, source)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        relation_rows,
    )
    conn.commit()

    elapsed = time.perf_counter() - t0
    print(
        f"[OEWN 2026+] {processed_lemmas:,} lemmas, {len(sense_rows):,} senses, "
        f"{len(example_rows):,} examples, {len(relation_rows):,} relations ({elapsed:.1f}s)"
    )
    return processed_lemmas


def ingest_idioms(
    conn: sqlite3.Connection,
    registry: EntryRegistry,
    file_path: Path,
) -> int:
    """Ingest baiango/english_idioms/idioms.csv into entries, senses, and content-word idiom relations."""
    t0 = time.perf_counter()
    source = "baiango_idioms"

    row = conn.execute("SELECT COALESCE(MAX(id), 0) FROM senses").fetchone()
    next_sense_id = int(row[0]) + 1

    sense_rows: list[tuple[Any, ...]] = []
    relation_rows: list[tuple[Any, ...]] = []
    idiom_count = 0

    with file_path.open("r", encoding="utf-8-sig", errors="replace") as fh:
        for raw_line in fh:
            line = raw_line.strip()
            if not line or ">>" not in line:
                continue
            m = IDIOM_LINE_RE.match(line)
            if m:
                idiom_raw, meaning_raw = m.group(1), m.group(2)
            else:
                left, right = line.split(">>", 1)
                idiom_raw = left.strip().strip('"').strip("{}")
                meaning_raw = right.strip().strip('"').strip("{}")

            idiom = clean_text(idiom_raw)
            meaning = clean_text(meaning_raw)
            norm = normalize_headword(idiom)
            if not norm or not meaning:
                continue

            entry_id = registry.get_or_create(idiom, norm, "en-vi", "idiom", source)
            sid = next_sense_id
            next_sense_id += 1
            sense_rows.append(
                (sid, entry_id, "idiom", 1, meaning, None, None, None, None, None, source)
            )
            idiom_count += 1

            # Link key content words in the idiom to this idiom
            seen_tokens: set[str] = set()
            for tok in re.findall(r"[a-zA-Z][a-zA-Z'-]*", norm):
                tok_clean = tok.strip("'-")
                if len(tok_clean) < 3 or tok_clean in IDIOM_STOPWORDS or tok_clean in seen_tokens:
                    continue
                seen_tokens.add(tok_clean)
                word_entry_id = registry.get_id(tok_clean, "en-vi")
                if word_entry_id is not None and word_entry_id != entry_id:
                    relation_rows.append(
                        (word_entry_id, "idiom", idiom, "idiom", None, meaning[:220], 1.0, source)
                    )

    registry.flush()
    conn.executemany(
        """
        INSERT INTO senses
            (id, entry_id, pos, sense_order, definition_en, meaning_vi, register, region, domain, synset_id, source)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        sense_rows,
    )
    conn.executemany(
        """
        INSERT OR IGNORE INTO relations
            (entry_id, relation_type, target_word, target_pos, target_meaning_vi, target_definition_en, score, source)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        relation_rows,
    )
    conn.commit()

    elapsed = time.perf_counter() - t0
    print(f"[IDIOMS] {idiom_count:,} idioms, {len(relation_rows):,} content-word links ({elapsed:.1f}s)")
    return idiom_count


def ingest_ipa_dict(
    conn: sqlite3.Connection,
    registry: EntryRegistry,
    file_path: Path,
    accent: str,
    source: str,
) -> int:
    """Ingest open-dict-data/ipa-dict (UK or US) attached to existing en-vi entries."""
    t0 = time.perf_counter()
    pron_rows: list[tuple[Any, ...]] = []
    matched_words = 0

    with file_path.open("r", encoding="utf-8-sig", errors="replace") as fh:
        for line in fh:
            line = line.strip()
            if not line or "\t" not in line:
                continue
            word_raw, ipa_raw = line.split("\t", 1)
            norm = normalize_headword(word_raw)
            entry_id = registry.get_id(norm, "en-vi")
            if entry_id is None:
                continue

            parts = [clean_text(p) for p in ipa_raw.split(",") if clean_text(p)]
            if not parts:
                continue
            matched_words += 1
            for ipa in parts:
                if not (ipa.startswith("/") and ipa.endswith("/")):
                    ipa = f"/{ipa.strip('/')}/"
                pron_rows.append((entry_id, accent, ipa, None, None, None, source))

    conn.executemany(
        """
        INSERT OR IGNORE INTO pronunciations
            (entry_id, accent, ipa, audio_url, audio_mime, audio_verified_at, source)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        pron_rows,
    )
    conn.commit()

    elapsed = time.perf_counter() - t0
    print(f"[IPA {accent.upper()}] {matched_words:,} matched words, {len(pron_rows):,} pronunciations ({elapsed:.1f}s)")
    return len(pron_rows)


def expand_cefr_variants(raw_headword: str) -> list[str]:
    """Expand slash-delimited CEFR headword variants like 'a.m./A.M./am/AM' cleanly."""
    variants: list[str] = []
    seen: set[str] = set()
    for part in raw_headword.split("/"):
        norm = normalize_headword(part)
        if norm and norm not in seen:
            seen.add(norm)
            variants.append(norm)
    return variants


def ingest_cefr_csv(
    conn: sqlite3.Connection,
    file_path: Path,
    source: str,
) -> tuple[int, dict[str, int]]:
    """Ingest verified CEFR-J v1.5 or Octanove C1/C2 CSV. NEVER guesses missing words."""
    rows: list[tuple[str, str, str, str]] = []
    best_rank: dict[str, int] = {}

    with file_path.open("r", encoding="utf-8-sig", errors="replace", newline="") as fh:
        reader = csv.DictReader(fh)
        for rec in reader:
            raw_hw = (rec.get("headword") or "").strip()
            raw_pos = (rec.get("pos") or "").strip().lower()
            cefr = (rec.get("CEFR") or "").strip().upper()
            if not raw_hw or cefr not in CEFR_RANK_MAP:
                continue
            pos = CEFR_POS_MAP.get(raw_pos, raw_pos)
            rank = CEFR_RANK_MAP[cefr]
            for variant in expand_cefr_variants(raw_hw):
                rows.append((variant, pos, cefr, source))
                if variant not in best_rank or rank < best_rank[variant]:
                    best_rank[variant] = rank

    conn.executemany(
        """
        INSERT OR IGNORE INTO cefr_levels (headword_norm, pos, cefr_level, source)
        VALUES (?, ?, ?, ?)
        """,
        rows,
    )
    conn.commit()
    print(f"[CEFR {source}] {len(rows):,} verified (headword, pos, level) records")
    return len(rows), best_rank


def ingest_tatoeba_corpus(conn: sqlite3.Connection, zip_path: Path) -> int:
    """Ingest ManyThings/Tatoeba vie-eng.zip (vie.txt) into bilingual_corpus."""
    t0 = time.perf_counter()
    rows: list[tuple[str, str, int, str]] = []
    seen_pairs: set[tuple[str, str]] = set()

    with zipfile.ZipFile(zip_path, "r") as zf:
        txt_name = "vie.txt" if "vie.txt" in zf.namelist() else next(
            n for n in zf.namelist() if n.endswith(".txt") and not n.startswith("_")
        )
        raw_text = zf.read(txt_name).decode("utf-8-sig", errors="replace")
        for line in raw_text.splitlines():
            parts = line.split("\t")
            if len(parts) < 2:
                continue
            en = clean_text(parts[0])
            vi = clean_text(parts[1])
            if not en or not vi:
                continue
            key = (en, vi)
            if key in seen_pairs:
                continue
            seen_pairs.add(key)
            rows.append((en, vi, len(en.split()), "tatoeba_manythings_cc_by"))

    conn.executemany(
        """
        INSERT INTO bilingual_corpus (sentence_en, sentence_vi, word_count, source)
        VALUES (?, ?, ?, ?)
        """,
        rows,
    )
    conn.commit()

    elapsed = time.perf_counter() - t0
    print(f"[TATOEBA] {len(rows):,} EN-VI bilingual sentence pairs ({elapsed:.1f}s)")
    return len(rows)


def _clean_multiline_note(val: Any) -> str | None:
    if not isinstance(val, str):
        return None
    # Collapse single soft-wrap newlines inside paragraphs while preserving blank-line breaks
    paragraphs = [clean_text(p) for p in re.split(r"\n\s*\n", val.strip()) if clean_text(p)]
    return " | ".join(paragraphs) if paragraphs else None


def ingest_uk_us_differences(conn: sqlite3.Connection, raw_dir: Path) -> dict[str, int]:
    """Ingest all 5 hyperreality UK/US translator JSONs symmetrically."""
    rows: list[tuple[str, str, str | None, str | None, str | None, str | None, str]] = []
    seen: set[tuple[str, str, str, str]] = set()
    counts: dict[str, int] = {}

    def add_row(
        headword_norm: str,
        diff_type: str,
        uk_term: str | None,
        us_term: str | None,
        uk_note: str | None,
        us_note: str | None,
    ) -> None:
        key = (headword_norm, diff_type, (uk_term or "").lower(), (us_term or "").lower())
        if not headword_norm or key in seen:
            return
        seen.add(key)
        rows.append((headword_norm, diff_type, uk_term, us_term, uk_note, us_note, "hyperreality_mit"))

    # 1 & 2. Symmetric spelling pairs from british_spellings.json and american_spellings.json
    brit_spell: dict[str, str] = json.loads(
        (raw_dir / "british_spellings.json").read_text(encoding="utf-8-sig")
    )
    counts["hyperreality_british_spellings"] = len(brit_spell)
    for uk_w, us_w in brit_spell.items():
        uk_c, us_c = clean_text(uk_w), clean_text(us_w)
        uk_n, us_n = normalize_headword(uk_c), normalize_headword(us_c)
        add_row(uk_n, "spelling", uk_c, us_c, "British English spelling", "American English spelling")
        add_row(us_n, "spelling", uk_c, us_c, "British English spelling", "American English spelling")

    amer_spell: dict[str, str] = json.loads(
        (raw_dir / "american_spellings.json").read_text(encoding="utf-8-sig")
    )
    counts["hyperreality_american_spellings"] = len(amer_spell)
    for us_w, uk_w in amer_spell.items():
        uk_c, us_c = clean_text(uk_w), clean_text(us_w)
        uk_n, us_n = normalize_headword(uk_c), normalize_headword(us_c)
        add_row(uk_n, "spelling", uk_c, us_c, "British English spelling", "American English spelling")
        add_row(us_n, "spelling", uk_c, us_c, "British English spelling", "American English spelling")

    # 3. Different meanings across UK & US (e.g. chips, flat, elevator, lift, biscuit)
    diff_meanings: dict[str, dict[str, str]] = json.loads(
        (raw_dir / "different_meanings.json").read_text(encoding="utf-8-sig")
    )
    counts["hyperreality_different_meanings"] = len(diff_meanings)
    for term, detail in diff_meanings.items():
        if not isinstance(detail, dict):
            continue
        term_c = clean_text(term)
        term_n = normalize_headword(term_c)
        uk_note = _clean_multiline_note(detail.get("British English"))
        us_note = _clean_multiline_note(detail.get("American English"))
        common_note = _clean_multiline_note(detail.get("Common"))
        if not uk_note and common_note:
            uk_note = f"Shared/General: {common_note}"
        if not us_note and common_note:
            us_note = f"Shared/General: {common_note}"
        add_row(term_n, "different_meaning", term_c, term_c, uk_note, us_note)

    # 4. British-only vocabulary
    brit_only: dict[str, str] = json.loads(
        (raw_dir / "british_only.json").read_text(encoding="utf-8-sig")
    )
    counts["hyperreality_british_only"] = len(brit_only)
    for term, desc in brit_only.items():
        term_c = clean_text(term)
        term_n = normalize_headword(term_c)
        add_row(term_n, "british_only", term_c, None, _clean_multiline_note(desc), None)

    # 5. American-only vocabulary
    amer_only: dict[str, str] = json.loads(
        (raw_dir / "american_only.json").read_text(encoding="utf-8-sig")
    )
    counts["hyperreality_american_only"] = len(amer_only)
    for term, desc in amer_only.items():
        term_c = clean_text(term)
        term_n = normalize_headword(term_c)
        add_row(term_n, "american_only", None, term_c, None, _clean_multiline_note(desc))

    conn.executemany(
        """
        INSERT OR IGNORE INTO uk_us_differences
            (headword_norm, diff_type, uk_term, us_term, uk_note, us_note, source)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        rows,
    )
    conn.commit()
    print(f"[UK/US] {len(rows):,} symmetric UK/US difference rows indexed")
    return counts


def safe_windows_replace(tmp_path: Path, target_path: Path) -> None:
    """Atomically swap tmp_path -> target_path on Windows, cleaning stale WAL/SHM sidecars."""
    for suffix in ("-wal", "-shm"):
        sidecar = Path(str(target_path) + suffix)
        if sidecar.exists():
            try:
                sidecar.unlink()
            except OSError:
                pass

    last_err: Exception | None = None
    for attempt in range(8):
        try:
            os.replace(str(tmp_path), str(target_path))
            return
        except PermissionError as exc:
            last_err = exc
            time.sleep(0.25 * (attempt + 1))

    raise RuntimeError(f"Failed to replace {target_path} with {tmp_path}: {last_err}")


def build_dictionary_db(raw_dir: Path, target_db: Path, *, force_download: bool = False) -> None:
    total_t0 = time.perf_counter()
    file_paths = download_datasets(raw_dir, force=force_download)

    target_db.parent.mkdir(parents=True, exist_ok=True)
    tmp_db = target_db.with_suffix(".db.tmp")
    for p in (tmp_db, Path(str(tmp_db) + "-wal"), Path(str(tmp_db) + "-shm")):
        p.unlink(missing_ok=True)

    print(f"[BUILD] Creating {tmp_db} ...")
    conn = sqlite3.connect(str(tmp_db), timeout=30.0)
    conn.row_factory = sqlite3.Row
    try:
        # Fast scratch-build pragmas (single-file journal_mode=OFF during fresh build)
        conn.execute("PRAGMA journal_mode = OFF;")
        conn.execute("PRAGMA synchronous = OFF;")
        conn.execute("PRAGMA foreign_keys = OFF;")
        conn.execute("PRAGMA temp_store = MEMORY;")
        conn.execute("PRAGMA cache_size = -128000;")

        init_dictionary_db(conn)
        registry = EntryRegistry(conn)

        # Preload OEWN once so FVDP `!` parser can identify real English verbs accurately
        print("[LOAD] Reading Open English WordNet 2026+ archive ...")
        oewn_synsets, oewn_entries, oewn_verbs = load_oewn_data(
            file_paths["english-wordnet-2026-plus-json.zip"]
        )
        print(f"  loaded {len(oewn_entries):,} OEWN lemmas and {len(oewn_synsets):,} synsets")

        record_counts: dict[str, int] = {}

        # 1. FVDP EN-VI
        record_counts["fvdp_anhviet109k"] = ingest_fvdp_anhviet(
            conn, registry, file_paths["anhviet109K.txt"], oewn_verbs
        )

        # 2. FVDP VI-EN
        record_counts["fvdp_vietanh"] = ingest_fvdp_vietanh(
            conn, registry, file_paths["vietanh.txt"]
        )

        # 3. OEWN 2026+
        record_counts["oewn_2026_plus"] = ingest_oewn(
            conn, registry, oewn_synsets, oewn_entries
        )

        # 4. English Idioms
        record_counts["baiango_idioms"] = ingest_idioms(
            conn, registry, file_paths["idioms.csv"]
        )

        # 5 & 6. ipa-dict US & UK (attached to all merged en-vi entries)
        record_counts["ipa_dict_us"] = ingest_ipa_dict(
            conn, registry, file_paths["en_US.txt"], "us", "ipa_dict_us"
        )
        record_counts["ipa_dict_uk"] = ingest_ipa_dict(
            conn, registry, file_paths["en_UK.txt"], "uk", "ipa_dict_uk"
        )

        # 7 & 8. Verified CEFR Levels (CEFR-J v1.5 + Octanove C1/C2)
        cefrj_cnt, cefrj_ranks = ingest_cefr_csv(
            conn, file_paths["cefrj-vocabulary-profile-1.5.csv"], "cefrj_v1.5"
        )
        octa_cnt, octa_ranks = ingest_cefr_csv(
            conn, file_paths["octanove-vocabulary-profile-c1c2-1.0.csv"], "octanove_c1c2_v1.0"
        )
        record_counts["cefrj_v1.5"] = cefrj_cnt
        record_counts["octanove_c1c2_v1.0"] = octa_cnt

        # Populate verified CEFR sort ranks on entries (strictly from CEFR-J / Octanove)
        merged_ranks = dict(octa_ranks)
        for hw, rk in cefrj_ranks.items():
            if hw not in merged_ranks or rk < merged_ranks[hw]:
                merged_ranks[hw] = rk
        rank_updates = [
            (rk, registry.get_id(hw, "en-vi"))
            for hw, rk in merged_ranks.items()
            if registry.get_id(hw, "en-vi") is not None
        ]
        conn.executemany("UPDATE entries SET frequency_rank = ? WHERE id = ?", rank_updates)
        conn.commit()

        # 9. Tatoeba / ManyThings Bilingual Corpus
        record_counts["tatoeba_manythings_cc_by"] = ingest_tatoeba_corpus(
            conn, file_paths["vie-eng.zip"]
        )

        # 10. Hyperreality UK vs US Differences (5 JSONs)
        ukus_counts = ingest_uk_us_differences(conn, raw_dir)
        record_counts.update(ukus_counts)

        # Record all dataset provenance & checksums into dataset_versions
        version_rows = []
        for meta in DATASET_FILES:
            fpath = file_paths[meta["filename"]]
            version_rows.append(
                (
                    meta["dataset_key"],
                    meta["display_name"],
                    meta["license"],
                    meta["url"],
                    record_counts.get(meta["dataset_key"], 0),
                    compute_sha256(fpath),
                )
            )
        conn.executemany(
            """
            INSERT OR REPLACE INTO dataset_versions
                (dataset_key, display_name, license, source_url, record_count, sha256)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            version_rows,
        )
        conn.commit()

        # Rebuild FTS5 indexes
        print("[FTS5] Rebuilding entries_fts and bilingual_corpus_fts ...")
        t_fts = time.perf_counter()
        conn.execute("INSERT INTO entries_fts(entries_fts) VALUES('rebuild');")
        conn.execute("INSERT INTO bilingual_corpus_fts(bilingual_corpus_fts) VALUES('rebuild');")
        conn.commit()
        print(f"  FTS5 rebuilt in {time.perf_counter() - t_fts:.1f}s")

        # Analyze & integrity check
        print("[VERIFY] Running ANALYZE and PRAGMA integrity_check ...")
        conn.execute("PRAGMA foreign_keys = ON;")
        conn.execute("PRAGMA journal_mode = DELETE;")
        conn.execute("PRAGMA synchronous = NORMAL;")
        conn.execute("ANALYZE;")
        conn.commit()

        integrity = conn.execute("PRAGMA integrity_check;").fetchone()[0]
        if str(integrity).lower() != "ok":
            raise RuntimeError(f"PRAGMA integrity_check failed: {integrity}")
        print(f"  PRAGMA integrity_check = {integrity}")
    finally:
        conn.close()

    # Atomic swap into final dictionary.db
    print(f"[SWAP] Atomically replacing {target_db} ...")
    safe_windows_replace(tmp_db, target_db)

    # Enable WAL mode cleanly on final dictionary.db & ensure app_state.db is initialized
    with dict_db(readonly=False, db_path=target_db) as final_conn:
        jm = final_conn.execute("PRAGMA journal_mode;").fetchone()[0]
        print(f"[FINAL] {target_db.name} ready ({target_db.stat().st_size / (1024*1024):.1f} MB, journal_mode={jm})")

    ensure_databases()
    print(f"[DONE] Total ingestion pipeline elapsed: {time.perf_counter() - total_t0:.1f}s")


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Download & ingest all 10 verified Tier-1 open datasets into LexiLibre dictionary.db."
    )
    parser.add_argument(
        "--raw-dir",
        type=Path,
        default=settings.RAW_DATA_DIR,
        help="Directory to cache downloaded raw datasets.",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=settings.DICT_DB_PATH,
        help="Target dictionary.db path.",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Force re-downloading raw datasets even if already cached.",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    build_dictionary_db(args.raw_dir, args.output, force_download=args.force)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
