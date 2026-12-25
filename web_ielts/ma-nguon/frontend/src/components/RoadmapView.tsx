import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  Headphones,
  Layers,
  Loader2,
  Lock,
  Search,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { AudioButton } from './AudioButton';
import { GrammarLessonModal } from './GrammarLessonModal';
import { GrammarPractice } from './GrammarPractice';
import { VocabPracticeModals, type VocabPracticeMode } from './VocabPracticeModals';
import {
  fetchCefrVocabApi,
  fetchGrammarRoadmapApi,
  fetchTopicDetailApi,
  fetchTopicsListApi,
} from '../lib/api';
import {
  earnedStars,
  isLessonDone,
  isLessonLocked,
  loadPracticeRecords,
} from '../lib/grammarPractice';
import { CEFR_BADGE_CLASSES, getPosMeta, ROADMAP_CEFR_SQUARES } from '../lib/constants';
import type { Accent, CefrItem } from '../types/dictionary';
import type {
  CefrLevel,
  CefrVocabResponse,
  CompletedLessonRecord,
  GrammarLessonItem,
  GrammarLevelGroup,
  GrammarRoadmapResponse,
  LearningWordCard,
  RoadmapTrack,
  TopicDetailResponse,
  TopicSummaryItem,
} from '../types/learning';

interface RoadmapViewProps {
  track: RoadmapTrack;
  initialLevel?: CefrLevel;
  initialTopic?: string;
  completedLessons: CompletedLessonRecord[];
  savedWordSet: Set<string>;
  defaultAccent: Accent;
  onChangeTrack: (track: RoadmapTrack, level?: CefrLevel, topic?: string) => void;
  onLookupWord: (word: string) => void;
  onSaveWord: (card: LearningWordCard) => Promise<void>;
  onRecordLessonComplete: (payload: {
    lesson_id: string;
    module_type: string;
    score?: number;
    total_questions?: number;
    event_type: 'lesson_complete' | 'quiz_complete' | 'flashcard_review' | 'dictation_complete';
  }) => Promise<void>;
  onToast: (type: 'success' | 'info' | 'warning' | 'error', text: string) => void;
}

const CEFR_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const TRACK_HEADER_META: Record<
  RoadmapTrack,
  { eyebrow: string; title: string; subtitle: string }
