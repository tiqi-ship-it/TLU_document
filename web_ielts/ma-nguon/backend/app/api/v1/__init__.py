"""FastAPI v1 router aggregation."""

from fastapi import APIRouter

from app.api.v1 import ai, auth, favorites, history, learning, lookup, system

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(lookup.router)
api_router.include_router(auth.router)
api_router.include_router(favorites.router)
api_router.include_router(history.router)
api_router.include_router(ai.router)
api_router.include_router(system.router)
api_router.include_router(learning.router)

__all__ = ["api_router"]
