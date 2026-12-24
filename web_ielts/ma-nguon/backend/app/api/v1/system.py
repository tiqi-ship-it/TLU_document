"""System health, aggregate stats-only telemetry, and verified featured words routes."""

from __future__ import annotations

import logging
import sqlite3

from fastapi import APIRouter

from app.config import settings
from app.db.connections import app_db, dict_db
from app.models.schemas import (
    DailyTelemetryItem,
    DatasetVersionItem,
    FeaturedResponse,
    HealthResponse,
    StatsResponse,
)
from app.services import ai_enhancer_service, dictionary_service

logger = logging.getLogger(__name__)

router = APIRouter(tags=["system"])


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    dict_entries = 0
    en_vi_entries = 0
    vi_en_entries = 0
    fts_ok = False
    app_db_ok = False
    datasets: list[DatasetVersionItem] = []

    try:
        with dict_db(readonly=True) as conn:
            dict_entries = int(
                conn.execute("SELECT COUNT(*) AS c FROM entries").fetchone()["c"]
            )
            for row in conn.execute(
                "SELECT language_pair, COUNT(*) AS c FROM entries GROUP BY language_pair"
            ).fetchall():
                if row["language_pair"] in ("en-vi", "en-en"):
                    en_vi_entries += int(row["c"])
                elif row["language_pair"] == "vi-en":
                    vi_en_entries += int(row["c"])

            # Verify FTS5 virtual table is queryable
            conn.execute("SELECT rowid FROM entries_fts LIMIT 1").fetchall()
            fts_ok = True

            for ds in conn.execute(
                """
                SELECT dataset_key, display_name, license, source_url, record_count, ingested_at
                FROM dataset_versions
                ORDER BY dataset_key ASC
                """
            ).fetchall():
                datasets.append(
                    DatasetVersionItem(
                        dataset_key=ds["dataset_key"],
                        display_name=ds["display_name"],
                        license=ds["license"],
                        source_url=ds["source_url"],
                        record_count=int(ds["record_count"]),
                        ingested_at=ds["ingested_at"],
                    )
                )
    except sqlite3.Error as exc:
        logger.warning("Health check dictionary.db error: %s", exc)

    try:
        with app_db() as conn:
            conn.execute("SELECT 1").fetchone()
            app_db_ok = True
    except sqlite3.Error as exc:
        logger.warning("Health check app_state.db error: %s", exc)

    status_val = "ok" if (fts_ok and app_db_ok) else "degraded"
    return HealthResponse(
        status=status_val,
        dictionary_entries=dict_entries,
        en_vi_entries=en_vi_entries,
        vi_en_entries=vi_en_entries,
        fts_ok=fts_ok,
        app_db_ok=app_db_ok,
        ai_enabled=ai_enhancer_service.is_configured(),
        external_fallback_enabled=bool(settings.EXTERNAL_FALLBACK_ENABLED),
        unlimited_policy="permanent_unlimited",
        datasets=datasets,
    )


@router.get("/stats", response_model=StatsResponse)
def get_stats() -> StatsResponse:
    """Aggregate operational telemetry ONLY (zero user quotas or rate limits)."""
    total_lookups = 0
    local_db_hits = 0
    cache_hits = 0
    fallback_hits = 0
    not_found_count = 0
    total_latency_ms = 0
    daily: list[DailyTelemetryItem] = []

    try:
        with app_db() as conn:
            rows = conn.execute(
                """
                SELECT stat_date, total_lookups, local_db_hits, cache_hits,
                       fallback_hits, not_found_count, total_latency_ms
                FROM lookup_telemetry_daily
                ORDER BY stat_date DESC
                LIMIT 30
                """
            ).fetchall()
            for r in rows:
                t = int(r["total_lookups"])
                l_hits = int(r["local_db_hits"])
                c_hits = int(r["cache_hits"])
                f_hits = int(r["fallback_hits"])
                nf = int(r["not_found_count"])
                lat = int(r["total_latency_ms"])
                total_lookups += t
                local_db_hits += l_hits
                cache_hits += c_hits
                fallback_hits += f_hits
                not_found_count += nf
                total_latency_ms += lat
                daily.append(
                    DailyTelemetryItem(
                        stat_date=r["stat_date"],
                        total_lookups=t,
                        local_db_hits=l_hits,
                        cache_hits=c_hits,
                        fallback_hits=f_hits,
                        not_found_count=nf,
                        avg_latency_ms=round(lat / t, 2) if t > 0 else 0.0,
                    )
                )
    except sqlite3.Error as exc:
        logger.debug("Stats query failed: %s", exc)

    dictionary_totals: dict[str, int] = {}
    try:
        with dict_db(readonly=True) as conn:
            for tbl in (
                "entries",
                "pronunciations",
                "senses",
                "examples",
                "bilingual_corpus",
                "relations",
                "cefr_levels",
                "uk_us_differences",
            ):
                dictionary_totals[tbl] = int(
                    conn.execute(f"SELECT COUNT(*) AS c FROM {tbl}").fetchone()["c"]
                )
    except sqlite3.Error:
        pass

    local_hit_ratio = (
        round((local_db_hits + cache_hits) / total_lookups, 4)
        if total_lookups > 0
        else 1.0
    )
    avg_latency_ms = (
        round(total_latency_ms / total_lookups, 2) if total_lookups > 0 else 0.0
    )

    return StatsResponse(
        unlimited_policy="permanent_unlimited",
        total_lookups=total_lookups,
        local_db_hits=local_db_hits,
        cache_hits=cache_hits,
        fallback_hits=fallback_hits,
        not_found_count=not_found_count,
        local_hit_ratio=local_hit_ratio,
        avg_latency_ms=avg_latency_ms,
        daily=daily,
        dictionary_totals=dictionary_totals,
    )


@router.get("/featured", response_model=FeaturedResponse)
def get_featured_words() -> FeaturedResponse:
    return dictionary_service.get_featured()
