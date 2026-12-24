"""FastAPI application entrypoint for LexiLibre Unlimited Vocabulary Lookup Platform."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from pathlib import Path
from typing import AsyncIterator

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles

from app.api.v1 import api_router
from app.config import settings
from app.db.migrations import ensure_databases
from app.services import fuzzy_service

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("lexilibre")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Ensure SQLite schemas exist and preload local RapidFuzz vocabulary index."""
    ensure_databases()
    count = fuzzy_service.load()
    logger.info("LexiLibre backend started (indexed %d headwords in memory)", count)
    yield


app = FastAPI(
    title="LexiLibre — Unlimited Vocabulary Lookup API",
    description=(
        "Local-first English-Vietnamese & English-English dictionary API with "
        "permanent unlimited vocabulary lookup, zero quotas, and verified open-source datasets."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


# ---------------------------------------------------------------------------
# Static Frontend SPA Serving (serves forum/frontend/dist when built)
# ---------------------------------------------------------------------------

_dist_dir: Path = settings.FRONTEND_DIST_DIR
_assets_dir: Path = _dist_dir / "assets"
if _assets_dir.is_dir():
    app.mount("/assets", StaticFiles(directory=str(_assets_dir)), name="frontend-assets")


def _resolve_static_file(full_path: str) -> Path | None:
    if not _dist_dir.is_dir():
        return None
    dist_resolved = _dist_dir.resolve()
    if full_path:
        candidate = (dist_resolved / full_path.lstrip("/")).resolve()
        try:
            candidate.relative_to(dist_resolved)
        except ValueError:
            return None
        if candidate.is_file():
            return candidate
    index_file = dist_resolved / "index.html"
    if index_file.is_file():
        return index_file
    return None


@app.get("/", include_in_schema=False, response_model=None)
def serve_root() -> Response:
    target = _resolve_static_file("")
    if target is not None:
        return FileResponse(target)
    return JSONResponse(
        {
            "app": "LexiLibre",
            "unlimited_policy": "permanent_unlimited",
            "api_docs": "/docs",
            "health": "/api/v1/health",
        }
    )


@app.get("/{full_path:path}", include_in_schema=False, response_model=None)
def serve_spa(full_path: str) -> Response:
    if full_path == "api" or full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="API endpoint not found")
    target = _resolve_static_file(full_path)
    if target is not None:
        return FileResponse(target)
    raise HTTPException(status_code=404, detail="Not found")
