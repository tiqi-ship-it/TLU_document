import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  Award,
  Bookmark,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { AudioButton } from './AudioButton';
import { FavoritesView } from './FavoritesView';
import { HistoryView } from './HistoryView';
import { CreateDeckModal } from './CreateDeckModal';
import { TypingCard } from './TypingCard';
import { prepareTypingApi } from '../lib/api';
import { loadReviewMode, saveReviewMode } from '../lib/storage';
import type {
  Accent,
  FavoriteItem,
  HistoryItem,
  LanguagePair,
  TopicItem,
  UserProfile,
} from '../types/dictionary';
import type {
  EnrichedDeckItem,
  FlashcardCardItem,
  FlashcardDeckItem,
  ReviewMode,
  ReviewSubTab,
  SrsRating,
} from '../types/learning';

interface ReviewViewProps {
  subTab: ReviewSubTab;
  decks: FlashcardDeckItem[];
  favorites: FavoriteItem[];
  topics: TopicItem[];
  history: HistoryItem[];
  favoriteWordSet: Set<string>;
  user: UserProfile | null;
  defaultAccent: Accent;
  onChangeSubTab: (sub: ReviewSubTab) => void;
  onGoToRoadmap: () => void;
  onLookupWord: (word: string, lang?: LanguagePair) => void;
  onCreateDeck: (payload: {
    title: string;
    description: string;
    color: string;
    cards: EnrichedDeckItem[];
  }) => Promise<void>;
  onDeleteDeck: (deckId: number | string) => Promise<void>;
  onReviewCard: (
    deckId: number | string,
    cardId: number | string,
    rating: SrsRating,
    isVirtualFavorite: boolean
  ) => Promise<void>;
  onUpdateFavorite: (
    id: number | string,
    updates: { topics?: string[]; personal_note?: string }
  ) => Promise<void>;
  onDeleteFavorite: (id: number | string) => Promise<void>;
  onCreateTopic: (name: string, color?: string) => Promise<TopicItem | null>;
  onDeleteTopic: (topicId: number | string) => Promise<void>;
  onToggleFavoriteFromHistory: (item: HistoryItem) => Promise<void>;
  onDeleteHistoryOne: (id: number | string) => Promise<void>;
  onDeleteHistorySelected: (ids: Array<number | string>) => Promise<void>;
  onClearHistoryAll: () => Promise<void>;
  onOpenAuth: () => void;
  onToast: (type: 'success' | 'info' | 'warning' | 'error', text: string) => void;
}

interface ReviewSessionCard {
  deckId: number | string;
  isVirtualFavorite: boolean;
  card: FlashcardCardItem;
}

const REVIEW_MODES: Array<{ id: ReviewMode; label: string; hint: string }> = [
  { id: 'flip', label: 'Lật thẻ', hint: 'Xem từ, nhớ nghĩa rồi lật thẻ và tự đánh giá.' },
  { id: 'typing', label: 'Điền từ', hint: 'Gõ nghĩa tiếng Việt vào chỗ trống, sai thì điền lại.' },
];

const outlinePill =
  'inline-flex h-11 items-center justify-center rounded-full border border-[#b6d3d0] px-[18px] text-sm font-bold text-[#0f2524] transition-colors hover:border-[#169e92] disabled:cursor-not-allowed disabled:text-[#65807e] disabled:hover:border-[#b6d3d0] dark:border-[#2e423f] dark:text-[#cde0dd] dark:hover:border-[#4cc8bb] dark:disabled:text-[#93a2a3] dark:disabled:hover:border-[#2e423f] cursor-pointer';
const primaryPill =
  'inline-flex h-11 items-center justify-center rounded-full bg-[#11403d] px-5 text-sm font-bold text-white transition-colors hover:bg-[#1a5652] cursor-pointer';

