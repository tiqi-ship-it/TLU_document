import { DEFAULT_GUEST_TOPICS, XP_STAGES_DEFAULT } from './constants';
import type {
  AppSettings,
  FavoriteItem,
  HistoryItem,
  LookupResult,
  TopicItem,
} from '../types/dictionary';
import type {
  CompletedLessonRecord,
  FlashcardCardItem,
  FlashcardDeckItem,
  LearningProgressState,
  ReviewMode,
  SrsRating,
  WeekActivityNode,
} from '../types/learning';

const KEYS = {
  SETTINGS: 'lexilibre_settings_v1',
  FAVORITES: 'lexilibre_guest_v1_favorites',
  TOPICS: 'lexilibre_guest_v1_topics',
  HISTORY: 'lexilibre_guest_v1_history',
  PROGRESS: 'lexilibre_guest_v1_progress',
  DECKS: 'lexilibre_guest_v1_decks',
  REVIEW_MODE: 'lexilibre_review_mode_v1',
  ONBOARDING_SEEN: 'lexilibre_onboarding_seen_v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  defaultAccent: 'us',
  defaultLang: 'en-vi',
  fontSize: 'medium',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota failure
  }
}

export function loadSettings(): AppSettings {
  const stored = safeRead<Partial<AppSettings>>(KEYS.SETTINGS, {});
  return {
    // Default theme on first load is Dark-Teal ('dark')
    theme: stored.theme === 'light' ? 'light' : 'dark',
    defaultAccent: stored.defaultAccent === 'uk' ? 'uk' : 'us',
    defaultLang:
      stored.defaultLang === 'en-en' || stored.defaultLang === 'vi-en'
        ? stored.defaultLang
        : 'en-vi',
    fontSize:
      stored.fontSize === 'small' || stored.fontSize === 'large'
        ? stored.fontSize
        : 'medium',
  };
}

export function saveSettings(settings: AppSettings): void {
  safeWrite(KEYS.SETTINGS, settings);
}

export function hasSeenOnboarding(): boolean {
  try {
    return localStorage.getItem(KEYS.ONBOARDING_SEEN) === '1';
  } catch {
    return true;
  }
}

export function markOnboardingSeen(): void {
  try {
    localStorage.setItem(KEYS.ONBOARDING_SEEN, '1');
  } catch {
    // ignore
  }
}

// ---------------------------------------------------------------------------
// Guest Favorites & Topics
// ---------------------------------------------------------------------------

export function loadGuestTopics(): TopicItem[] {
  const stored = safeRead<TopicItem[] | null>(KEYS.TOPICS, null);
  if (!stored) {
    const initial = DEFAULT_GUEST_TOPICS.map((t) => ({
      ...t,
      created_at: new Date().toISOString(),
    }));
    safeWrite(KEYS.TOPICS, initial);
    return initial;
  }
  return stored;
}

export function saveGuestTopics(topics: TopicItem[]): void {
  safeWrite(KEYS.TOPICS, topics);
}

export function loadGuestFavorites(): FavoriteItem[] {
  return safeRead<FavoriteItem[]>(KEYS.FAVORITES, []);
}

export function saveGuestFavorites(items: FavoriteItem[]): void {
  safeWrite(KEYS.FAVORITES, items);
}

export function computeTopicCounts(topics: TopicItem[], favorites: FavoriteItem[]): TopicItem[] {
  const counts = new Map<string, number>();
  for (const fav of favorites) {
    for (const name of fav.topic_names || []) {
      counts.set(name.toLowerCase(), (counts.get(name.toLowerCase()) ?? 0) + 1);
    }
  }
  return topics.map((t) => ({
    ...t,
    count: counts.get(t.name.toLowerCase()) ?? 0,
  }));
}

// ---------------------------------------------------------------------------
// Guest History
// ---------------------------------------------------------------------------

export function loadGuestHistory(): HistoryItem[] {
  return safeRead<HistoryItem[]>(KEYS.HISTORY, []);
}

export function saveGuestHistory(items: HistoryItem[]): void {
  safeWrite(KEYS.HISTORY, items.slice(0, 200));
}

// ---------------------------------------------------------------------------
// Guest Learning XP, Botanical Growth Tree, Streak & Lesson Completions
// ---------------------------------------------------------------------------

const WEEKDAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

interface StoredGuestProgress {
  total_xp: number;
  streak_days: number;
  longest_streak: number;
  last_active_date: string | null;
  week_key: string;
  week_days: Record<string, number>;
  completed_lessons: CompletedLessonRecord[];
  total_lookups: number;
  total_reviews: number;
  total_lessons: number;
}

