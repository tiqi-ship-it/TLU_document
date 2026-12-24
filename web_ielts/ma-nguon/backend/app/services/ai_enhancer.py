"""Optional non-blocking AI vocabulary enhancement service.

STRICT ISOLATION:
- Core dictionary lookups NEVER call this service.
- Disabled by default (AI_ENHANCE_ENABLED=false or blank AI_API_KEY).
- NEVER fabricates IPA or overwrites verified dictionary facts.
- Always returns HTTP 200 with `{available: false, ...}` when disabled or unreachable.
"""

from __future__ import annotations

import asyncio
import json
import logging
import sqlite3
from pathlib import Path
from typing import Any

import httpx

from app.config import settings
from app.db.connections import dict_db
from app.models.schemas import AiEnhanceResponse
from app.providers.base import normalize_headword

logger = logging.getLogger(__name__)

_MODE_PROMPTS: dict[str, tuple[str, str]] = {
    "explain": (
        "Giải thích dễ hiểu & mẹo ghi nhớ",
        "Give a clear, concise learner-friendly explanation in Vietnamese and a practical memory tip/mnemonic grounded ONLY in the verified dictionary senses below.",
    ),
    "confusable": (
        "Phân biệt với các từ dễ nhầm lẫn",
        "Compare this word with 2-3 closely related or commonly confused English words, highlighting exact nuance and register differences in Vietnamese.",
    ),
    "examples": (
        "Ví dụ ngữ cảnh thực tế (AI mở rộng)",
        "Provide 3 natural, modern example sentences (everyday, workplace, academic) with Vietnamese translations demonstrating real usage of this word.",
    ),
    "usage": (
        "Cách dùng & ngữ cảnh giao tiếp",
        "Explain grammar patterns, formal vs informal contexts, and natural phrasing tips for Vietnamese learners in concise Vietnamese.",
    ),
    "collocations": (
        "Cụm từ thường đi kèm (Collocations)",
        "List 5-6 natural English collocations/patterns with Vietnamese glosses and short sample phrases.",
    ),
    "quiz": (
        "Câu hỏi luyện tập nhanh",
        "Create 2 short fill-in-the-blank practice questions with answers and brief Vietnamese explanations to reinforce retention.",
    ),
    "mistakes": (
        "Lỗi thường gặp của người Việt",
        "Highlight 2-3 common mistakes Vietnamese English learners make with this word (wrong preposition, literal translation, word form) and show the correct version.",
    ),
}


