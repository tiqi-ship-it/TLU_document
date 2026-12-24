export type LanguagePair = 'en-vi' | 'en-en' | 'vi-en';
export type Accent = 'uk' | 'us';
export type ThemeMode = 'light' | 'dark';
export type FontSizeSetting = 'small' | 'medium' | 'large';
export type NavTab = 'home' | 'roadmap' | 'review' | 'resources' | 'tools';

export type AiMode =
  | 'explain'
  | 'confusable'
  | 'examples'
  | 'usage'
  | 'collocations'
  | 'quiz'
  | 'mistakes';

export interface LookupPolicy {
  unlimited: boolean;
  remaining: null;
}

export interface ResolutionMeta {
  tier: 'local_db' | 'external_cache' | 'external_fallback' | 'not_found';
  latency_ms: number;
  sources: string[];
}

export interface CefrItem {
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  pos: string;
  source: string;
}

export interface AccentPronunciation {
  ipa: string | null;
  ipa_variants: string[];
  audio_url: string | null;
  audio_mime: string | null;
  source: string | null;
  tts_lang: string;
}

export interface PronunciationBundle {
  word: string;
  uk: AccentPronunciation;
  us: AccentPronunciation;
  general?: AccentPronunciation | null;
}

export interface ExampleItem {
  sentence_en: string;
  sentence_vi: string | null;
  source: string;
}

export interface SenseItem {
  order: number;
  definition_en: string | null;
  meaning_vi: string | null;
  register: string | null;
  region: string | null;
  domain: string | null;
  source: string | null;
  examples: ExampleItem[];
}

export interface PosDefinitionGroup {
  pos: string;
  senses: SenseItem[];
}

export interface RelationItem {
  word: string;
  pos: string | null;
  meaning_vi: string | null;
  definition_en: string | null;
  score: number | null;
  source: string;
}

export interface CollocationItem {
  word: string;
  phrase: string;
  pos: string | null;
  meaning_vi: string | null;
  definition_en: string | null;
  score: number | null;
  source: string;
}

export interface UkUsDifferenceItem {
  diff_type: string;
  uk_term: string | null;
  us_term: string | null;
  uk_note: string | null;
  us_note: string | null;
  source: string;
}

export interface UsageNoteItem {
  note_type: string;
  title: string | null;
  content_en: string;
  content_vi: string | null;
  source: string;
}

export interface EntrySections {
  synonyms: RelationItem[];
  antonyms: RelationItem[];
  word_family: RelationItem[];
  related_words: RelationItem[];
  collocations: CollocationItem[];
  phrasal_verbs: RelationItem[];
  idioms: RelationItem[];
  common_expressions: RelationItem[];
  uk_us_differences: UkUsDifferenceItem[];
  usage_notes: UsageNoteItem[];
}

export interface SuggestionItem {
  word: string;
  entry_type: string;
  pos: string | null;
  meaning_preview: string | null;
  match_type: 'exact' | 'prefix' | 'fuzzy';
  score: number | null;
}

export interface LookupResult {
  query: string;
  headword: string;
  headword_norm: string;
  language_pair: string;
  entry_type: string;
  found: boolean;
  inflected_from: string | null;
  lookup_policy: LookupPolicy;
  resolution: ResolutionMeta;
  cefr: CefrItem[];
  pronunciation: PronunciationBundle;
  meanings_by_pos: PosDefinitionGroup[];
  sections: EntrySections;
  suggestions: SuggestionItem[];
}

export interface SuggestResponse {
  query: string;
  language_pair: string;
  suggestions: SuggestionItem[];
  latency_ms: number;
}

export interface AudioResolveResponse {
  word: string;
  accent: Accent;
  audio_url: string | null;
  mime: string | null;
  source: string;
  fallback_tts_lang: string;
  verified: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  display_name: string | null;
  created_at: string;
  last_login_at: string | null;
}

export interface AuthResponse {
  authenticated: boolean;
  user: UserProfile | null;
  access_token?: string | null;
  token_type?: string;
}

export interface TopicItem {
  id: number | string;
  name: string;
  color: string;
  count: number;
  created_at?: string;
}

export interface FavoriteItem {
  id: number | string;
  headword: string;
  word: string;
  headword_norm: string;
  language_pair: string;
  pos_snapshot: string | null;
  ipa_snapshot: string | null;
  meaning_snapshot: string | null;
  cefr_snapshot: string | null;
  personal_note: string;
  topics: TopicItem[];
  topic_names: string[];
  created_at: string;
  updated_at: string;
}

export interface FavoritesListResponse {
  items: FavoriteItem[];
  total: number;
  topics: TopicItem[];
}

export interface HistoryItem {
  id: number | string;
  query: string;
  headword_norm: string;
  language_pair: string;
  found: boolean;
  lookup_count: number;
  last_searched_at: string;
  is_favorite: boolean;
  ipa_preview: string | null;
  pos_preview: string | null;
  meaning_preview: string | null;
  cefr_preview: string | null;
}

export interface HistoryListResponse {
  items: HistoryItem[];
  total: number;
}

export interface SyncGuestResponse {
  merged_favorites: number;
  merged_history: number;
  merged_topics: number;
  total_favorites: number;
  total_history: number;
}

export interface AiEnhanceResponse {
  available: boolean;
  ai_generated: boolean;
  word: string;
  mode: string;
  reason: string | null;
  message: string | null;
  title: string | null;
  content_md: string | null;
  bullets: string[];
  examples: Array<Record<string, string>>;
  disclaimer: string;
  model: string | null;
}

export interface DatasetVersionItem {
  dataset_key: string;
  display_name: string;
  license: string;
  source_url: string;
  record_count: number;
  ingested_at: string;
}

export interface HealthResponse {
  status: 'ok' | 'degraded';
  dictionary_entries: number;
  en_vi_entries: number;
  vi_en_entries: number;
  fts_ok: boolean;
  app_db_ok: boolean;
  ai_enabled: boolean;
  external_fallback_enabled: boolean;
  unlimited_policy: 'permanent_unlimited';
  datasets: DatasetVersionItem[];
}

export interface StatsResponse {
  unlimited_policy: 'permanent_unlimited';
  total_lookups: number;
  local_db_hits: number;
  cache_hits: number;
  fallback_hits: number;
  not_found_count: number;
  local_hit_ratio: number;
  avg_latency_ms: number;
  dictionary_totals: Record<string, number>;
}

export interface FeaturedWordItem {
  word: string;
  entry_type: string;
  pos: string | null;
  ipa_uk: string | null;
  ipa_us: string | null;
  cefr: string | null;
  meaning_vi: string | null;
  definition_en: string | null;
  category: string;
}

export interface FeaturedResponse {
  word_of_the_day: FeaturedWordItem | null;
  categories: Record<string, FeaturedWordItem[]>;
  quick_try: string[];
}

export interface AppSettings {
  theme: ThemeMode;
  defaultAccent: Accent;
  defaultLang: LanguagePair;
  fontSize: FontSizeSetting;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  text: string;
}
