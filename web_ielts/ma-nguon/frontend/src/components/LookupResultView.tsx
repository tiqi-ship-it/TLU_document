import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Database,
  Globe2,
  Info,
  Layers,
  Link2,
  Plus,
  SearchX,
  Share2,
  Tag,
} from 'lucide-react';
import { AudioButton } from './AudioButton';
import { AiEnhancePanel } from './AiEnhancePanel';
import {
  CEFR_BADGE_CLASSES,
  ENTRY_TYPE_LABELS,
  formatSourceName,
  getPosMeta,
} from '../lib/constants';
import { renderHighlightedExample } from '../lib/highlight';
import { formatLookupForCopy } from '../lib/storage';
import type {
  Accent,
  FavoriteItem,
  LanguagePair,
  LookupResult,
  TopicItem,
} from '../types/dictionary';
import { IS_STATIC } from '../lib/env';
import { buildRouteUrl } from '../lib/router';

interface LookupResultViewProps {
  result: LookupResult | null;
  isLoading: boolean;
  error: string | null;
  defaultAccent: Accent;
  languagePair: LanguagePair;
  savedFavorite: FavoriteItem | null;
  topics: TopicItem[];
  onLookupWord: (word: string, lang?: LanguagePair) => void;
  onSaveFavorite: (result: LookupResult, selectedTopics: string[]) => Promise<void>;
  onRemoveFavorite: (favoriteId: number | string) => Promise<void>;
  onCreateTopic: (name: string) => Promise<TopicItem | null>;
  onToast: (type: 'success' | 'info' | 'warning' | 'error', text: string) => void;
}

