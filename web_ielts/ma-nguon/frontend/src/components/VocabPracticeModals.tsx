import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Bookmark,
  BookmarkCheck,
  Check,
  Headphones,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { AudioButton } from './AudioButton';
import { playPronunciation } from '../lib/audio';
import { CEFR_BADGE_CLASSES, getPosMeta } from '../lib/constants';
import type { Accent, CefrItem } from '../types/dictionary';
import type { LearningWordCard } from '../types/learning';

export type VocabPracticeMode = 'flashcard' | 'quiz' | 'dictation';

interface VocabPracticeModalsProps {
  mode: VocabPracticeMode | null;
  lessonId: string;
  lessonTitle: string;
  words: LearningWordCard[];
  defaultAccent: Accent;
  savedWordSet: Set<string>;
  onClose: () => void;
  onSaveWord: (card: LearningWordCard) => Promise<void>;
  onLookupWord: (word: string) => void;
  onComplete: (payload: {
    lesson_id: string;
    module_type: string;
    score?: number;
    total_questions?: number;
    event_type: 'flashcard_review' | 'quiz_complete' | 'dictation_complete';
  }) => Promise<void>;
  onToast: (type: 'success' | 'info' | 'warning' | 'error', text: string) => void;
}

interface GeneratedQuizQ {
  word: LearningWordCard;
  prompt: string;
  options: string[];
  answerIndex: number;
}

function buildVocabQuiz(words: LearningWordCard[]): GeneratedQuizQ[] {
  const usable = words.filter((w) => w.meaning_vi && w.meaning_vi.trim().length > 0);
  const pool = usable.length >= 4 ? usable : words;
  return pool.map((target, idx) => {
    const distractors = pool
      .filter((w) => w.headword_norm !== target.headword_norm)
      .sort((a, b) => {
        // deterministic pseudo-shuffle based on idx & word length
        const ka = (a.headword.charCodeAt(0) * 31 + idx * 17) % 97;
        const kb = (b.headword.charCodeAt(0) * 31 + idx * 17) % 97;
        return ka - kb;
      })
      .slice(0, 3);

    const askMeaning = idx % 2 === 0;
    const correctText = askMeaning
      ? target.meaning_vi || target.definition_en || target.headword
      : target.headword;
    const rawOpts = [
      correctText,
      ...distractors.map((d) =>
        askMeaning ? d.meaning_vi || d.definition_en || d.headword : d.headword
      ),
    ];

    // Rotate answer position deterministically so answer isn't always A
    const shift = (idx + target.headword.length) % rawOpts.length;
    const options = rawOpts.map((_, i) => rawOpts[(i + shift) % rawOpts.length]);
    const answerIndex = options.indexOf(correctText);

    return {
      word: target,
      prompt: askMeaning
        ? `Nghĩa tiếng Việt đúng của "${target.headword}" là gì?`
        : `Từ tiếng Anh nào mang nghĩa: "${target.meaning_vi || target.definition_en}"?`,
      options,
      answerIndex,
    };
  });
}

