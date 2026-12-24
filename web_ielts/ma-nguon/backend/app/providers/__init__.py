"""Resilient cache-backed external fallback providers for LexiLibre."""

from app.providers.base import (
    BaseExternalProvider,
    CircuitBreaker,
    ProviderCache,
    TokenBucket,
    canonical_pos,
    normalize_headword,
)
from app.providers.datamuse_api import DatamuseProvider
from app.providers.freedict_api import FreeDictProvider
from app.providers.wikimedia_audio import WikimediaAudioProvider
from app.providers.wiktionary_api import WiktionaryProvider

__all__ = [
    "BaseExternalProvider",
    "CircuitBreaker",
    "DatamuseProvider",
    "FreeDictProvider",
    "ProviderCache",
    "TokenBucket",
    "WikimediaAudioProvider",
    "WiktionaryProvider",
    "canonical_pos",
    "normalize_headword",
]