/** Fill in the part of speech and full meaning, and leave out cards with nothing to type. */
async function prepareTypingQueue(items: ReviewSessionCard[]): Promise<ReviewSessionCard[]> {
  const queue: ReviewSessionCard[] = [];
  for (let i = 0; i < items.length; i += 100) {
    const batch = items.slice(i, i + 100);
    const res = await prepareTypingApi(
      batch.map(({ card }) => ({
        word: card.headword.slice(0, 120),
        pos: card.pos,
        meaning: card.meaning_vi.slice(0, 500),
        definition_en: card.definition_en?.slice(0, 500) ?? null,
      }))
    );
    batch.forEach((item, k) => {
      const key = res.items[k];
      if (!key?.answerable) return;
      queue.push({ ...item, card: { ...item.card, pos: key.pos, meaning_vi: key.meaning_vi } });
    });
  }
  return queue;
}

export const ReviewView: React.FC<ReviewViewProps> = ({
  subTab,
  decks,
  favorites,
  topics,
  history,
  favoriteWordSet,
  user,
  defaultAccent,
  onChangeSubTab,
  onGoToRoadmap,
  onLookupWord,
  onCreateDeck,
  onDeleteDeck,
  onReviewCard,
  onUpdateFavorite,
  onDeleteFavorite,
  onCreateTopic,
  onDeleteTopic,
  onToggleFavoriteFromHistory,
  onDeleteHistoryOne,
  onDeleteHistorySelected,
  onClearHistoryAll,
  onOpenAuth,
  onToast,
}) => {
  // Build automatic virtual deck from Saved Favorites
  const favoritesVirtualCards: FlashcardCardItem[] = useMemo(
    () =>
      favorites.map((fav) => ({
        id: `fav-${fav.id}`,
        deck_id: 'virtual-favorites',
        headword: fav.headword,
        headword_norm: fav.headword_norm,
        pos: fav.pos_snapshot,
        cefr: fav.cefr_snapshot,
        ipa_uk: fav.ipa_snapshot,
        ipa_us: fav.ipa_snapshot,
        meaning_vi: fav.meaning_snapshot || '',
        definition_en: null,
        example_en: null,
        example_vi: null,
        note: fav.personal_note || '',
        ease_factor: 2.5,
        interval_days: 0,
        repetitions: 0,
        lapses: 0,
        next_review_at: fav.created_at,
        last_reviewed_at: null,
        is_due: true,
        mastered: false,
        created_at: fav.created_at,
      })),
    [favorites]
  );

  const customCardCount = useMemo(
    () => decks.reduce((acc, d) => acc + (d.card_count || d.cards?.length || 0), 0),
    [decks]
  );
  const customDueCount = useMemo(
    () => decks.reduce((acc, d) => acc + (d.due_count || 0), 0),
    [decks]
  );
  const totalCards = customCardCount + favoritesVirtualCards.length;
  const totalDue = customDueCount + favoritesVirtualCards.length;

  const [createOpen, setCreateOpen] = useState(false);
  const [reviewMode, setReviewMode] = useState<ReviewMode>(loadReviewMode);

  // Expanded deck preview
  const [expandedDeckId, setExpandedDeckId] = useState<number | string | null>(null);

  // Active 3D-Flip SM-2 Review Session
  const [sessionMode, setSessionMode] = useState<ReviewMode>('flip');
  const [starting, setStarting] = useState(false);
  const [sessionTitle, setSessionTitle] = useState<string>('');
  const [sessionQueue, setSessionQueue] = useState<ReviewSessionCard[]>([]);
  const [sessionIdx, setSessionIdx] = useState(0);
  const [sessionFlipped, setSessionFlipped] = useState(false);
  const [sessionDoneCount, setSessionDoneCount] = useState(0);
  const [sessionFinished, setSessionFinished] = useState(false);

  useEffect(() => {
    if (sessionQueue.length === 0) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSessionQueue([]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [sessionQueue.length]);

  const startReviewSession = async (title: string, items: ReviewSessionCard[]) => {
    if (items.length === 0) {
      onToast(
        'info',
        'Chưa có thẻ nào để ôn. Hãy lưu từ khi tra cứu hoặc nhấn "+ Tạo bộ thẻ"!'
      );
      return;
    }
    let queue = items;
    if (reviewMode === 'typing') {
      if (starting) return;
      setStarting(true);
      try {
        queue = await prepareTypingQueue(items);
      } catch {
        onToast('error', 'Chưa mở được phần điền từ. Kiểm tra kết nối rồi thử lại nhé.');
        return;
      } finally {
        setStarting(false);
      }
      const skipped = items.length - queue.length;
      if (queue.length === 0) {
        onToast('warning', 'Các thẻ này chưa có nghĩa tiếng Việt nên chưa điền từ được.');
        return;
      }
      if (skipped > 0) onToast('info', `Bỏ qua ${skipped} thẻ chưa có nghĩa tiếng Việt.`);
    }
    setSessionMode(reviewMode);
    setSessionTitle(title);
    setSessionQueue(queue);
    setSessionIdx(0);
    setSessionFlipped(false);
    setSessionDoneCount(0);
    setSessionFinished(false);
  };

  const handleReviewAllNow = () => {
    const dueQueue: ReviewSessionCard[] = [];
    for (const deck of decks) {
      for (const card of deck.cards || []) {
        if (card.is_due) {
          dueQueue.push({ deckId: deck.id, isVirtualFavorite: false, card });
        }
      }
    }
    for (const favCard of favoritesVirtualCards) {
      dueQueue.push({ deckId: 'virtual-favorites', isVirtualFavorite: true, card: favCard });
    }
    if (dueQueue.length > 0) {
      startReviewSession('Phiên ôn tập hôm nay', dueQueue.slice(0, 30));
      return;
    }
    // Fallback: review all custom cards even if none strictly due yet
    const allCards: ReviewSessionCard[] = decks.flatMap((d) =>
      (d.cards || []).map((card) => ({ deckId: d.id, isVirtualFavorite: false, card }))
    );
    startReviewSession('Ôn lại tất cả bộ thẻ', allCards.slice(0, 30));
  };

  const handleRateCard = async (rating: SrsRating) => {
    const item = sessionQueue[sessionIdx];
    if (!item) return;

    await onReviewCard(item.deckId, item.card.id, rating, item.isVirtualFavorite);
    setSessionDoneCount((c) => c + 1);

    // If 'again' (Quên), re-append card to end of current session queue for immediate re-practice!
    let nextQueue = sessionQueue;
    if (rating === 'again' && sessionQueue.length < 40) {
      nextQueue = [...sessionQueue, item];
      setSessionQueue(nextQueue);
    }

    if (sessionIdx + 1 < nextQueue.length) {
      setSessionIdx((i) => i + 1);
      setSessionFlipped(false);
    } else {
      setSessionFinished(true);
    }
  };

  const chooseReviewMode = (mode: ReviewMode) => {
    setReviewMode(mode);
    saveReviewMode(mode);
  };

  const activeSessionItem = sessionQueue[sessionIdx];

  return (
    <div className="mx-auto max-w-[1340px] space-y-6 animate-fade-slide">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[1.66rem] leading-tight text-[#0f2524] dark:text-[#cde0dd]">
            Bộ thẻ ôn tập
          </h1>
          <p className="mt-1.5 text-[15px] text-[#3e5755] dark:text-[#d3dedc]">
            {totalCards === 0
              ? 'Chưa có thẻ nào để ôn.'
              : totalDue === 0
                ? `${totalCards} thẻ, hôm nay chưa có thẻ nào đến hạn.`
                : `${totalCards} thẻ, ${totalDue} thẻ đến hạn hôm nay.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleReviewAllNow}
            disabled={totalCards === 0 || starting}
            className={outlinePill}
          >
            Ôn ngay
          </button>
          <button type="button" onClick={() => setCreateOpen(true)} className={outlinePill}>
            + Tạo bộ thẻ
          </button>
          <button type="button" onClick={onGoToRoadmap} className={outlinePill}>
            Về lộ trình
          </button>
        </div>
      </header>

      {/* Clean Sub-Tab Bar */}
      <div
        role="tablist"
        aria-label="Khu vực ôn tập"
        className="flex flex-wrap gap-x-6 gap-y-1 border-b border-[#d4e3e1] dark:border-[#2e423f]"
      >
        {(
          [
            {
              id: 'decks' as ReviewSubTab,
              label: 'Bộ thẻ ôn tập',
              count: decks.length + (favorites.length > 0 ? 1 : 0),
            },
            {
              id: 'favorites' as ReviewSubTab,
              label: 'Từ đã lưu',
              count: favorites.length,
            },
            {
              id: 'history' as ReviewSubTab,
              label: 'Lịch sử tra cứu',
              count: history.length,
            },
          ] as const
        ).map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeSubTab(t.id)}
              className={`-mb-px min-h-11 border-b-[3px] text-sm font-bold transition-colors cursor-pointer ${
                active
                  ? 'border-[#169e92] text-[#0f2524] dark:border-[#4cc8bb] dark:text-[#cde0dd]'
                  : 'border-transparent text-[#557472] hover:text-[#0f2524] dark:text-[#93a2a3] dark:hover:text-[#cde0dd]'
              }`}
            >
              {t.label}
              {t.count > 0 && <span className="ml-1.5 font-normal">{t.count}</span>}
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: BỘ THẺ ÔN TẬP (DECKS) */}
      {subTab === 'decks' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span id="review-mode-label" className="text-sm font-bold text-[#0f2524] dark:text-[#cde0dd]">
              Kiểu ôn tập
            </span>
            <div
              role="group"
              aria-labelledby="review-mode-label"
              className="inline-flex gap-1 rounded-full border border-[#d4e3e1] bg-white p-1 dark:border-[#2e423f] dark:bg-[#212d2b]"
            >
              {REVIEW_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={reviewMode === m.id}
                  onClick={() => chooseReviewMode(m.id)}
                  className={`h-10 rounded-full px-5 text-sm font-bold transition-colors cursor-pointer ${
                    reviewMode === m.id
                      ? 'bg-[#11403d] text-white'
                      : 'text-[#557472] hover:text-[#0f2524] dark:text-[#93a2a3] dark:hover:text-[#cde0dd]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <span className="text-sm text-[#557472] dark:text-[#93a2a3]">
              {REVIEW_MODES.find((m) => m.id === reviewMode)?.hint}
            </span>
          </div>

          {decks.length === 0 && favorites.length === 0 ? (
            <section className="rounded-[18px] border border-[#d4e3e1] bg-white px-5 py-[26px] dark:border-[#2e423f] dark:bg-[#212d2b]">
              <h2 className="font-sans text-base font-bold text-[#0f2524] dark:text-[#cde0dd]">
                Chưa có bộ thẻ nào
              </h2>
              <div className="mt-2 max-w-[633px] space-y-2 text-sm leading-relaxed text-[#557472] dark:text-[#93a2a3]">
                <p>Khi tra từ điển hoặc học trong Lộ trình, bấm “Lưu ôn tập” là từ đó tự vào đây.</p>
                <p>Bạn cũng có thể tự tạo bộ thẻ: gõ từng từ, dán danh sách có sẵn hoặc nhập từ file Excel.</p>
              </div>
              <button type="button" onClick={() => setCreateOpen(true)} className={`${primaryPill} mt-3`}>
                + Tạo bộ thẻ
              </button>
            </section>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* Automatic Virtual Deck from Favorites */}
              {favoritesVirtualCards.length > 0 && (
                <div className="flex flex-col justify-between rounded-[18px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#212d2b]">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800 dark:bg-[#f6ad29]/20 dark:text-[#f6ad29]">
                        <Bookmark className="h-3 w-3" />
                        <span>Bộ thẻ tự động</span>
                      </span>
                      <span className="font-mono text-xs font-bold text-[#0d7c71] dark:text-[#4cc8bb]">
                        {favoritesVirtualCards.length} thẻ
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                      Từ đã lưu của bạn
                    </h3>
                    <p className="mt-1 text-xs text-[#557472] dark:text-[#bac9c8]">
                      Đồng bộ tức thì mọi từ bạn nhấn &ldquo;Lưu ôn tập&rdquo; từ Từ điển &amp; Lộ trình.
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-[#e5efee] pt-4 dark:border-[#2f5f5e]">
                    <button
                      type="button"
                      onClick={() =>
                        startReviewSession(
                          'Từ đã lưu của bạn',
                          favoritesVirtualCards.map((card) => ({
                            deckId: 'virtual-favorites',
                            isVirtualFavorite: true,
                            card,
                          }))
                        )
                      }
                      className="flex-1 inline-flex h-11 items-center justify-center rounded-full bg-[#11403d] px-4 text-sm font-bold text-white hover:bg-[#1a5652] cursor-pointer"
                    >
                      <span>Ôn bộ này</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeSubTab('favorites')}
                      className="inline-flex h-10 items-center gap-1 rounded-[10px] border border-[#d4e3e1] px-3 text-xs font-bold text-[#3e5755] hover:border-[#169e92] dark:border-[#2f5f5e] dark:text-[#bac9c8] cursor-pointer"
                    >
                      <span>Quản lý</span>
                    </button>
                  </div>
                </div>
              )}

              {/* User Custom Decks */}
              {decks.map((deck) => {
                const cards = deck.cards || [];
                const isExpanded = expandedDeckId === deck.id;
                const masteredPct =
                  deck.card_count > 0
                    ? Math.round((deck.mastered_count / deck.card_count) * 100)
                    : 0;

                return (
                  <div
                    key={deck.id}
                    className="flex flex-col justify-between rounded-[18px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#212d2b]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-[#082524]"
                          style={{ backgroundColor: deck.color || '#2ac8bb' }}
                        >
                          <span>{deck.due_count} cần ôn</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteDeck(deck.id)}
                          title="Xóa bộ thẻ"
                          aria-label={`Xóa bộ thẻ ${deck.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#65807e] hover:bg-rose-50 hover:text-rose-600 dark:text-[#93a2a3] dark:hover:bg-rose-950/35 dark:hover:text-[#ef8585] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <h3 className="mt-3 font-display text-lg font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                        {deck.title}
                      </h3>
                      {deck.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-[#557472] dark:text-[#bac9c8]">
                          {deck.description}
                        </p>
                      )}

                      <div className="mt-3.5 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-[#557472] dark:text-[#93a2a3]">
                          <span>{deck.card_count} thẻ từ</span>
                          <span>Thành thạo {masteredPct}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e4f0ee] dark:bg-[#151e1d]">
                          <div
                            className="mint-progress-bar h-full rounded-full"
                            style={{ width: `${Math.max(4, masteredPct)}%` }}
                          />
                        </div>
                      </div>

                      {isExpanded && cards.length > 0 && (
                        <div className="mt-3 max-h-44 space-y-1.5 overflow-y-auto border-t border-[#e5efee] pt-3 dark:border-[#2e423f]">
                          {cards.map((c) => (
                            <div
                              key={c.id}
                              className="flex items-center justify-between gap-2 rounded-lg bg-[#f4f7f6] px-2.5 py-1.5 text-xs dark:bg-[#151e1d]"
                            >
                              <button
                                type="button"
                                onClick={() => onLookupWord(c.headword, 'en-vi')}
                                className="truncate font-bold text-[#0f2524] hover:text-[#0d7c71] dark:text-[#f3eee6] dark:hover:text-[#4cc8bb] cursor-pointer text-left"
                              >
                                {c.headword}
                              </button>
                              <span className="truncate text-[11px] text-[#557472] dark:text-[#93a2a3]">
                                {c.meaning_vi}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-[#e5efee] pt-4 dark:border-[#2e423f]">
                      <button
                        type="button"
                        onClick={() =>
                          startReviewSession(
                            deck.title,
                            cards.map((card) => ({
                              deckId: deck.id,
                              isVirtualFavorite: false,
                              card,
                            }))
                          )
                        }
                        className="flex-1 inline-flex h-11 items-center justify-center rounded-full bg-[#11403d] px-4 text-sm font-bold text-white hover:bg-[#1a5652] cursor-pointer"
                      >
                          <span>Ôn bộ thẻ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedDeckId(isExpanded ? null : deck.id)}
                        className="inline-flex h-10 items-center rounded-[10px] border border-[#d4e3e1] px-3 text-xs font-bold text-[#3e5755] dark:border-[#2e423f] dark:text-[#bac9c8] cursor-pointer"
                      >
                        {isExpanded ? 'Ẩn thẻ' : 'Xem thẻ'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: TỪ ĐÃ LƯU */}
      {subTab === 'favorites' && (
        <FavoritesView
          favorites={favorites}
          topics={topics}
          user={user}
          defaultAccent={defaultAccent}
          embedded
          onLookupWord={onLookupWord}
          onUpdateFavorite={onUpdateFavorite}
          onDeleteFavorite={onDeleteFavorite}
          onCreateTopic={onCreateTopic}
          onDeleteTopic={onDeleteTopic}
          onOpenAuth={onOpenAuth}
          onToast={onToast}
        />
      )}

      {/* SUB-TAB 3: LỊCH SỬ TRA CỨU */}
      {subTab === 'history' && (
        <HistoryView
          history={history}
          favoriteWordSet={favoriteWordSet}
          onLookupWord={onLookupWord}
          onToggleFavoriteFromHistory={onToggleFavoriteFromHistory}
          onDeleteOne={onDeleteHistoryOne}
          onDeleteSelected={onDeleteHistorySelected}
          onClearAll={onClearHistoryAll}
        />
      )}

      {createOpen && (
        <CreateDeckModal
          onClose={() => setCreateOpen(false)}
          onCreateDeck={onCreateDeck}
          onToast={onToast}
        />
      )}

      {/* REVIEW SESSION: flip or typed answer */}
      {sessionQueue.length > 0 &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={`Phiên ôn tập SM-2: ${sessionTitle}`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSessionQueue([]);
            }}
          >
            <div className="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] border border-[#2f5f5e] bg-white shadow-2xl dark:bg-[#1c2827]">
              <div className="shrink-0 flex items-center justify-between border-b border-[#244e52] bg-[#092f35] px-6 py-4 text-[#f3eee6]">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#4cc8bb]">
                  {sessionMode === 'typing' ? 'Điền từ' : 'Lật thẻ'} · +15 XP / thẻ
                </span>
                <h2 className="font-display text-lg font-extrabold">{sessionTitle}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSessionQueue([])}
                aria-label="Đóng phiên ôn tập"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#bac9c8] hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {sessionFinished ? (
                <div className="rounded-3xl border border-[#c3d9d6] bg-[#f4f7f6] p-8 text-center dark:border-[#2f5f5e] dark:bg-[#173b3d]/60 space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#2ac8bb] text-[#082524]">
                    <Award className="h-8 w-8" />
                  </div>
                  <h3 className="font-display text-2xl font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                    Tuyệt vời! Đã hoàn thành phiên ôn tập
                  </h3>
                  <p className="text-sm text-[#3e5755] dark:text-[#bac9c8]">
                    Bạn vừa ôn <strong className="text-[#0d7c71] dark:text-[#4cc8bb]">{sessionDoneCount} lượt thẻ</strong> và nhận được{' '}
                    <strong className="text-[#d98a0b] dark:text-[#f6ad29]">+{sessionDoneCount * 15} XP</strong>!
                  </p>
                  <div className="flex justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSessionIdx(0);
                        setSessionFlipped(false);
                        setSessionDoneCount(0);
                        setSessionFinished(false);
                      }}
                      className="inline-flex h-10 items-center gap-1.5 rounded-[11px] border border-[#d4e3e1] px-4 text-xs font-bold text-[#3e5755] dark:border-[#2f5f5e] dark:text-[#f3eee6] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Ôn lại vòng nữa</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSessionQueue([])}
                      className="inline-flex h-10 items-center rounded-[11px] bg-[#2ac8bb] px-5 text-xs font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                    >
                      Hoàn tất
                    </button>
                  </div>
                </div>
              ) : activeSessionItem ? (
                <>
                  <div className="flex items-center justify-between text-xs font-bold text-[#557472] dark:text-[#93a2a3]">
                    <span>
                      Thẻ {sessionIdx + 1} / {sessionQueue.length}
                    </span>
                    <span className="text-[#0d7c71] dark:text-[#4cc8bb]">
                      +{sessionDoneCount * 15} XP đã nhận
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#e4f0ee] dark:bg-[#151e1d]">
                    <div
                      className="mint-progress-bar h-full rounded-full transition-all"
                      style={{
                        width: `${Math.round(((sessionIdx + 1) / sessionQueue.length) * 100)}%`,
                      }}
                    />
                  </div>

                  {sessionMode === 'typing' ? (
                    <TypingCard
                      key={sessionIdx}
                      card={activeSessionItem.card}
                      onDone={handleRateCard}
                      onLookupWord={(word) => {
                        setSessionQueue([]);
                        onLookupWord(word, 'en-vi');
                      }}
                      onErrorToast={(m) => onToast('warning', m)}
                    />
                  ) : (
                    <>
                  {/* 3D Flip Card */}
                  <div
                    className="perspective-1000 cursor-pointer"
                    onClick={() => setSessionFlipped((f) => !f)}
                  >
                    <div
                      className={`relative min-h-[275px] w-full transition-transform duration-500 preserve-3d ${
                        sessionFlipped ? 'rotate-y-180' : ''
                      }`}
                    >
                      {/* FRONT */}
                      <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-[24px] border border-[#c3d9d6] bg-gradient-to-b from-[#f7fbfa] to-[#ebf5f4] p-6 text-center dark:border-[#2f5f5e] dark:from-[#173b3d] dark:to-[#102b2d]">
                        {activeSessionItem.card.cefr && (
                          <span className="mb-2 rounded-full border border-[#2f5f5e] bg-[#092f35] px-2.5 py-0.5 text-[11px] font-bold text-[#4cc8bb]">
                            {activeSessionItem.card.cefr}
                          </span>
                        )}
                        <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                          {activeSessionItem.card.headword}
                        </h3>
                        <div
                          className="mt-4 flex flex-wrap justify-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <AudioButton
                            word={activeSessionItem.card.headword}
                            accent="uk"
                            ipa={activeSessionItem.card.ipa_uk}
                            onErrorToast={(m) => onToast('warning', m)}
                          />
                          <AudioButton
                            word={activeSessionItem.card.headword}
                            accent="us"
                            ipa={activeSessionItem.card.ipa_us}
                            onErrorToast={(m) => onToast('warning', m)}
                          />
                        </div>
                        <p className="mt-6 text-xs text-[#65807e] dark:text-[#93a2a3]">
                          Nhấn vào thẻ để xem đáp án &amp; đánh giá mức độ nhớ
                        </p>
                      </div>

                      {/* BACK */}
                      <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-[24px] border border-[#2ac8bb] bg-white p-6 dark:border-[#4cc8bb] dark:bg-[#092f35]">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-display text-lg font-extrabold text-[#0d7c71] dark:text-[#4cc8bb]">
                              {activeSessionItem.card.headword}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSessionQueue([]);
                                onLookupWord(activeSessionItem.card.headword, 'en-vi');
                              }}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#0d7c71] hover:underline dark:text-[#4cc8bb] cursor-pointer"
                            >
                              <span>Tra từ điển</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="font-display text-xl font-bold text-[#0f2524] dark:text-[#f3eee6]">
                            {activeSessionItem.card.meaning_vi ||
                              activeSessionItem.card.definition_en ||
                              '(Chưa có nghĩa tóm tắt — bấm Tra từ điển)'}
                          </p>
                          {activeSessionItem.card.definition_en && (
                            <p className="text-xs text-[#557472] dark:text-[#bac9c8]">
                              {activeSessionItem.card.definition_en}
                            </p>
                          )}
                          {activeSessionItem.card.example_en && (
                            <div className="rounded-xl border border-[#d4e3e1] bg-[#f4f7f6] p-3 text-xs dark:border-[#2f5f5e] dark:bg-[#173b3d]/70">
                              <p className="font-medium text-[#0f2524] dark:text-[#f3eee6]">
                                &ldquo;{activeSessionItem.card.example_en}&rdquo;
                              </p>
                              {activeSessionItem.card.example_vi && (
                                <p className="mt-1 text-[#557472] dark:text-[#bac9c8]">
                                  {activeSessionItem.card.example_vi}
                                </p>
                              )}
                            </div>
                          )}
                          {activeSessionItem.card.note && (
                            <p className="text-xs italic text-[#d98a0b] dark:text-[#f6ad29]">
                              Ghi chú: {activeSessionItem.card.note}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Reveal or 4 SM-2 Rating Buttons */}
                  {!sessionFlipped ? (
                    <button
                      type="button"
                      onClick={() => setSessionFlipped(true)}
                      className="w-full h-12 rounded-[12px] bg-[#2ac8bb] text-sm font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                    >
                      Hiện đáp án
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {(
                        [
                          {
                            rating: 'again' as SrsRating,
                            label: 'Quên',
                            sub: '1 phút',
                            cls: 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-[#ef8585]/50 dark:bg-rose-950/35 dark:text-[#ef8585]',
                          },
                          {
                            rating: 'hard' as SrsRating,
                            label: 'Khó',
                            sub: '1 ngày',
                            cls: 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-[#f6ad29]/50 dark:bg-amber-950/35 dark:text-[#f6ad29]',
                          },
                          {
                            rating: 'good' as SrsRating,
                            label: 'Tốt',
                            sub: '3 ngày',
                            cls: 'border-teal-300 bg-teal-50 text-[#0d7c71] hover:bg-teal-100 dark:border-[#4cc8bb]/60 dark:bg-[#173b3d] dark:text-[#4cc8bb]',
                          },
                          {
                            rating: 'easy' as SrsRating,
                            label: 'Dễ',
                            sub: '6 ngày',
                            cls: 'border-[#2ac8bb] bg-[#2ac8bb] text-[#082524] hover:bg-[#4cc8bb]',
                          },
                        ] as const
                      ).map((btn) => (
                        <button
                          key={btn.rating}
                          type="button"
                          onClick={() => handleRateCard(btn.rating)}
                          className={`flex flex-col items-center justify-center rounded-[12px] border py-2.5 transition-all cursor-pointer ${btn.cls}`}
                        >
                          <span className="text-sm font-extrabold">{btn.label}</span>
                          <span className="text-[11px] opacity-80">{btn.sub}</span>
                        </button>
                      ))}
                    </div>
                  )}
                    </>
                  )}
                </>
              ) : null}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
