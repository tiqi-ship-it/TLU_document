"""Favorites, custom topics, UTF-8 BOM CSV/JSON export, and idempotent guest sync routes."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from app.api.v1.auth import get_current_user
from app.models.schemas import (
    FavoriteCreateRequest,
    FavoriteItem,
    FavoritesListResponse,
    FavoriteUpdateRequest,
    SyncGuestRequest,
    SyncGuestResponse,
    TopicCreateRequest,
    TopicItem,
    TopicUpdateRequest,
    UserProfile,
)
from app.services import favorites_service

router = APIRouter(tags=["favorites"])


# ---------------------------------------------------------------------------
# Topics CRUD (placed before /favorites/{favorite_id})
# ---------------------------------------------------------------------------


@router.get("/favorites/topics", response_model=list[TopicItem])
def list_topics(user: UserProfile = Depends(get_current_user)) -> list[TopicItem]:
    return favorites_service.list_topics(user.id)


@router.post("/favorites/topics", response_model=TopicItem, status_code=status.HTTP_201_CREATED)
def create_topic(
    payload: TopicCreateRequest,
    user: UserProfile = Depends(get_current_user),
) -> TopicItem:
    try:
        return favorites_service.create_topic(user.id, payload.name, payload.color)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.patch("/favorites/topics/{topic_id}", response_model=TopicItem)
def update_topic(
    topic_id: int,
    payload: TopicUpdateRequest,
    user: UserProfile = Depends(get_current_user),
) -> TopicItem:
    try:
        updated = favorites_service.update_topic(
            user.id, topic_id, name=payload.name, color=payload.color
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    if updated is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy chủ đề.")
    return updated


@router.delete("/favorites/topics/{topic_id}")
def delete_topic(
    topic_id: int,
    user: UserProfile = Depends(get_current_user),
) -> dict[str, object]:
    deleted = favorites_service.delete_topic(user.id, topic_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Không tìm thấy chủ đề.")
    return {"deleted": True, "id": topic_id}


# ---------------------------------------------------------------------------
# Export (CSV with UTF-8 BOM & formatted JSON)
# ---------------------------------------------------------------------------


@router.get("/favorites/export")
def export_favorites(
    format: Literal["csv", "json"] = Query(default="csv"),
    topic: str | None = Query(default=None),
    user: UserProfile = Depends(get_current_user),
) -> Response:
    if format == "json":
        content = favorites_service.export_favorites_json(user.id, topic=topic)
        return Response(
            content=content.encode("utf-8"),
            media_type="application/json; charset=utf-8",
            headers={
                "Content-Disposition": 'attachment; filename="lexilibre-favorites.json"'
            },
        )
    csv_bytes = favorites_service.export_favorites_csv(user.id, topic=topic)
    return Response(
        content=csv_bytes,
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": 'attachment; filename="lexilibre-favorites.csv"'
        },
    )


# ---------------------------------------------------------------------------
# Idempotent Guest Data Merge on Login
# ---------------------------------------------------------------------------


@router.post("/favorites/sync-guest", response_model=SyncGuestResponse)
@router.post("/sync/import-guest", response_model=SyncGuestResponse)
def sync_guest_data(
    payload: SyncGuestRequest,
    user: UserProfile = Depends(get_current_user),
) -> SyncGuestResponse:
    return favorites_service.sync_guest(user.id, payload)


# ---------------------------------------------------------------------------
# Favorites CRUD
# ---------------------------------------------------------------------------


@router.get("/favorites", response_model=FavoritesListResponse)
def list_favorites(
    q: str | None = Query(default=None),
    topic: str | None = Query(default=None),
    limit: int = Query(default=200, ge=1, le=1000),
    user: UserProfile = Depends(get_current_user),
) -> FavoritesListResponse:
    return favorites_service.list_favorites(user.id, query=q, topic=topic, limit=limit)


@router.post("/favorites", response_model=FavoriteItem, status_code=status.HTTP_201_CREATED)
def save_favorite(
    payload: FavoriteCreateRequest,
    user: UserProfile = Depends(get_current_user),
) -> FavoriteItem:
    try:
        return favorites_service.save_favorite(
            user.id,
            payload.word,
            language_pair=payload.language_pair,
            topics=payload.topics,
            personal_note=payload.personal_note,
            pos_snapshot=payload.pos_snapshot,
            ipa_snapshot=payload.ipa_snapshot,
            meaning_snapshot=payload.meaning_snapshot,
            cefr_snapshot=payload.cefr_snapshot,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.delete("/favorites/by-word/{word}")
def delete_favorite_by_word(
    word: str,
    lang: str = Query(default="en-vi"),
    user: UserProfile = Depends(get_current_user),
) -> dict[str, object]:
    deleted = favorites_service.delete_favorite_by_word(user.id, word, language_pair=lang)
    return {"deleted": deleted, "word": word}


@router.patch("/favorites/{favorite_id}", response_model=FavoriteItem)
def update_favorite(
    favorite_id: int,
    payload: FavoriteUpdateRequest,
    user: UserProfile = Depends(get_current_user),
) -> FavoriteItem:
    updated = favorites_service.update_favorite(
        user.id,
        favorite_id,
        topics=payload.topics,
        personal_note=payload.personal_note,
    )
    if updated is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy từ đã lưu.")
    return updated


@router.delete("/favorites/{favorite_id}")
def delete_favorite(
    favorite_id: int,
    user: UserProfile = Depends(get_current_user),
) -> dict[str, object]:
    deleted = favorites_service.delete_favorite(user.id, favorite_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Không tìm thấy từ đã lưu.")
    return {"deleted": True, "id": favorite_id}