class AiEnhancerService:
    """Strictly optional, grounded AI study helper using OpenAI-compatible chat API."""

    def __init__(self, dict_db_path: Path | None = None) -> None:
        self.dict_db_path = dict_db_path

    def is_configured(self) -> bool:
        return bool(settings.AI_ENHANCE_ENABLED and settings.AI_API_KEY.strip())

    async def enhance(
        self,
        *,
        word: str,
        lang: str = "en-vi",
        mode: str = "explain",
        context: str | None = None,
    ) -> AiEnhanceResponse:
        clean_word = " ".join(word.strip().split())
        if not clean_word:
            return AiEnhanceResponse(
                available=False,
                ai_generated=False,
                word="",
                mode=mode,
                reason="word_empty",
                message="Vui lòng nhập từ cần phân tích.",
            )

        title, instruction = _MODE_PROMPTS.get(mode, _MODE_PROMPTS["explain"])

        if not self.is_configured():
            return AiEnhanceResponse(
                available=False,
                ai_generated=False,
                word=clean_word,
                mode=mode,
                title=title,
                reason="ai_not_configured",
                message=(
                    "Trợ lý AI mở rộng đang tắt (chưa cấu hình AI_ENHANCE_ENABLED / AI_API_KEY). "
                    "Tra cứu từ điển cốt lõi vẫn hoàn toàn miễn phí và không giới hạn."
                ),
            )

        grounding = self._load_verified_context(clean_word, lang)
        system_prompt = (
            "You are LexiLibre's optional English-Vietnamese vocabulary study assistant. "
            "RULES: Never invent IPA phonetics or contradict verified dictionary definitions. "
            "Keep answers concise, educational, and clearly structured for Vietnamese learners. "
            "Respond strictly as JSON with keys: "
            '{"summary": string, "bullets": string[], "examples": [{"en": string, "vi": string}]}.'
        )
        user_prompt = (
            f"Word/Phrase: {clean_word}\n"
            f"Language Pair: {lang}\n"
            f"Task ({mode}): {instruction}\n"
            f"Verified Local Dictionary Grounding:\n{grounding}\n"
        )
        if context:
            user_prompt += f"User Context: {context.strip()}\n"

        endpoint = settings.AI_BASE_URL.rstrip("/") + "/chat/completions"
        headers = {
            "Authorization": f"Bearer {settings.AI_API_KEY.strip()}",
            "Content-Type": "application/json",
        }
        body: dict[str, Any] = {
            "model": settings.AI_MODEL,
            "temperature": 0.3,
            "max_tokens": 550,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        }

        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                resp = await client.post(endpoint, headers=headers, json=body)
            if resp.status_code != 200:
                logger.warning("AI enhancer upstream status %s", resp.status_code)
                return self._unavailable_response(clean_word, mode, title)

            data = resp.json()
            raw_content = (
                ((data.get("choices") or [{}])[0].get("message") or {}).get("content")
                or ""
            ).strip()
            if not raw_content:
                return self._unavailable_response(clean_word, mode, title)

            parsed = self._parse_ai_json(raw_content)
            return AiEnhanceResponse(
                available=True,
                ai_generated=True,
                word=clean_word,
                mode=mode,
                title=title,
                content_md=parsed["summary"],
                bullets=parsed["bullets"],
                examples=parsed["examples"],
                model=settings.AI_MODEL,
            )
        except (httpx.HTTPError, asyncio.TimeoutError, ValueError, KeyError) as exc:
            logger.warning("AI enhancer request failed safely: %s", exc)
            return self._unavailable_response(clean_word, mode, title)

    def _unavailable_response(
        self, word: str, mode: str, title: str
    ) -> AiEnhanceResponse:
        return AiEnhanceResponse(
            available=False,
            ai_generated=False,
            word=word,
            mode=mode,
            title=title,
            reason="provider_unavailable",
            message=(
                "Không thể kết nối dịch vụ AI lúc này. "
                "Tra cứu từ điển chuẩn nội bộ vẫn hoạt động 100% bình thường."
            ),
        )

    def _parse_ai_json(self, raw: str) -> dict[str, Any]:
        cleaned = raw.strip()
        if cleaned.startswith("```"):
            lines = cleaned.splitlines()
            if len(lines) >= 2:
                cleaned = "\n".join(lines[1:-1] if lines[-1].startswith("```") else lines[1:])
        try:
            obj = json.loads(cleaned)
            if isinstance(obj, dict):
                summary = str(obj.get("summary") or "").strip()
                bullets = [
                    str(b).strip()
                    for b in (obj.get("bullets") or [])
                    if str(b).strip()
                ][:8]
                examples = []
                for ex in (obj.get("examples") or [])[:5]:
                    if isinstance(ex, dict) and ex.get("en"):
                        examples.append(
                            {
                                "en": str(ex.get("en", "")).strip(),
                                "vi": str(ex.get("vi", "")).strip(),
                            }
                        )
                return {"summary": summary or raw, "bullets": bullets, "examples": examples}
        except json.JSONDecodeError:
            pass
        return {"summary": raw, "bullets": [], "examples": []}

    def _load_verified_context(self, word: str, lang: str) -> str:
        norm = normalize_headword(word)
        lines: list[str] = []
        try:
            with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
                entry = conn.execute(
                    """
                    SELECT id, headword, entry_type
                    FROM entries
                    WHERE headword_norm = ?
                    ORDER BY CASE language_pair WHEN ? THEN 0 WHEN 'en-vi' THEN 1 ELSE 2 END
                    LIMIT 1
                    """,
                    (norm, lang),
                ).fetchone()
                if not entry:
                    return "(Not found in local dictionary yet)"
                eid = int(entry["id"])
                lines.append(f"Headword: {entry['headword']} ({entry['entry_type']})")
                senses = conn.execute(
                    """
                    SELECT pos, meaning_vi, definition_en
                    FROM senses WHERE entry_id = ?
                    ORDER BY sense_order ASC, id ASC LIMIT 8
                    """,
                    (eid,),
                ).fetchall()
                for s in senses:
                    parts = [f"[{s['pos']}]"]
                    if s["meaning_vi"]:
                        parts.append(f"VI: {s['meaning_vi']}")
                    if s["definition_en"]:
                        parts.append(f"EN: {s['definition_en']}")
                    lines.append(" ".join(parts))

                syns = conn.execute(
                    """
                    SELECT target_word FROM relations
                    WHERE entry_id = ? AND relation_type = 'synonym' LIMIT 8
                    """,
                    (eid,),
                ).fetchall()
                if syns:
                    lines.append("Synonyms: " + ", ".join(r["target_word"] for r in syns))
        except sqlite3.Error:
            return "(Local dictionary unavailable)"
        return "\n".join(lines) or "(No local senses)"
