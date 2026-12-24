import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { AudioButton } from './AudioButton';
import type { Accent } from '../types/dictionary';
import type {
  GrammarLessonItem,
  GrammarLevelGroup,
  GrammarQuizQuestion,
} from '../types/learning';

interface GrammarLessonModalProps {
  lesson: GrammarLessonItem | null;
  placementLevel: GrammarLevelGroup | null;
  isCompleted: boolean;
  defaultAccent: Accent;
  onClose: () => void;
  onCompleteLesson: (payload: {
    lesson_id: string;
    module_type: string;
    score: number;
    total_questions: number;
    event_type: 'lesson_complete' | 'quiz_complete';
  }) => Promise<void>;
  onToast: (type: 'success' | 'info' | 'warning' | 'error', text: string) => void;
}

export const GrammarLessonModal: React.FC<GrammarLessonModalProps> = ({
  lesson,
  placementLevel,
  isCompleted,
  defaultAccent,
  onClose,
  onCompleteLesson,
  onToast,
}) => {
  const isPlacement = !lesson && !!placementLevel;
  const open = !!lesson || !!placementLevel;

  const [tab, setTab] = useState<'theory' | 'quiz'>('theory');
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [awarded, setAwarded] = useState(false);

  const questions: GrammarQuizQuestion[] = lesson
    ? lesson.quiz || []
    : placementLevel?.placement_quiz || [];

  useEffect(() => {
    setTab(isPlacement ? 'quiz' : 'theory');
    setQIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setFinished(false);
    setAwarded(false);
  }, [lesson?.id, placementLevel?.level, isPlacement]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const currentQ = questions[qIndex];

  const handleChooseOption = (optIdx: number) => {
    if (selectedOption !== null || !currentQ) return;
    setSelectedOption(optIdx);
    if (optIdx === currentQ.answer_index) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNextQuestion = async () => {
    if (qIndex + 1 < questions.length) {
      setQIndex((i) => i + 1);
      setSelectedOption(null);
      return;
    }
    setFinished(true);
    if (!awarded) {
      setAwarded(true);
      await onCompleteLesson({
        lesson_id: lesson ? lesson.id : `placement-${placementLevel!.level.toLowerCase()}`,
        module_type: isPlacement ? 'grammar_placement' : 'grammar',
        score: correctCount,
        total_questions: questions.length,
        event_type: isPlacement ? 'quiz_complete' : 'lesson_complete',
      });
    }
  };

  const handleResetQuiz = () => {
    setQIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setFinished(false);
  };

  const handleMarkTheoryComplete = async () => {
    if (!lesson || awarded) return;
    setAwarded(true);
    await onCompleteLesson({
      lesson_id: lesson.id,
      module_type: 'grammar',
      score: questions.length,
      total_questions: questions.length,
      event_type: 'lesson_complete',
    });
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={
        lesson
          ? `Bài học ngữ pháp: ${lesson.title}`
          : `Kiểm tra vượt cấp ${placementLevel?.level}`
      }
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative z-10 flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] border border-[#d4e3e1] bg-white shadow-2xl dark:border-[#2f5f5e] dark:bg-[#1c2827]">
        {/* Sticky Top Banner Header */}
        <div className="shrink-0 flex items-start justify-between gap-4 border-b border-[#244e52] bg-[#092f35] px-6 py-5 text-[#f3eee6]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#173b3d] border border-[#2f5f5e] px-2.5 py-0.5 text-[11px] font-bold text-[#4cc8bb]">
                {lesson
                  ? `${lesson.level} · Bài 0${lesson.order} · ${lesson.category}`
                  : `Kiểm tra kiến thức ${placementLevel?.level}`}
              </span>
              {isCompleted && lesson && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#2ac8bb]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#55ded0]">
                  <CheckCircle2 className="h-3 w-3" />
                  Đã hoàn thành
                </span>
              )}
              <span className="rounded-full bg-[#f6ad29]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#f6ad29]">
                +30 XP
              </span>
            </div>
            <h2 className="mt-2 font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#f3eee6]">
              {lesson ? lesson.title : `Bài kiểm tra vượt cấp ${placementLevel?.level} — ${placementLevel?.title}`}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bài học"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#bac9c8] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sub-tabs for Lesson Mode */}
        {lesson && (
          <div className="shrink-0 flex items-center gap-2 border-b border-[#e5efee] bg-[#f4f7f6] px-6 py-2.5 dark:border-[#2e423f] dark:bg-[#151e1d]">
            <button
              type="button"
              onClick={() => setTab('theory')}
              className={`inline-flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                tab === 'theory'
                  ? 'bg-[#2ac8bb] text-[#082524]'
                  : 'text-[#3e5755] hover:bg-[#e3f0ee] dark:text-[#bac9c8] dark:hover:bg-[#263331]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Lý thuyết &amp; Công thức</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('quiz')}
              className={`inline-flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                tab === 'quiz'
                  ? 'bg-[#2ac8bb] text-[#082524]'
                  : 'text-[#3e5755] hover:bg-[#e3f0ee] dark:text-[#bac9c8] dark:hover:bg-[#263331]'
              }`}
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span>Bài tập thực hành ({questions.length} câu)</span>
            </button>
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* THEORY TAB */}
          {lesson && tab === 'theory' && (
            <>
              <div className="rounded-2xl border border-[#d4e3e1] bg-[#f7fbfa] p-4 dark:border-[#2f5f5e] dark:bg-[#173b3d]/55">
                <p className="text-sm font-semibold leading-relaxed text-[#0f2524] dark:text-[#f3eee6]">
                  {lesson.summary}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#3e5755] dark:text-[#bac9c8]">
                  {lesson.explanation_vi}
                </p>
              </div>

              {/* Formulas */}
              {lesson.formulas.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-[#0d7c71] dark:text-[#4cc8bb]">
                    Công thức trọng tâm
                  </h3>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {lesson.formulas.map((f, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-[#d4e3e1] bg-[#f4f7f6] px-4 py-3 font-mono text-xs sm:text-[13px] font-semibold text-[#0f2524] dark:border-[#2f5f5e] dark:bg-[#092f35] dark:text-[#55ded0]"
                      >
                        {f}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bilingual Examples */}
              {lesson.examples.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-[#0d7c71] dark:text-[#4cc8bb]">
                    Ví dụ song ngữ
                  </h3>
                  <div className="space-y-2">
                    {lesson.examples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="flex items-start justify-between gap-3 rounded-xl border border-[#d4e3e1] bg-white p-3.5 dark:border-[#2e423f] dark:bg-[#212d2b]"
                      >
                        <div className="space-y-0.5">
                          <p className="text-sm font-semibold text-[#0f2524] dark:text-[#f3eee6]">
                            {ex.en}
                          </p>
                          <p className="text-xs text-[#557472] dark:text-[#bac9c8]">{ex.vi}</p>
                        </div>
                        <AudioButton
                          word={ex.en}
                          accent={defaultAccent}
                          compact
                          preferTtsOnly
                          label="Nghe câu ví dụ"
                          onErrorToast={(m) => onToast('warning', m)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Common Mistakes */}
              {lesson.common_mistakes.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="font-display flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wider text-[#d98a0b] dark:text-[#f6ad29]">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Lỗi thường gặp cần tránh</span>
                  </h3>
                  <div className="space-y-2.5">
                    {lesson.common_mistakes.map((m, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-amber-200 bg-amber-50/45 p-3.5 text-xs space-y-1.5 dark:border-amber-700/45 dark:bg-amber-950/20"
                      >
                        <p className="flex items-start gap-1.5 text-rose-700 dark:text-[#ef8585]">
                          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span className="line-through opacity-90">{m.wrong}</span>
                        </p>
                        <p className="flex items-start gap-1.5 font-semibold text-[#0d7c71] dark:text-[#55ded0]">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>{m.right}</span>
                        </p>
                        <p className="text-[#3e5755] dark:text-[#bac9c8] pl-5">{m.note_vi}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5efee] pt-4 dark:border-[#2e423f]">
                {!isCompleted && !awarded && (
                  <button
                    type="button"
                    onClick={handleMarkTheoryComplete}
                    className="inline-flex h-10 items-center gap-1.5 rounded-[11px] border border-[#d4e3e1] px-4 text-xs font-bold text-[#3e5755] hover:border-[#2ac8bb] hover:text-[#0d7c71] dark:border-[#2f5f5e] dark:text-[#bac9c8] dark:hover:text-[#4cc8bb] cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Đánh dấu đã học lý thuyết (+30 XP)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setTab('quiz')}
                  className="ml-auto inline-flex h-11 items-center gap-2 rounded-[11px] bg-[#2ac8bb] px-5 text-xs font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                >
                  <span>Làm bài tập thực hành</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </>
          )}

          {/* QUIZ TAB (Lesson Quiz or Placement Quiz) */}
          {(tab === 'quiz' || isPlacement) && (
            <>
              {finished ? (
                <div className="rounded-3xl border border-[#c3d9d6] bg-[#f4f7f6] p-8 text-center dark:border-[#2f5f5e] dark:bg-[#173b3d]/60 space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#2ac8bb] text-[#082524]">
                    <Award className="h-8 w-8" />
                  </div>
                  <h3 className="font-display text-2xl font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                    Hoàn thành xuất sắc!
                  </h3>
                  <p className="text-sm text-[#3e5755] dark:text-[#bac9c8]">
                    Bạn trả lời đúng{' '}
                    <strong className="text-[#0d7c71] dark:text-[#4cc8bb]">
                      {correctCount} / {questions.length}
                    </strong>{' '}
                    câu hỏi ·{' '}
                    <strong className="text-[#d98a0b] dark:text-[#f6ad29]">+30 XP</strong> đã được cộng vào cây học tập của bạn!
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleResetQuiz}
                      className="inline-flex h-10 items-center gap-1.5 rounded-[11px] border border-[#d4e3e1] bg-white px-4 text-xs font-bold text-[#233d3b] hover:bg-[#ebf3f2] dark:hover:bg-[#263a38] dark:border-[#2f5f5e] dark:bg-[#1c2827] dark:text-[#f3eee6] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Làm lại bài tập</span>
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex h-10 items-center gap-1.5 rounded-[11px] bg-[#2ac8bb] px-5 text-xs font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                    >
                      <span>Quay về Lộ trình</span>
                    </button>
                  </div>
                </div>
              ) : currentQ ? (
                <div className="space-y-5">
                  <div className="flex items-center justify-between text-xs font-bold text-[#557472] dark:text-[#93a2a3]">
                    <span>
                      Câu {qIndex + 1} / {questions.length}
                    </span>
                    <span className="text-[#0d7c71] dark:text-[#4cc8bb]">
                      Đúng: {correctCount}
                    </span>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#e4f0ee] dark:bg-[#151e1d]">
                    <div
                      className="mint-progress-bar h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.round(((qIndex + (selectedOption !== null ? 1 : 0)) / Math.max(1, questions.length)) * 100)}%`,
                      }}
                    />
                  </div>

                  <div className="rounded-2xl border border-[#d4e3e1] bg-[#f7fbfa] p-5 dark:border-[#2f5f5e] dark:bg-[#151e1d]">
                    <p className="font-display text-base sm:text-lg font-bold leading-snug text-[#0f2524] dark:text-[#f3eee6]">
                      {currentQ.question}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {currentQ.options.map((opt, idx) => {
                      const answered = selectedOption !== null;
                      const isCorrect = idx === currentQ.answer_index;
                      const isPicked = idx === selectedOption;

                      let cls =
                        'border-[#d4e3e1] bg-white text-[#0f2524] hover:border-[#169e92] hover:bg-[#e8f5f4] dark:hover:bg-[#263a38] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#f3eee6] dark:hover:border-[#4cc8bb]';
                      if (answered) {
                        if (isCorrect) {
                          cls =
                            'border-[#2ac8bb] bg-[#dff5f2] text-[#082524] dark:border-[#4cc8bb] dark:bg-[#173b3d] dark:text-[#55ded0]';
                        } else if (isPicked) {
                          cls =
                            'border-rose-400 bg-rose-50 text-rose-800 dark:border-[#ef8585] dark:bg-rose-950/40 dark:text-[#ef8585]';
                        } else {
                          cls =
                            'border-[#e5efee] bg-[#f7fbfa] text-[#76908e] opacity-65 dark:border-[#2e423f] dark:bg-[#151e1d] dark:text-[#93a2a3]';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={answered}
                          onClick={() => handleChooseOption(idx)}
                          className={`flex items-center gap-3 rounded-xl border p-3.5 text-left text-sm font-semibold transition-all ${cls} ${
                            answered ? 'cursor-default' : 'cursor-pointer'
                          }`}
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/25 text-xs font-extrabold">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="flex-1">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedOption !== null && (
                    <div className="rounded-2xl border border-[#c3d9d6] bg-[#e8f5f4] p-4 text-xs sm:text-sm leading-relaxed text-[#0f2524] dark:border-[#2f5f5e] dark:bg-[#173b3d]/70 dark:text-[#f3eee6] animate-fade-slide">
                      <p className="flex items-center gap-1.5 font-bold text-[#0d7c71] dark:text-[#4cc8bb]">
                        <Sparkles className="h-4 w-4" />
                        <span>
                          {selectedOption === currentQ.answer_index
                            ? 'Chính xác!'
                            : `Đáp án đúng là: ${currentQ.options[currentQ.answer_index]}`}
                        </span>
                      </p>
                      <p className="mt-1.5 text-[#3e5755] dark:text-[#bac9c8]">
                        {currentQ.explanation_vi}
                      </p>
                      <div className="mt-4 flex justify-end">
                        <button
                          type="button"
                          onClick={handleNextQuestion}
                          className="inline-flex h-10 items-center gap-1.5 rounded-[11px] bg-[#2ac8bb] px-5 text-xs font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                        >
                          <span>
                            {qIndex + 1 < questions.length ? 'Câu tiếp theo' : 'Hoàn thành & Nhận +30 XP'}
                          </span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </>
          )}
        </div>

        {/* Sticky Footer Bar */}
        <div className="shrink-0 flex items-center justify-between gap-3 border-t border-[#e5efee] bg-[#f4f7f6] px-6 py-3 dark:border-[#2e423f] dark:bg-[#151e1d]">
          <span className="text-[11.5px] text-[#65807e] dark:text-[#93a2a3]">
            Nhấn <kbd className="rounded border border-[#c3d9d6] px-1.5 py-0.5 font-mono text-[10.5px] dark:border-[#2f5f5e]">Esc</kbd> hoặc nền tối để đóng
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#d4e3e1] bg-white px-4 text-xs font-bold text-[#233d3b] hover:border-[#169e92] dark:border-[#2f5f5e] dark:bg-[#1c2827] dark:text-[#f3eee6] dark:hover:border-[#4cc8bb] cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
