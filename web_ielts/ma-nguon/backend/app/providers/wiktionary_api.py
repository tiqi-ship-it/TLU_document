"""Rate-paced EN & VI Wiktionary fallback provider (1 req / 1.5s + 60s circuit breaker)."""

from __future__ import annotations

import html
import logging
import re
from pathlib import Path
from typing import Any
from urllib.parse import quote

from app.providers.base import BaseExternalProvider, canonical_pos, normalize_headword

logger = logging.getLogger(__name__)

_HTML_TAG_RE = re.compile(r"<[^>]+>")
_WIKI_TEMPLATE_RE = re.compile(r"\{\{[^{}]*\}\}")
_WIKI_LINK_PIPE_RE = re.compile(r"\[\[[^|\]]+\|([^\]]+)\]\]")
_WIKI_LINK_SIMPLE_RE = re.compile(r"\[\[([^\]]+)\]\]")
_WIKI_QUOTE_RE = re.compile(r"'{2,5}")
_WHITESPACE_RE = re.compile(r"\s+")

_VI_POS_HEADINGS = {
    "danh từ": "noun",
    "động từ": "verb",
    "ngoại động từ": "verb",
    "nội động từ": "verb",
    "tính từ": "adjective",
    "phó từ": "adverb",
    "trạng từ": "adverb",
    "giới từ": "preposition",
    "liên từ": "conjunction",
    "đại từ": "pronoun",
    "thán từ": "interjection",
    "thành ngữ": "idiom",
    "cụm động từ": "phrasal_verb",
}


def _strip_html(raw: str) -> str:
    text = _HTML_TAG_RE.sub(" ", raw or "")
    text = html.unescape(text)
    return _WHITESPACE_RE.sub(" ", text).strip()


def _clean_wikitext_line(line: str) -> str:
    cleaned = line
    for _ in range(3):
        cleaned = _WIKI_TEMPLATE_RE.sub("", cleaned)
    cleaned = _WIKI_LINK_PIPE_RE.sub(r"\1", cleaned)
    cleaned = _WIKI_LINK_SIMPLE_RE.sub(r"\1", cleaned)
    cleaned = _WIKI_QUOTE_RE.sub("", cleaned)
    cleaned = _strip_html(cleaned)
    return cleaned.strip(" ;:-")


