import type {
  Accent,
  AiEnhanceResponse,
  AiMode,
  AudioResolveResponse,
  AuthResponse,
  CollocationItem,
  FavoriteItem,
  FavoritesListResponse,
  FeaturedResponse,
  HealthResponse,
  HistoryItem,
  HistoryListResponse,
  LanguagePair,
  LookupResult,
  StatsResponse,
  SuggestResponse,
  SyncGuestResponse,
  TopicItem,
} from '../types/dictionary';
import type {
  CefrLevel,
  CefrVocabResponse,
  DecksListResponse,
  EnrichDeckResponse,
  FlashcardDeckItem,
  GrammarLessonItem,
  GrammarRoadmapResponse,
  IpaChartResponse,
  IpaGroupKey,
  LearningOverviewResponse,
  LearningProgressState,
  ResourcesListResponse,
  ReviewCardResponse,
  TypingCheckResponse,
  TypingPrepareResponse,
  SrsRating,
  StudyResourceDetail,
  TopicDetailResponse,
  TopicsListResponse,
} from '../types/learning';

import { IS_STATIC } from './env';

const API_BASE = '/api/v1';

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.status = status;
    this.detail = detail;
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  if (IS_STATIC) {
    const { answer } = await import('./static/server');
    return answer<T>(path, init);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!res.ok) {
    let detail = `Lỗi máy chủ (${res.status})`;
    try {
      const data = await res.json();
      if (typeof data?.detail === 'string') {
        detail = data.detail;
      } else if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
        detail = data.detail[0].msg;
      } else if (typeof data?.message === 'string') {
        detail = data.message;
      }
    } catch {
      // ignore json parse failure
    }
    throw new ApiError(res.status, detail);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

// ---------------------------------------------------------------------------
// Core Dictionary Endpoints (ALWAYS UNLIMITED, ZERO AUTH REQUIRED)
// ---------------------------------------------------------------------------

export async function lookupWordApi(
  word: string,
  lang: LanguagePair = 'en-vi',
  enrich = false,
  signal?: AbortSignal
): Promise<LookupResult> {
  const params = new URLSearchParams({
    word: word.trim(),
    lang,
    enrich: enrich ? 'true' : 'false',
  });
  return requestJson<LookupResult>(`/lookup?${params.toString()}`, { signal });
}

export async function fetchCollocationsApi(
  word: string,
  limit = 15,
  signal?: AbortSignal
): Promise<{ word: string; collocations: CollocationItem[]; total: number }> {
  const params = new URLSearchParams({ limit: String(limit) });
  return requestJson<{ word: string; collocations: CollocationItem[]; total: number }>(
    `/words/${encodeURIComponent(word.trim())}/collocations?${params.toString()}`,
    { signal }
  );
}

export async function suggestWordsApi(
  q: string,
  lang: LanguagePair = 'en-vi',
  limit = 10,
  signal?: AbortSignal
): Promise<SuggestResponse> {
  const params = new URLSearchParams({
    q: q.trim(),
    lang,
    limit: String(limit),
  });
  return requestJson<SuggestResponse>(`/suggest?${params.toString()}`, { signal });
}

export async function resolveAudioApi(
  word: string,
  accent: Accent
): Promise<AudioResolveResponse> {
  const params = new URLSearchParams({
    word: word.trim(),
    accent,
  });
  return requestJson<AudioResolveResponse>(`/audio/resolve?${params.toString()}`);
}

export async function enhanceWithAiApi(
  word: string,
  lang: LanguagePair,
  mode: AiMode
): Promise<AiEnhanceResponse> {
  return requestJson<AiEnhanceResponse>('/ai/enhance', {
    method: 'POST',
    body: JSON.stringify({ word, lang, mode }),
  });
}

// ---------------------------------------------------------------------------
// System, Discovery & Health Endpoints
// ---------------------------------------------------------------------------

export async function fetchFeaturedApi(): Promise<FeaturedResponse> {
  return requestJson<FeaturedResponse>('/featured');
}

export async function fetchHealthApi(): Promise<HealthResponse> {
  return requestJson<HealthResponse>('/health');
}

export async function fetchStatsApi(): Promise<StatsResponse> {
  return requestJson<StatsResponse>('/stats');
}

// ---------------------------------------------------------------------------
// Optional Auth Endpoints
// ---------------------------------------------------------------------------

export async function authMeApi(): Promise<AuthResponse> {
  return requestJson<AuthResponse>('/auth/me');
}