function getLocalDateIso(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getMondayWeekKey(d: Date = new Date()): string {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const jsDay = copy.getDay(); // 0=Sun..6=Sat
  const diffToMon = jsDay === 0 ? -6 : 1 - jsDay;
  copy.setDate(copy.getDate() + diffToMon);
  return getLocalDateIso(copy);
}

function getTodayLabel(d: Date = new Date()): string {
  const jsDay = d.getDay();
  return WEEKDAY_LABELS[jsDay === 0 ? 6 : jsDay - 1];
}

function computeStageFromXp(xp: number) {
  let active = XP_STAGES_DEFAULT[0];
  for (const st of XP_STAGES_DEFAULT) {
    if (xp >= st.min_xp) active = st;
  }
  return active;
}

function daysBetweenIso(aIso: string, bIso: string): number {
  const a = new Date(`${aIso}T00:00:00`);
  const b = new Date(`${bIso}T00:00:00`);
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

function toProgressState(raw: StoredGuestProgress): LearningProgressState {
  const today = new Date();
  const todayIso = getLocalDateIso(today);
  const weekKey = getMondayWeekKey(today);
  const todayLabel = getTodayLabel(today);

  let streakDays = raw.streak_days || 0;
  if (raw.last_active_date && daysBetweenIso(raw.last_active_date, todayIso) > 1) {
    streakDays = 0;
  }

  const daysMap = raw.week_key === weekKey ? raw.week_days || {} : {};
  const weekActivity: WeekActivityNode[] = WEEKDAY_LABELS.map((day) => {
    const dayXp = Number(daysMap[day] || 0);
    return {
      day,
      active: dayXp > 0,
      xp: dayXp,
      is_today: day === todayLabel,
    };
  });

  const stageMeta = computeStageFromXp(raw.total_xp || 0);
  const completed = Array.isArray(raw.completed_lessons) ? raw.completed_lessons : [];

  return {
    authenticated: false,
    total_xp: raw.total_xp || 0,
    stage: stageMeta.stage,
    stage_name: stageMeta.name,
    stage_min_xp: stageMeta.min_xp,
    next_stage_xp: stageMeta.next_xp,
    streak_days: streakDays,
    longest_streak: raw.longest_streak || 0,
    last_active_date: raw.last_active_date || null,
    week_activity: weekActivity,
    completed_lessons: completed,
    completed_lesson_ids: completed.map((c) => c.lesson_id),
    completed_count: completed.length,
    total_lookups: raw.total_lookups || 0,
    total_reviews: raw.total_reviews || 0,
    total_lessons: raw.total_lessons || 0,
    stages: XP_STAGES_DEFAULT,
  };
}

function readRawGuestProgress(): StoredGuestProgress {
  const fallback: StoredGuestProgress = {
    total_xp: 0,
    streak_days: 0,
    longest_streak: 0,
    last_active_date: null,
    week_key: getMondayWeekKey(),
    week_days: {},
    completed_lessons: [],
    total_lookups: 0,
    total_reviews: 0,
    total_lessons: 0,
  };
  return safeRead<StoredGuestProgress>(KEYS.PROGRESS, fallback);
}

export function loadGuestProgress(): LearningProgressState {
  return toProgressState(readRawGuestProgress());
}

const CLIENT_XP_AWARDS: Record<string, number> = {
  lookup: 5,
  flashcard_review: 15,
  lesson_complete: 30,
  quiz_complete: 30,
  dictation_complete: 20,
};

export function recordGuestXp(payload: {
  event_type: 'lookup' | 'flashcard_review' | 'lesson_complete' | 'quiz_complete' | 'dictation_complete' | 'custom';
  xp_delta?: number;
  lesson_id?: string;
  module_type?: string;
  score?: number;
  total_questions?: number;
}): { progress: LearningProgressState; xp_awarded: number } {
  const raw = readRawGuestProgress();
  const award = payload.xp_delta ?? CLIENT_XP_AWARDS[payload.event_type] ?? 10;

  const today = new Date();
  const todayIso = getLocalDateIso(today);
  const weekKey = getMondayWeekKey(today);
  const todayLabel = getTodayLabel(today);

  let nextStreak = 1;
  if (raw.last_active_date === todayIso) {
    nextStreak = Math.max(1, raw.streak_days || 1);
  } else if (raw.last_active_date) {
    const diff = daysBetweenIso(raw.last_active_date, todayIso);
    nextStreak = diff === 1 ? (raw.streak_days || 0) + 1 : 1;
  }

  const nextWeekDays = raw.week_key === weekKey ? { ...(raw.week_days || {}) } : {};
  nextWeekDays[todayLabel] = (nextWeekDays[todayLabel] || 0) + award;

  let nextCompleted = Array.isArray(raw.completed_lessons) ? [...raw.completed_lessons] : [];
  if (payload.lesson_id && payload.lesson_id.trim()) {
    const lid = payload.lesson_id.trim();
    const record: CompletedLessonRecord = {
      lesson_id: lid,
      module_type: payload.module_type || 'grammar',
      score: payload.score ?? null,
      total_questions: payload.total_questions ?? null,
      completed_at: new Date().toISOString(),
    };
    const idx = nextCompleted.findIndex((c) => c.lesson_id === lid);
    if (idx >= 0) {
      nextCompleted[idx] = record;
    } else {
      nextCompleted = [record, ...nextCompleted];
    }
  }

  const updated: StoredGuestProgress = {
    total_xp: (raw.total_xp || 0) + award,
    streak_days: nextStreak,
    longest_streak: Math.max(raw.longest_streak || 0, nextStreak),
    last_active_date: todayIso,
    week_key: weekKey,
    week_days: nextWeekDays,
    completed_lessons: nextCompleted,
    total_lookups: (raw.total_lookups || 0) + (payload.event_type === 'lookup' ? 1 : 0),
    total_reviews: (raw.total_reviews || 0) + (payload.event_type === 'flashcard_review' ? 1 : 0),
    total_lessons:
      (raw.total_lessons || 0) +
      (payload.event_type === 'lesson_complete' ||
      payload.event_type === 'quiz_complete' ||
      payload.event_type === 'dictation_complete'
        ? 1
        : 0),
  };

  safeWrite(KEYS.PROGRESS, updated);
  return { progress: toProgressState(updated), xp_awarded: award };
}

// ---------------------------------------------------------------------------
// Guest Flashcard Decks & Client-Side SM-2 SRS
// ---------------------------------------------------------------------------

function recomputeDeckStats(deck: FlashcardDeckItem): FlashcardDeckItem {
  const nowIso = new Date().toISOString();
  const cards = (deck.cards || []).map((c) => ({
    ...c,
    is_due: c.next_review_at <= nowIso,
    mastered: c.repetitions >= 3 && c.interval_days >= 14,
  }));
  return {
    ...deck,
    cards,
    card_count: cards.length,
    due_count: cards.filter((c) => c.is_due).length,
    mastered_count: cards.filter((c) => c.mastered).length,
  };
}

export function loadReviewMode(): ReviewMode {
  return safeRead<ReviewMode>(KEYS.REVIEW_MODE, 'flip') === 'typing' ? 'typing' : 'flip';
}

export function saveReviewMode(mode: ReviewMode): void {
  safeWrite(KEYS.REVIEW_MODE, mode);
}

export function loadGuestDecks(): FlashcardDeckItem[] {
  const raw = safeRead<FlashcardDeckItem[]>(KEYS.DECKS, []);
  return raw.map(recomputeDeckStats);
}

export function saveGuestDecks(decks: FlashcardDeckItem[]): void {
  safeWrite(KEYS.DECKS, decks.map(recomputeDeckStats));
}

export function applyClientSm2Review(
  card: FlashcardCardItem,
  rating: SrsRating
): { updated: FlashcardCardItem; nextIntervalDays: number } {
  const qualityMap: Record<SrsRating, number> = { again: 1, hard: 3, good: 4, easy: 5 };
  const q = qualityMap[rating] ?? 4;
  let ef = card.ease_factor || 2.5;
  let interval = card.interval_days || 0;
  let reps = card.repetitions || 0;
  let lapses = card.lapses || 0;

  if (q < 3) {
    reps = 0;
    interval = 1;
    lapses += 1;
  } else {
    if (reps === 0) interval = 1;
    else if (reps === 1) interval = 6;
    else interval = Math.max(1, Math.round(interval * ef));
    reps += 1;
  }

  ef = Math.round(Math.max(1.3, ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))) * 1000) / 1000;

  const now = new Date();
  const nextDate = new Date(
    rating === 'again'
      ? now.getTime() + 60 * 1000 // 1 minute retry for 'Quên'
      : now.getTime() + interval * 86400 * 1000
  );

  const updated: FlashcardCardItem = {
    ...card,
    ease_factor: ef,
    interval_days: interval,
    repetitions: reps,
    lapses,
    last_reviewed_at: now.toISOString(),
    next_review_at: nextDate.toISOString(),
    is_due: rating === 'again',
    mastered: reps >= 3 && interval >= 14,
  };

  return { updated, nextIntervalDays: interval };
}

