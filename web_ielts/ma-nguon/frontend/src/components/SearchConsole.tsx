import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Clock,
  Infinity as InfinityIcon,
  Loader2,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { suggestWordsApi } from '../lib/api';
import { playPronunciation } from '../lib/audio';
import {
  DEFAULT_QUICK_TRY,
  ENTRY_TYPE_LABELS,
  getPosMeta,
  LANGUAGE_PAIRS,
} from '../lib/constants';
import type { Accent, HistoryItem, LanguagePair, SuggestionItem } from '../types/dictionary';

interface SearchConsoleProps {
  query: string;
  onQueryChange: (value: string) => void;
  languagePair: LanguagePair;
  onLanguagePairChange: (lang: LanguagePair) => void;
  onSearch: (word: string, lang?: LanguagePair) => void;
  isLoading: boolean;
  defaultAccent: Accent;
  recentHistory: HistoryItem[];
  quickTryWords?: string[];
  compact?: boolean;
  autoFocusTrigger?: number;
}

export const SearchConsole: React.FC<SearchConsoleProps> = ({
  query,
  onQueryChange,
  languagePair,
  onLanguagePairChange,
  onSearch,
  isLoading,
  defaultAccent,
  recentHistory,
  quickTryWords,
  compact = false,
  autoFocusTrigger = 0,
}) => {
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [speakingQuick, setSpeakingQuick] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const currentLangMeta =
    LANGUAGE_PAIRS.find((l) => l.value === languagePair) ?? LANGUAGE_PAIRS[0];

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isEditable) return;
      e.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, []);

  useEffect(() => {
    if (autoFocusTrigger > 0) {
      inputRef.current?.focus();
    }
  }, [autoFocusTrigger]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 1) {
      setSuggestions([]);
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await suggestWordsApi(trimmed, languagePair, 9, controller.signal);
        setSuggestions(res.suggestions || []);
        setActiveIndex(-1);
      } catch {
        // Abort or transient network error
      }
    }, 120);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, languagePair]);

  const executeSubmit = (rawWord: string) => {
    const cleaned = rawWord.trim();
    if (!cleaned) {
      setValidationError('Hãy nhập một từ hoặc cụm từ để bắt đầu tra cứu.');
      inputRef.current?.focus();
      return;
    }
    if (cleaned.length > 120) {
      setValidationError('Từ hoặc cụm từ tối đa 120 ký tự.');
      return;
    }
    setValidationError(null);
    setDropdownOpen(false);
    setActiveIndex(-1);
    onSearch(cleaned, languagePair);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (dropdownOpen && activeIndex >= 0 && suggestions[activeIndex]) {
      const picked = suggestions[activeIndex].word;
      onQueryChange(picked);
      executeSubmit(picked);
      return;
    }
    executeSubmit(query);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setDropdownOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!dropdownOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    }
  };

  const handleQuickPronounce = async () => {
    const cleaned = query.trim();
    if (!cleaned) return;
    setSpeakingQuick(true);
    try {
      await playPronunciation({
        word: cleaned,
        accent: defaultAccent,
      });
    } finally {
      setSpeakingQuick(false);
    }
  };

  const chips = (quickTryWords && quickTryWords.length > 0 ? quickTryWords : DEFAULT_QUICK_TRY).slice(0, 6);
  const recentChips = recentHistory.filter((item) => item.found !== false).slice(0, 6);

  return (
    <section
      ref={containerRef}
      aria-label="Khu vực tra cứu từ vựng"
      className={`rounded-[24px] border border-[#d4e3e1] bg-white shadow-sm dark:border-[#2e423f] dark:bg-[#1c2827] ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
      }`}
    >
      {/* Top Bar: Language Pair Switcher + Unlimited Policy Pill */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label="Chọn cặp ngôn ngữ"
          className="inline-flex rounded-[12px] border border-[#d4e3e1] bg-[#ebf3f2] p-1 dark:border-[#2e423f] dark:bg-[#151e1d]"
        >
          {LANGUAGE_PAIRS.map((lp) => {
            const active = languagePair === lp.value;
            return (
              <button
                key={lp.value}
                type="button"
                onClick={() => onLanguagePairChange(lp.value)}
                className={`rounded-[9px] px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-[#0d7c71] shadow-xs dark:bg-[#173b3d] dark:text-[#4cc8bb]'
                    : 'text-[#557472] hover:text-[#0f2524] dark:text-[#93a2a3] dark:hover:text-[#f3eee6]'
                }`}
              >
                {lp.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50/90 px-3 py-1 text-xs font-semibold text-[#0d7c71] dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#4cc8bb]">
          <InfinityIcon className="h-3.5 w-3.5 shrink-0" />
          <span>Tra cứu không giới hạn vĩnh viễn · Không cần tài khoản</span>
        </div>
      </div>

      {/* Main Search Form */}
      <form onSubmit={handleFormSubmit} className="relative" noValidate>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <div className="flex min-h-[54px] items-center rounded-[13px] border border-[#c3d9d6] bg-[#f4f7f6] transition-all focus-within:border-[#169e92] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#2ac8bb]/20 dark:border-[#2f5f5e] dark:bg-[#151e1d] dark:focus-within:border-[#4cc8bb] dark:focus-within:bg-[#102424] dark:focus-within:ring-[#2ac8bb]/20">
              <Search
                className="ml-3.5 h-5 w-5 shrink-0 text-[#65807e] dark:text-[#93a2a3]"
                aria-hidden="true"
              />

              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  onQueryChange(e.target.value);
                  setValidationError(null);
                  setDropdownOpen(true);
                }}
                onFocus={() => {
                  if (query.trim().length > 0) setDropdownOpen(true);
                }}
                onKeyDown={handleKeyDown}
                placeholder={currentLangMeta.placeholder}
                autoComplete="off"
                spellCheck={false}
                maxLength={120}
                role="combobox"
                aria-expanded={dropdownOpen && suggestions.length > 0}
                aria-controls={listboxId}
                aria-autocomplete="list"
                aria-activedescendant={
                  activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
                }
                aria-label="Nhập từ khóa tra cứu"
                className="w-full bg-transparent px-3 py-3 text-[15.5px] font-medium text-[#0f2524] placeholder:font-normal placeholder:text-[#76908e] focus:outline-none dark:text-[#f3eee6] dark:placeholder:text-[#7b8f90]"
              />

              <div className="mr-2 flex items-center gap-1">
                {query.trim().length > 0 ? (
                  <>
                    <button
                      type="button"
                      onClick={handleQuickPronounce}
                      title={`Phát âm nhanh (${defaultAccent.toUpperCase()})`}
                      aria-label="Phát âm từ đang nhập"
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#557472] transition-colors hover:bg-[#dff3f1] hover:text-[#0d7c71] dark:text-[#bac9c8] dark:hover:bg-[#173b3d] dark:hover:text-[#4cc8bb] cursor-pointer ${
                        speakingQuick ? 'bg-[#dff3f1] text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#4cc8bb]' : ''
                      }`}
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onQueryChange('');
                        setSuggestions([]);
                        setDropdownOpen(false);
                        setValidationError(null);
                        inputRef.current?.focus();
                      }}
                      title="Xóa từ khóa"
                      aria-label="Xóa từ khóa"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#65807e] transition-colors hover:bg-[#e5efee] hover:text-[#0f2524] dark:text-[#93a2a3] dark:hover:bg-[#263331] dark:hover:text-[#f3eee6] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <kbd
                    title="Nhấn phím / để nhập nhanh"
                    className="hidden rounded-md border border-[#d4e3e1] bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-[#65807e] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#93a2a3] sm:inline-block"
                  >
                    /
                  </kbd>
                )}
              </div>
            </div>

            {/* Live Autocomplete Dropdown */}
            {dropdownOpen && suggestions.length > 0 && (
              <ul
                id={listboxId}
                role="listbox"
                aria-label="Gợi ý từ vựng"
                className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 max-h-[360px] overflow-y-auto rounded-2xl border border-[#d4e3e1] bg-white p-1.5 shadow-2xl shadow-black/25 dark:border-[#2f5f5e] dark:bg-[#1c2827] animate-fade-slide"
              >
                {suggestions.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  const entryBadge = ENTRY_TYPE_LABELS[item.entry_type];
                  const posMeta = item.pos ? getPosMeta(item.pos) : null;
                  return (
                    <li
                      key={`${item.word}-${idx}`}
                      id={`${listboxId}-opt-${idx}`}
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onQueryChange(item.word);
                        executeSubmit(item.word);
                      }}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                        isActive
                          ? 'bg-[#e3f4f2] text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#f3eee6]'
                          : 'text-[#0f2524] hover:bg-[#f2f7f6] dark:text-[#f3eee6] dark:hover:bg-[#263331]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-[#0f2524] dark:text-[#f3eee6]">
                            {item.word}
                          </span>
                          {entryBadge && (
                            <span
                              className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold ${entryBadge.badgeClass}`}
                            >
                              {entryBadge.label}
                            </span>
                          )}
                          {posMeta && (
                            <span
                              className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10.5px] font-medium ${posMeta.badgeClass}`}
                            >
                              {posMeta.vi}
                            </span>
                          )}
                        </div>
                        {item.meaning_preview && (
                          <p className="mt-0.5 truncate text-xs text-[#557472] dark:text-[#bac9c8]">
                            {item.meaning_preview}
                          </p>
                        )}
                      </div>

                      {item.match_type === 'fuzzy' && (
                        <span className="shrink-0 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10.5px] font-semibold text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-[#f6ad29]">
                          Gợi ý gần đúng
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Primary Mint Search CTA */}
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-[54px] shrink-0 items-center justify-center gap-2 rounded-[11px] bg-[#2ac8bb] px-6 text-[15px] font-bold text-[#082524] shadow-sm transition-all hover:bg-[#4cc8bb] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#4cc8bb]/35 disabled:opacity-70 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                <span>Đang tra...</span>
              </>
            ) : (
              <>
                <Search className="h-4.5 w-4.5" />
                <span>Tra cứu</span>
              </>
            )}
          </button>
        </div>

        {validationError && (
          <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-[#ef8585]">
            {validationError}
          </p>
        )}
      </form>

      {/* Curated Quick-Try Chips + Recent Searches ("Đã tra") Strip */}
      <div className="mt-4 space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#557472] dark:text-[#93a2a3] mr-1">
            <Sparkles className="h-3.5 w-3.5 text-[#169e92] dark:text-[#4cc8bb]" />
            <span>Tra nhanh:</span>
          </span>
          {chips.map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => {
                onQueryChange(word);
                onSearch(word, languagePair === 'en-en' ? 'en-en' : 'en-vi');
              }}
              className="rounded-full border border-[#d4e3e1] bg-[#f4f7f6] px-3 py-1 text-xs font-semibold text-[#233d3b] transition-colors hover:border-[#169e92] hover:bg-[#e3f4f2] hover:text-[#0d7c71] dark:border-[#2e423f] dark:bg-[#263331] dark:text-[#bac9c8] dark:hover:border-[#4cc8bb] dark:hover:bg-[#173b3d] dark:hover:text-[#4cc8bb] cursor-pointer"
            >
              {word}
            </button>
          ))}
        </div>

        {recentChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[#e5efee] pt-2.5 dark:border-[#2e423f]">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#557472] dark:text-[#93a2a3] mr-1">
              <Clock className="h-3.5 w-3.5 text-[#65807e] dark:text-[#93a2a3]" />
              <span>Đã tra:</span>
            </span>
            {recentChips.map((item) => (
              <button
                key={`${item.id}-${item.headword_norm}-${item.language_pair}`}
                type="button"
                onClick={() => {
                  onQueryChange(item.query);
                  onSearch(item.query, (item.language_pair as LanguagePair) || 'en-vi');
                }}
                className="rounded-full border border-[#d4e3e1] bg-white px-2.5 py-0.5 text-xs font-medium text-[#3e5755] transition-colors hover:border-[#169e92] hover:text-[#0d7c71] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#bac9c8] dark:hover:border-[#4cc8bb] dark:hover:text-[#4cc8bb] cursor-pointer"
              >
                {item.query}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
