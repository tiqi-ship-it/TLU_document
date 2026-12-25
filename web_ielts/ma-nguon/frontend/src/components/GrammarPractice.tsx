import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  RotateCcw,
  Star,
  X,
  XCircle,
} from 'lucide-react';
import { AudioButton } from './AudioButton';
import {
  correctAnswer,
  DIFFICULTIES,
  isCorrectAnswer,
  savePracticeResult,
  shuffled,
  type DifficultyRule,
  type PracticeRecords,
} from '../lib/grammarPractice';
import type { Accent } from '../types/dictionary';
import type { GrammarDifficulty, GrammarExercise, GrammarLessonItem } from '../types/learning';

interface GrammarPracticeProps {
  lesson: GrammarLessonItem;
  nextLesson: GrammarLessonItem | null;
  records: PracticeRecords;
  defaultAccent: Accent;
  onRecordsChange: (records: PracticeRecords) => void;
  onOpenLesson: (lesson: GrammarLessonItem) => void;
  onClose: () => void;
  onCompleteLesson: (payload: {
    lesson_id: string;
    module_type: string;
    score: number;
    total_questions: number;
    event_type: 'lesson_complete';
  }) => Promise<void>;
  onToast: (type: 'success' | 'info' | 'warning' | 'error', text: string) => void;
}

interface Answered {
  question: GrammarExercise;
  number: number;
  given: string;
  correct: boolean;
}

type Screen = 'menu' | 'theory' | 'quiz' | 'result';

const PRIMARY_BTN =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-[13px] bg-[#2ac8bb] px-6 py-2 text-sm font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer';
const SECONDARY_BTN =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-[13px] border border-[var(--border-teal)] bg-[var(--surface)] px-6 py-2 text-sm font-bold text-[var(--ink-primary)] hover:border-[var(--mint)] cursor-pointer';
const LABEL = 'text-[11px] font-bold uppercase tracking-[0.12em]';

const Stars: React.FC<{ filled: number; className?: string }> = ({ filled, className = 'h-3.5 w-3.5' }) => (
  <span className="inline-flex gap-1 text-[var(--amber)]" aria-label={`${filled} trên 3 sao`}>
    {[1, 2, 3].map((n) => (
      <Star key={n} className={className} fill={n <= filled ? 'currentColor' : 'none'} />
    ))}
  </span>
);

export const GrammarPractice: React.FC<GrammarPracticeProps> = ({
  lesson,
  nextLesson,
  records,
  defaultAccent,
  onRecordsChange,
  onOpenLesson,
  onClose,
  onCompleteLesson,
  onToast,
}) => {
  const [screen, setScreen] = useState<Screen>('menu');
  const [level, setLevel] = useState<GrammarDifficulty>('easy');
  const [run, setRun] = useState(0);
  const [answers, setAnswers] = useState<Answered[]>([]);
  const [xp, setXp] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const rule = DIFFICULTIES.find((d) => d.id === level)!;
  const pool = lesson.exercises?.[level] ?? [];

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [screen, run]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    // Esc không thoát giữa lúc làm bài, để khỏi lỡ tay mất kết quả.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || screen === 'quiz') return;
      if (screen === 'menu') onClose();
      else setScreen('menu');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, onClose]);

  const startQuiz = () => {
    setAnswers([]);
    setXp(0);
    setRun((r) => r + 1);
    setScreen('quiz');
  };

  /** Lưu lượt làm. Mỗi mức chỉ cộng XP ở lần đầu vượt qua. */
  const recordRun = useCallback(
    (list: Answered[]) => {
      const correct = list.filter((a) => a.correct).length;
      const passed = correct >= rule.pass;
      const firstPass = passed && !records[lesson.id]?.[level]?.passed;
      onRecordsChange(savePracticeResult(lesson.id, level, correct, pool.length, passed));
      setAnswers(list);
      if (!firstPass) return;
      setXp(lesson.xp_reward);
      void onCompleteLesson({
        lesson_id: lesson.id,
        module_type: 'grammar',
        score: correct,
        total_questions: pool.length,
        event_type: 'lesson_complete',
      });
    },
    [lesson.id, lesson.xp_reward, level, onCompleteLesson, onRecordsChange, pool.length, records, rule.pass]
  );

  if (screen === 'menu') {
    return createPortal(
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label={`Bài học ngữ pháp: ${lesson.title}`}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <LessonMenu
          lesson={lesson}
          records={records}
          level={level}
          rule={rule}
          onLevel={setLevel}
          onClose={onClose}
          onTheory={() => setScreen('theory')}
          onQuiz={startQuiz}
        />
      </div>,
      document.body
    );
  }

  return createPortal(
    <div
      ref={scrollRef}
      className="fixed inset-0 z-50 overflow-y-auto bg-[var(--page)] text-[var(--ink-primary)]"
      role="dialog"
      aria-modal="true"
      aria-label={lesson.title}
    >
      <div className="mx-auto w-full max-w-[1040px] px-4 py-6 sm:px-6 sm:py-8">
        {screen === 'theory' && (
          <Theory
            lesson={lesson}
            defaultAccent={defaultAccent}
            onBack={() => setScreen('menu')}
            onQuiz={lesson.exercises ? startQuiz : null}
            onToast={onToast}
          />
        )}
        {screen === 'quiz' && (
          <Quiz
            key={run}
            questions={pool}
            rule={rule}
            onExit={() => setScreen('menu')}
            onRetry={startQuiz}
            onTheory={() => setScreen('theory')}
            onStopped={recordRun}
            onFinish={(list) => {
              recordRun(list);
              setScreen('result');
            }}
          />
        )}
        {screen === 'result' && (
          <Result
            lesson={lesson}
            nextLesson={nextLesson}
            rule={rule}
            answers={answers}
            xp={xp}
            onRetry={startQuiz}
            onTheory={() => setScreen('theory')}
            onMenu={() => setScreen('menu')}
            onNext={() => nextLesson && onOpenLesson(nextLesson)}
          />
        )}
      </div>
    </div>,
    document.body
  );
};

