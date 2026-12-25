export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type RoadmapTrack = 'grammar' | 'topics' | 'cefr';
export type ReviewSubTab = 'decks' | 'favorites' | 'history';
export type ReviewMode = 'flip' | 'typing';
export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

export interface LearningOverviewResponse {
  grammar_lessons_count: number;
  grammar_levels_count: number;
  cefr_vocab_lessons_count: number;
  cefr_vocab_words_count: number;
  cefr_breakdown: Array<{
    level: CefrLevel;
    total_words: number;
    total_lessons: number;
  }>;
  topic_vocab_count: number;
  topic_vocab_words_count: number;
  dictionary_entries_count: number;
  ipa_phonemes_count: number;
  resources_count: number;
  unlimited_policy: string;
}

export interface GrammarQuizQuestion {
  question: string;
  options: string[];
  answer_index: number;
  explanation_vi: string;
}

export type GrammarDifficulty = 'easy' | 'medium' | 'hard';

/** Lựa chọn đúng luôn đứng đầu `options`; giao diện xáo trộn khi hiện. */
export interface GrammarExercise {
  type: 'choice' | 'fill';
  prompt: string;
  sentence: string;
  vi: string;
  options?: string[];
  answers?: string[];
  explanation_vi: string;
}

export interface GrammarTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface GrammarLessonItem {
  id: string;
  order: number;
  global_order: number;
  level: CefrLevel;
  category: string;
  title: string;
  summary: string;
  explanation_vi: string;
  formulas: string[];
  examples: Array<{ en: string; vi: string }>;
  common_mistakes: Array<{ wrong: string; right: string; note_vi: string }>;
  quiz: GrammarQuizQuestion[];
  /** Chỉ có ở bài kiểu mới: bảng lý thuyết và bài tập ba mức. */
  tables?: GrammarTable[];
  exercises?: Record<GrammarDifficulty, GrammarExercise[]>;
  /** Bài cũ được bài này thay thế; ai học xong bài cũ thì coi như đã qua bài này. */
  replaces?: string;
  unlocked: boolean;
  xp_reward: number;
}

export interface GrammarLevelGroup {
  level: CefrLevel;
  title: string;
  subtitle: string;
  description: string;
  lesson_count: number;
  placement_quiz: GrammarQuizQuestion[];
  lessons: GrammarLessonItem[];
}

export interface GrammarRoadmapResponse {
  total_levels: number;
  total_lessons: number;
  all_unlocked: boolean;
  levels: GrammarLevelGroup[];
  lessons: GrammarLessonItem[];
}

export interface LearningWordCard {
  headword: string;
  headword_norm: string;
  pos: string | null;
  cefr: string | null;
  ipa_uk: string | null;
  ipa_us: string | null;
  meaning_vi: string;
  definition_en: string | null;
  example_en: string | null;
  example_vi: string | null;
  examples?: Array<{ sentence_en: string; sentence_vi: string | null }>;
}

export interface CefrLevelSummary {
  level: CefrLevel;
  title: string;
  short: string;
  description: string;
  total_words: number;
  total_lessons: number;
}

export interface CefrVocabResponse {
  levels: CefrLevelSummary[];
  active_level: CefrLevel;
  lesson_number: number;
  lesson_size: number;
  total_lessons: number;
  total_words: number;
  words: LearningWordCard[];
}

export interface TopicSummaryItem {
  slug: string;
  name_vi: string;
  name_en: string;
  description_vi: string;
  icon: string;
  accent_color: string;
  level_range: string;
  total_words: number;
  total_lessons: number;
  sample_words: string[];
}

export interface TopicsListResponse {
  total_topics: number;
  topics: TopicSummaryItem[];
}

export interface TopicLessonGroup {
  lesson_number: number;
  id: string;
  title: string;
  word_count: number;
  words: LearningWordCard[];
}

export interface TopicDetailResponse extends TopicSummaryItem {
  lessons: TopicLessonGroup[];
  words: LearningWordCard[];
}

export type IpaGroupKey = 'monophthongs' | 'diphthongs' | 'consonants';

export interface IpaExampleWord {
  word: string;
  ipa_uk: string | null;
  ipa_us: string | null;
  meaning_vi: string;
}

export interface IpaPhonemeItem {
  id: string;
  symbol: string;
  name_vi: string;
  category: IpaGroupKey;
  voiced: boolean | null;
  tongue_position_vi: string;
  lip_shape_vi: string;
  airflow_tip_vi: string;
  common_spellings: string[];
  examples: IpaExampleWord[];
}