// ---------------------------------------------------------------------------
// Export Helpers (UTF-8 BOM Excel-Safe CSV & Pretty JSON)
// ---------------------------------------------------------------------------

function csvEscape(value: string | null | undefined): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportFavoritesClientCsv(items: FavoriteItem[], topicLabel?: string): void {
  const headers = [
    'Headword',
    'Language Pair',
    'Part of Speech',
    'IPA',
    'CEFR',
    'Meaning',
    'Topics',
    'Personal Note',
    'Saved At',
  ];
  const rows = items.map((item) =>
    [
      item.headword,
      item.language_pair,
      item.pos_snapshot ?? '',
      item.ipa_snapshot ?? '',
      item.cefr_snapshot ?? '',
      item.meaning_snapshot ?? '',
      (item.topic_names || []).join('; '),
      item.personal_note ?? '',
      item.created_at,
    ]
      .map(csvEscape)
      .join(',')
  );

  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const suffix = topicLabel ? `-${topicLabel.toLowerCase().replace(/\s+/g, '-')}` : '';
  triggerDownload(csv, `lexilibre-favorites${suffix}.csv`, 'text/csv;charset=utf-8;');
}

export function exportFavoritesClientJson(items: FavoriteItem[], topicLabel?: string): void {
  const payload = {
    exported_at: new Date().toISOString(),
    platform: 'LexiLibre',
    total: items.length,
    items: items.map((item) => ({
      headword: item.headword,
      language_pair: item.language_pair,
      pos: item.pos_snapshot,
      ipa: item.ipa_snapshot,
      cefr: item.cefr_snapshot,
      meaning: item.meaning_snapshot,
      topics: item.topic_names,
      personal_note: item.personal_note,
      created_at: item.created_at,
    })),
  };
  const suffix = topicLabel ? `-${topicLabel.toLowerCase().replace(/\s+/g, '-')}` : '';
  triggerDownload(
    JSON.stringify(payload, null, 2),
    `lexilibre-favorites${suffix}.json`,
    'application/json;charset=utf-8;'
  );
}

