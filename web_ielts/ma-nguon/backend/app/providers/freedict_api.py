"""Free Dictionary API fallback provider (text/IPA/senses ONLY — audio URLs intentionally skipped)."""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any
from urllib.parse import quote

from app.providers.base import BaseExternalProvider, canonical_pos, normalize_headword

logger = logging.getLogger(__name__)


class FreeDictProvider(BaseExternalProvider):
    """Fetches English text definitions, IPA, examples, and synonyms on local cache miss.

    CRITICAL INVARIANT: Live testing proved api.dictionaryapi.dev/media/*.mp3 URLs
    return HTTP 404. Therefore this provider NEVER stores audio URLs from FreeDict.
    """

    provider_name = "freedict_api"
    BASE_URL = "https://api.dictionaryapi.dev/api/v2/entries/en/{word}"

    def __init__(self, db_path: Path | None = None) -> None:
        super().__init__(min_interval_sec=0.2, cooldown_sec=60.0, db_path=db_path)

    async def lookup(self, word: str) -> dict[str, Any] | None:
        norm = normalize_headword(word)
        if not norm:
            return None

        cache_key = f"freedict:en:{norm}"
        cached = self.cache.get(cache_key)
        if cached is not None:
            if cached["status"] == "hit" and isinstance(cached["payload"], dict):
                return cached["payload"]
            return None

        url = self.BASE_URL.format(word=quote(norm, safe=""))
        status, data = await self.request_json(url)
        if status == 404:
            self.cache.set(cache_key, self.provider_name, "not_found", None, ttl_days=7)
            return None
        if status != 200 or not isinstance(data, list) or not data:
            return None

        parsed = self._parse_response(norm, data)
        if not parsed or not parsed.get("senses"):
            self.cache.set(cache_key, self.provider_name, "not_found", None, ttl_days=7)
            return None

        self.cache.set(cache_key, self.provider_name, "hit", parsed, ttl_days=None)
        return parsed

    def _parse_response(self, norm: str, data: list[dict[str, Any]]) -> dict[str, Any]:
        headword = norm
        ipas: list[dict[str, str]] = []
        seen_ipa: set[tuple[str, str]] = set()
        senses: list[dict[str, Any]] = []
        synonyms: list[str] = []
        antonyms: list[str] = []
        seen_syn: set[str] = set()
        seen_ant: set[str] = set()

        for entry in data:
            if not isinstance(entry, dict):
                continue
            if entry.get("word") and headword == norm:
                headword = str(entry["word"]).strip()

            # IPA text ONLY — explicitly discard broken api.dictionaryapi.dev/media/* audio URLs
            top_phonetic = entry.get("phonetic")
            if isinstance(top_phonetic, str) and top_phonetic.strip():
                key = ("general", top_phonetic.strip())
                if key not in seen_ipa:
                    seen_ipa.add(key)
                    ipas.append({"accent": "general", "ipa": top_phonetic.strip()})

            for ph in entry.get("phonetics") or []:
                if not isinstance(ph, dict):
                    continue
                ipa_text = (ph.get("text") or "").strip()
                if not ipa_text:
                    continue
                audio_hint = str(ph.get("audio") or "").lower()
                if "-uk." in audio_hint or "_uk." in audio_hint:
                    accent = "uk"
                elif "-us." in audio_hint or "_us." in audio_hint:
                    accent = "us"
                else:
                    accent = "general"
                key = (accent, ipa_text)
                if key not in seen_ipa:
                    seen_ipa.add(key)
                    ipas.append({"accent": accent, "ipa": ipa_text})

            for meaning in entry.get("meanings") or []:
                if not isinstance(meaning, dict):
                    continue
                pos = canonical_pos(meaning.get("partOfSpeech"))
                for s in meaning.get("synonyms") or []:
                    sw = normalize_headword(str(s))
                    if sw and sw != norm and sw not in seen_syn:
                        seen_syn.add(sw)
                        synonyms.append(str(s).strip())
                for a in meaning.get("antonyms") or []:
                    aw = normalize_headword(str(a))
                    if aw and aw != norm and aw not in seen_ant:
                        seen_ant.add(aw)
                        antonyms.append(str(a).strip())

                for defn in meaning.get("definitions") or []:
                    if not isinstance(defn, dict):
                        continue
                    def_text = (defn.get("definition") or "").strip()
                    if not def_text:
                        continue
                    ex_text = (defn.get("example") or "").strip()
                    examples = (
                        [{"sentence_en": ex_text, "sentence_vi": None}]
                        if ex_text
                        else []
                    )
                    senses.append(
                        {
                            "pos": pos,
                            "definition_en": def_text,
                            "meaning_vi": None,
                            "examples": examples,
                        }
                    )
                    for s in defn.get("synonyms") or []:
                        sw = normalize_headword(str(s))
                        if sw and sw != norm and sw not in seen_syn:
                            seen_syn.add(sw)
                            synonyms.append(str(s).strip())
                    for a in defn.get("antonyms") or []:
                        aw = normalize_headword(str(a))
                        if aw and aw != norm and aw not in seen_ant:
                            seen_ant.add(aw)
                            antonyms.append(str(a).strip())

        return {
            "headword": headword,
            "headword_norm": norm,
            "entry_type": "phrase" if " " in norm else "word",
            "source": self.provider_name,
            "pronunciations": ipas,
            "senses": senses,
            "synonyms": synonyms[:25],
            "antonyms": antonyms[:25],
        }