// ---------------------------------------------------------------------------
// Bảng chọn mức
// ---------------------------------------------------------------------------

const LessonMenu: React.FC<{
  lesson: GrammarLessonItem;
  records: PracticeRecords;
  level: GrammarDifficulty;
  rule: DifficultyRule;
  onLevel: (level: GrammarDifficulty) => void;
  onClose: () => void;
  onTheory: () => void;
  onQuiz: () => void;
}> = ({ lesson, records, level, rule, onLevel, onClose, onTheory, onQuiz }) => {
  const record = records[lesson.id]?.[level];
  const count = lesson.exercises?.[level]?.length ?? 0;
  const percent = (n: number) => (record ? `${Math.round((n / record.total) * 100)}%` : '–');
  const stats = [
    { value: record ? percent(record.last) : '–', label: `Điểm gần nhất · ${rule.label}` },
    { value: record ? `${record.last}/${record.total}` : '–', label: 'Số câu đúng' },
    { value: String(record?.attempts ?? 0), label: 'Lượt đã làm' },
    { value: record ? percent(record.best) : '–', label: 'Điểm cao nhất' },
  ];

  return (
    <div className="max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-[22px] border border-[var(--border-hairline)] bg-[var(--surface)] p-5 text-[var(--ink-primary)] shadow-2xl">
      <div className="flex items-start gap-3.5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[13px] bg-[#0f3a3a] font-display text-lg text-[#f3eee6]">
          {String(lesson.order).padStart(2, '0')}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[var(--ink-secondary)]">{lesson.level} · Ngữ pháp</p>
          <h2 className="font-display text-xl sm:text-2xl">{lesson.title}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border border-[var(--border-teal)] hover:border-[var(--mint)] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {lesson.exercises ? (
        <>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-[13px] border border-[var(--border-hairline)] px-2 py-3 text-center"
              >
                <p className="font-display text-lg">{s.value}</p>
                <p className="mt-0.5 text-[11px] leading-tight text-[var(--ink-secondary)]">{s.label}</p>
              </div>
            ))}
          </div>

          <p className="mt-5 text-sm font-bold">Chọn mức độ</p>
          <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Chọn mức độ">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                type="button"
                role="radio"
                aria-checked={d.id === level}
                onClick={() => onLevel(d.id)}
                className={`flex flex-col items-center gap-1 rounded-[13px] border py-3 text-sm font-bold cursor-pointer ${
                  d.id === level
                    ? 'border-[var(--mint)] bg-[#dff5f2] dark:bg-[#0f4a46]'
                    : 'border-[var(--border-hairline)] hover:border-[var(--mint)]'
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  {d.label}
                  {records[lesson.id]?.[d.id]?.passed && (
                    <Check className="h-3.5 w-3.5 text-[var(--mint)]" aria-label="đã qua" />
                  )}
                </span>
                <Stars filled={d.stars} className="h-3 w-3" />
              </button>
            ))}
          </div>
          <p className="mt-2 min-h-[92px] rounded-[13px] bg-[var(--soft)] p-4 text-sm leading-relaxed">
            <strong>Mức {rule.label}:</strong> {rule.description}
          </p>
        </>
      ) : (
        <p className="mt-4 rounded-[13px] bg-[var(--soft)] p-4 text-sm leading-relaxed">
          Bài tập của bài này đang được soạn. Bạn học lý thuyết trước nhé.
        </p>
      )}

      <div className="mt-5 grid grid-cols-2 gap-2 border-t border-[var(--border-hairline)] pt-4">
        <button type="button" onClick={onTheory} className={`${SECONDARY_BTN} flex-col !gap-0 !px-3`}>
          <span>Lý thuyết</span>
          <span className="text-[11px] font-medium opacity-80">Toàn bộ lý thuyết</span>
        </button>
        <button
          type="button"
          onClick={onQuiz}
          disabled={!count}
          className={`${PRIMARY_BTN} flex-col !gap-0 !px-3 disabled:cursor-not-allowed disabled:opacity-45`}
        >
          <span>Bài tập</span>
          <span className="text-[11px] font-medium">{count ? `${count} câu` : 'Sắp có'}</span>
        </button>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Lý thuyết
// ---------------------------------------------------------------------------

const Theory: React.FC<{
  lesson: GrammarLessonItem;
  defaultAccent: Accent;
  onBack: () => void;
  onQuiz: (() => void) | null;
  onToast: GrammarPracticeProps['onToast'];
}> = ({ lesson, defaultAccent, onBack, onQuiz, onToast }) => (
  <article className="mx-auto max-w-[820px] space-y-8 pb-10">
    <header>
      <button type="button" onClick={onBack} className={`${SECONDARY_BTN} !min-h-10 !px-4`}>
        <X className="h-3.5 w-3.5" />
        Đóng lý thuyết
      </button>
      <p className={`${LABEL} mt-6 text-[var(--coral)]`}>{lesson.category}</p>
      <h2 className="mt-1 font-display text-3xl sm:text-4xl">{lesson.title}</h2>
      <p className="mt-3 leading-relaxed text-[var(--ink-secondary)]">{lesson.explanation_vi}</p>
    </header>

    {lesson.tables?.map((table) => (
      <section key={table.title}>
        <h3 className="font-display text-xl">{table.title}</h3>
        <div className="mt-3 overflow-x-auto rounded-[16px] border border-[var(--border-hairline)] bg-[var(--surface)]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--soft)]">
              <tr>
                {table.headers.map((h, i) => (
                  <th key={i} className="px-4 py-3 font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row) => (
                <tr key={row.join('|')} className="border-t border-[var(--border-hairline)]">
                  {row.map((cell, i) => (
                    <td key={i} className={`px-4 py-3 ${i === 0 ? 'font-semibold' : ''}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    ))}

    <section>
      <h3 className="font-display text-xl">Công thức cần nhớ</h3>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {lesson.formulas.map((f) => (
          <li key={f} className="rounded-[13px] bg-[var(--soft)] px-4 py-3 text-sm font-semibold">
            {f}
          </li>
        ))}
      </ul>
    </section>

    <section>
      <h3 className="font-display text-xl">Ví dụ</h3>
      <ul className="mt-3 space-y-2">
        {lesson.examples.map((ex) => (
          <li
            key={ex.en}
            className="flex items-center justify-between gap-3 rounded-[13px] border border-[var(--border-hairline)] bg-[var(--surface)] px-4 py-3"
          >
            <div>
              <p className="font-semibold">{ex.en}</p>
              <p className="text-sm text-[var(--ink-secondary)]">{ex.vi}</p>
            </div>
            <AudioButton
              word={ex.en}
              accent={defaultAccent}
              compact
              preferTtsOnly
              label="Nghe câu ví dụ"
              onErrorToast={(m) => onToast('warning', m)}
            />
          </li>
        ))}
      </ul>
    </section>

    <section>
      <h3 className="font-display text-xl">Lỗi hay gặp</h3>
      <ul className="mt-3 space-y-2">
        {lesson.common_mistakes.map((m) => (
          <li
            key={m.wrong}
            className="space-y-1 rounded-[13px] border border-[var(--border-hairline)] bg-[var(--surface)] px-4 py-3 text-sm"
          >
            <p className="flex items-start gap-2 text-[var(--coral)]">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {m.wrong}
            </p>
            <p className="flex items-start gap-2 font-semibold">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mint)]" />
              {m.right}
            </p>
            <p className="pl-6 text-[var(--ink-secondary)]">{m.note_vi}</p>
          </li>
        ))}
      </ul>
    </section>

    <div className="flex flex-wrap justify-center gap-3">
      <button type="button" onClick={onBack} className={SECONDARY_BTN}>
        Chọn mức độ
      </button>
      {onQuiz && (
        <button type="button" onClick={onQuiz} className={PRIMARY_BTN}>
          Làm bài tập
          <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </div>
  </article>
);

// ---------------------------------------------------------------------------
// Làm bài
// ---------------------------------------------------------------------------

/** Câu có chỗ trống; trả lời xong thì điền đáp án đúng vào chỗ đó. */
const Sentence: React.FC<{ question: GrammarExercise; reveal: boolean }> = ({ question, reveal }) => {
  const parts = question.sentence.split('___');
  const answer = correctAnswer(question);
  // "her it" hoặc "are / is" điền vào hai chỗ trống
  const fills =
    parts.length > 2 ? answer.split(answer.includes(' / ') ? ' / ' : ' ') : [answer];
  return (
    <p className="font-display text-xl leading-relaxed sm:text-[1.75rem]">
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          {part}
          {i < parts.length - 1 && (
            <span
              className={`mx-1 inline-block min-w-16 rounded-t-md border-b-2 border-[var(--mint)] px-3 text-center ${
                reveal ? 'bg-[#dff5f2] dark:bg-[#173b3d]' : ''
              }`}
            >
              {reveal ? fills[i] : <span aria-label="chỗ trống">&nbsp;</span>}
            </span>
          )}
        </React.Fragment>
      ))}
    </p>
  );
};

