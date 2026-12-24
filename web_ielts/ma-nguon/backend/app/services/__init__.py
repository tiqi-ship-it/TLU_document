"""Application service singletons and exports for LexiLibre backend."""

from app.services.ai_enhancer import AiEnhancerService
from app.services.auth_service import SESSION_COOKIE_NAME, AuthError, AuthService
from app.services.dictionary_service import DictionaryService
from app.services.favorites_service import FavoritesService
from app.services.fuzzy_service import FuzzyService

fuzzy_service = FuzzyService()
auth_service = AuthService()
favorites_service = FavoritesService()
dictionary_service = DictionaryService(
    fuzzy_service=fuzzy_service,
    favorites_service=favorites_service,
)
ai_enhancer_service = AiEnhancerService()

__all__ = [
    "AiEnhancerService",
    "AuthError",
    "AuthService",
    "DictionaryService",
    "FavoritesService",
    "FuzzyService",
    "SESSION_COOKIE_NAME",
    "ai_enhancer_service",
    "auth_service",
    "dictionary_service",
    "favorites_service",
    "fuzzy_service",
]
