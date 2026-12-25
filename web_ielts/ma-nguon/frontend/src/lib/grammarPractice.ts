import type { GrammarDifficulty, GrammarExercise, GrammarLessonItem } from '../types/learning';

export interface DifficultyRule {
  id: GrammarDifficulty;
  label: string;
  stars: number;
  /** Số câu đúng tối thiểu để qua. */
  pass: number;
  /** Giây cho mỗi câu; sai hoặc hết giờ là dừng lượt làm. */
  secondsPerQuestion?: number;
  description: string;
}

export const DIFFICULTIES: DifficultyRule[] = [
  {
    id: 'easy',
    label: 'Dễ',
    stars: 1,
    pass: 15,
    description: '20 câu cơ bản. Đúng từ 15 câu là qua, nhận 1★ và mở bài tiếp theo.',
  },
  {
    id: 'medium',
    label: 'Vừa',
    stars: 2,
    pass: 23,
    description: '30 câu, nhiều câu tự điền hơn. Đúng từ 23 câu là qua và nhận 2★.',
  },
  {
    id: 'hard',
    label: 'Khó',
    stars: 3,
    pass: 30,
    secondsPerQuestion: 30,
    description:
      '30 câu có bẫy, mỗi câu 30 giây. Sai 1 câu hoặc hết giờ là dừng ngay. Đúng cả 30 câu thì nhận 3★.',
  },
];

// ---------------------------------------------------------------------------
// Chấm câu điền từ
// ---------------------------------------------------------------------------

/** Đưa về một dạng chung: "Isn’t." và "is not" là như nhau, "its" và "it's" thì không. */
export function normalizeAnswer(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc`´]/g, "'")
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[.,!?;/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\bcan(?:'t| not)\b/g, 'cannot')
    .replace(/\b(i|you|he|she|it|we|they)'d\b/g, '$1 would')
    .replace(/n't\b/g, ' not')
    .replace(/\b(i)'m\b/g, '$1 am')
    .replace(/\b(you|we|they)'re\b/g, '$1 are')
    .replace(/\b(he|she|it|that|there|here|what|who|where|how)'s\b/g, '$1 is');
}

export function isCorrectAnswer(question: GrammarExercise, given: string): boolean {
  if (question.type === 'choice') return given === question.options?.[0];
  // "Yes, I'm." là lỗi mà bài học dạy phải tránh, nên không coi như "Yes, I am."
  if (/\bYes, ___\.$/.test(question.sentence) && /['\u2018\u2019\u02bc`´]/.test(given)) return false;
  const value = normalizeAnswer(given);
  return (question.answers ?? []).some((a) => normalizeAnswer(a) === value);
}

export const correctAnswer = (q: GrammarExercise): string =>
  (q.type === 'choice' ? q.options?.[0] : q.answers?.[0]) ?? '';

export function shuffled<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ---------------------------------------------------------------------------
// Kết quả từng mức, lưu trên trình duyệt
// ---------------------------------------------------------------------------

export interface LevelRecord {
  attempts: number;
  last: number;
  best: number;
  total: number;
  passed: boolean;
}

export type PracticeRecords = Record<string, Partial<Record<GrammarDifficulty, LevelRecord>>>;

const STORAGE_KEY = 'lexilibre_grammar_practice_v1';

export function loadPracticeRecords(): PracticeRecords {
  try {
    return (JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as PracticeRecords) || {};
  } catch {
    return {};
  }
}

export function savePracticeResult(
  lessonId: string,
  level: GrammarDifficulty,
  correct: number,
  total: number,
  passed: boolean
): PracticeRecords {
  const all = loadPracticeRecords();
  const prev = all[lessonId]?.[level];
  const next: PracticeRecords = {
    ...all,
    [lessonId]: {
      ...all[lessonId],
      [level]: {
        attempts: (prev?.attempts ?? 0) + 1,
        last: correct,
        best: Math.max(prev?.best ?? 0, correct),
        total,
        passed: passed || !!prev?.passed,
      },
    },
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Hết chỗ lưu: vẫn giữ kết quả cho đến khi tải lại trang.
  }
  return next;
}

export function earnedStars(records: PracticeRecords, lessonId: string): number {
  return DIFFICULTIES.reduce(
    (best, d) => (records[lessonId]?.[d.id]?.passed ? Math.max(best, d.stars) : best),
    0
  );
}

// ---------------------------------------------------------------------------
// Hoàn thành và mở khóa
// ---------------------------------------------------------------------------

export function isLessonDone(lesson: GrammarLessonItem, completed: Set<string>): boolean {
  return completed.has(lesson.id) || (!!lesson.replaces && completed.has(lesson.replaces));
}

/**
 * Bài kiểu mới chỉ mở khi đã qua bài kiểu mới gần nhất phía trước (bỏ qua bài chưa có
 * bài tập, vì không có gì để qua). Các bài khác luôn mở.
 */
export function isLessonLocked(
  lessons: GrammarLessonItem[],
  index: number,
  completed: Set<string>
): boolean {
  const lesson = lessons[index];
  if (!lesson.tables || isLessonDone(lesson, completed)) return false;
  const previous = lessons
    .slice(0, index)
    .filter((l) => l.exercises)
    .pop();
  return !!previous && !isLessonDone(previous, completed);
}
