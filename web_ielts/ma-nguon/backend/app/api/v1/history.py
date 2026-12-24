"""Authenticated user search history endpoints (single, multi-select, and clear-all delete)."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.api.v1.auth import get_current_user
from app.models.schemas import (
    HistoryCreateRequest,
    HistoryItem,
    HistoryListResponse,
    UserProfile,
)
from app.services import favorites_service

router = APIRouter(prefix="/history", tags=["history"])


@router.get("", response_model=HistoryListResponse)
def get_history(
    q: str | None = Query(default=None),
    limit: int = Query(default=50, ge=1, le=500),
    user: UserProfile = Depends(get_current_user),
) -> HistoryListResponse:
    items = favorites_service.get_search_history(user.id, query=q, limit=limit)
    return HistoryListResponse(items=items, total=len(items))


@router.post("", response_model=HistoryItem, status_code=status.HTTP_201_CREATED)
def add_history(
    payload: HistoryCreateRequest,
    user: UserProfile = Depends(get_current_user),
) -> HistoryItem:
    try:
        return favorites_service.record_history(
            user.id,
            payload.query,
            language_pair=payload.language_pair,
            found=payload.found,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.delete("")
def delete_history(
    id: int | None = Query(default=None, description="Delete a single history item by ID"),
    ids: str | None = Query(default=None, description="Comma-separated IDs for multi-select delete"),
    user: UserProfile = Depends(get_current_user),
) -> dict[str, int]:
    parsed_ids: list[int] | None = None
    if ids:
        try:
            parsed_ids = [int(part.strip()) for part in ids.split(",") if part.strip()]
        except ValueError:
            raise HTTPException(status_code=400, detail="Tham số ids không hợp lệ.")
    deleted = favorites_service.delete_history(
        user.id, item_id=id, item_ids=parsed_ids
    )
    return {"deleted": deleted}
