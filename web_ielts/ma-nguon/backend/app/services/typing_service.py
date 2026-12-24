"""Typed-answer review ("Điền từ"): grade a Vietnamese meaning typed for an English word.

A Vietnamese meaning has several valid wordings, so an answer is compared with every
gloss of the card's own meaning AND of the dictionary senses that share its part of speech.
Differences that do not change the meaning (case, punctuation, "sự"/"một cách",
"hoà"/"hòa", "kĩ"/"kỹ") are ignored. Tone marks are meaningful and must be right.
"""

from __future__ import annotations

import re
import sqlite3
import unicodedata
from pathlib import Path
from typing import Any

from rapidfuzz import fuzz

from app.db.connections import dict_db
from app.providers.base import canonical_pos, normalize_headword
from app.services.dictionary_service import _generate_english_lemmas

_TONES = "\u0300\u0301\u0303\u0309\u0323"
_TONE_RE = re.compile(f"[{_TONES}]")
_INNER_PARENS_RE = re.compile(r"\([^()]*\)|\[[^\[\]]*\]")
_SPLIT_RE = re.compile(r"[,;/|\n.!?…]+|\bhoặc\b")
_NON_WORD_RE = re.compile(r"[^\w\s]|_")
_XREF_RE = re.compile(r"^\s*(?:như|xem)\s+([a-z][a-z' -]*?)\s*$", re.IGNORECASE)
_Y_SYLLABLE_RE = re.compile(r"^(h|k|l|m|s|t|v)y")

# Words that only mark grammar in a gloss: "sự chạy" ~ "chạy", "một cách cố ý" ~ "cố ý".
_LEADING_FILLERS = (
    "một cách", "có thể", "sự", "việc", "tính", "cái", "con", "chiếc",
    "những", "các", "có", "thì", "là",
)
_NEGATIONS = {"không", "chưa", "chẳng", "vô", "phi", "bất", "thiếu", "mất"}


def _canonical_syllable(syllable: str) -> str:
    """Put the tone after the letters so "hoà"/"hòa" match, and unify "kĩ"/"kỹ"."""
    decomposed = unicodedata.normalize("NFD", syllable)
    tones = "".join(_TONE_RE.findall(decomposed))
    letters = _TONE_RE.sub("", decomposed)
    if len(letters) == 2:
        letters = _Y_SYLLABLE_RE.sub(r"\1i", letters)
    return letters + tones


def normalize_answer(text: str) -> str:
    lowered = unicodedata.normalize("NFC", text).lower()
    words = _NON_WORD_RE.sub(" ", lowered).split()
    return " ".join(_canonical_syllable(w) for w in words)


_FILLERS = tuple(normalize_answer(f) for f in _LEADING_FILLERS)
_PERSON = normalize_answer("người")
_PASSIVE = normalize_answer("được")
_CAN = normalize_answer("có thể")
_NEGATION_KEYS = {normalize_answer(n) for n in _NEGATIONS}


def _core(norm: str) -> str:
    """Drop leading grammar words, always keeping at least one word."""
    can_be = norm.startswith(_CAN + " ")
    changed = True
    while changed:
        changed = False
        for filler in _FILLERS:
            if norm.startswith(filler + " "):
                norm = norm[len(filler) + 1 :]
                changed = True
    words = norm.split()
    # "người bảo mẫu" ~ "bảo mẫu", but "người lớn" is not "lớn"
    if len(words) >= 3 and words[0] == _PERSON:
        words = words[1:]
    # "có thể chịu đựng được" ~ "có thể chịu đựng"
    if can_be and len(words) >= 2 and words[-1] == _PASSIVE:
        words = words[:-1]
    return " ".join(words)


def _strip_marks(norm: str) -> str:
    decomposed = unicodedata.normalize("NFD", norm)
    plain = "".join(c for c in decomposed if not unicodedata.combining(c))
    return plain.replace("đ", "d")


def split_glosses(meaning: str) -> list[str]:
    """Split "từ bỏ; bỏ rơi (ai), ruồng bỏ" into its separate wordings."""
    text = meaning
    while True:
        stripped = _INNER_PARENS_RE.sub(" ", text)
        if stripped == text:
            break
        text = stripped
    text = re.sub(r"[()\[\]]", " ", text)
    out: list[str] = []
    for part in _SPLIT_RE.split(text):
        clean = " ".join(part.strip(" \"'“”‘’:-–—").split())
        if clean and normalize_answer(clean) and clean not in out:
            out.append(clean)
    return out


def _is_xref(meaning: str) -> str | None:
    match = _XREF_RE.match(meaning)
    return match.group(1) if match else None


def _adjective_bases(adverb: str) -> list[str]:
    if not adverb.endswith("ly") or len(adverb) < 5:
        return []
    stem = adverb[:-2]
    bases = [stem]
    if stem.endswith("i"):
        bases.append(stem[:-1] + "y")
    if stem.endswith("ical"):
        bases.append(stem[:-2])
    bases.extend([stem + "le", stem + "e"])
    return bases


