import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Loader2, X } from 'lucide-react';
import { AudioButton } from './AudioButton';
import { checkTypingApi } from '../lib/api';
import { getPosAbbr } from '../lib/constants';
import type { FlashcardCardItem, SrsRating, TypingCheckResponse } from '../types/learning';

interface TypingCardProps {
  card: FlashcardCardItem;
  onDone: (rating: SrsRating) => Promise<void>;
  onLookupWord: (word: string) => void;
  onErrorToast: (text: string) => void;
}

function retryMessage(res: TypingCheckResponse): string {
  switch (res.reason) {
    case 'marks':
      return 'Gần đúng rồi, bạn kiểm tra lại dấu nhé.';
    case 'partial':
      return 'Gần đúng rồi, nghĩa này còn thừa hoặc thiếu một chút.';
    case 'spelling':
      return 'Gần đúng rồi, bạn xem lại chính tả nhé.';
    case 'extra':
      return `“${res.matched}” thì đúng, bạn bỏ phần còn lại đi nhé.`;
    default:
      return 'Chưa đúng. Bạn điền lại nhé.';
  }
}

/** "Deliberately (adv): ______" — type the Vietnamese meaning, retry until it is right. */
export const TypingCard: React.FC<TypingCardProps> = ({ card, onDone, onLookupWord, onErrorToast }) => {
  const [answer, setAnswer] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [rating, setRating] = useState<SrsRating | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const finished = rating !== null;
  const solved = finished && rating !== 'again';
  const posAbbr = getPosAbbr(card.pos);

  useEffect(() => {
    if (finished) nextRef.current?.focus();
    else inputRef.current?.focus();
  }, [finished]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || finished) return;
    if (!answer.trim()) {
      setFeedback('Bạn điền nghĩa vào chỗ trống trước nhé.');
      inputRef.current?.focus();
      return;
    }
    setBusy(true);
    try {
      const res = await checkTypingApi({
        word: card.headword,
        pos: card.pos,
        meaning: card.meaning_vi,
        answer: answer.trim(),
      });
      if (res.verdict === 'correct') {
        setFeedback(null);
        setRating(attempts === 0 ? 'good' : 'hard');
      } else {
        setAttempts((n) => n + 1);
        setFeedback(retryMessage(res));
        inputRef.current?.select();
      }
    } catch {
      onErrorToast('Chưa chấm được câu này. Kiểm tra kết nối rồi thử lại nhé.');
    } finally {
      setBusy(false);
    }
  };

  const handleNext = async () => {
    if (!rating || busy) return;
    setBusy(true);
    await onDone(rating);
  };

  const lineColor = solved
    ? 'border-[#169e92] text-[#0d7c71] dark:border-[#4cc8bb] dark:text-[#4cc8bb]'
    : feedback || rating === 'again'
      ? 'border-[#dc5b5b] text-[#0f2524] dark:border-[#ef8585] dark:text-[#f3eee6]'
      : 'border-[#65807e] text-[#0f2524] focus:border-[#169e92] dark:border-[#93a2a3] dark:text-[#f3eee6] dark:focus:border-[#4cc8bb]';

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="rounded-[18px] border border-[#d4e3e1] bg-[#f7fbfa] p-5 sm:p-7 dark:border-[#2e423f] dark:bg-[#212d2b]"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label
            htmlFor="typing-answer"
            className="shrink-0 text-xl sm:text-2xl font-bold text-[#0f2524] dark:text-[#cde0dd]"
          >
            {card.headword}
            {posAbbr && (
              <span className="font-normal text-[#557472] dark:text-[#93a2a3]"> ({posAbbr})</span>
            )}
            {' :'}
          </label>
          <input
            ref={inputRef}
            id="typing-answer"
            type="text"
            value={answer}
            readOnly={finished}
            onChange={(e) => {
              setAnswer(e.target.value);
              setFeedback(null);
            }}
            maxLength={300}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Nghĩa tiếng Việt"
            aria-invalid={Boolean(feedback)}
            aria-describedby="typing-feedback"
            className={`w-full min-w-0 flex-1 border-0 border-b-2 bg-transparent px-1 pb-1.5 text-lg sm:text-xl outline-none placeholder:text-base placeholder:text-[#65807e]/70 dark:placeholder:text-[#93a2a3]/60 ${lineColor}`}
          />
        </div>

        <div id="typing-feedback" role="status" className="mt-4 min-h-6 text-sm font-bold">
          {solved ? (
            <span className="inline-flex items-center gap-1.5 text-[#0d7c71] dark:text-[#4cc8bb]">
              <Check className="h-4.5 w-4.5" />
              Đúng rồi!
            </span>
          ) : rating === 'again' ? (
            <span className="text-[#557472] dark:text-[#bac9c8]">
              Từ này sẽ quay lại ở cuối phiên để bạn điền lần nữa.
            </span>
          ) : feedback ? (
            <span className="inline-flex items-center gap-1.5 text-[#c04545] dark:text-[#ef8585]">
              <X className="h-4.5 w-4.5 shrink-0" />
              {feedback}
            </span>
          ) : null}
        </div>

        {finished && (
          <div className="mt-3 space-y-3 border-t border-[#d4e3e1] pt-4 dark:border-[#2e423f]">
            <p className="text-base text-[#0f2524] dark:text-[#f3eee6]">
              <span className="text-[#557472] dark:text-[#93a2a3]">Nghĩa: </span>
              <strong>{card.meaning_vi}</strong>
            </p>
            {card.example_en && (
              <p className="text-sm text-[#3e5755] dark:text-[#bac9c8]">
                {card.example_en}
                {card.example_vi && (
                  <span className="mt-0.5 block text-[#65807e] dark:text-[#93a2a3]">{card.example_vi}</span>
                )}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <AudioButton word={card.headword} accent="uk" ipa={card.ipa_uk} onErrorToast={onErrorToast} />
              <AudioButton word={card.headword} accent="us" ipa={card.ipa_us} onErrorToast={onErrorToast} />
              <button
                type="button"
                onClick={() => onLookupWord(card.headword)}
                className="ml-auto inline-flex min-h-9 items-center gap-1 text-xs font-bold text-[#0d7c71] hover:underline dark:text-[#4cc8bb] cursor-pointer"
              >
                <span>Tra từ điển</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {!finished && (
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-11 min-w-32 items-center justify-center gap-2 rounded-full bg-[#11403d] px-6 text-sm font-bold text-white hover:bg-[#1a5652] disabled:opacity-70 cursor-pointer"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Kiểm tra
            </button>
            <button
              type="button"
              onClick={() => {
                setFeedback(null);
                setRating('again');
              }}
              className="inline-flex h-11 items-center rounded-full border border-[#b6d3d0] px-5 text-sm font-bold text-[#3e5755] hover:border-[#169e92] dark:border-[#2e423f] dark:text-[#cde0dd] dark:hover:border-[#4cc8bb] cursor-pointer"
            >
              Xem đáp án
            </button>
          </div>
        )}
      </form>

      {finished && (
        <div className="flex flex-wrap items-center justify-end gap-2.5">
          {rating === 'again' && attempts > 0 && (
            <button
              type="button"
              onClick={() => setRating('hard')}
              className="inline-flex h-11 items-center rounded-full border border-[#b6d3d0] px-5 text-sm font-bold text-[#3e5755] hover:border-[#169e92] dark:border-[#2e423f] dark:text-[#cde0dd] dark:hover:border-[#4cc8bb] cursor-pointer"
            >
              Câu của tôi cũng đúng nghĩa
            </button>
          )}
          <button
            ref={nextRef}
            type="button"
            onClick={handleNext}
            disabled={busy}
            className="inline-flex h-11 min-w-32 items-center justify-center gap-2 rounded-full bg-[#11403d] px-6 text-sm font-bold text-white hover:bg-[#1a5652] disabled:opacity-70 cursor-pointer"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Tiếp tục
          </button>
        </div>
      )}
    </div>
  );
};