export async function authRegisterApi(payload: {
  email: string;
  username: string;
  password: string;
  display_name?: string;
}): Promise<AuthResponse> {
  return requestJson<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function authLoginApi(payload: {
  identifier: string;
  password: string;
}): Promise<AuthResponse> {
  return requestJson<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function authLogoutApi(): Promise<void> {
  await requestJson('/auth/logout', { method: 'POST' });
}

// ---------------------------------------------------------------------------
// Authenticated Favorites, Topics & Sync Endpoints
// ---------------------------------------------------------------------------

export async function fetchFavoritesApi(params?: {
  q?: string;
  topic?: string;
  limit?: number;
}): Promise<FavoritesListResponse> {
  const sp = new URLSearchParams();
  if (params?.q) sp.set('q', params.q);
  if (params?.topic) sp.set('topic', params.topic);
  if (params?.limit) sp.set('limit', String(params.limit));
  const qs = sp.toString();
  return requestJson<FavoritesListResponse>(`/favorites${qs ? `?${qs}` : ''}`);
}

export async function saveFavoriteApi(payload: {
  word: string;
  language_pair: string;
  topics?: string[];
  personal_note?: string;
  pos_snapshot?: string | null;
  ipa_snapshot?: string | null;
  meaning_snapshot?: string | null;
  cefr_snapshot?: string | null;
}): Promise<FavoriteItem> {
  return requestJson<FavoriteItem>('/favorites', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateFavoriteApi(
  id: number | string,
  payload: { topics?: string[]; personal_note?: string }
): Promise<FavoriteItem> {
  return requestJson<FavoriteItem>(`/favorites/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteFavoriteApi(id: number | string): Promise<void> {
  await requestJson(`/favorites/${id}`, { method: 'DELETE' });
}

export async function createTopicApi(payload: {
  name: string;
  color: string;
}): Promise<TopicItem> {
  return requestJson<TopicItem>('/favorites/topics', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteTopicApi(topicId: number | string): Promise<void> {
  await requestJson(`/favorites/topics/${topicId}`, { method: 'DELETE' });
}

export async function syncGuestApi(payload: {
  favorites: Array<{
    word: string;
    language_pair: string;
    topics: string[];
    personal_note: string;
    pos_snapshot?: string | null;
    ipa_snapshot?: string | null;
    meaning_snapshot?: string | null;
    cefr_snapshot?: string | null;
  }>;
  history: Array<{
    query: string;
    language_pair: string;
    found: boolean;
    lookup_count: number;
    last_searched_at?: string;
  }>;
  topics: Array<{ name: string; color: string }>;
}): Promise<SyncGuestResponse> {
  return requestJson<SyncGuestResponse>('/favorites/sync-guest', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getFavoritesExportUrl(format: 'csv' | 'json', topic?: string): string {
  const sp = new URLSearchParams({ format });
  if (topic) sp.set('topic', topic);
  return `${API_BASE}/favorites/export?${sp.toString()}`;
}

// ---------------------------------------------------------------------------
// Authenticated History Endpoints
// ---------------------------------------------------------------------------

export async function fetchHistoryApi(params?: {
  q?: string;
  limit?: number;
}): Promise<HistoryListResponse> {
  const sp = new URLSearchParams();
  if (params?.q) sp.set('q', params.q);
  if (params?.limit) sp.set('limit', String(params.limit));
  const qs = sp.toString();
  return requestJson<HistoryListResponse>(`/history${qs ? `?${qs}` : ''}`);
}

export async function recordHistoryApi(payload: {
  query: string;
  language_pair: string;
  found: boolean;
}): Promise<HistoryItem> {
  return requestJson<HistoryItem>('/history', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteHistoryApi(options?: {
  id?: number | string;
  ids?: Array<number | string>;
}): Promise<void> {
  const sp = new URLSearchParams();
  if (options?.id !== undefined) {
    sp.set('id', String(options.id));
  } else if (options?.ids && options.ids.length > 0) {
    sp.set('ids', options.ids.join(','));
  }
  const qs = sp.toString();
  await requestJson(`/history${qs ? `?${qs}` : ''}`, { method: 'DELETE' });
}

// ---------------------------------------------------------------------------
// 5-Module Learning Platform API (/api/v1/learning/* — ZERO QUOTAS!)
// ---------------------------------------------------------------------------

export async function fetchLearningOverviewApi(): Promise<LearningOverviewResponse> {
  return requestJson<LearningOverviewResponse>('/learning/overview');
}

export async function fetchGrammarRoadmapApi(
  level?: CefrLevel
): Promise<GrammarRoadmapResponse> {
  const qs = level ? `?level=${encodeURIComponent(level)}` : '';
  return requestJson<GrammarRoadmapResponse>(`/learning/grammar${qs}`);
}

export async function fetchGrammarLessonApi(lessonId: string): Promise<GrammarLessonItem> {
  return requestJson<GrammarLessonItem>(`/learning/grammar/${encodeURIComponent(lessonId)}`);
}

export async function fetchCefrVocabApi(params: {
  level: CefrLevel;
  lesson?: number;
  lesson_size?: number;
  q?: string;
}): Promise<CefrVocabResponse> {
  const sp = new URLSearchParams({
    level: params.level,
    lesson: String(params.lesson ?? 1),
    lesson_size: String(params.lesson_size ?? 12),
  });
  if (params.q && params.q.trim()) {
    sp.set('q', params.q.trim());
  }
  return requestJson<CefrVocabResponse>(`/learning/cefr-vocab?${sp.toString()}`);
}

export async function fetchTopicsListApi(): Promise<TopicsListResponse> {
  return requestJson<TopicsListResponse>('/learning/topics');
}

export async function fetchTopicDetailApi(
  slug: string,
  lesson?: number,
  lessonSize = 12
): Promise<TopicDetailResponse> {
  const sp = new URLSearchParams({ lesson_size: String(lessonSize) });
  if (lesson !== undefined) sp.set('lesson', String(lesson));
  return requestJson<TopicDetailResponse>(
    `/learning/topics/${encodeURIComponent(slug)}?${sp.toString()}`
  );
}

export async function fetchIpaChartApi(group?: IpaGroupKey): Promise<IpaChartResponse> {
  const qs = group ? `?group=${encodeURIComponent(group)}` : '';
  return requestJson<IpaChartResponse>(`/learning/ipa-chart${qs}`);
}

export async function fetchResourcesListApi(params?: {
  q?: string;
  group?: string;
  level?: string;
  format?: string;
}): Promise<ResourcesListResponse> {
  const sp = new URLSearchParams();
  if (params?.q && params.q.trim()) sp.set('q', params.q.trim());
  if (params?.group && params.group !== 'all') sp.set('group', params.group);
  if (params?.level && params.level !== 'all') sp.set('level', params.level);
  if (params?.format && params.format !== 'all') sp.set('format', params.format);
  const qs = sp.toString();
  return requestJson<ResourcesListResponse>(`/learning/resources${qs ? `?${qs}` : ''}`);
}

export async function fetchResourceDetailApi(slug: string): Promise<StudyResourceDetail> {
  return requestJson<StudyResourceDetail>(`/learning/resources/${encodeURIComponent(slug)}`);
}

export async function enrichDeckItemsApi(
  items: Array<{ word: string; meaning?: string }>
): Promise<EnrichDeckResponse> {
  return requestJson<EnrichDeckResponse>('/learning/decks/enrich', {
    method: 'POST',
    body: JSON.stringify({ items }),
  });
}

export async function prepareTypingApi(
  items: Array<{ word: string; pos: string | null; meaning: string; definition_en: string | null }>
): Promise<TypingPrepareResponse> {
  return requestJson<TypingPrepareResponse>('/learning/typing/prepare', {
    method: 'POST',
    body: JSON.stringify({ items }),
  });
}

export async function checkTypingApi(payload: {
  word: string;
  pos: string | null;
  meaning: string;
  answer: string;
}): Promise<TypingCheckResponse> {
  return requestJson<TypingCheckResponse>('/learning/typing/check', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchLearningProgressApi(): Promise<LearningProgressState> {
  return requestJson<LearningProgressState>('/learning/progress');
}

export async function recordLearningXpApi(payload: {
  event_type: 'lookup' | 'flashcard_review' | 'lesson_complete' | 'quiz_complete' | 'dictation_complete' | 'custom';
  xp_delta?: number;
  lesson_id?: string;
  module_type?: string;
  score?: number;
  total_questions?: number;
}): Promise<LearningProgressState & { persisted: boolean; xp_awarded: number }> {
  return requestJson('/learning/progress/xp', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchDecksApi(includeCards = true): Promise<DecksListResponse> {
  return requestJson<DecksListResponse>(
    `/learning/decks?include_cards=${includeCards ? 'true' : 'false'}`
  );
}

export async function createDeckApi(payload: {
  title: string;
  description?: string;
  category?: string;
  level?: string | null;
  color?: string;
  cards?: Array<{
    word?: string;
    headword?: string;
    pos?: string | null;
    cefr?: string | null;
    ipa_uk?: string | null;
    ipa_us?: string | null;
    meaning_vi?: string;
    definition_en?: string | null;
    example_en?: string | null;
    example_vi?: string | null;
    note?: string;
  }>;
}): Promise<FlashcardDeckItem> {
  return requestJson<FlashcardDeckItem>('/learning/decks', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteDeckApi(deckId: number | string): Promise<void> {
  await requestJson(`/learning/decks/${deckId}`, { method: 'DELETE' });
}

export async function addCardsToDeckApi(
  deckId: number | string,
  cards: Array<{
    word?: string;
    headword?: string;
    pos?: string | null;
    cefr?: string | null;
    ipa_uk?: string | null;
    ipa_us?: string | null;
    meaning_vi?: string;
    definition_en?: string | null;
    example_en?: string | null;
    example_vi?: string | null;
    note?: string;
  }>
): Promise<{ deck_id: number; added_count: number }> {
  return requestJson(`/learning/decks/${deckId}/cards`, {
    method: 'POST',
    body: JSON.stringify({ cards }),
  });
}

export async function deleteDeckCardApi(
  deckId: number | string,
  cardId: number | string
): Promise<void> {
  await requestJson(`/learning/decks/${deckId}/cards/${cardId}`, { method: 'DELETE' });
}

export async function reviewCardApi(
  cardId: number | string,
  rating: SrsRating,
  awardXp = true
): Promise<ReviewCardResponse> {
  return requestJson<ReviewCardResponse>(`/learning/cards/${cardId}/review`, {
    method: 'POST',
    body: JSON.stringify({ rating, award_xp: awardXp }),
  });
}