class WiktionaryProvider(BaseExternalProvider):
    """Rate-paced fallback to EN Wiktionary REST API and VI Wiktionary Action API."""

    provider_name = "wiktionary_api"
    EN_REST_URL = "https://en.wiktionary.org/api/rest_v1/page/definition/{word}"
    VI_ACTION_URL = "https://vi.wiktionary.org/w/api.php"

    def __init__(self, db_path: Path | None = None) -> None:
        # Strict 1 req / 1.5s pacing and 60s circuit breaker on HTTP 429
        super().__init__(min_interval_sec=1.5, cooldown_sec=60.0, db_path=db_path)

    async def lookup_en(self, word: str) -> dict[str, Any] | None:
        norm = normalize_headword(word)
        if not norm:
            return None

        cache_key = f"wiktionary_en:{norm}"
        cached = self.cache.get(cache_key)
        if cached is not None:
            if cached["status"] == "hit" and isinstance(cached["payload"], dict):
                return cached["payload"]
            return None

        url = self.EN_REST_URL.format(word=quote(norm.replace(" ", "_"), safe=""))
        status, data = await self.request_json(url)
        if status == 404:
            self.cache.set(cache_key, "wiktionary_en", "not_found", None, ttl_days=7)
            return None
        if status != 200 or not isinstance(data, dict):
            return None

        en_blocks = data.get("en")
        if not isinstance(en_blocks, list) or not en_blocks:
            self.cache.set(cache_key, "wiktionary_en", "not_found", None, ttl_days=7)
            return None

        senses: list[dict[str, Any]] = []
        for block in en_blocks:
            if not isinstance(block, dict):
                continue
            pos = canonical_pos(block.get("partOfSpeech"))
            for defn in block.get("definitions") or []:
                if not isinstance(defn, dict):
                    continue
                def_text = _strip_html(str(defn.get("definition") or ""))
                if not def_text:
                    continue
                examples: list[dict[str, Any]] = []
                for ex in (defn.get("examples") or [])[:3]:
                    ex_text = _strip_html(str(ex))
                    if ex_text:
                        examples.append({"sentence_en": ex_text, "sentence_vi": None})
                senses.append(
                    {
                        "pos": pos,
                        "definition_en": def_text,
                        "meaning_vi": None,
                        "examples": examples,
                    }
                )

        if not senses:
            self.cache.set(cache_key, "wiktionary_en", "not_found", None, ttl_days=7)
            return None

        result = {
            "headword": word.strip(),
            "headword_norm": norm,
            "entry_type": "phrase" if " " in norm else "word",
            "source": "wiktionary_en",
            "pronunciations": [],
            "senses": senses[:30],
            "synonyms": [],
            "antonyms": [],
        }
        self.cache.set(cache_key, "wiktionary_en", "hit", result, ttl_days=None)
        return result

    async def lookup_vi(self, word: str) -> dict[str, Any] | None:
        norm = normalize_headword(word)
        if not norm:
            return None

        cache_key = f"wiktionary_vi:{norm}"
        cached = self.cache.get(cache_key)
        if cached is not None:
            if cached["status"] == "hit" and isinstance(cached["payload"], dict):
                return cached["payload"]
            return None

        status, data = await self.request_json(
            self.VI_ACTION_URL,
            params={
                "action": "parse",
                "page": norm,
                "prop": "wikitext",
                "format": "json",
                "redirects": "1",
            },
        )
        if status != 200 or not isinstance(data, dict):
            return None
        if "error" in data:
            self.cache.set(cache_key, "wiktionary_vi", "not_found", None, ttl_days=7)
            return None

        wikitext = ((data.get("parse") or {}).get("wikitext") or {}).get("*") or ""
        if not wikitext:
            self.cache.set(cache_key, "wiktionary_vi", "not_found", None, ttl_days=7)
            return None

        senses = self._parse_vi_wikitext(wikitext)
        if not senses:
            self.cache.set(cache_key, "wiktionary_vi", "not_found", None, ttl_days=7)
            return None

        result = {
            "headword": word.strip(),
            "headword_norm": norm,
            "entry_type": "phrase" if " " in norm else "word",
            "source": "wiktionary_vi",
            "pronunciations": [],
            "senses": senses[:20],
            "synonyms": [],
            "antonyms": [],
        }
        self.cache.set(cache_key, "wiktionary_vi", "hit", result, ttl_days=None)
        return result

    def _parse_vi_wikitext(self, wikitext: str) -> list[dict[str, Any]]:
        senses: list[dict[str, Any]] = []
        in_english_section = False
        current_pos = "noun"

        for raw_line in wikitext.splitlines():
            line = raw_line.strip()
            if line.startswith("==") and not line.startswith("==="):
                heading = line.strip("= ").lower()
                if "tiếng anh" in heading or "english" in heading:
                    in_english_section = True
                    continue
                if in_english_section:
                    break
                continue

            if not in_english_section:
                continue

            if line.startswith("==="):
                sub = line.strip("= ").lower()
                for vi_label, mapped_pos in _VI_POS_HEADINGS.items():
                    if vi_label in sub:
                        current_pos = mapped_pos
                        break
                continue

            if line.startswith("#") and not line.startswith(("#:", "#*", "##")):
                gloss = _clean_wikitext_line(line[1:])
                if gloss and len(gloss) >= 2:
                    senses.append(
                        {
                            "pos": current_pos,
                            "definition_en": None,
                            "meaning_vi": gloss,
                            "examples": [],
                        }
                    )

        return senses