export const LookupResultView: React.FC<LookupResultViewProps> = ({
  result,
  isLoading,
  error,
  defaultAccent,
  languagePair,
  savedFavorite,
  topics,
  onLookupWord,
  onSaveFavorite,
  onRemoveFavorite,
  onCreateTopic,
  onToast,
}) => {
  const [selectedPos, setSelectedPos] = useState<string>('all');
  const [showProvenance, setShowProvenance] = useState(false);
  const [topicPickerOpen, setTopicPickerOpen] = useState(false);
  const [pickedTopics, setPickedTopics] = useState<string[]>([]);
  const [newTopicName, setNewTopicName] = useState('');
  const [copied, setCopied] = useState(false);

  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedPos('all');
    setShowProvenance(false);
    setTopicPickerOpen(false);
  }, [result?.headword_norm, result?.language_pair]);

  useEffect(() => {
    setPickedTopics(savedFavorite?.topic_names ?? []);
  }, [savedFavorite]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setTopicPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Đang tải kết quả tra cứu"
        className="rounded-[24px] border border-[#d4e3e1] bg-white p-6 dark:border-[#2e423f] dark:bg-[#1c2827] space-y-5 animate-pulse"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2.5">
            <div className="h-9 w-48 rounded-lg bg-[#e3efed] dark:bg-[#263331]" />
            <div className="flex gap-2">
              <div className="h-10 w-36 rounded-xl bg-[#ebf3f2] dark:bg-[#212d2b]" />
              <div className="h-10 w-36 rounded-xl bg-[#ebf3f2] dark:bg-[#212d2b]" />
            </div>
          </div>
          <div className="flex gap-2">
            <div className="h-9 w-24 rounded-xl bg-[#ebf3f2] dark:bg-[#212d2b]" />
            <div className="h-9 w-24 rounded-xl bg-[#ebf3f2] dark:bg-[#212d2b]" />
          </div>
        </div>
        <div className="space-y-3 border-t border-[#e5efee] pt-5 dark:border-[#2e423f]">
          <div className="h-5 w-32 rounded bg-[#e3efed] dark:bg-[#263331]" />
          <div className="h-4 w-3/4 rounded bg-[#ebf3f2] dark:bg-[#212d2b]" />
          <div className="h-4 w-2/3 rounded bg-[#ebf3f2] dark:bg-[#212d2b]" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-[24px] border border-rose-200 bg-rose-50/80 p-6 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/30 dark:text-[#ef8585]"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <h3 className="text-base font-bold">Không thể tải kết quả tra cứu</h3>
            <p className="mt-1 text-sm opacity-90">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!result) return null;

  // -------------------------------------------------------------------------
  // Not-Found + Did-You-Mean State
  // -------------------------------------------------------------------------
  if (!result.found) {
    return (
      <section
        aria-label="Không tìm thấy từ"
        className="rounded-[24px] border border-[#d4e3e1] bg-white p-6 sm:p-8 dark:border-[#2e423f] dark:bg-[#1c2827] animate-fade-slide"
      >
        <div className="flex flex-col items-start gap-4 sm:flex-row">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-[#d98a0b] dark:bg-amber-500/15 dark:text-[#f6ad29]">
            <SearchX className="h-6 w-6" />
          </div>
          <div className="flex-1 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0f2524] dark:text-[#f3eee6]">
              Chưa tìm thấy mục từ &ldquo;{result.query}&rdquo;
            </h2>
            <p className="text-sm leading-relaxed text-[#3e5755] dark:text-[#bac9c8]">
              {result.suggestions && result.suggestions.length > 0
                ? 'Từ hoặc cụm từ này chưa có trong kho từ điển cục bộ và nguồn dự phòng. Hãy kiểm tra lại chính tả, thử chọn cặp ngôn ngữ khác, hoặc nhấn vào một gợi ý gần đúng bên dưới.'
                : 'Từ hoặc cụm từ này chưa có trong kho từ điển cục bộ và nguồn dự phòng. Hãy kiểm tra lại chính tả hoặc thử chọn cặp ngôn ngữ khác.'}
            </p>

            {result.suggestions && result.suggestions.length > 0 && (
              <div className="pt-3">
                <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#65807e] dark:text-[#93a2a3]">
                  Có phải bạn muốn tìm?
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.suggestions.map((sug, idx) => (
                    <button
                      key={`${sug.word}-${idx}`}
                      type="button"
                      onClick={() => onLookupWord(sug.word, languagePair)}
                      className="group inline-flex items-center gap-2 rounded-[11px] border border-teal-200 bg-teal-50/80 px-3.5 py-2 text-sm font-bold text-[#0d7c71] transition-all hover:border-[#169e92] hover:bg-[#d7f3f0] dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#4cc8bb] dark:hover:border-[#4cc8bb] cursor-pointer"
                    >
                      <span>{sug.word}</span>
                      {sug.meaning_preview && (
                        <span className="max-w-[180px] truncate text-xs font-normal text-[#557472] dark:text-[#bac9c8]">
                          — {sug.meaning_preview}
                        </span>
                      )}
                      <ArrowRight className="h-3.5 w-3.5 opacity-70 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // -------------------------------------------------------------------------
  // Found Entry Display
  // -------------------------------------------------------------------------
  const entryTypeBadge =
    result.entry_type && result.entry_type !== 'word'
      ? ENTRY_TYPE_LABELS[result.entry_type]
      : null;

  const visiblePosGroups =
    selectedPos === 'all'
      ? result.meanings_by_pos
      : result.meanings_by_pos.filter((g) => g.pos === selectedPos);

  const ukPron = result.pronunciation?.uk;
  const usPron = result.pronunciation?.us;
  const generalPron = result.pronunciation?.general;
  const ukIpa = ukPron?.ipa || generalPron?.ipa || null;
  const usIpa = usPron?.ipa || generalPron?.ipa || null;

  const sec = result.sections;
  const combinedIdioms = [...(sec.idioms || []), ...(sec.common_expressions || [])];
  const hasAdvancedSections =
    sec.synonyms.length > 0 ||
    sec.antonyms.length > 0 ||
    sec.word_family.length > 0 ||
    sec.related_words.length > 0 ||
    sec.collocations.length > 0 ||
    sec.phrasal_verbs.length > 0 ||
    combinedIdioms.length > 0 ||
    sec.uk_us_differences.length > 0 ||
    sec.usage_notes.length > 0;

  const handleCopyEntry = async () => {
    try {
      await navigator.clipboard.writeText(formatLookupForCopy(result));
      setCopied(true);
      onToast('success', `Đã sao chép mục từ "${result.headword}"`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast('error', 'Trình duyệt không cho phép sao chép vào clipboard.');
    }
  };

  const handleSharePermalink = async () => {
    const url = new URL(
      buildRouteUrl({
        page: 'tools-lookup',
        q: result.headword,
        lang: (result.language_pair as LanguagePair) || languagePair,
      }),
      window.location.href
    );
    try {
      await navigator.clipboard.writeText(url.toString());
      onToast('success', 'Đã sao chép liên kết chia sẻ từ vựng!');
    } catch {
      onToast('info', url.toString());
    }
  };

  const handleToggleFavoriteQuick = async () => {
    if (savedFavorite) {
      await onRemoveFavorite(savedFavorite.id);
    } else {
      await onSaveFavorite(result, pickedTopics);
    }
  };

  const handleToggleTopicChoice = async (topicName: string) => {
    const next = pickedTopics.includes(topicName)
      ? pickedTopics.filter((t) => t !== topicName)
      : [...pickedTopics, topicName];
    setPickedTopics(next);
    await onSaveFavorite(result, next);
  };

  const handleAddInlineTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTopicName.trim();
    if (!cleaned) return;
    const created = await onCreateTopic(cleaned);
    if (created) {
      setNewTopicName('');
      const next = Array.from(new Set([...pickedTopics, created.name]));
      setPickedTopics(next);
      await onSaveFavorite(result, next);
    }
  };

  return (
    <article className="space-y-5 animate-fade-slide">
      {/* 1. HEADWORD SUMMARY HEADER CARD */}
      <div className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 sm:p-7 dark:border-[#2f5f5e] dark:bg-[#173b3d]/55">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          {/* Left: Headword, Badges & Dual UK/US Pronunciations */}
          <div className="space-y-3.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#0f2524] dark:text-[#f3eee6] break-words">
                {result.headword}
              </h2>

              {entryTypeBadge && (
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${entryTypeBadge.badgeClass}`}
                >
                  {entryTypeBadge.label}
                </span>
              )}

              {result.cefr.length > 0 &&
                result.cefr.map((c, idx) => (
                  <span
                    key={`${c.level}-${c.pos}-${idx}`}
                    title={`Trình độ CEFR xác thực (${formatSourceName(c.source)})${c.pos ? ` · ${getPosMeta(c.pos).en}` : ''}`}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold tracking-wide ${
                      CEFR_BADGE_CLASSES[c.level]
                    }`}
                  >
                    <span>{c.level}</span>
                    {c.pos && (
                      <span className="text-[10px] font-medium opacity-80">
                        {getPosMeta(c.pos).en}
                      </span>
                    )}
                  </span>
                ))}
            </div>

            {result.inflected_from && (
              <p className="inline-flex items-center gap-1.5 rounded-lg bg-[#e3f4f2] px-2.5 py-1 text-xs text-[#0d7c71] dark:bg-[#092f35] dark:text-[#4cc8bb]">
                <Info className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Dạng biến thể của <strong>{result.headword}</strong> (từ bạn nhập:{' '}
                  <em>{result.inflected_from}</em>)
                </span>
              </p>
            )}

            {/* Dual UK & US Pronunciation Blocks */}
            {result.language_pair !== 'vi-en' && (
              <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                <AudioButton
                  word={result.headword}
                  accent="uk"
                  ipa={ukIpa}
                  knownAudioUrl={ukPron?.audio_url}
                  onErrorToast={(m) => onToast('warning', m)}
                />
                <AudioButton
                  word={result.headword}
                  accent="us"
                  ipa={usIpa}
                  knownAudioUrl={usPron?.audio_url}
                  onErrorToast={(m) => onToast('warning', m)}
                />
              </div>
            )}
          </div>

          {/* Right: Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Save / Unsave + Quick Topic Picker */}
            <div className="relative inline-flex" ref={pickerRef}>
              <button
                type="button"
                onClick={handleToggleFavoriteQuick}
                className={`inline-flex h-10 items-center gap-1.5 rounded-l-[11px] border px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                  savedFavorite
                    ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-[#f6ad29]/60 dark:bg-[#f6ad29]/15 dark:text-[#f6ad29]'
                    : 'border-[#d4e3e1] bg-white text-[#233d3b] hover:border-[#f6ad29] hover:text-[#b47107] dark:border-[#2f5f5e] dark:bg-[#1c2827] dark:text-[#f3eee6] dark:hover:border-[#f6ad29] dark:hover:text-[#f6ad29]'
                }`}
              >
                {savedFavorite ? (
                  <>
                    <BookmarkCheck className="h-4 w-4 text-[#d98a0b] dark:text-[#f6ad29]" />
                    <span>Đã lưu ôn tập</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" />
                    <span>+ Lưu ôn tập</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setTopicPickerOpen((o) => !o)}
                title="Chọn chủ đề lưu từ"
                aria-label="Chọn chủ đề cho từ này"
                aria-expanded={topicPickerOpen}
                className={`inline-flex h-10 items-center justify-center rounded-r-[11px] border border-l-0 px-2.5 transition-colors cursor-pointer ${
                  savedFavorite
                    ? 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-[#f6ad29]/60 dark:bg-[#f6ad29]/15 dark:text-[#f6ad29]'
                    : 'border-[#d4e3e1] bg-white text-[#557472] hover:bg-[#f4f7f6] dark:hover:bg-[#263a38] dark:border-[#2f5f5e] dark:bg-[#1c2827] dark:text-[#bac9c8] dark:hover:text-[#f3eee6]'
                }`}
              >
                <Tag className="h-3.5 w-3.5" />
              </button>

              {topicPickerOpen && (
                <div className="absolute right-0 top-[calc(100%+8px)] z-30 w-64 rounded-2xl border border-[#d4e3e1] bg-white p-3 shadow-2xl shadow-black/25 dark:border-[#2f5f5e] dark:bg-[#1c2827] animate-fade-slide">
                  <p className="mb-2 text-xs font-bold text-[#0f2524] dark:text-[#f3eee6]">
                    Gắn chủ đề cho &ldquo;{result.headword}&rdquo;
                  </p>
                  <div className="max-h-44 space-y-1 overflow-y-auto">
                    {topics.map((t) => {
                      const checked = pickedTopics.includes(t.name);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleToggleTopicChoice(t.name)}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                            checked
                              ? 'bg-[#e3f4f2] text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#4cc8bb]'
                              : 'text-[#3e5755] hover:bg-[#f4f7f6] dark:text-[#bac9c8] dark:hover:bg-[#263331]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 truncate">
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: t.color }}
                            />
                            <span className="truncate">{t.name}</span>
                          </span>
                          {checked && <Check className="h-3.5 w-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  <form
                    onSubmit={handleAddInlineTopic}
                    className="mt-2.5 flex gap-1.5 border-t border-[#e5efee] pt-2.5 dark:border-[#2e423f]"
                  >
                    <input
                      type="text"
                      value={newTopicName}
                      onChange={(e) => setNewTopicName(e.target.value)}
                      placeholder="Chủ đề mới..."
                      maxLength={40}
                      className="min-w-0 flex-1 rounded-lg border border-[#d4e3e1] bg-[#f4f7f6] px-2.5 py-1.5 text-xs text-[#0f2524] focus:border-[#2ac8bb] focus:outline-none dark:border-[#2e423f] dark:bg-[#151e1d] dark:text-[#f3eee6]"
                    />
                    <button
                      type="submit"
                      aria-label="Tạo chủ đề mới"
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2ac8bb] text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopyEntry}
              className="inline-flex h-10 items-center gap-1.5 rounded-[11px] border border-[#d4e3e1] bg-white px-3 text-xs font-semibold text-[#233d3b] transition-colors hover:bg-[#f4f7f6] dark:border-[#2f5f5e] dark:bg-[#1c2827] dark:text-[#f3eee6] dark:hover:bg-[#263331] cursor-pointer"
            >
              {copied ? (
                <Check className="h-4 w-4 text-[#169e92] dark:text-[#4cc8bb]" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>Sao chép</span>
            </button>

            <button
              type="button"
              onClick={handleSharePermalink}
              className="inline-flex h-10 items-center gap-1.5 rounded-[11px] border border-[#d4e3e1] bg-white px-3 text-xs font-semibold text-[#233d3b] transition-colors hover:bg-[#f4f7f6] dark:border-[#2f5f5e] dark:bg-[#1c2827] dark:text-[#f3eee6] dark:hover:bg-[#263331] cursor-pointer"
            >
              <Share2 className="h-4 w-4" />
              <span>Chia sẻ</span>
            </button>

            <button
              type="button"
              onClick={() => setShowProvenance((s) => !s)}
              aria-expanded={showProvenance}
              title="Xem nguồn dữ liệu và tốc độ tra cứu"
              className={`inline-flex h-10 items-center gap-1.5 rounded-[11px] border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                showProvenance
                  ? 'border-[#169e92] bg-[#e0f5f3] text-[#0d7c71] dark:border-[#4cc8bb] dark:bg-[#092f35] dark:text-[#4cc8bb]'
                  : 'border-[#d4e3e1] bg-white text-[#557472] hover:bg-[#f4f7f6] dark:border-[#2f5f5e] dark:bg-[#1c2827] dark:text-[#bac9c8] dark:hover:bg-[#263331]'
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              <span>Nguồn</span>
              <span className="font-mono text-[11px] opacity-80">
                {result.resolution.latency_ms}ms
              </span>
            </button>
          </div>
        </div>

        {/* Expandable Source Provenance Bar */}
        {showProvenance && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[#d4e3e1] bg-[#f4f7f6] px-3.5 py-2.5 text-xs text-[#3e5755] dark:border-[#2f5f5e] dark:bg-[#092f35]/80 dark:text-[#bac9c8] animate-fade-slide">
            <span className="font-bold text-[#0f2524] dark:text-[#f3eee6]">
              Nguồn xác thực ({result.resolution.tier === 'local_db' ? 'CSDL cục bộ' : 'Cache mở rộng'} · {result.resolution.latency_ms}ms):
            </span>
            {result.resolution.sources.map((src) => (
              <span
                key={src}
                className="rounded-md border border-[#d4e3e1] bg-white px-2 py-0.5 text-[11px] font-medium dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#4cc8bb]"
              >
                {formatSourceName(src)}
              </span>
            ))}
          </div>
        )}

        {savedFavorite && savedFavorite.topic_names.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-[#557472] dark:text-[#93a2a3]">
              Chủ đề đã lưu:
            </span>
            {savedFavorite.topic_names.map((name) => (
              <span
                key={name}
                className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-[#f6ad29]/15 dark:border-[#f6ad29]/50 dark:text-[#f6ad29]"
              >
                {name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 2. GROUPED MEANINGS BY PART OF SPEECH */}
      {result.meanings_by_pos.length > 0 && (
        <section
          aria-label="Nghĩa phân theo từ loại"
          className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 sm:p-7 dark:border-[#2e423f] dark:bg-[#1c2827]"
        >
          {result.meanings_by_pos.length > 1 && (
            <div
              role="tablist"
              aria-label="Lọc theo từ loại"
              className="mb-6 flex flex-wrap items-center gap-2 border-b border-[#e5efee] pb-4 dark:border-[#2e423f]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedPos === 'all'}
                onClick={() => setSelectedPos('all')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  selectedPos === 'all'
                    ? 'bg-[#092f35] text-[#f3eee6] dark:bg-[#2ac8bb] dark:text-[#082524]'
                    : 'bg-[#ebf3f2] text-[#3e5755] hover:bg-[#dcebe9] dark:bg-[#263331] dark:text-[#bac9c8] dark:hover:bg-[#2e423f]'
                }`}
              >
                Tất cả ({result.meanings_by_pos.reduce((acc, g) => acc + g.senses.length, 0)})
              </button>
              {result.meanings_by_pos.map((group) => {
                const meta = getPosMeta(group.pos);
                const active = selectedPos === group.pos;
                return (
                  <button
                    key={group.pos}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedPos(group.pos)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'border-[#2ac8bb] bg-[#2ac8bb] text-[#082524]'
                        : `${meta.badgeClass} hover:opacity-90`
                    }`}
                  >
                    {meta.vi} · {meta.en} ({group.senses.length})
                  </button>
                );
              })}
            </div>
          )}

          <div className="space-y-8">
            {visiblePosGroups.map((group) => {
              const meta = getPosMeta(group.pos);
              return (
                <div key={group.pos} className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex items-center rounded-lg border px-3 py-1 text-xs font-bold tracking-wide ${meta.badgeClass}`}
                    >
                      {meta.vi} · {meta.en}
                    </span>
                    <span className="text-xs text-[#65807e] dark:text-[#93a2a3]">
                      {group.senses.length} nghĩa
                    </span>
                  </div>

                  <ol className="space-y-4">
                    {group.senses.map((sense) => (
                      <li
                        key={`${group.pos}-${sense.order}`}
                        className="relative flex gap-3.5 rounded-2xl border border-[#e5efee] bg-[#f7fbfa] p-4 dark:border-[#2e423f] dark:bg-[#151e1d]/80"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#dff3f1] text-xs font-bold text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#4cc8bb] mt-0.5">
                          {sense.order}
                        </span>

                        <div className="min-w-0 flex-1 space-y-2.5">
                          {(sense.register || sense.region || sense.domain) && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {sense.register && (
                                <span className="rounded-md border border-violet-200 bg-violet-50 px-2 py-0.5 text-[11px] font-semibold capitalize text-violet-700 dark:border-violet-800/60 dark:bg-violet-950/50 dark:text-violet-300">
                                  {sense.register}
                                </span>
                              )}
                              {sense.region && (
                                <span className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-semibold uppercase text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/50 dark:text-sky-300">
                                  {sense.region}
                                </span>
                              )}
                              {sense.domain && (
                                <span className="rounded-md border border-[#d4e3e1] bg-white px-2 py-0.5 text-[11px] font-medium capitalize text-[#557472] dark:border-[#2e423f] dark:bg-[#263331] dark:text-[#bac9c8]">
                                  {sense.domain}
                                </span>
                              )}
                            </div>
                          )}

                          {sense.meaning_vi && (
                            <p className="reading-scaled-lg font-bold leading-snug text-[#0f2524] dark:text-[#f3eee6]">
                              {sense.meaning_vi}
                            </p>
                          )}

                          {sense.definition_en && (
                            <p className="reading-scaled leading-relaxed text-[#3e5755] dark:text-[#bac9c8]">
                              {sense.definition_en}
                            </p>
                          )}

                          {sense.examples.length > 0 && (
                            <div className="mt-2.5 space-y-2 border-l-2 border-[#2ac8bb]/60 pl-3.5">
                              {sense.examples.map((ex, exIdx) => (
                                <div
                                  key={exIdx}
                                  className="flex items-start justify-between gap-2.5 rounded-xl bg-white px-3.5 py-2.5 border border-[#e5efee] dark:border-[#2e423f] dark:bg-[#1c2827]"
                                >
                                  <div className="min-w-0 flex-1 space-y-0.5">
                                    <p className="reading-scaled-sm leading-relaxed text-[#0f2524] dark:text-[#f3eee6]">
                                      {renderHighlightedExample(ex.sentence_en, result.headword)}
                                    </p>
                                    {ex.sentence_vi && (
                                      <p className="reading-scaled-sm text-[#557472] dark:text-[#bac9c8]">
                                        {ex.sentence_vi}
                                      </p>
                                    )}
                                    <p className="text-[10.5px] text-[#76908e] dark:text-[#93a2a3]">
                                      Nguồn: {formatSourceName(ex.source)}
                                    </p>
                                  </div>
                                  <AudioButton
                                    word={ex.sentence_en}
                                    accent={defaultAccent}
                                    compact
                                    preferTtsOnly
                                    label="Nghe câu ví dụ"
                                    onErrorToast={(m) => onToast('warning', m)}
                                  />
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. CONDITIONAL ADVANCED VOCABULARY SECTIONS (STRICTLY NON-EMPTY ONLY) */}
      {hasAdvancedSections && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {sec.synonyms.length > 0 && (
            <section className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#1c2827]">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2ac8bb]" />
                <span>Từ đồng nghĩa (Synonyms)</span>
                <span className="text-xs font-normal text-[#65807e] dark:text-[#93a2a3]">
                  ({sec.synonyms.length})
                </span>
              </h2>
              <div className="flex flex-wrap gap-2">
                {sec.synonyms.map((item, idx) => (
                  <button
                    key={`${item.word}-${idx}`}
                    type="button"
                    onClick={() => onLookupWord(item.word, 'en-vi')}
                    title={item.meaning_vi || item.definition_en || `Tra "${item.word}"`}
                    className="rounded-lg border border-teal-200 bg-teal-50/80 px-3 py-1.5 text-xs font-semibold text-[#0d7c71] transition-colors hover:border-[#169e92] hover:bg-[#d7f3f0] dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#55ded0] dark:hover:border-[#4cc8bb] cursor-pointer"
                  >
                    {item.word}
                  </button>
                ))}
              </div>
            </section>
          )}

          {sec.antonyms.length > 0 && (
            <section className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#1c2827]">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ef8585]" />
                <span>Từ trái nghĩa (Antonyms)</span>
                <span className="text-xs font-normal text-[#65807e] dark:text-[#93a2a3]">
                  ({sec.antonyms.length})
                </span>
              </h2>
              <div className="flex flex-wrap gap-2">
                {sec.antonyms.map((item, idx) => (
                  <button
                    key={`${item.word}-${idx}`}
                    type="button"
                    onClick={() => onLookupWord(item.word, 'en-vi')}
                    title={item.meaning_vi || item.definition_en || `Tra "${item.word}"`}
                    className="rounded-lg border border-rose-200 bg-rose-50/80 px-3 py-1.5 text-xs font-semibold text-rose-800 transition-colors hover:border-rose-400 hover:bg-rose-100 dark:border-rose-800/60 dark:bg-rose-950/35 dark:text-[#ef8585] dark:hover:border-[#ef8585] cursor-pointer"
                  >
                    {item.word}
                  </button>
                ))}
              </div>
            </section>
          )}

          {sec.word_family.length > 0 && (
            <section className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#1c2827]">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                <Layers className="h-4 w-4 text-violet-600 dark:text-violet-300" />
                <span>Họ từ (Word Family)</span>
              </h2>
              <div className="flex flex-wrap gap-2">
                {sec.word_family.map((item, idx) => (
                  <button
                    key={`${item.word}-${idx}`}
                    type="button"
                    onClick={() => onLookupWord(item.word, 'en-vi')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50/70 px-3 py-1.5 text-xs font-semibold text-violet-800 transition-colors hover:border-violet-400 dark:border-violet-800/60 dark:bg-violet-950/40 dark:text-violet-300 cursor-pointer"
                  >
                    <span>{item.word}</span>
                    {item.pos && (
                      <span className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-medium text-violet-700 dark:bg-violet-900/50 dark:text-violet-200">
                        {getPosMeta(item.pos).en}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </section>
          )}

          {sec.related_words.length > 0 && (
            <section className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#1c2827]">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                <Link2 className="h-4 w-4 text-[#169e92] dark:text-[#4cc8bb]" />
                <span>Từ liên quan (Related Words)</span>
              </h2>
              <div className="flex flex-wrap gap-2">
                {sec.related_words.map((item, idx) => (
                  <button
                    key={`${item.word}-${idx}`}
                    type="button"
                    onClick={() => onLookupWord(item.word, 'en-vi')}
                    className="rounded-lg border border-[#d4e3e1] bg-[#f4f7f6] px-3 py-1.5 text-xs font-semibold text-[#233d3b] transition-colors hover:border-[#169e92] hover:bg-[#e3f4f2] dark:hover:bg-[#263a38] dark:border-[#2e423f] dark:bg-[#263331] dark:text-[#bac9c8] dark:hover:border-[#4cc8bb] dark:hover:text-[#4cc8bb] cursor-pointer"
                  >
                    {item.word}
                  </button>
                ))}
              </div>
            </section>
          )}

          {sec.collocations.length > 0 && (
            <section className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#1c2827] md:col-span-2">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#f6ad29]" />
                <span>Kết hợp từ thông dụng (Collocations)</span>
              </h2>
              <div className="flex flex-wrap gap-2">
                {sec.collocations.map((col, idx) => (
                  <button
                    key={`${col.phrase}-${idx}`}
                    type="button"
                    onClick={() => onLookupWord(col.phrase || col.word, 'en-vi')}
                    className="rounded-xl border border-[#d4e3e1] bg-[#f4f7f6] px-3.5 py-2 text-left text-xs font-semibold text-[#0d7c71] transition-colors hover:border-[#169e92] hover:bg-[#e3f4f2] dark:hover:bg-[#263a38] dark:border-[#2f5f5e] dark:bg-[#173b3d]/65 dark:text-[#55ded0] dark:hover:border-[#4cc8bb] cursor-pointer"
                  >
                    <span>{col.phrase || col.word}</span>
                    {col.meaning_vi && (
                      <span className="ml-1.5 font-normal text-[#557472] dark:text-[#bac9c8]">
                        · {col.meaning_vi}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </section>
          )}

          {sec.phrasal_verbs.length > 0 && (
            <section className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#1c2827] md:col-span-2">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                <span>Cụm động từ (Phrasal Verbs)</span>
              </h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {sec.phrasal_verbs.map((pv, idx) => (
                  <button
                    key={`${pv.word}-${idx}`}
                    type="button"
                    onClick={() => onLookupWord(pv.word, 'en-vi')}
                    className="group flex flex-col items-start rounded-xl border border-[#d4e3e1] bg-[#f7fbfa] p-3 text-left transition-all hover:border-[#169e92] hover:bg-[#e3f4f2] dark:hover:bg-[#263a38] dark:border-[#2e423f] dark:bg-[#212d2b] dark:hover:border-[#4cc8bb] cursor-pointer"
                  >
                    <span className="flex w-full items-center justify-between text-sm font-bold text-[#0d7c71] dark:text-[#4cc8bb]">
                      <span>{pv.word}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </span>
                    {(pv.meaning_vi || pv.definition_en) && (
                      <span className="mt-1 line-clamp-2 text-xs text-[#3e5755] dark:text-[#bac9c8]">
                        {pv.meaning_vi || pv.definition_en}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </section>
          )}

          {combinedIdioms.length > 0 && (
            <section className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#1c2827] md:col-span-2">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ef8585]" />
                <span>Thành ngữ &amp; Cách diễn đạt (Idioms &amp; Expressions)</span>
              </h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {combinedIdioms.map((idItem, idx) => (
                  <button
                    key={`${idItem.word}-${idx}`}
                    type="button"
                    onClick={() => onLookupWord(idItem.word, 'en-vi')}
                    className="group flex flex-col items-start rounded-xl border border-[#d4e3e1] bg-[#f7fbfa] p-3 text-left transition-all hover:border-rose-300 hover:bg-rose-50/40 dark:border-[#2e423f] dark:bg-[#212d2b] dark:hover:border-[#ef8585]/60 cursor-pointer"
                  >
                    <span className="flex w-full items-center justify-between text-sm font-bold text-rose-700 dark:text-[#ef8585]">
                      <span>{idItem.word}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </span>
                    {(idItem.meaning_vi || idItem.definition_en) && (
                      <span className="mt-1 line-clamp-2 text-xs text-[#3e5755] dark:text-[#bac9c8]">
                        {idItem.meaning_vi || idItem.definition_en}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </section>
          )}

          {sec.uk_us_differences.length > 0 && (
            <section className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#1c2827] md:col-span-2">
              <h2 className="mb-3.5 flex items-center gap-2 text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                <Globe2 className="h-4 w-4 text-[#169e92] dark:text-[#4cc8bb]" />
                <span>Khác biệt Anh–Anh (UK) &amp; Anh–Mỹ (US)</span>
              </h2>
              <div className="space-y-3">
                {sec.uk_us_differences.map((diff, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-3 rounded-xl border border-[#d4e3e1] bg-[#f7fbfa] p-3.5 sm:grid-cols-2 dark:border-[#2e423f] dark:bg-[#151e1d]"
                  >
                    <div className="space-y-1">
                      <span className="inline-block rounded bg-sky-100 px-2 py-0.5 text-[10.5px] font-bold uppercase text-sky-800 dark:bg-sky-500/20 dark:text-sky-300">
                        British English (UK)
                      </span>
                      {diff.uk_term && (
                        <p className="text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                          <button
                            type="button"
                            onClick={() => onLookupWord(diff.uk_term!, 'en-vi')}
                            className="hover:text-[#0d7c71] hover:underline dark:hover:text-[#4cc8bb] cursor-pointer"
                          >
                            {diff.uk_term}
                          </button>
                        </p>
                      )}
                      {diff.uk_note && (
                        <p className="text-xs leading-relaxed text-[#3e5755] dark:text-[#bac9c8]">
                          {diff.uk_note}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1 border-t border-[#d4e3e1] pt-2.5 sm:border-l sm:border-t-0 sm:pl-3.5 sm:pt-0 dark:border-[#2e423f]">
                      <span className="inline-block rounded bg-teal-100 px-2 py-0.5 text-[10.5px] font-bold uppercase text-teal-800 dark:bg-[#173b3d] dark:text-[#4cc8bb]">
                        American English (US)
                      </span>
                      {diff.us_term && (
                        <p className="text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                          <button
                            type="button"
                            onClick={() => onLookupWord(diff.us_term!, 'en-vi')}
                            className="hover:text-[#0d7c71] hover:underline dark:hover:text-[#4cc8bb] cursor-pointer"
                          >
                            {diff.us_term}
                          </button>
                        </p>
                      )}
                      {diff.us_note && (
                        <p className="text-xs leading-relaxed text-[#3e5755] dark:text-[#bac9c8]">
                          {diff.us_note}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {sec.usage_notes.length > 0 && (
            <section className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#1c2827] md:col-span-2">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                <Info className="h-4 w-4 text-[#d98a0b] dark:text-[#f6ad29]" />
                <span>Lưu ý cách dùng (Usage Notes)</span>
              </h2>
              <div className="space-y-2.5">
                {sec.usage_notes.map((note, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 dark:border-amber-700/50 dark:bg-amber-950/20"
                  >
                    {note.title && (
                      <h3 className="text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-[#f6ad29]">
                        {note.title}
                      </h3>
                    )}
                    <p className="mt-1 text-sm text-[#0f2524] dark:text-[#f3eee6]">
                      {note.content_en}
                    </p>
                    {note.content_vi && (
                      <p className="mt-1 text-xs text-[#3e5755] dark:text-[#bac9c8]">
                        {note.content_vi}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* 4. OPTIONAL NON-BLOCKING AI ENHANCEMENT PANEL */}
      {!IS_STATIC && <AiEnhancePanel word={result.headword} languagePair={languagePair} />}
    </article>
  );
};