export const VocabPracticeModals: React.FC<VocabPracticeModalsProps> = ({
  mode,
  lessonId,
  lessonTitle,
  words,
  defaultAccent,
  savedWordSet,
  onClose,
  onSaveWord,
  onLookupWord,
  onComplete,
  onToast,
}) => {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quiz state
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  // Dictation state
  const [typed, setTyped] = useState('');
  const [dictChecked, setDictChecked] = useState(false);
  const [dictCorrectCount, setDictCorrectCount] = useState(0);
  const dictInputRef = useRef<HTMLInputElement>(null);

  const [finished, setFinished] = useState(false);
  const [awarded, setAwarded] = useState(false);

  const quizQuestions = useMemo(() => buildVocabQuiz(words), [words]);

  useEffect(() => {
    setIdx(0);
    setFlipped(false);
    setPickedOpt(null);
    setScore(0);
    setTyped('');
    setDictChecked(false);
    setDictCorrectCount(0);
    setFinished(false);
    setAwarded(false);
  }, [mode, lessonId]);

  useEffect(() => {
    if (!mode) return;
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
  }, [mode, onClose]);

  // Auto-play audio on dictation card load
  useEffect(() => {
    if (mode !== 'dictation' || finished || !words[idx]) return;
    const w = words[idx].headword;
    const timer = window.setTimeout(() => {
      playPronunciation({ word: w, accent: defaultAccent }).catch(() => {});
      dictInputRef.current?.focus();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [mode, idx, finished, words, defaultAccent]);

  if (!mode || words.length === 0) return null;

  const currentWord = words[idx];
  const isSaved = savedWordSet.has(`${currentWord.headword_norm}::en-vi`);

  const finishSession = async (
    eventType: 'flashcard_review' | 'quiz_complete' | 'dictation_complete',
    finalScore: number,
    total: number
  ) => {
    setFinished(true);
    if (!awarded) {
      setAwarded(true);
      await onComplete({
        lesson_id: lessonId,
        module_type: `vocab_${mode}`,
        score: finalScore,
        total_questions: total,
        event_type: eventType,
      });
    }
  };

  // Dictation letter-by-letter comparison
  const renderLetterDiff = (target: string, attempt: string) => {
    const cleanTarget = target.trim();
    const cleanAttempt = attempt.trim();
    const lowerT = cleanTarget.toLowerCase();
    const lowerA = cleanAttempt.toLowerCase();
    return (
      <div className="flex flex-wrap items-center justify-center gap-1 font-mono text-lg font-bold">
        {cleanTarget.split('').map((ch, i) => {
          const matched = lowerA[i] === lowerT[i];
          return (
            <span
              key={i}
              className={`inline-flex min-w-[24px] justify-center rounded-lg px-1.5 py-0.5 ${
                matched
                  ? 'bg-[#d4f5ee] text-[#0c6c5f] dark:bg-[#173b3d] dark:text-[#55ded0]'
                  : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-[#ef8585]'
              }`}
            >
              {ch === ' ' ? '␣' : ch}
            </span>
          );
        })}
      </div>
    );
  };

  const modeTitle =
    mode === 'flashcard'
      ? 'Học thẻ từ vựng'
      : mode === 'quiz'
        ? 'Bài tập trắc nghiệm'
        : 'Luyện nghe viết (Dictation)';

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${modeTitle} — ${lessonTitle}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] border border-[#d4e3e1] bg-white shadow-2xl dark:border-[#2f5f5e] dark:bg-[#1c2827]">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 border-b border-[#244e52] bg-[#092f35] px-6 py-4 text-[#f3eee6]">
          <div className="min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#4cc8bb]">
              {modeTitle}
            </span>
            <h2 className="truncate font-display text-lg font-extrabold">{lessonTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ luyện tập"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#bac9c8] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {finished ? (
            <div className="rounded-3xl border border-[#c3d9d6] bg-[#f4f7f6] p-8 text-center dark:border-[#2f5f5e] dark:bg-[#173b3d]/60 space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#2ac8bb] text-[#082524]">
                <Award className="h-8 w-8" />
              </div>
              <h3 className="font-display text-2xl font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                Hoàn thành {modeTitle.toLowerCase()}!
              </h3>
              <p className="text-sm text-[#3e5755] dark:text-[#bac9c8]">
                {mode === 'flashcard' ? (
                  <>
                    Bạn đã ôn xong <strong className="text-[#0d7c71] dark:text-[#4cc8bb]">{words.length} thẻ từ</strong> ·{' '}
                    <strong className="text-[#d98a0b] dark:text-[#f6ad29]">+15 XP</strong> đã được cộng!
                  </>
                ) : mode === 'quiz' ? (
                  <>
                    Điểm số: <strong className="text-[#0d7c71] dark:text-[#4cc8bb]">{score} / {quizQuestions.length}</strong> ·{' '}
                    <strong className="text-[#d98a0b] dark:text-[#f6ad29]">+30 XP</strong> đã được cộng!
                  </>
                ) : (
                  <>
                    Nghe viết chuẩn: <strong className="text-[#0d7c71] dark:text-[#4cc8bb]">{dictCorrectCount} / {words.length}</strong> từ ·{' '}
                    <strong className="text-[#d98a0b] dark:text-[#f6ad29]">+20 XP</strong> đã được cộng!
                  </>
                )}
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIdx(0);
                    setFlipped(false);
                    setPickedOpt(null);
                    setScore(0);
                    setTyped('');
                    setDictChecked(false);
                    setDictCorrectCount(0);
                    setFinished(false);
                  }}
                  className="inline-flex h-10 items-center gap-1.5 rounded-[11px] border border-[#d4e3e1] bg-white px-4 text-xs font-bold text-[#233d3b] dark:border-[#2f5f5e] dark:bg-[#1c2827] dark:text-[#f3eee6] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Luyện lại</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-10 items-center gap-1.5 rounded-[11px] bg-[#2ac8bb] px-5 text-xs font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                >
                  <span>Hoàn tất</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Progress Indicator */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#557472] dark:text-[#93a2a3]">
                  <span>
                    Từ {idx + 1} / {words.length}
                  </span>
                  <span>
                    {Math.round(((idx + 1) / words.length) * 100)}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#e4f0ee] dark:bg-[#151e1d]">
                  <div
                    className="mint-progress-bar h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.round(((idx + 1) / words.length) * 100)}%` }}
                  />
                </div>
              </div>

              {/* MODE 1: INTERACTIVE 3D-FLIP FLASHCARD */}
              {mode === 'flashcard' && (
                <div className="space-y-4">
                  <div
                    className="perspective-1000 cursor-pointer"
                    onClick={() => setFlipped((f) => !f)}
                  >
                    <div
                      className={`relative min-h-[290px] w-full transition-transform duration-500 preserve-3d ${
                        flipped ? 'rotate-y-180' : ''
                      }`}
                    >
                      {/* FRONT */}
                      <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-[24px] border border-[#c3d9d6] bg-gradient-to-b from-[#f7fbfa] to-[#ebf5f4] p-6 text-center dark:border-[#2f5f5e] dark:from-[#173b3d] dark:to-[#102b2d]">
                        <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
                          {currentWord.pos && (
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                getPosMeta(currentWord.pos).badgeClass
                              }`}
                            >
                              {getPosMeta(currentWord.pos).vi}
                            </span>
                          )}
                          {currentWord.cefr &&
                            CEFR_BADGE_CLASSES[currentWord.cefr as CefrItem['level']] && (
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                  CEFR_BADGE_CLASSES[currentWord.cefr as CefrItem['level']]
                                }`}
                              >
                                {currentWord.cefr}
                              </span>
                            )}
                        </div>

                        <h3 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0f2524] dark:text-[#f3eee6]">
                          {currentWord.headword}
                        </h3>

                        <div
                          className="mt-4 flex flex-wrap items-center justify-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <AudioButton
                            word={currentWord.headword}
                            accent="uk"
                            ipa={currentWord.ipa_uk}
                            onErrorToast={(m) => onToast('warning', m)}
                          />
                          <AudioButton
                            word={currentWord.headword}
                            accent="us"
                            ipa={currentWord.ipa_us}
                            onErrorToast={(m) => onToast('warning', m)}
                          />
                        </div>

                        <p className="mt-6 text-xs font-medium text-[#65807e] dark:text-[#93a2a3]">
                          Chạm vào thẻ để lật xem nghĩa &amp; ví dụ
                        </p>
                      </div>

                      {/* BACK */}
                      <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-[24px] border border-[#2ac8bb] bg-white p-6 dark:border-[#4cc8bb] dark:bg-[#092f35]">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-lg font-extrabold text-[#0d7c71] dark:text-[#4cc8bb]">
                              {currentWord.headword}
                            </span>
                            <span className="font-mono text-xs text-[#65807e] dark:text-[#93a2a3]">
                              {currentWord.ipa_us || currentWord.ipa_uk || ''}
                            </span>
                          </div>
                          <p className="font-display text-xl font-bold text-[#0f2524] dark:text-[#f3eee6]">
                            {currentWord.meaning_vi || currentWord.definition_en}
                          </p>
                          {currentWord.definition_en && (
                            <p className="text-xs leading-relaxed text-[#557472] dark:text-[#bac9c8]">
                              {currentWord.definition_en}
                            </p>
                          )}
                          {currentWord.example_en && (
                            <div className="rounded-xl border border-[#d4e3e1] bg-[#f4f7f6] p-3 text-xs dark:border-[#2f5f5e] dark:bg-[#173b3d]/70">
                              <p className="font-medium text-[#0f2524] dark:text-[#f3eee6]">
                                &ldquo;{currentWord.example_en}&rdquo;
                              </p>
                              {currentWord.example_vi && (
                                <p className="mt-1 text-[#557472] dark:text-[#bac9c8]">
                                  {currentWord.example_vi}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        <div
                          className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e5efee] pt-3 dark:border-[#2f5f5e]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onSaveWord(currentWord)}
                            className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] border px-3 text-xs font-bold cursor-pointer ${
                              isSaved
                                ? 'border-[#f6ad29]/60 bg-[#f6ad29]/15 text-[#d98a0b] dark:text-[#f6ad29]'
                                : 'border-[#2f5f5e] bg-[#173b3d] text-[#f3eee6] hover:border-[#4cc8bb]'
                            }`}
                          >
                            {isSaved ? (
                              <>
                                <BookmarkCheck className="h-3.5 w-3.5" />
                                <span>Đã lưu ôn tập</span>
                              </>
                            ) : (
                              <>
                                <Bookmark className="h-3.5 w-3.5" />
                                <span>+ Lưu ôn tập</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onLookupWord(currentWord.headword);
                            }}
                            className="inline-flex h-9 items-center gap-1 text-xs font-bold text-[#0d7c71] hover:underline dark:text-[#4cc8bb] cursor-pointer"
                          >
                            <span>Tra chi tiết</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Prev / Flip / Next */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => {
                        setIdx((i) => Math.max(0, i - 1));
                        setFlipped(false);
                      }}
                      className="inline-flex h-10 items-center gap-1.5 rounded-[11px] border border-[#d4e3e1] px-4 text-xs font-bold text-[#3e5755] disabled:opacity-40 dark:border-[#2e423f] dark:text-[#bac9c8] cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Thẻ trước</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFlipped((f) => !f)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-[11px] border border-[#169e92] bg-[#e0f5f3] px-4 text-xs font-bold text-[#0d7c71] dark:border-[#4cc8bb] dark:bg-[#173b3d] dark:text-[#4cc8bb] cursor-pointer"
                    >
                      <span>Lật thẻ</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (idx + 1 < words.length) {
                          setIdx((i) => i + 1);
                          setFlipped(false);
                        } else {
                          finishSession('flashcard_review', words.length, words.length);
                        }
                      }}
                      className="inline-flex h-10 items-center gap-1.5 rounded-[11px] bg-[#2ac8bb] px-5 text-xs font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                    >
                      <span>{idx + 1 < words.length ? 'Thẻ tiếp' : 'Hoàn thành (+15 XP)'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* MODE 2: AUTO-GENERATED VOCAB QUIZ */}
              {mode === 'quiz' && quizQuestions[idx] && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#d4e3e1] bg-[#f7fbfa] p-5 dark:border-[#2f5f5e] dark:bg-[#151e1d]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-base sm:text-lg font-bold text-[#0f2524] dark:text-[#f3eee6]">
                        {quizQuestions[idx].prompt}
                      </p>
                      <AudioButton
                        word={quizQuestions[idx].word.headword}
                        accent={defaultAccent}
                        compact
                        onErrorToast={(m) => onToast('warning', m)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {quizQuestions[idx].options.map((opt, optIdx) => {
                      const answered = pickedOpt !== null;
                      const isCorrect = optIdx === quizQuestions[idx].answerIndex;
                      const isPicked = optIdx === pickedOpt;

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
                            'border-[#e5efee] opacity-60 dark:border-[#2e423f] dark:text-[#93a2a3]';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={answered}
                          onClick={() => {
                            setPickedOpt(optIdx);
                            if (optIdx === quizQuestions[idx].answerIndex) {
                              setScore((s) => s + 1);
                            }
                          }}
                          className={`flex items-center gap-3 rounded-xl border p-3.5 text-left text-sm font-semibold transition-all ${cls} ${
                            answered ? 'cursor-default' : 'cursor-pointer'
                          }`}
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/25 text-xs font-extrabold">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="flex-1">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {pickedOpt !== null && (
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#c3d9d6] bg-[#e8f5f4] px-4 py-3 text-xs dark:border-[#2f5f5e] dark:bg-[#173b3d]/70">
                      <span className="font-bold text-[#0d7c71] dark:text-[#4cc8bb]">
                        {quizQuestions[idx].word.headword}{' '}
                        <span className="font-mono font-normal opacity-80">
                          {quizQuestions[idx].word.ipa_us || quizQuestions[idx].word.ipa_uk || ''}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (idx + 1 < quizQuestions.length) {
                            setIdx((i) => i + 1);
                            setPickedOpt(null);
                          } else {
                            finishSession('quiz_complete', score, quizQuestions.length);
                          }
                        }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#2ac8bb] px-4 text-xs font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                      >
                        <span>{idx + 1 < quizQuestions.length ? 'Tiếp theo' : 'Hoàn thành (+30 XP)'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* MODE 3: DICTATION PRACTICE */}
              {mode === 'dictation' && (
                <div className="space-y-5">
                  <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#c3d9d6] bg-[#f4f7f6] p-6 text-center dark:border-[#2f5f5e] dark:bg-[#173b3d]/55">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#092f35] text-[#4cc8bb]">
                      <Headphones className="h-7 w-7" />
                    </span>
                    <p className="text-xs font-semibold text-[#557472] dark:text-[#bac9c8]">
                      Nghe phát âm và gõ lại đúng chính tả tiếng Anh
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => playPronunciation({ word: currentWord.headword, accent: 'us' })}
                        className="inline-flex h-10 items-center gap-2 rounded-[11px] bg-[#2ac8bb] px-4 text-xs font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4" />
                        <span>Nghe giọng US</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => playPronunciation({ word: currentWord.headword, accent: 'uk' })}
                        className="inline-flex h-10 items-center gap-2 rounded-[11px] border border-[#d4e3e1] bg-white px-4 text-xs font-bold text-[#0f2524] hover:border-[#169e92] dark:border-[#2f5f5e] dark:bg-[#1c2827] dark:text-[#f3eee6] cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4 text-[#4cc8bb]" />
                        <span>Nghe giọng UK</span>
                      </button>
                    </div>
                    {currentWord.meaning_vi && (
                      <p className="mt-1 text-xs text-[#65807e] dark:text-[#93a2a3]">
                        Gợi ý nghĩa: <strong className="text-[#0f2524] dark:text-[#f3eee6]">{currentWord.meaning_vi}</strong>
                      </p>
                    )}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!dictChecked) {
                        setDictChecked(true);
                        if (typed.trim().toLowerCase() === currentWord.headword.trim().toLowerCase()) {
                          setDictCorrectCount((c) => c + 1);
                        }
                      } else {
                        if (idx + 1 < words.length) {
                          setIdx((i) => i + 1);
                          setTyped('');
                          setDictChecked(false);
                        } else {
                          finishSession('dictation_complete', dictCorrectCount, words.length);
                        }
                      }
                    }}
                    className="space-y-4"
                  >
                    <div className="flex gap-2">
                      <input
                        ref={dictInputRef}
                        type="text"
                        value={typed}
                        disabled={dictChecked}
                        onChange={(e) => setTyped(e.target.value)}
                        placeholder="Nhập từ tiếng Anh bạn vừa nghe..."
                        autoComplete="off"
                        spellCheck={false}
                        className="flex-1 rounded-[12px] border border-[#c3d9d6] bg-white px-4 py-3 font-mono text-base font-bold text-[#0f2524] focus:border-[#2ac8bb] focus:outline-none dark:border-[#2f5f5e] dark:bg-[#151e1d] dark:text-[#f3eee6]"
                      />
                      {!dictChecked && (
                        <button
                          type="submit"
                          className="inline-flex h-[50px] items-center gap-1.5 rounded-[11px] bg-[#2ac8bb] px-5 text-xs font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                        >
                          <Check className="h-4 w-4" />
                          <span>Kiểm tra</span>
                        </button>
                      )}
                    </div>

                    {dictChecked && (
                      <div className="rounded-2xl border border-[#c3d9d6] bg-[#f7fbfa] p-4 space-y-3 text-center dark:border-[#2f5f5e] dark:bg-[#151e1d] animate-fade-slide">
                        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0d7c71] dark:text-[#4cc8bb]">
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>
                            {typed.trim().toLowerCase() === currentWord.headword.trim().toLowerCase()
                              ? 'Chính xác tuyệt đối!'
                              : 'So sánh từng chữ cái với đáp án chuẩn:'}
                          </span>
                        </p>
                        {renderLetterDiff(currentWord.headword, typed)}
                        <p className="font-mono text-xs text-[#557472] dark:text-[#93a2a3]">
                          {currentWord.ipa_us || currentWord.ipa_uk || ''} · {currentWord.meaning_vi}
                        </p>
                        <div className="pt-1">
                          <button
                            type="submit"
                            className="inline-flex h-10 items-center gap-1.5 rounded-[11px] bg-[#2ac8bb] px-5 text-xs font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                          >
                            <span>{idx + 1 < words.length ? 'Từ tiếp theo' : 'Hoàn thành (+20 XP)'}</span>
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
