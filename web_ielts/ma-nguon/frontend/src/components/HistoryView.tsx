import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  CheckSquare,
  Clock,
  Search,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { formatRelativeTimeVi } from '../lib/storage';
import type { HistoryItem, LanguagePair } from '../types/dictionary';

interface HistoryViewProps {
  history: HistoryItem[];
  favoriteWordSet: Set<string>;
  onLookupWord: (word: string, lang?: LanguagePair) => void;
  onToggleFavoriteFromHistory: (item: HistoryItem) => Promise<void>;
  onDeleteOne: (id: number | string) => Promise<void>;
  onDeleteSelected: (ids: Array<number | string>) => Promise<void>;
  onClearAll: () => Promise<void>;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  favoriteWordSet,
  onLookupWord,
  onToggleFavoriteFromHistory,
  onDeleteOne,
  onDeleteSelected,
  onClearAll,
}) => {
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState<Array<number | string>>([]);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const filtered = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (item) =>
        item.query.toLowerCase().includes(q) ||
        (item.meaning_preview || '').toLowerCase().includes(q)
    );
  }, [history, searchFilter]);

  const allSelected =
    filtered.length > 0 && filtered.every((item) => selectedIds.includes(item.id));

  const toggleSelect = (id: number | string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((i) => i.id));
    }
  };

  const handleBatchDelete = async () => {
    if (selectedIds.length === 0) return;
    await onDeleteSelected(selectedIds);
    setSelectedIds([]);
  };

  return (
    <div className="space-y-5 animate-fade-slide">
      <div className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#d4e3e1] bg-white p-5 sm:flex-row sm:items-center sm:p-6 dark:border-[#2e423f] dark:bg-[#1c2827]">
        <div>
          <h2 className="font-display flex items-center gap-2 text-xl sm:text-2xl font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
            <Clock className="h-5 w-5 text-[#169e92] dark:text-[#4cc8bb]" />
            <span>Lịch sử tra cứu</span>
            <span className="rounded-full bg-[#ebf3f2] px-2.5 py-0.5 text-xs font-bold text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#4cc8bb]">
              {history.length}
            </span>
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#557472] dark:text-[#bac9c8]">
            Nhấn vào bất kỳ mục nào để tra cứu lại tức thì, lưu sang ôn tập hoặc chọn nhiều mục để xóa.
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={handleBatchDelete}
                className="inline-flex h-10 items-center gap-1.5 rounded-[11px] bg-rose-600 px-3.5 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                <span>Xóa đã chọn ({selectedIds.length})</span>
              </button>
            )}

            {confirmClearAll ? (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs dark:border-rose-800/60 dark:bg-rose-950/35">
                <span className="font-semibold text-rose-700 dark:text-[#ef8585]">Xóa toàn bộ?</span>
                <button
                  type="button"
                  onClick={async () => {
                    await onClearAll();
                    setSelectedIds([]);
                    setConfirmClearAll(false);
                  }}
                  className="rounded-lg bg-rose-600 px-2.5 py-1 font-bold text-white hover:bg-rose-700 cursor-pointer"
                >
                  Xác nhận
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="rounded-lg px-2 py-1 font-medium text-[#557472] hover:bg-white dark:text-[#bac9c8] cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-[11px] border border-[#d4e3e1] bg-white px-3.5 text-xs font-bold text-[#3e5755] hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#bac9c8] dark:hover:text-[#ef8585] cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                <span>Xóa tất cả</span>
              </button>
            )}
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[#d4e3e1] bg-white p-4 dark:border-[#2e423f] dark:bg-[#1c2827]">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#65807e] dark:text-[#93a2a3]" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Lọc trong lịch sử tra cứu..."
              className="w-full rounded-xl border border-[#d4e3e1] bg-[#f4f7f6] py-2 pl-9 pr-8 text-sm text-[#0f2524] focus:border-[#2ac8bb] focus:bg-white focus:outline-none dark:border-[#2e423f] dark:bg-[#151e1d] dark:text-[#f3eee6]"
            />
            {searchFilter && (
              <button
                type="button"
                onClick={() => setSearchFilter('')}
                aria-label="Xóa từ khóa lọc"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#65807e] hover:text-[#0f2524] dark:text-[#93a2a3] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={toggleSelectAll}
            className="inline-flex items-center gap-2 rounded-[10px] border border-[#d4e3e1] bg-[#f4f7f6] px-3 py-2 text-xs font-bold text-[#233d3b] hover:bg-[#e3f4f2] dark:hover:bg-[#263a38] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#bac9c8] cursor-pointer"
          >
            {allSelected ? (
              <CheckSquare className="h-4 w-4 text-[#169e92] dark:text-[#4cc8bb]" />
            ) : (
              <Square className="h-4 w-4 text-[#65807e] dark:text-[#93a2a3]" />
            )}
            <span>{allSelected ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}</span>
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-[#b6d3d0] bg-white/70 p-10 text-center dark:border-[#2f5f5e] dark:bg-[#1c2827]/70">
          <Clock className="mx-auto h-10 w-10 text-[#9bbab7] dark:text-[#2f5f5e]" />
          <h3 className="mt-3 text-base font-bold text-[#0f2524] dark:text-[#f3eee6]">
            {history.length === 0 ? 'Chưa có lịch sử tra cứu' : 'Không tìm thấy mục nào khớp từ khóa'}
          </h3>
          <p className="mt-1 text-xs text-[#557472] dark:text-[#93a2a3]">
            Mọi từ bạn tra cứu sẽ tự động được lưu bền vững tại đây để xem lại bất kỳ lúc nào.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#e5efee] overflow-hidden rounded-[24px] border border-[#d4e3e1] bg-white dark:divide-[#2e423f] dark:border-[#2e423f] dark:bg-[#1c2827]">
          {filtered.map((item) => {
            const checked = selectedIds.includes(item.id);
            const isSaved =
              item.is_favorite ||
              favoriteWordSet.has(`${item.headword_norm}::${item.language_pair}`);

            return (
              <div
                key={item.id}
                className={`flex items-center gap-3 px-4 py-3.5 transition-colors sm:px-5 ${
                  checked
                    ? 'bg-[#e3f4f2]/70 dark:bg-[#173b3d]/55'
                    : 'hover:bg-[#f4f7f6] dark:hover:bg-[#212d2b]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSelect(item.id)}
                  aria-label={`Chọn "${item.query}"`}
                  className="shrink-0 text-[#65807e] hover:text-[#169e92] dark:text-[#93a2a3] dark:hover:text-[#4cc8bb] cursor-pointer"
                >
                  {checked ? (
                    <CheckSquare className="h-4.5 w-4.5 text-[#169e92] dark:text-[#4cc8bb]" />
                  ) : (
                    <Square className="h-4.5 w-4.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onLookupWord(item.query, (item.language_pair as LanguagePair) || 'en-vi')
                  }
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#0f2524] hover:text-[#0d7c71] dark:text-[#f3eee6] dark:hover:text-[#4cc8bb]">
                      {item.query}
                    </span>
                    {item.ipa_preview && (
                      <span className="font-mono text-xs text-[#0d7c71] dark:text-[#4cc8bb]">
                        {item.ipa_preview}
                      </span>
                    )}
                    <span className="rounded-md bg-[#ebf3f2] px-1.5 py-0.5 text-[10.5px] font-bold uppercase text-[#3e5755] dark:bg-[#263331] dark:text-[#bac9c8]">
                      {item.language_pair}
                    </span>
                    {!item.found && (
                      <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10.5px] font-medium text-amber-800 dark:bg-amber-950/50 dark:text-[#f6ad29]">
                        Chưa có
                      </span>
                    )}
                  </div>
                  {item.meaning_preview && (
                    <p className="mt-0.5 truncate text-xs text-[#557472] dark:text-[#bac9c8]">
                      {item.meaning_preview}
                    </p>
                  )}
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="hidden text-[11px] text-[#76908e] dark:text-[#93a2a3] sm:inline">
                    {formatRelativeTimeVi(item.last_searched_at)}
                  </span>

                  <button
                    type="button"
                    onClick={() => onToggleFavoriteFromHistory(item)}
                    title={isSaved ? 'Đã lưu yêu thích (bấm để bỏ lưu)' : 'Lưu vào Từ đã lưu'}
                    aria-label={isSaved ? `Bỏ lưu ${item.query}` : `Lưu ${item.query}`}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                      isSaved
                        ? 'border-amber-300 bg-amber-50 text-[#d98a0b] dark:border-[#f6ad29]/60 dark:bg-[#f6ad29]/15 dark:text-[#f6ad29]'
                        : 'border-[#d4e3e1] bg-white text-[#65807e] hover:border-[#f6ad29] hover:text-[#d98a0b] dark:border-[#2e423f] dark:bg-[#263331] dark:text-[#93a2a3]'
                    }`}
                  >
                    {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onLookupWord(item.query, (item.language_pair as LanguagePair) || 'en-vi')
                    }
                    title="Tra lại từ này"
                    aria-label={`Tra lại ${item.query}`}
                    className="hidden h-8 w-8 items-center justify-center rounded-lg border border-[#d4e3e1] bg-white text-[#557472] hover:border-[#169e92] hover:bg-[#e3f4f2] dark:hover:bg-[#263a38] hover:text-[#0d7c71] dark:border-[#2e423f] dark:bg-[#263331] dark:text-[#bac9c8] dark:hover:border-[#4cc8bb] dark:hover:text-[#4cc8bb] sm:inline-flex cursor-pointer"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteOne(item.id)}
                    title="Xóa khỏi lịch sử"
                    aria-label={`Xóa ${item.query} khỏi lịch sử`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d4e3e1] bg-white text-[#65807e] hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-[#2e423f] dark:bg-[#263331] dark:text-[#93a2a3] dark:hover:text-[#ef8585] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