const Quiz: React.FC<{
  questions: GrammarExercise[];
  rule: DifficultyRule;
  onExit: () => void;
  onRetry: () => void;
  onTheory: () => void;
  /** Mức Khó dừng giữa chừng vì sai hoặc hết giờ. */
  onStopped: (answers: Answered[]) => void;
  onFinish: (answers: Answered[]) => void;
}> = ({ questions, rule, onExit, onRetry, onTheory, onStopped, onFinish }) => {
  // Cố định thứ tự trong một lượt; mỗi lượt mới là một lần gắn lại component.
  const [deck] = useState(() => shuffled(questions));
  const [answers, setAnswers] = useState<Answered[]>([]);
  const [index, setIndex] = useState(0);
  const [text, setText] = useState('');
  const limit = rule.secondsPerQuestion;
  const [left, setLeft] = useState(limit ?? 0);
  const nextRef = useRef<HTMLButtonElement>(null);

  const question = deck[index];
  const options = useMemo(() => shuffled(question.options ?? []), [question]);
  const answered = answers[index];
  const stopped = !!limit && !!answered && !answered.correct;

  const submit = useCallback(
    (given: string) => {
      if (answers.length > index) return;
      const entry = { question, number: index + 1, given, correct: isCorrectAnswer(question, given) };
      const list = [...answers, entry];
      setAnswers(list);
      if (limit && !entry.correct) onStopped(list);
    },
    [answers, index, limit, onStopped, question]
  );

  useEffect(() => {
    if (!limit || answered) return;
    const deadline = Date.now() + limit * 1000;
    setLeft(limit);
    const timer = window.setInterval(() => {
      setLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    }, 200);
    return () => window.clearInterval(timer);
  }, [limit, index, answered]);

  useEffect(() => {
    if (limit && left === 0 && !answered) submit('');
  }, [limit, left, answered, submit]);

  useEffect(() => {
    // Khi mức Khó dừng thì không đặt sẵn vào nút, để khỏi lỡ nhấn Enter mà chưa đọc giải thích.
    if (answered && !stopped) nextRef.current?.focus();
  }, [answered, stopped]);

  const goNext = () => {
    if (index + 1 >= deck.length) {
      onFinish(answers);
      return;
    }
    if (limit) setLeft(limit);
    setText('');
    setIndex(index + 1);
  };

  const progress = limit
    ? (left / limit) * 100
    : (answers.length / deck.length) * 100;

  return (
    <div className="pb-10">
      <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-3">
        <div>
          <button type="button" onClick={onExit} className={`${SECONDARY_BTN} !min-h-10 !rounded-full !px-4`}>
            <X className="h-3.5 w-3.5" />
            Thoát
          </button>
        </div>
        <div className="w-40 text-center sm:w-52">
          <p className={`${LABEL} text-[var(--ink-secondary)]`}>
            Câu {index + 1}/{deck.length}
          </p>
          {limit && (
            <p
              className={`font-display text-3xl tabular-nums ${left <= 5 ? 'text-[var(--coral)]' : ''}`}
              role="timer"
            >
              0:{String(left).padStart(2, '0')}
            </p>
          )}
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--soft)]">
            <div className="mint-progress-bar h-full rounded-full" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <p className="pt-2 text-right text-sm font-bold text-[var(--ink-secondary)]">Mức {rule.label}</p>
      </div>

      <h2 className="mt-7 font-display text-2xl sm:text-4xl">{question.prompt}</h2>

      {(question.sentence || question.vi) && (
        <div className="mt-5 rounded-[18px] border border-l-4 border-[var(--border-hairline)] border-l-[var(--mint)] bg-[var(--surface)] p-5 sm:p-6">
          {question.sentence && (
            <>
              <p className={`${LABEL} mb-2 text-[var(--coral)]`}>
                {question.type === 'fill' ? 'Điền vào chỗ trống' : 'Câu hỏi'}
              </p>
              <Sentence question={question} reveal={!!answered} />
            </>
          )}
          {question.vi && (
            <div
              className={
                question.sentence ? 'mt-4 border-t border-[var(--border-hairline)] pt-4' : ''
              }
            >
              <p className={`${LABEL} text-[var(--ink-secondary)]`}>
                {question.sentence ? 'Dịch' : 'Tiếng Việt'}
              </p>
              <p className="mt-1">{question.vi}</p>
            </div>
          )}
        </div>
      )}

      {question.type === 'choice' ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {options.map((opt, i) => {
            const isRight = !!answered && opt === correctAnswer(question);
            const isWrongPick = !!answered && !answered.correct && opt === answered.given;
            return (
              <button
                key={opt}
                type="button"
                disabled={!!answered}
                onClick={() => submit(opt)}
                className={`flex min-h-14 items-center gap-3 rounded-[14px] border px-4 py-3 text-left font-semibold ${
                  isRight
                    ? 'border-[var(--mint)] bg-[#dff5f2] dark:bg-[#173b3d]'
                    : isWrongPick
                      ? 'border-[var(--coral)] bg-rose-50 text-[var(--coral)] dark:bg-[#3b2427]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface)]'
                } ${answered ? '' : 'hover:border-[var(--mint)] cursor-pointer'}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/30 text-xs">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{opt}</span>
                {isRight && <Check className="h-5 w-5 text-[var(--mint)]" aria-label="đáp án đúng" />}
                {isWrongPick && <X className="h-5 w-5" aria-label="bạn chọn sai" />}
              </button>
            );
          })}
        </div>
      ) : (
        <form
          className="mt-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) submit(text);
          }}
        >
          <label className="text-sm font-bold" htmlFor="grammar-answer">
            Đáp án của bạn
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <input
                key={index}
                id="grammar-answer"
                autoFocus
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                value={text}
                disabled={!!answered}
                onChange={(e) => setText(e.target.value)}
                placeholder="Gõ đáp án rồi nhấn Enter"
                className={`h-14 w-full rounded-[14px] border px-4 pr-12 text-lg outline-none ${
                  !answered
                    ? 'border-[var(--border-teal)] bg-[var(--surface)] focus:border-[var(--mint)]'
                    : answered.correct
                      ? 'border-[var(--mint)] bg-[#dff5f2] dark:bg-[#173b3d]'
                      : 'border-[var(--coral)] bg-rose-50 dark:bg-[#3b2427]'
                }`}
              />
              {answered &&
                (answered.correct ? (
                  <Check className="absolute right-4 top-4 h-6 w-6 text-[var(--mint)]" />
                ) : (
                  <X className="absolute right-4 top-4 h-6 w-6 text-[var(--coral)]" />
                ))}
            </div>
            {!answered && (
              <button type="submit" disabled={!text.trim()} className={`${PRIMARY_BTN} disabled:opacity-45`}>
                Kiểm tra
              </button>
            )}
          </div>
        </form>
      )}

      {answered && (
        <div aria-live="polite">
          <div
            className={`mt-5 rounded-[14px] border-l-4 bg-[var(--surface)] p-5 ${
              answered.correct ? 'border-[var(--mint)]' : 'border-[var(--coral)]'
            }`}
          >
            <p className="font-bold">
              {answered.correct
                ? 'Chính xác!'
                : `${limit && !answered.given ? 'Hết giờ. ' : ''}Đáp án đúng: ${correctAnswer(question)}`}
            </p>
            <p className={`${LABEL} mt-3 text-[var(--ink-secondary)]`}>Giải thích</p>
            <p className="mt-1 leading-relaxed">{question.explanation_vi}</p>
          </div>

          {stopped ? (
            <div className="mt-5 text-center">
              <p className="text-sm text-[var(--ink-secondary)]">
                Mức Khó dừng khi sai 1 câu. Lần này bạn đúng {answers.length - 1}/{deck.length} câu.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={onRetry} className={PRIMARY_BTN}>
                  <RotateCcw className="h-4 w-4" />
                  Làm lại
                </button>
                <button type="button" onClick={onTheory} className={SECONDARY_BTN}>
                  <BookOpen className="h-4 w-4" />
                  Ôn lại lý thuyết
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-5 flex justify-center">
              <button ref={nextRef} type="button" onClick={goNext} className={PRIMARY_BTN}>
                {index + 1 < deck.length ? 'Câu tiếp theo' : 'Xem kết quả'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Kết quả
// ---------------------------------------------------------------------------

const Result: React.FC<{
  lesson: GrammarLessonItem;
  nextLesson: GrammarLessonItem | null;
  rule: DifficultyRule;
  answers: Answered[];
  xp: number;
  onRetry: () => void;
  onTheory: () => void;
  onMenu: () => void;
  onNext: () => void;
}> = ({ lesson, nextLesson, rule, answers, xp, onRetry, onTheory, onMenu, onNext }) => {
  const wrong = answers.filter((a) => !a.correct);
  const correct = answers.length - wrong.length;
  const passed = correct >= rule.pass;
  const tiles = [
    { value: `+${xp}`, label: 'XP nhận được' },
    { value: `${correct}/${answers.length}`, label: 'Câu trả lời đúng' },
    { value: String(wrong.length), label: 'Câu trả lời chưa đúng' },
  ];

  return (
    <div className="mx-auto max-w-[760px] pb-10">
      <div className="text-center">
        <Stars filled={passed ? rule.stars : 0} className="h-7 w-7" />
        <h2 className="mt-4 font-display text-3xl sm:text-4xl">{lesson.title}</h2>
        <p className="mt-3 text-sm text-[var(--ink-secondary)]">
          {passed ? `Bạn đã qua mức ${rule.label}. ` : 'Chưa qua. '}
          Cần đúng ít nhất {rule.pass}/{answers.length} câu. Kết quả lần này là {correct}/
          {answers.length} câu.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-2">
        {tiles.map((t) => (
          <div
            key={t.label}
            className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--surface)] px-2 py-4 text-center"
          >
            <p className="font-display text-xl sm:text-2xl">{t.value}</p>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">{t.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {passed && nextLesson && (
          <button type="button" onClick={onNext} className={PRIMARY_BTN}>
            Học bài mới: {nextLesson.title}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
        <button
          type="button"
          onClick={onRetry}
          className={passed && nextLesson ? SECONDARY_BTN : PRIMARY_BTN}
        >
          <RotateCcw className="h-4 w-4" />
          Làm lại
        </button>
        <button type="button" onClick={onTheory} className={SECONDARY_BTN}>
          <BookOpen className="h-4 w-4" />
          Ôn lại lý thuyết
        </button>
        <button type="button" onClick={onMenu} className={SECONDARY_BTN}>
          Chọn mức khác
        </button>
      </div>

      {wrong.length > 0 && (
        <section className="mt-8">
          <h3 className="font-bold">Xem lại {wrong.length} câu sai</h3>
          <ul className="mt-3 space-y-3">
            {wrong.map((a) => (
              <li
                key={a.number}
                className="rounded-[16px] border border-[var(--border-hairline)] bg-[var(--surface)] p-4 text-sm"
              >
                <p className={`${LABEL} text-[var(--coral)]`}>Câu {a.number}</p>
                <p className="mt-1 font-bold">{a.question.prompt}</p>
                {a.question.sentence && <p className="mt-1">{a.question.sentence}</p>}
                {a.question.vi && (
                  <p className="mt-0.5 text-[var(--ink-secondary)]">{a.question.vi}</p>
                )}
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-[10px] bg-rose-50 p-3 text-[var(--coral)] dark:bg-[#3b2427]">
                    <p className="text-[11px] font-bold">Bạn trả lời</p>
                    <p className="mt-1 font-bold">{a.given}</p>
                  </div>
                  <div className="rounded-[10px] bg-[#dff5f2] p-3 dark:bg-[#173b3d]">
                    <p className="text-[11px] font-bold opacity-80">Đáp án đúng</p>
                    <p className="mt-1 font-bold">{correctAnswer(a.question)}</p>
                  </div>
                </div>
                <p className="mt-2 rounded-[10px] bg-[var(--soft)] p-3 leading-relaxed">
                  {a.question.explanation_vi}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