class TypingService:
    def __init__(self, dict_db_path: Path | None = None) -> None:
        self.dict_db_path = dict_db_path

    @staticmethod
    def _senses(conn: sqlite3.Connection, word: str) -> list[tuple[str, str]]:
        rows = conn.execute(
            """
            SELECT s.pos, s.meaning_vi
            FROM entries e JOIN senses s ON s.entry_id = e.id
            WHERE e.headword_norm = ? AND e.language_pair IN ('en-vi', 'en-en')
            ORDER BY s.id ASC
            """,
            (word,),
        ).fetchall()
        return [(canonical_pos(r["pos"]), (r["meaning_vi"] or "").strip()) for r in rows]

    def _resolve(
        self, conn: sqlite3.Connection, word: str, pos: str | None, meaning: str
    ) -> dict[str, Any]:
        norm = normalize_headword(word)
        senses = self._senses(conn, norm)
        if not senses:
            for lemma in _generate_english_lemmas(norm):
                senses = self._senses(conn, lemma)
                if senses:
                    break

        known_pos = [p for p, _ in senses if p != "phrase"]
        card_pos = canonical_pos(pos) if pos else "phrase"
        if card_pos == "phrase" and known_pos and " " not in norm:
            card_pos = known_pos[0]

        own = [m for p, m in senses if m and not _is_xref(m) and p == card_pos]
        if not own:
            own = [m for _, m in senses if m and not _is_xref(m)]

        if not own:
            # "xem deliberate", or an adverb the dictionary only explains in English
            targets = [t for _, m in senses if m and (t := _is_xref(m))]
            if card_pos == "adverb":
                targets.extend(_adjective_bases(norm))
            for target in targets:
                base = [
                    (p, m)
                    for p, m in self._senses(conn, normalize_headword(target))
                    if m and not _is_xref(m)
                ]
                wanted = "adjective" if card_pos == "adverb" else card_pos
                own = [m for p, m in base if p == wanted] or [m for _, m in base]
                if own:
                    break

        card_meaning = meaning.strip()
        if _is_xref(card_meaning):
            card_meaning = ""
        glosses: list[str] = []
        for text in [card_meaning, *own]:
            for gloss in split_glosses(text):
                if gloss not in glosses:
                    glosses.append(gloss)
        display = card_meaning or "; ".join(dict.fromkeys(own[:2]))
        return {"pos": card_pos, "meaning": display, "glosses": glosses}

    def prepare(self, items: list[dict[str, Any]]) -> list[dict[str, Any]]:
        """Resolve part of speech and answer for each card before a session starts."""
        out: list[dict[str, Any]] = []
        with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
            for item in items:
                meaning = str(item.get("meaning") or "").strip()
                definition = str(item.get("definition_en") or "").strip()
                if definition and meaning == definition:
                    meaning = ""  # English fallback text is not a Vietnamese answer
                key = self._resolve(conn, str(item["word"]), item.get("pos"), meaning)
                out.append(
                    {
                        "pos": key["pos"],
                        "meaning_vi": key["meaning"],
                        "answerable": bool(key["glosses"]),
                    }
                )
        return out

    def check(self, *, word: str, pos: str | None, meaning: str, answer: str) -> dict[str, Any]:
        """Return verdict "correct", "close" (with a reason) or "wrong"."""
        with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
            key = self._resolve(conn, word, pos, meaning)
        return {**grade(answer, key["glosses"]), "meaning_vi": key["meaning"]}


def grade(answer: str, glosses: list[str]) -> dict[str, Any]:
    exact: dict[str, str] = {}
    for gloss in glosses:
        norm = normalize_answer(gloss)
        exact.setdefault(norm, gloss)
        exact.setdefault(_core(norm), gloss)

    def result(verdict: str, reason: str | None = None, matched: str | None = None) -> dict[str, Any]:
        return {"verdict": verdict, "reason": reason, "matched": matched}

    parts = [n for p in split_glosses(answer) if (n := normalize_answer(p))]
    if not parts:
        return result("wrong")
    hits = [exact.get(p) or exact.get(_core(p)) for p in parts]
    if all(hits):
        return result("correct", matched=hits[0])
    if any(hits):
        return result("close", "extra", next(h for h in hits if h))

    typed = _core(normalize_answer(answer))
    plain = _strip_marks(typed)
    if any(_strip_marks(candidate) == plain for candidate in exact):
        return result("close", "marks")

    typed_words = typed.split()
    typed_negated = bool(_NEGATION_KEYS & set(typed_words))
    for candidate in exact:
        words = candidate.split()
        if bool(_NEGATION_KEYS & set(words)) != typed_negated:
            continue
        small, large = sorted((typed_words, words), key=len)
        contained = f" {' '.join(small)} " in f" {' '.join(large)} "
        if contained and len(small) >= 2 and len(small) * 2 >= len(large):
            return result("close", "partial")
        if len(typed) >= 5 and fuzz.ratio(typed, candidate) >= 85:
            return result("close", "spelling")
    return result("wrong")


typing_service = TypingService()