// ---------------------------------------------------------------------------
// Entry Snapshot & Clipboard Formatting
// ---------------------------------------------------------------------------

export function extractSnapshotFromLookup(result: LookupResult) {
  const posList = result.meanings_by_pos.map((g) => g.pos);
  const firstSense = result.meanings_by_pos[0]?.senses[0];
  const meaning = firstSense?.meaning_vi || firstSense?.definition_en || null;
  const ipa =
    result.pronunciation.us?.ipa ||
    result.pronunciation.uk?.ipa ||
    result.pronunciation.general?.ipa ||
    null;
  const cefr = result.cefr[0]?.level ?? null;
  return {
    pos_snapshot: posList.slice(0, 3).join(', ') || null,
    ipa_snapshot: ipa,
    meaning_snapshot: meaning ? meaning.slice(0, 180) : null,
    cefr_snapshot: cefr,
  };
}

export function formatLookupForCopy(result: LookupResult): string {
  const lines: string[] = [];
  const cefrStr = result.cefr.length > 0 ? ` [${result.cefr.map((c) => c.level).join('/')}]` : '';
  lines.push(`${result.headword}${cefrStr}`);

  const prons: string[] = [];
  if (result.pronunciation.uk?.ipa) prons.push(`UK ${result.pronunciation.uk.ipa}`);
  if (result.pronunciation.us?.ipa) prons.push(`US ${result.pronunciation.us.ipa}`);
  if (prons.length > 0) lines.push(prons.join('  |  '));

  for (const group of result.meanings_by_pos) {
    lines.push(`\n• ${group.pos.toUpperCase()}`);
    for (const sense of group.senses.slice(0, 5)) {
      const parts = [sense.meaning_vi, sense.definition_en].filter(Boolean);
      lines.push(`  ${sense.order}. ${parts.join(' — ')}`);
      if (sense.examples[0]) {
        lines.push(`     Ex: ${sense.examples[0].sentence_en}`);
        if (sense.examples[0].sentence_vi) {
          lines.push(`         ${sense.examples[0].sentence_vi}`);
        }
      }
    }
  }

  lines.push('\n— Tra cứu trên LexiLibre');
  return lines.join('\n');
}

export function formatRelativeTimeVi(isoString: string): string {
  try {
    const normalized = isoString.includes('T') ? isoString : isoString.replace(' ', 'T') + 'Z';
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) return isoString;
    const diffMs = Date.now() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'Vừa xong';
    if (diffMin < 60) return `${diffMin} phút trước`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours} giờ trước`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays} ngày trước`;
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return isoString;
  }
}