export interface IpaChartResponse {
  total_phonemes: number;
  counts: {
    monophthongs: number;
    diphthongs: number;
    consonants: number;
  };
  groups: {
    monophthongs: IpaPhonemeItem[];
    diphthongs: IpaPhonemeItem[];
    consonants: IpaPhonemeItem[];
  };
}

export interface StudyResourceSummary {
  slug: string;
  title: string;
  subtitle: string;
  group: string;
  group_label: string;
  level: string;
  format: string;
  format_label: string;
  reading_minutes: number;
  tags: string[];
  section_count: number;
}

export interface ResourcesListResponse {
  total: number;
  filters: {
    groups: Array<{ value: string; label: string }>;
    formats: Array<{ value: string; label: string }>;
    levels: string[];
  };
  items: StudyResourceSummary[];
}

export interface ResourceVocabHighlight {
  word: string;
  pos: string | null;
  cefr: string | null;
  ipa_uk: string | null;
  ipa_us: string | null;
  meaning_vi: string;
}

export interface ResourceSection {
  heading: string;
  body_vi: string;
  bullets: string[];
  table: { headers: string[]; rows: string[][] } | null;
  vocab_highlights: ResourceVocabHighlight[];
}

export interface StudyResourceDetail extends Omit<StudyResourceSummary, 'section_count'> {
  sections: ResourceSection[];
}

export interface EnrichedDeckItem {
  input_word: string;
  headword: string;
  headword_norm: string;
  found: boolean;
  pos: string | null;
  cefr: string | null;
  ipa_uk: string | null;
  ipa_us: string | null;
  meaning_vi: string;
  dict_meaning_vi: string | null;
  definition_en: string | null;
  example_en: string | null;
  example_vi: string | null;
}

export interface EnrichDeckResponse {
  total: number;
  matched: number;
  items: EnrichedDeckItem[];
}

export interface XpStageMeta {
  stage: number;
  name: string;
  min_xp: number;
  next_xp: number | null;
  icon: string;
}

export interface WeekActivityNode {
  day: string;
  active: boolean;
  xp: number;
  is_today: boolean;
}

export interface CompletedLessonRecord {
  lesson_id: string;
  module_type: string;
  score: number | null;
  total_questions: number | null;
  completed_at: string;
}

export interface LearningProgressState {
  authenticated: boolean;
  total_xp: number;
  stage: number;
  stage_name: string;
  stage_min_xp: number;
  next_stage_xp: number | null;
  streak_days: number;
  longest_streak: number;
  last_active_date: string | null;
  week_activity: WeekActivityNode[];
  completed_lessons: CompletedLessonRecord[];
  completed_lesson_ids: string[];
  completed_count?: number;
  total_lookups: number;
  total_reviews: number;
  total_lessons: number;
  stages: XpStageMeta[];
}

export interface FlashcardCardItem {
  id: number | string;
  deck_id: number | string;
  headword: string;
  headword_norm: string;
  pos: string | null;
  cefr: string | null;
  ipa_uk: string | null;
  ipa_us: string | null;
  meaning_vi: string;
  definition_en: string | null;
  example_en: string | null;
  example_vi: string | null;
  note: string;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  lapses: number;
  next_review_at: string;
  last_reviewed_at: string | null;
  is_due: boolean;
  mastered: boolean;
  created_at: string;
}

export interface FlashcardDeckItem {
  id: number | string;
  title: string;
  description: string;
  category: string;
  level: string | null;
  color: string;
  card_count: number;
  due_count: number;
  mastered_count: number;
  created_at: string;
  updated_at: string;
  cards?: FlashcardCardItem[];
}

export interface DecksListResponse {
  authenticated: boolean;
  total: number;
  decks: FlashcardDeckItem[];
}

export interface ReviewCardResponse {
  card: FlashcardCardItem;
  quality: number;
  next_interval_days: number;
  xp_awarded: number;
  progress: LearningProgressState | null;
}

export interface TypingPrepareResponse {
  items: Array<{ pos: string; meaning_vi: string; answerable: boolean }>;
}

export interface TypingCheckResponse {
  verdict: 'correct' | 'close' | 'wrong';
  reason: 'marks' | 'partial' | 'spelling' | 'extra' | null;
  matched: string | null;
  meaning_vi: string;
}
