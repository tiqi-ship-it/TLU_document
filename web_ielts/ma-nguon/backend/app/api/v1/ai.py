"""Optional non-blocking AI enhancement endpoints (disabled by default)."""

from __future__ import annotations

from fastapi import APIRouter

from app.config import settings
from app.models.schemas import AiEnhanceRequest, AiEnhanceResponse
from app.services import ai_enhancer_service

router = APIRouter(prefix="/ai", tags=["ai"])


@router.get("/status")
def get_ai_status() -> dict[str, object]:
    configured = ai_enhancer_service.is_configured()
    return {
        "enabled": configured,
        "model": settings.AI_MODEL if configured else None,
        "optional": True,
        "core_lookup_affected": False,
    }


@router.post("/enhance", response_model=AiEnhanceResponse)
async def enhance_word(payload: AiEnhanceRequest) -> AiEnhanceResponse:
    return await ai_enhancer_service.enhance(
        word=payload.word,
        lang=payload.lang,
        mode=payload.mode,
        context=payload.context,
    )