> = {
  grammar: {
    eyebrow: 'LỘ TRÌNH NGỮ PHÁP',
    title: 'Ngữ pháp theo bậc CEFR',
    subtitle:
      '49 bài học từ A1 đến C2, có lý thuyết, lỗi thường gặp và bài tập chấm điểm ngay. Các bài A1 có ba mức Dễ, Vừa, Khó.',
  },
  topics: {
    eyebrow: 'LỘ TRÌNH TỪ VỰNG CHỦ ĐỀ',
    title: 'Từ vựng theo chủ đề',
    subtitle:
      '12 chủ đề học thuật & IELTS thực tiễn kết nối trực tiếp từ điển mở: học thẻ, trắc nghiệm, nghe viết và tra chi tiết không giới hạn.',
  },
  cefr: {
    eyebrow: 'LỘ TRÌNH TỪ VỰNG CEFR',
    title: 'Từ vựng theo bậc CEFR',
    subtitle:
      '9.500+ mục từ chuẩn CEFR A1–C2 chia thành từng bài 12 từ gọn gàng — 100% mở toàn bộ không khóa bài.',
  },
};

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  track,
  initialLevel,
  initialTopic,
  completedLessons,
  savedWordSet,
  defaultAccent,
  onChangeTrack,
  onLookupWord,
  onSaveWord,
  onRecordLessonComplete,
  onToast,
}) => {
  const completedSet = useMemo(
    () => new Set(completedLessons.map((c) => c.lesson_id)),
    [completedLessons]
  );

  // Grammar state
  const [grammarData, setGrammarData] = useState<GrammarRoadmapResponse | null>(null);
  const [grammarLoading, setGrammarLoading] = useState(false);
  const [activeGrammarLevel, setActiveGrammarLevel] = useState<CefrLevel>(initialLevel || 'A1');
  const [openGrammarLesson, setOpenGrammarLesson] = useState<GrammarLessonItem | null>(null);
  const [practiceRecords, setPracticeRecords] = useState(loadPracticeRecords);
  const [openPlacementLevel, setOpenPlacementLevel] = useState<GrammarLevelGroup | null>(null);

  // Topics state
  const [topicsList, setTopicsList] = useState<TopicSummaryItem[]>([]);
  const [activeTopicSlug, setActiveTopicSlug] = useState<string>(initialTopic || 'education');
  const [topicDetail, setTopicDetail] = useState<TopicDetailResponse | null>(null);
  const [topicLoading, setTopicLoading] = useState(false);
  const [expandedTopicLessonId, setExpandedTopicLessonId] = useState<string | null>(null);

  // CEFR Vocab state
  const [activeCefrLevel, setActiveCefrLevel] = useState<CefrLevel>(initialLevel || 'A1');
  const [cefrLessonNum, setCefrLessonNum] = useState<number>(1);
  const [cefrQuery, setCefrQuery] = useState<string>('');
  const [cefrData, setCefrData] = useState<CefrVocabResponse | null>(null);
  const [cefrLoading, setCefrLoading] = useState(false);
  const [cefrExpanded, setCefrExpanded] = useState(true);

  // Vocab Practice Modal State
  const [vocabModal, setVocabModal] = useState<{
    mode: VocabPracticeMode;
    lessonId: string;
    lessonTitle: string;
    words: LearningWordCard[];
  } | null>(null);

  useEffect(() => {
    if (initialLevel) {
      setActiveGrammarLevel(initialLevel);
      setActiveCefrLevel(initialLevel);
    }
    if (initialTopic) {
      setActiveTopicSlug(initialTopic);
    }
  }, [initialLevel, initialTopic]);

  // Load Grammar
  useEffect(() => {
    if (track !== 'grammar' || grammarData) return;
    setGrammarLoading(true);
    fetchGrammarRoadmapApi()
      .then((res) => setGrammarData(res))
      .catch(() => onToast('error', 'Không thể tải lộ trình Ngữ pháp.'))
      .finally(() => setGrammarLoading(false));
  }, [track, grammarData, onToast]);

  // Load Topics List
  useEffect(() => {
    if (track !== 'topics' || topicsList.length > 0) return;
    fetchTopicsListApi()
      .then((res) => setTopicsList(res.topics || []))
      .catch(() => onToast('error', 'Không thể tải danh sách chủ đề từ vựng.'));
  }, [track, topicsList.length, onToast]);

  // Load Active Topic Detail
  useEffect(() => {
    if (track !== 'topics' || !activeTopicSlug) return;
    setTopicLoading(true);
    fetchTopicDetailApi(activeTopicSlug)
      .then((res) => {
        setTopicDetail(res);
        setExpandedTopicLessonId(res.lessons?.[0]?.id || null);
      })
      .catch(() => onToast('error', 'Không thể tải chi tiết chủ đề.'))
      .finally(() => setTopicLoading(false));
  }, [track, activeTopicSlug, onToast]);

  // Load CEFR Vocab
  useEffect(() => {
    if (track !== 'cefr') return;
    const timer = window.setTimeout(() => {
      setCefrLoading(true);
      fetchCefrVocabApi({
        level: activeCefrLevel,
        lesson: cefrLessonNum,
        lesson_size: 12,
        q: cefrQuery.trim() || undefined,
      })
        .then((res) => setCefrData(res))
        .catch(() => onToast('error', 'Không thể tải bài từ vựng CEFR.'))
        .finally(() => setCefrLoading(false));
    }, cefrQuery ? 180 : 0);
    return () => window.clearTimeout(timer);
  }, [track, activeCefrLevel, cefrLessonNum, cefrQuery, onToast]);

  const activeGrammarGroup = useMemo(
    () => grammarData?.levels.find((g) => g.level === activeGrammarLevel) || null,
    [grammarData, activeGrammarLevel]
  );

  // Bài kiểu mới (có bảng lý thuyết và ba mức bài tập) dùng màn hình riêng.
  const practiceLesson = openGrammarLesson?.tables ? openGrammarLesson : null;
  const closeGrammarLesson = useCallback(() => setOpenGrammarLesson(null), []);
  const nextLesson = useMemo(() => {
    const lessons = grammarData?.levels.find((g) => g.level === practiceLesson?.level)?.lessons;
    const at = lessons?.findIndex((l) => l.id === practiceLesson?.id) ?? -1;
    return at >= 0 ? (lessons?.[at + 1] ?? null) : null;
  }, [grammarData, practiceLesson]);

  const meta = TRACK_HEADER_META[track];

  const renderWordGrid = (words: LearningWordCard[]) => (
    <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#e5efee] pt-4 sm:grid-cols-2 dark:border-[#2e423f]">
      {words.map((card) => {
        const isSaved = savedWordSet.has(`${card.headword_norm}::en-vi`);
        return (
          <div
            key={`${card.headword_norm}-${card.pos || ''}`}
            className="flex flex-col justify-between rounded-2xl border border-[#d4e3e1] bg-[#f7fbfa] p-3.5 transition-colors hover:border-[#169e92] dark:border-[#2e423f] dark:bg-[#151e1d] dark:hover:border-[#4cc8bb]"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onLookupWord(card.headword)}
                      className="font-display text-base font-extrabold text-[#0f2524] hover:text-[#0d7c71] dark:text-[#f3eee6] dark:hover:text-[#4cc8bb] cursor-pointer text-left"
                    >
                      {card.headword}
                    </button>
                    {card.pos && (
                      <span
                        className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${
                          getPosMeta(card.pos).badgeClass
                        }`}
                      >
                        {getPosMeta(card.pos).vi}
                      </span>
                    )}
                    {card.cefr &&
                      CEFR_BADGE_CLASSES[card.cefr as CefrItem['level']] && (
                        <span
                          className={`rounded-full border px-1.5 py-0.5 text-[10px] font-bold ${
                            CEFR_BADGE_CLASSES[card.cefr as CefrItem['level']]
                          }`}
                        >
                          {card.cefr}
                        </span>
                      )}
                  </div>
                  {(card.ipa_us || card.ipa_uk) && (
                    <p className="mt-0.5 font-mono text-xs text-[#0d7c71] dark:text-[#4cc8bb]">
                      {defaultAccent === 'uk'
                        ? card.ipa_uk || card.ipa_us
                        : card.ipa_us || card.ipa_uk}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <AudioButton
                    word={card.headword}
                    accent={defaultAccent}
                    compact
                    onErrorToast={(m) => onToast('warning', m)}
                  />
                  <button
                    type="button"
                    onClick={() => onSaveWord(card)}
                    title={isSaved ? 'Đã lưu ôn tập' : 'Lưu vào Từ đã lưu'}
                    aria-label={`Lưu từ ${card.headword}`}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                      isSaved
                        ? 'border-[#f6ad29]/60 bg-amber-50 text-[#d98a0b] dark:bg-[#f6ad29]/15 dark:text-[#f6ad29]'
                        : 'border-[#d4e3e1] bg-white text-[#65807e] hover:border-[#f6ad29] hover:text-[#d98a0b] dark:border-[#2e423f] dark:bg-[#263331] dark:text-[#bac9c8]'
                    }`}
                  >
                    {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <p className="mt-2 text-xs sm:text-[13px] font-medium leading-snug text-[#233d3b] dark:text-[#f3eee6]">
                {card.meaning_vi || card.definition_en}
              </p>
              {card.example_en && (
                <p className="mt-1.5 line-clamp-2 text-[11.5px] italic text-[#557472] dark:text-[#93a2a3]">
                  &ldquo;{card.example_en}&rdquo;
                </p>
              )}
            </div>

            <div className="mt-3 flex justify-end border-t border-[#e5efee] pt-2 dark:border-[#2e423f]">
              <button
                type="button"
                onClick={() => onLookupWord(card.headword)}
                className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#0d7c71] hover:underline dark:text-[#4cc8bb] cursor-pointer"
              >
                <span>Tra chi tiết</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1340px] space-y-6 animate-fade-slide">
      {/* TOP BAR: Eyebrow + H1 + 3-Tab Pill Switcher */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#0d7c71] dark:text-[#4cc8bb]">
            <span className="h-2 w-2 rounded-full bg-[#2ac8bb]" />
            <span>{meta.eyebrow}</span>
          </div>
          <h1 className="mt-1.5 font-display text-3xl sm:text-[2.45rem] font-extrabold tracking-[-0.03em] text-[#0f2524] dark:text-[#f3eee6]">
            {meta.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#557472] dark:text-[#bac9c8]">
            {meta.subtitle}
          </p>
        </div>

        {/* 3-Tab Pill Switcher */}
        <div
          role="tablist"
          aria-label="Chọn nhánh lộ trình"
          className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#d4e3e1] bg-white p-1.5 dark:border-[#2e423f] dark:bg-[#1c2827] shrink-0"
        >
          {(
            [
              { id: 'grammar' as RoadmapTrack, label: 'Ngữ pháp' },
              { id: 'topics' as RoadmapTrack, label: 'Từ vựng chủ đề' },
              { id: 'cefr' as RoadmapTrack, label: 'Từ vựng CEFR' },
            ] as const
          ).map((t) => {
            const active = track === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeTrack(t.id)}
                className={`rounded-[11px] px-4 py-2 text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#2ac8bb] text-[#082524] shadow-xs'
                    : 'text-[#3e5755] hover:bg-[#ebf3f2] dark:text-[#bac9c8] dark:hover:bg-[#263331]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2-COLUMN LAYOUT (Left Sticky 300px Sidebar + Right Main Panel) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_1fr] items-start">
        {/* LEFT STICKY SIDEBAR */}
        <aside className="lg:sticky lg:top-[96px] overflow-hidden rounded-[24px] border border-[#d4e3e1] bg-white dark:border-[#2e423f] dark:bg-[#162626]">
          <div className="border-b border-[#244c4d] bg-[#0f3a3a] px-5 py-4 text-[#f3eee6]">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#4cc8bb]">
              {track === 'grammar'
                ? 'Sáu bậc từ A1 đến C2'
                : track === 'topics'
                  ? '12 Chủ đề học thuật'
                  : '6 Bậc từ vựng chuẩn'}
            </p>
            <h2 className="mt-0.5 font-display text-lg font-extrabold">Chọn chặng học</h2>
          </div>

          <div className="p-3 space-y-2 max-h-[68vh] lg:max-h-[calc(100vh-210px)] overflow-y-auto">
            {/* GRAMMAR SIDEBAR */}
            {track === 'grammar' &&
              CEFR_LEVELS.map((lvl) => {
                const sq = ROADMAP_CEFR_SQUARES[lvl];
                const group = grammarData?.levels.find((g) => g.level === lvl);
                const doneCount = group
                  ? group.lessons.filter((l) => isLessonDone(l, completedSet)).length
                  : 0;
                const totalCount = group?.lesson_count ?? (lvl === 'A1' ? 19 : 6);
                const pct = Math.round((doneCount / Math.max(1, totalCount)) * 100);
                const active = activeGrammarLevel === lvl;
                // Điểm bài kiểm tra vượt cấp gần nhất; từ 75% thì hiện PASS như một huy hiệu.
                const test = completedLessons.find(
                  (c) => c.lesson_id === `placement-${lvl.toLowerCase()}`
                );
                const testPct = Math.round(
                  ((test?.score ?? 0) / Math.max(1, test?.total_questions ?? 1)) * 100
                );
                const passed = testPct >= 75;

                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setActiveGrammarLevel(lvl);
                      onChangeTrack('grammar', lvl);
                    }}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#2ac8bb] bg-[#e6f6f4] dark:border-[#4cc8bb] dark:bg-[#173b3d]'
                        : 'border-transparent bg-[#f7fbfa] hover:border-[#c3d9d6] dark:bg-[#1c2827]/70 dark:hover:border-[#2f5f5e]'
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border font-display text-sm font-extrabold ${sq.bg} ${sq.text} ${sq.ring}`}
                    >
                      {lvl}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-display text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                          {sq.label}
                        </span>
                        {passed && (
                          <span className="rounded-full bg-[#2ac8bb] px-2 py-0.5 text-[10px] font-extrabold text-[#082524]">
                            PASS
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#dcebe9] dark:bg-[#0d2222]">
                        <div
                          className="mint-progress-bar h-full rounded-full transition-all"
                          style={{ width: `${Math.max(doneCount > 0 ? 10 : 0, pct)}%` }}
                        />
                      </div>
                      <p className="mt-1 text-[10.5px] text-[#65807e] dark:text-[#93a2a3]">
                        {passed ? `PASS · ${testPct}% · ` : ''}
                        {doneCount}/{totalCount} bài đã học
                      </p>
                    </div>
                  </button>
                );
              })}

            {/* TOPICS SIDEBAR */}
            {track === 'topics' &&
              topicsList.map((topic, idx) => {
                const active = activeTopicSlug === topic.slug;
                return (
                  <button
                    key={topic.slug}
                    type="button"
                    onClick={() => {
                      setActiveTopicSlug(topic.slug);
                      onChangeTrack('topics', undefined, topic.slug);
                    }}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#2ac8bb] bg-[#e6f6f4] dark:border-[#4cc8bb] dark:bg-[#173b3d]'
                        : 'border-transparent bg-[#f7fbfa] hover:border-[#c3d9d6] dark:bg-[#1c2827]/70 dark:hover:border-[#2f5f5e]'
                    }`}
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold text-[#082524]"
                      style={{ backgroundColor: topic.accent_color || '#2ac8bb' }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                        {topic.name_vi}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#65807e] dark:text-[#93a2a3]">
                        {topic.total_words} từ · {topic.total_lessons} bài
                      </p>
                    </div>
                  </button>
                );
              })}

            {/* CEFR VOCAB SIDEBAR */}
            {track === 'cefr' &&
              CEFR_LEVELS.map((lvl, idx) => {
                const sq = ROADMAP_CEFR_SQUARES[lvl];
                const info = cefrData?.levels.find((item) => item.level === lvl);
                const active = activeCefrLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setActiveCefrLevel(lvl);
                      setCefrLessonNum(1);
                      setCefrQuery('');
                      onChangeTrack('cefr', lvl);
                    }}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#2ac8bb] bg-[#e6f6f4] dark:border-[#4cc8bb] dark:bg-[#173b3d]'
                        : 'border-transparent bg-[#f7fbfa] hover:border-[#c3d9d6] dark:bg-[#1c2827]/70 dark:hover:border-[#2f5f5e]'
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border font-display text-sm font-extrabold ${sq.bg} ${sq.text} ${sq.ring}`}
                    >
                      0{idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                        Từ vựng {sq.label.toLowerCase()} {lvl}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#65807e] dark:text-[#93a2a3]">
                        {info
                          ? `${info.total_words.toLocaleString('vi-VN')} từ · ${info.total_lessons} bài`
                          : `Bậc ${lvl} · Mở toàn bộ`}
                      </p>
                    </div>
                  </button>
                );
              })}
          </div>
        </aside>

        {/* RIGHT MAIN CONTENT PANEL */}
        <section className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 sm:p-7 dark:border-[#2e423f] dark:bg-[#1a2423] space-y-6">
          {/* TRACK 1: GRAMMAR ZIG-ZAG TIMELINE */}
          {track === 'grammar' && (
            <>
              {grammarLoading || !activeGrammarGroup ? (
                <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#557472] dark:text-[#bac9c8]">
                  <Loader2 className="h-5 w-5 animate-spin text-[#4cc8bb]" />
                  <span>Đang tải lộ trình ngữ pháp {activeGrammarLevel}...</span>
                </div>
              ) : (
                <>
                  {/* Level Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e5efee] pb-5 dark:border-[#2e423f]">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-lg border px-2.5 py-0.5 text-xs font-extrabold ${
                            ROADMAP_CEFR_SQUARES[activeGrammarGroup.level].bg
                          } ${ROADMAP_CEFR_SQUARES[activeGrammarGroup.level].text} ${
                            ROADMAP_CEFR_SQUARES[activeGrammarGroup.level].ring
                          }`}
                        >
                          Chặng {activeGrammarGroup.level}
                        </span>
                        <span className="rounded-full bg-[#e0f5f3] px-2.5 py-0.5 text-[11px] font-bold text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#4cc8bb]">
                          {activeGrammarGroup.lesson_count} bài
                        </span>
                      </div>
                      <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                        {activeGrammarGroup.title}
                      </h2>
                      <p className="mt-1 text-sm text-[#557472] dark:text-[#bac9c8]">
                        {activeGrammarGroup.description}
                      </p>
                    </div>
                  </div>

                  {/* Placement Quiz Banner */}
                  <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#2f5f5e] bg-[#092f35] p-5 text-[#f3eee6] sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f6ad29]/15 text-[#f6ad29]">
                        <Trophy className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-display text-base font-extrabold">
                          Kiểm tra kiến thức {activeGrammarGroup.level}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#bac9c8]">
                          Hoàn thành nhanh {activeGrammarGroup.placement_quiz.length} câu hỏi tổng hợp bậc {activeGrammarGroup.level} để đánh giá nền tảng &amp; nhận ngay +30 XP.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenPlacementLevel(activeGrammarGroup)}
                      className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-[11px] bg-[#2ac8bb] px-4 text-xs font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                    >
                      <span>Làm bài vượt cấp</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Đường học uốn lượn: vòng tròn đổi bên sau mỗi bài */}
                  <ol className="pt-2">
                    {activeGrammarGroup.lessons.map((lesson, idx) => (
                      <GrammarNode
                        key={lesson.id}
                        lesson={lesson}
                        reversed={idx % 2 === 1}
                        last={idx === activeGrammarGroup.lessons.length - 1}
                        done={isLessonDone(lesson, completedSet)}
                        locked={isLessonLocked(activeGrammarGroup.lessons, idx, completedSet)}
                        stars={earnedStars(practiceRecords, lesson.id)}
                        onOpen={() => setOpenGrammarLesson(lesson)}
                      />
                    ))}
                  </ol>
                </>
              )}
            </>
          )}

          {/* TRACK 2: TOPIC VOCABULARY */}
          {track === 'topics' && (
            <>
              {topicLoading || !topicDetail ? (
                <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#557472] dark:text-[#bac9c8]">
                  <Loader2 className="h-5 w-5 animate-spin text-[#4cc8bb]" />
                  <span>Đang tải chủ đề từ vựng từ từ điển mở...</span>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e5efee] pb-5 dark:border-[#2e423f]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#e0f5f3] px-3 py-0.5 text-xs font-bold text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#4cc8bb]">
                          {topicDetail.name_en} · {topicDetail.level_range}
                        </span>
                        <span className="rounded-full border border-teal-200 px-2.5 py-0.5 text-[11px] font-bold text-[#0d7c71] dark:border-[#2f5f5e] dark:text-[#55ded0]">
                          Mở toàn bộ · {topicDetail.total_words} mục từ
                        </span>
                      </div>
                      <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                        Chủ đề: {topicDetail.name_vi}
                      </h2>
                      <p className="mt-1 text-sm text-[#557472] dark:text-[#bac9c8]">
                        {topicDetail.description_vi}
                      </p>
                    </div>
                  </div>

                  {/* Summary Stats Bar */}
                  <div className="grid grid-cols-3 gap-3 rounded-2xl border border-[#d4e3e1] bg-[#f7fbfa] p-4 dark:border-[#2e423f] dark:bg-[#151e1d]">
                    <div>
                      <p className="text-[11px] font-semibold text-[#65807e] dark:text-[#93a2a3]">
                        Số bài học
                      </p>
                      <p className="font-display text-lg font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                        {topicDetail.lessons.length} bài
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-[#65807e] dark:text-[#93a2a3]">
                        Tổng mục từ
                      </p>
                      <p className="font-display text-lg font-extrabold text-[#0d7c71] dark:text-[#4cc8bb]">
                        {topicDetail.total_words} từ
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-[#65807e] dark:text-[#93a2a3]">
                        Chế độ học
                      </p>
                      <p className="font-display text-lg font-extrabold text-[#d98a0b] dark:text-[#f6ad29]">
                        4 chế độ mở
                      </p>
                    </div>
                  </div>

                  {/* 3 Lesson Cards */}
                  <div className="space-y-4">
                    {topicDetail.lessons.map((lesson) => {
                      const isOpen = expandedTopicLessonId === lesson.id;
                      const done = completedSet.has(lesson.id);
                      return (
                        <div
                          key={lesson.id}
                          className="rounded-[22px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#212d2b]"
                        >
                          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-lg bg-[#092f35] px-2.5 py-1 font-mono text-xs font-extrabold text-[#4cc8bb]">
                                  Bài 0{lesson.lesson_number}
                                </span>
                                <span className="rounded-full bg-[#e0f5f3] px-2.5 py-0.5 text-[11px] font-bold text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#55ded0]">
                                  {lesson.word_count} mục từ · Mở toàn bộ
                                </span>
                                {done && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-[#d98a0b] dark:bg-[#f6ad29]/15 dark:text-[#f6ad29]">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Đã luyện
                                  </span>
                                )}
                              </div>
                              <h3 className="mt-2 font-display text-lg font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                                {lesson.title}
                              </h3>
                            </div>

                            {/* 4 Working Interactive Modes */}
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setVocabModal({
                                    mode: 'flashcard',
                                    lessonId: lesson.id,
                                    lessonTitle: `${topicDetail.name_vi} · Bài 0${lesson.lesson_number}`,
                                    words: lesson.words,
                                  })
                                }
                                className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#2ac8bb] px-3.5 text-xs font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                              >
                                <Layers className="h-3.5 w-3.5" />
                                <span>Học thẻ</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setVocabModal({
                                    mode: 'quiz',
                                    lessonId: lesson.id,
                                    lessonTitle: `${topicDetail.name_vi} · Bài 0${lesson.lesson_number}`,
                                    words: lesson.words,
                                  })
                                }
                                className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#d4e3e1] bg-[#f4f7f6] px-3 text-xs font-bold text-[#0f2524] hover:border-[#169e92] dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#f3eee6] dark:hover:border-[#4cc8bb] cursor-pointer"
                              >
                                <ClipboardCheck className="h-3.5 w-3.5 text-[#4cc8bb]" />
                                <span>Bài tập</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setVocabModal({
                                    mode: 'dictation',
                                    lessonId: lesson.id,
                                    lessonTitle: `${topicDetail.name_vi} · Bài 0${lesson.lesson_number}`,
                                    words: lesson.words,
                                  })
                                }
                                className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#d4e3e1] bg-[#f4f7f6] px-3 text-xs font-bold text-[#0f2524] hover:border-[#169e92] dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#f3eee6] dark:hover:border-[#4cc8bb] cursor-pointer"
                              >
                                <Headphones className="h-3.5 w-3.5 text-[#f6ad29]" />
                                <span>Nghe viết</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedTopicLessonId(isOpen ? null : lesson.id)
                                }
                                className="inline-flex h-9 items-center gap-1 rounded-[10px] border border-[#d4e3e1] px-3 text-xs font-bold text-[#3e5755] hover:border-[#169e92] dark:border-[#2e423f] dark:text-[#bac9c8] cursor-pointer"
                              >
                                <BookOpen className="h-3.5 w-3.5" />
                                <span>{isOpen ? 'Thu gọn' : 'Danh sách từ'}</span>
                                {isOpen ? (
                                  <ChevronUp className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                          </div>

                          {isOpen && renderWordGrid(lesson.words)}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </>
          )}

          {/* TRACK 3: CEFR VOCABULARY */}
          {track === 'cefr' && (
            <>
              <div className="flex flex-col justify-between gap-4 border-b border-[#e5efee] pb-5 sm:flex-row sm:items-end dark:border-[#2e423f]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-lg border px-2.5 py-0.5 text-xs font-extrabold ${
                        ROADMAP_CEFR_SQUARES[activeCefrLevel].bg
                      } ${ROADMAP_CEFR_SQUARES[activeCefrLevel].text} ${
                        ROADMAP_CEFR_SQUARES[activeCefrLevel].ring
                      }`}
                    >
                      Từ vựng CEFR {activeCefrLevel}
                    </span>
                    <span className="rounded-full bg-[#e0f5f3] px-2.5 py-0.5 text-[11px] font-bold text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#4cc8bb]">
                      Mở toàn bộ không giới hạn
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                    {cefrData?.levels.find((l) => l.level === activeCefrLevel)?.title ||
                      `Từ vựng bậc ${activeCefrLevel}`}
                  </h2>
                  <p className="mt-1 text-sm text-[#557472] dark:text-[#bac9c8]">
                    {cefrData?.levels.find((l) => l.level === activeCefrLevel)?.description ||
                      'Danh sách từ vựng chuẩn CEFR xác thực trực tiếp từ kho từ điển mở.'}
                  </p>
                </div>

                {/* Inline Filter */}
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#65807e] dark:text-[#93a2a3]" />
                  <input
                    type="text"
                    value={cefrQuery}
                    onChange={(e) => {
                      setCefrQuery(e.target.value);
                      setCefrLessonNum(1);
                    }}
                    placeholder={`Lọc từ trong bậc ${activeCefrLevel}...`}
                    className="w-full rounded-xl border border-[#d4e3e1] bg-[#f4f7f6] py-2 pl-9 pr-3 text-xs text-[#0f2524] focus:border-[#2ac8bb] focus:outline-none dark:border-[#2e423f] dark:bg-[#151e1d] dark:text-[#f3eee6]"
                  />
                </div>
              </div>

              {/* Stats & Lesson Selector Bar */}
              {cefrData && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d4e3e1] bg-[#f7fbfa] px-4 py-3 dark:border-[#2e423f] dark:bg-[#151e1d]">
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <span className="font-bold text-[#0f2524] dark:text-[#f3eee6]">
                      Bài{' '}
                      <span className="font-mono text-[#0d7c71] dark:text-[#4cc8bb]">
                        {cefrData.lesson_number}
                      </span>{' '}
                      / {cefrData.total_lessons}
                    </span>
                    <span className="text-[#557472] dark:text-[#93a2a3]">
                      Tổng{' '}
                      <strong className="text-[#0f2524] dark:text-[#f3eee6]">
                        {cefrData.total_words.toLocaleString('vi-VN')}
                      </strong>{' '}
                      mục từ bậc {activeCefrLevel}
                    </span>
                  </div>

                  {/* Clean Pagination Controls */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={cefrLessonNum <= 1}
                      onClick={() => setCefrLessonNum((n) => Math.max(1, n - 1))}
                      aria-label="Bài trước"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d4e3e1] bg-white text-[#3e5755] disabled:opacity-40 hover:border-[#169e92] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#bac9c8] cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    <select
                      aria-label="Chọn số bài học CEFR"
                      value={cefrData.lesson_number}
                      onChange={(e) => setCefrLessonNum(Number(e.target.value))}
                      className="h-8 rounded-lg border border-[#d4e3e1] bg-white px-2.5 font-mono text-xs font-bold text-[#0f2524] focus:border-[#2ac8bb] focus:outline-none dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#4cc8bb] cursor-pointer"
                    >
                      {Array.from({ length: Math.max(1, cefrData.total_lessons) }, (_, i) => i + 1).map(
                        (num) => (
                          <option key={num} value={num}>
                            Bài {String(num).padStart(2, '0')}
                          </option>
                        )
                      )}
                    </select>

                    <button
                      type="button"
                      disabled={cefrLessonNum >= cefrData.total_lessons}
                      onClick={() =>
                        setCefrLessonNum((n) => Math.min(cefrData.total_lessons, n + 1))
                      }
                      aria-label="Bài tiếp theo"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d4e3e1] bg-white text-[#3e5755] disabled:opacity-40 hover:border-[#169e92] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#bac9c8] cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {cefrLoading ? (
                <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#557472] dark:text-[#bac9c8]">
                  <Loader2 className="h-5 w-5 animate-spin text-[#4cc8bb]" />
                  <span>Đang tải bài từ vựng CEFR {activeCefrLevel}...</span>
                </div>
              ) : cefrData && cefrData.words.length > 0 ? (
                <div className="rounded-[22px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#212d2b]">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-[#092f35] px-2.5 py-1 font-mono text-xs font-extrabold text-[#4cc8bb]">
                          Bài {String(cefrData.lesson_number).padStart(2, '0')}
                        </span>
                        <span className="rounded-full bg-[#e0f5f3] px-2.5 py-0.5 text-[11px] font-bold text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#55ded0]">
                          {cefrData.words.length} mục từ · Mở toàn bộ
                        </span>
                        {completedSet.has(`cefr-${activeCefrLevel}-L${cefrData.lesson_number}`) && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-[#d98a0b] dark:bg-[#f6ad29]/15 dark:text-[#f6ad29]">
                            <CheckCircle2 className="h-3 w-3" />
                            Đã luyện
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 font-display text-lg font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                        Từ vựng {activeCefrLevel} — Bài {String(cefrData.lesson_number).padStart(2, '0')}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setVocabModal({
                            mode: 'flashcard',
                            lessonId: `cefr-${activeCefrLevel}-L${cefrData.lesson_number}`,
                            lessonTitle: `CEFR ${activeCefrLevel} · Bài ${String(cefrData.lesson_number).padStart(2, '0')}`,
                            words: cefrData.words,
                          })
                        }
                        className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#2ac8bb] px-3.5 text-xs font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                      >
                        <Layers className="h-3.5 w-3.5" />
                        <span>Học thẻ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setVocabModal({
                            mode: 'quiz',
                            lessonId: `cefr-${activeCefrLevel}-L${cefrData.lesson_number}`,
                            lessonTitle: `CEFR ${activeCefrLevel} · Bài ${String(cefrData.lesson_number).padStart(2, '0')}`,
                            words: cefrData.words,
                          })
                        }
                        className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#d4e3e1] bg-[#f4f7f6] px-3 text-xs font-bold text-[#0f2524] hover:border-[#169e92] dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#f3eee6] dark:hover:border-[#4cc8bb] cursor-pointer"
                      >
                        <ClipboardCheck className="h-3.5 w-3.5 text-[#4cc8bb]" />
                        <span>Bài tập</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setVocabModal({
                            mode: 'dictation',
                            lessonId: `cefr-${activeCefrLevel}-L${cefrData.lesson_number}`,
                            lessonTitle: `CEFR ${activeCefrLevel} · Bài ${String(cefrData.lesson_number).padStart(2, '0')}`,
                            words: cefrData.words,
                          })
                        }
                        className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#d4e3e1] bg-[#f4f7f6] px-3 text-xs font-bold text-[#0f2524] hover:border-[#169e92] dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#f3eee6] dark:hover:border-[#4cc8bb] cursor-pointer"
                      >
                        <Headphones className="h-3.5 w-3.5 text-[#f6ad29]" />
                        <span>Nghe viết</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCefrExpanded((e) => !e)}
                        className="inline-flex h-9 items-center gap-1 rounded-[10px] border border-[#d4e3e1] px-3 text-xs font-bold text-[#3e5755] dark:border-[#2e423f] dark:text-[#bac9c8] cursor-pointer"
                      >
                        <span>{cefrExpanded ? 'Ẩn danh sách' : 'Xem danh sách'}</span>
                        {cefrExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {cefrExpanded && renderWordGrid(cefrData.words)}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#b6d3d0] p-10 text-center dark:border-[#2f5f5e]">
                  <Sparkles className="mx-auto h-8 w-8 text-[#4cc8bb]" />
                  <p className="mt-2 text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                    Không tìm thấy từ nào khớp từ khóa &ldquo;{cefrQuery}&rdquo;
                  </p>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Interactive Grammar Lesson & Placement Quiz Modal */}
      {practiceLesson && (
        <GrammarPractice
          key={practiceLesson.id}
          lesson={practiceLesson}
          nextLesson={nextLesson}
          records={practiceRecords}
          defaultAccent={defaultAccent}
          onRecordsChange={setPracticeRecords}
          onOpenLesson={setOpenGrammarLesson}
          onClose={closeGrammarLesson}
          onCompleteLesson={onRecordLessonComplete}
          onToast={onToast}
        />
      )}
      <GrammarLessonModal
        lesson={practiceLesson ? null : openGrammarLesson}
        placementLevel={openPlacementLevel}
        isCompleted={openGrammarLesson ? completedSet.has(openGrammarLesson.id) : false}
        defaultAccent={defaultAccent}
        onClose={() => {
          setOpenGrammarLesson(null);
          setOpenPlacementLevel(null);
        }}
        onCompleteLesson={onRecordLessonComplete}
        onToast={onToast}
      />

      {/* Interactive Vocabulary Flashcard / Quiz / Dictation Modals */}
      <VocabPracticeModals
        mode={vocabModal?.mode ?? null}
        lessonId={vocabModal?.lessonId ?? ''}
        lessonTitle={vocabModal?.lessonTitle ?? ''}
        words={vocabModal?.words ?? []}
        defaultAccent={defaultAccent}
        savedWordSet={savedWordSet}
        onClose={() => setVocabModal(null)}
        onSaveWord={onSaveWord}
        onLookupWord={onLookupWord}
        onComplete={onRecordLessonComplete}
        onToast={onToast}
      />
    </div>
  );
};

const GrammarNode: React.FC<{
  lesson: GrammarLessonItem;
  reversed: boolean;
  last: boolean;
  done: boolean;
  locked: boolean;
  stars: number;
  onOpen: () => void;
}> = ({ lesson, reversed, last, done, locked, stars, onOpen }) => (
  <li className="relative pb-10 last:pb-0">
    {!last && (
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-12 h-full w-4 border-y-2 border-dashed border-[#b6d3d0] dark:border-[#2f5f5e] sm:w-8 ${
          reversed ? 'left-0 rounded-l-[28px] border-l-2' : 'right-0 rounded-r-[28px] border-r-2'
        }`}
      />
    )}
    <button
      type="button"
      disabled={locked}
      onClick={onOpen}
      className={`group mx-4 flex w-[calc(100%-2rem)] items-center text-left sm:mx-8 sm:w-[calc(100%-4rem)] ${
        reversed ? 'flex-row-reverse' : ''
      } ${locked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span
        className={`relative flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-2 font-display text-lg sm:h-20 sm:w-20 sm:text-xl ${
          locked
            ? 'border-[#d4e3e1] border-b-4 bg-[#f4f7f6] text-[#65807e] dark:border-[#3b524f] dark:bg-[#1c2827] dark:text-[#93a2a3]'
            : done
              ? 'border-[#2ac8bb] bg-[#2ac8bb] text-[#082524]'
              : 'border-[#2ac8bb] bg-white text-[#0d7c71] dark:bg-[#092f35] dark:text-[#4cc8bb]'
        }`}
      >
        {stars > 0 && (
          <span
            className="absolute -top-3 inline-flex gap-0.5 rounded-full border border-[#d4e3e1] bg-white px-1.5 py-1 text-[#d98a0b] dark:border-[#2f5f5e] dark:bg-[#151e1d] dark:text-[#f6ad29]"
            aria-label={`${stars} trên 3 sao`}
          >
            {[1, 2, 3].map((n) => (
              <Star key={n} className="h-2.5 w-2.5" fill={n <= stars ? 'currentColor' : 'none'} />
            ))}
          </span>
        )}
        {done ? <CheckCircle2 className="h-6 w-6" /> : String(lesson.order).padStart(2, '0')}
        {locked && <Lock className="mt-0.5 h-3 w-3" aria-label="Đang khóa" />}
      </span>
      <span
        aria-hidden="true"
        className="w-4 shrink-0 border-t-2 border-dashed border-[#b6d3d0] dark:border-[#2f5f5e] sm:w-10"
      />
      <span
        className={`min-h-24 min-w-0 flex-1 rounded-[20px] border border-[#d4e3e1] bg-[#f7fbfa] p-4 sm:p-5 dark:border-[#2e423f] dark:bg-[#212d2b] ${
          locked ? 'opacity-60' : 'group-hover:border-[#169e92] dark:group-hover:border-[#4cc8bb]'
        }`}
      >
        <span className="block text-[11px] font-bold uppercase tracking-wider text-[#c24b4b] dark:text-[#ef8585]">
          {lesson.category}
        </span>
        <span className="mt-1 block font-display text-lg leading-snug text-[#0f2524] sm:text-xl dark:text-[#f3eee6]">
          {lesson.title}
        </span>
        <span className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-[#557472] dark:text-[#bac9c8]">
          {locked ? (
            'Qua mức Dễ của bài trước để mở'
          ) : (
            <>
              {done ? 'Xem kết quả · Học lại' : 'Học bài này'}
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </span>
      </span>
    </button>
  </li>
);
