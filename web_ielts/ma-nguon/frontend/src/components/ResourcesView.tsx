import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Clock,
  Copy,
  Loader2,
  Printer,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { fetchResourceDetailApi, fetchResourcesListApi } from '../lib/api';
import type {
  ResourcesListResponse,
  StudyResourceDetail,
  StudyResourceSummary,
} from '../types/learning';

interface ResourcesViewProps {
  activeSlug?: string;
  onSelectSlug: (slug?: string) => void;
  onLookupWord: (word: string) => void;
  onToast: (type: 'success' | 'info' | 'warning' | 'error', text: string) => void;
}

/** Original themed dark-teal SVG cover illustrations per resource category */
function ResourceCoverSvg({ group, index }: { group: string; index: number }) {
  const palette =
    group === 'grammar'
      ? { accent: '#4cc8bb', secondary: '#f6ad29' }
      : group === 'pronunciation'
        ? { accent: '#55ded0', secondary: '#ef8585' }
        : group === 'vocabulary'
          ? { accent: '#f6ad29', secondary: '#4cc8bb' }
          : { accent: '#38bdf8', secondary: '#2ac8bb' };

  return (
    <div className="relative h-36 w-full overflow-hidden rounded-[18px] bg-gradient-to-br from-[#092f35] via-[#123d41] to-[#173b3d] p-4">
      <svg
        viewBox="0 0 320 120"
        className="h-full w-full"
        aria-hidden="true"
      >
        <circle cx="268" cy="24" r="46" fill={palette.accent} opacity="0.14" />
        <circle cx="48" cy="102" r="38" fill={palette.secondary} opacity="0.12" />
        {group === 'grammar' && (
          <g>
            <rect x="24" y="24" width="110" height="72" rx="12" fill="#0d3a3f" stroke={palette.accent} strokeWidth="1.6" />
            <line x1="40" y1="45" x2="114" y2="45" stroke={palette.accent} strokeWidth="4" strokeLinecap="round" />
            <line x1="40" y1="62" x2="96" y2="62" stroke="#bac9c8" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
            <line x1="40" y1="77" x2="82" y2="77" stroke={palette.secondary} strokeWidth="3" strokeLinecap="round" />
            <rect x="156" y="34" width="136" height="24" rx="8" fill="#1f494b" />
            <rect x="156" y="66" width="104" height="24" rx="8" fill="#173b3d" stroke="#2f5f5e" />
            <circle cx="274" cy="78" r="10" fill={palette.secondary} opacity="0.9" />
          </g>
        )}
        {group === 'pronunciation' && (
          <g>
            <text x="28" y="76" fill={palette.accent} fontSize="48" fontFamily="monospace" fontWeight="700">
              /ə/
            </text>
            {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
              <rect
                key={bar}
                x={148 + bar * 20}
                y={60 - ((bar * 13 + index * 7) % 28 + 10)}
                width="10"
                height={((bar * 13 + index * 7) % 28 + 10) * 2}
                rx="5"
                fill={bar % 2 === 0 ? palette.accent : palette.secondary}
                opacity="0.85"
              />
            ))}
          </g>
        )}
        {group === 'vocabulary' && (
          <g>
            <rect x="24" y="22" width="84" height="32" rx="16" fill={palette.accent} opacity="0.22" stroke={palette.accent} />
            <rect x="120" y="22" width="104" height="32" rx="16" fill={palette.secondary} opacity="0.22" stroke={palette.secondary} />
            <rect x="44" y="66" width="116" height="32" rx="16" fill="#0d3a3f" stroke="#2f5f5e" />
            <rect x="174" y="66" width="96" height="32" rx="16" fill={palette.accent} opacity="0.3" />
          </g>
        )}
        {group !== 'grammar' && group !== 'pronunciation' && group !== 'vocabulary' && (
          <g>
            <path d="M36 90 Q105 72 155 48 T282 28" fill="none" stroke={palette.accent} strokeWidth="4" strokeLinecap="round" />
            <circle cx="96" cy="74" r="6" fill={palette.secondary} />
            <circle cx="176" cy="44" r="7" fill={palette.accent} />
            <circle cx="268" cy="30" r="9" fill="#f6ad29" />
          </g>
        )}
      </svg>
    </div>
  );
}

export const ResourcesView: React.FC<ResourcesViewProps> = ({
  activeSlug,
  onSelectSlug,
  onLookupWord,
  onToast,
}) => {
  const [listData, setListData] = useState<ResourcesListResponse | null>(null);
  const [listLoading, setListLoading] = useState(true);
  const [searchQ, setSearchQ] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState('all');

  const [detail, setDetail] = useState<StudyResourceDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [copiedGuide, setCopiedGuide] = useState(false);

  // Load filtered resource list
  useEffect(() => {
    if (activeSlug) return;
    const timer = window.setTimeout(() => {
      setListLoading(true);
      fetchResourcesListApi({
        q: searchQ,
        group: groupFilter,
        level: levelFilter,
        format: formatFilter,
      })
        .then((res) => setListData(res))
        .catch(() => onToast('error', 'Không thể tải danh sách Học liệu.'))
        .finally(() => setListLoading(false));
    }, searchQ ? 160 : 0);
    return () => window.clearTimeout(timer);
  }, [activeSlug, searchQ, groupFilter, levelFilter, formatFilter, onToast]);

  // Load detail when slug present
  useEffect(() => {
    if (!activeSlug) {
      setDetail(null);
      return;
    }
    setDetailLoading(true);
    fetchResourceDetailApi(activeSlug)
      .then((res) => setDetail(res))
      .catch(() => {
        onToast('error', 'Không tìm thấy tài liệu học này.');
        onSelectSlug(undefined);
      })
      .finally(() => setDetailLoading(false));
  }, [activeSlug, onSelectSlug, onToast]);

  const handleCopyGuide = async () => {
    if (!detail) return;
    const lines: string[] = [
      detail.title,
      detail.subtitle,
      `Trình độ: ${detail.level} | Nhóm: ${detail.group_label}`,
      '',
    ];
    for (const sec of detail.sections) {
      lines.push(`## ${sec.heading}`);
      lines.push(sec.body_vi);
      for (const b of sec.bullets) lines.push(`- ${b}`);
      if (sec.table) {
        lines.push(sec.table.headers.join(' | '));
        for (const r of sec.table.rows) lines.push(r.join(' | '));
      }
      lines.push('');
    }
    lines.push('— Học liệu mở LexiLibre');
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedGuide(true);
      onToast('success', 'Đã sao chép toàn bộ nội dung tài liệu!');
      window.setTimeout(() => setCopiedGuide(false), 1800);
    } catch {
      onToast('error', 'Không thể sao chép vào clipboard.');
    }
  };

  // =========================================================================
  // DETAIL READER VIEW (/hoc-lieu/<slug>)
  // =========================================================================
  if (activeSlug) {
    if (detailLoading || !detail) {
      return (
        <div className="mx-auto max-w-[1000px] flex items-center justify-center gap-2 py-20 text-sm text-[#557472] dark:text-[#bac9c8]">
          <Loader2 className="h-5 w-5 animate-spin text-[#4cc8bb]" />
          <span>Đang mở tài liệu học...</span>
        </div>
      );
    }

    return (
      <article className="mx-auto max-w-[980px] space-y-6 animate-fade-slide">
        {/* Top Navigation & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectSlug(undefined)}
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#d4e3e1] bg-white px-3.5 py-2 text-xs font-bold text-[#0d7c71] hover:border-[#169e92] dark:border-[#2f5f5e] dark:bg-[#1c2827] dark:text-[#4cc8bb] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Học liệu</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyGuide}
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#d4e3e1] bg-white px-3.5 text-xs font-bold text-[#233d3b] hover:border-[#169e92] dark:border-[#2f5f5e] dark:bg-[#1c2827] dark:text-[#f3eee6] cursor-pointer"
            >
              {copiedGuide ? (
                <Check className="h-3.5 w-3.5 text-[#4cc8bb]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>Sao chép tài liệu</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#2ac8bb] px-3.5 text-xs font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>In tài liệu</span>
            </button>
          </div>
        </div>

        {/* Hero Title Card */}
        <header className="rounded-[28px] border border-[#1d4c52] bg-[#092f35] p-6 sm:p-9 text-[#f3eee6]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#173b3d] border border-[#2f5f5e] px-3 py-1 text-xs font-bold text-[#4cc8bb]">
              {detail.group_label}
            </span>
            <span className="rounded-full bg-[#f6ad29]/15 px-3 py-1 text-xs font-bold text-[#f6ad29]">
              Trình độ {detail.level}
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#bac9c8]">
              {detail.format_label}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[#93a2a3] ml-1">
              <Clock className="h-3.5 w-3.5" />
              <span>{detail.reading_minutes} phút đọc</span>
            </span>
          </div>

          <h1 className="mt-4 font-display text-2xl sm:text-4xl font-extrabold leading-tight tracking-[-0.03em]">
            {detail.title}
          </h1>
          <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#bac9c8]">
            {detail.subtitle}
          </p>
        </header>

        {/* Structured Sections */}
        <div className="space-y-6">
          {detail.sections.map((sec, sIdx) => (
            <section
              key={sIdx}
              className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 sm:p-7 dark:border-[#2e423f] dark:bg-[#1c2827] space-y-4"
            >
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                {sec.heading}
              </h2>

              <p className="reading-scaled leading-relaxed text-[#233d3b] dark:text-[#bac9c8]">
                {sec.body_vi}
              </p>

              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="space-y-2 rounded-2xl border border-[#e5efee] bg-[#f7fbfa] p-4 dark:border-[#2e423f] dark:bg-[#151e1d]">
                  {sec.bullets.map((b, bIdx) => (
                    <li
                      key={bIdx}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#233d3b] dark:text-[#f3eee6]"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2ac8bb]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Responsive Comparison Table */}
              {sec.table && sec.table.headers.length > 0 && (
                <div className="overflow-x-auto rounded-2xl border border-[#d4e3e1] dark:border-[#2f5f5e]">
                  <table className="w-full min-w-[560px] border-collapse text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-[#092f35] text-[#f3eee6]">
                        {sec.table.headers.map((h, hIdx) => (
                          <th key={hIdx} className="px-4 py-3 font-display font-bold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e5efee] dark:divide-[#2e423f]">
                      {sec.table.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className="odd:bg-white even:bg-[#f7fbfa] dark:odd:bg-[#1c2827] dark:even:bg-[#173b3d]/40"
                        >
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-4 py-2.5 ${
                                cIdx === 0
                                  ? 'font-bold text-[#0d7c71] dark:text-[#4cc8bb]'
                                  : 'text-[#233d3b] dark:text-[#f3eee6]'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Clickable Vocabulary Highlight Chips */}
              {sec.vocab_highlights && sec.vocab_highlights.length > 0 && (
                <div className="border-t border-[#e5efee] pt-4 dark:border-[#2e423f]">
                  <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0d7c71] dark:text-[#4cc8bb]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Từ vựng trọng tâm (Nhấn để tra chi tiết)</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sec.vocab_highlights.map((vh) => (
                      <button
                        key={vh.word}
                        type="button"
                        onClick={() => onLookupWord(vh.word)}
                        className="group inline-flex items-center gap-2 rounded-xl border border-[#c3d9d6] bg-[#f4f7f6] px-3 py-2 text-left transition-all hover:border-[#169e92] hover:bg-[#e0f5f3] dark:hover:bg-[#263a38] dark:border-[#2f5f5e] dark:bg-[#173b3d]/70 dark:hover:border-[#4cc8bb] cursor-pointer"
                      >
                        <div>
                          <span className="font-display text-xs font-extrabold text-[#0f2524] group-hover:text-[#0d7c71] dark:text-[#f3eee6] dark:group-hover:text-[#4cc8bb]">
                            {vh.word}
                          </span>
                          {(vh.ipa_us || vh.ipa_uk) && (
                            <span className="ml-1.5 font-mono text-[11px] text-[#0d7c71] dark:text-[#4cc8bb]">
                              {vh.ipa_us || vh.ipa_uk}
                            </span>
                          )}
                          {vh.meaning_vi && (
                            <p className="max-w-[210px] truncate text-[11px] text-[#557472] dark:text-[#bac9c8]">
                              {vh.meaning_vi}
                            </p>
                          )}
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#65807e] group-hover:text-[#0d7c71] dark:text-[#4cc8bb]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          ))}
        </div>
      </article>
    );
  }

  // =========================================================================
  // LIST VIEW (/hoc-lieu)
  // =========================================================================
  const items: StudyResourceSummary[] = listData?.items || [];

  return (
    <div className="mx-auto max-w-[1340px] space-y-6 animate-fade-slide">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-[2.5rem] font-extrabold tracking-[-0.03em] text-[#0f2524] dark:text-[#f3eee6]">
          Học liệu
        </h1>
        <p className="text-sm sm:text-[15px] text-[#557472] dark:text-[#bac9c8]">
          Tổng hợp bảng tra nhanh, cẩm nang phát âm IPA, phương pháp SRS và collocations học thuật — đọc trực tiếp miễn phí &amp; tra từ 1 chạm.
        </p>
      </div>

      {/* Full-Width Search Bar + 3 Filter Dropdowns */}
      <div className="rounded-[24px] border border-[#d4e3e1] bg-white p-4 sm:p-5 dark:border-[#2e423f] dark:bg-[#1c2827] space-y-3.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#65807e] dark:text-[#93a2a3]" />
          <input
            type="text"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="Tìm theo tên, mô tả, chủ đề..."
            className="w-full rounded-[12px] border border-[#d4e3e1] bg-[#f4f7f6] py-3 pl-10 pr-9 text-sm text-[#0f2524] focus:border-[#2ac8bb] focus:bg-white focus:outline-none dark:border-[#2e423f] dark:bg-[#151e1d] dark:text-[#f3eee6]"
          />
          {searchQ && (
            <button
              type="button"
              onClick={() => setSearchQ('')}
              aria-label="Xóa từ khóa tìm học liệu"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#65807e] hover:text-[#0f2524] dark:text-[#93a2a3] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Group Filter */}
          <label className="inline-flex items-center gap-2 rounded-[11px] border border-[#d4e3e1] bg-[#f4f7f6] px-3 py-2 text-xs font-semibold text-[#557472] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#93a2a3]">
            <span>Nhóm:</span>
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="bg-transparent font-bold text-[#0f2524] focus:outline-none dark:text-[#f3eee6] cursor-pointer"
            >
              <option value="all" className="dark:bg-[#1c2827]">Tất cả</option>
              {(listData?.filters?.groups || [
                { value: 'grammar', label: 'Ngữ pháp' },
                { value: 'pronunciation', label: 'Phát âm & IPA' },
                { value: 'vocabulary', label: 'Từ vựng' },
                { value: 'skills', label: 'Phương pháp học' },
              ]).map((g) => (
                <option key={g.value} value={g.value} className="dark:bg-[#1c2827]">
                  {g.label}
                </option>
              ))}
            </select>
          </label>

          {/* Level Filter */}
          <label className="inline-flex items-center gap-2 rounded-[11px] border border-[#d4e3e1] bg-[#f4f7f6] px-3 py-2 text-xs font-semibold text-[#557472] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#93a2a3]">
            <span>Trình độ:</span>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="bg-transparent font-bold text-[#0f2524] focus:outline-none dark:text-[#f3eee6] cursor-pointer"
            >
              <option value="all" className="dark:bg-[#1c2827]">Tất cả</option>
              {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((lvl) => (
                <option key={lvl} value={lvl} className="dark:bg-[#1c2827]">
                  {lvl}
                </option>
              ))}
            </select>
          </label>

          {/* Format Filter */}
          <label className="inline-flex items-center gap-2 rounded-[11px] border border-[#d4e3e1] bg-[#f4f7f6] px-3 py-2 text-xs font-semibold text-[#557472] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#93a2a3]">
            <span>Định dạng:</span>
            <select
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value)}
              className="bg-transparent font-bold text-[#0f2524] focus:outline-none dark:text-[#f3eee6] cursor-pointer"
            >
              <option value="all" className="dark:bg-[#1c2827]">Tất cả</option>
              {(listData?.filters?.formats || [
                { value: 'cheat-sheet', label: 'Bảng tra nhanh' },
                { value: 'guide', label: 'Hướng dẫn chi tiết' },
                { value: 'handbook', label: 'Cẩm nang thực hành' },
              ]).map((f) => (
                <option key={f.value} value={f.value} className="dark:bg-[#1c2827]">
                  {f.label}
                </option>
              ))}
            </select>
          </label>

          {(searchQ || groupFilter !== 'all' || levelFilter !== 'all' || formatFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchQ('');
                setGroupFilter('all');
                setLevelFilter('all');
                setFormatFilter('all');
              }}
              className="text-xs font-bold text-[#0d7c71] hover:underline dark:text-[#4cc8bb] cursor-pointer ml-auto"
            >
              Đặt lại bộ lọc
            </button>
          )}
        </div>
      </div>

      {/* Resource Cards Grid */}
      {listLoading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#557472] dark:text-[#bac9c8]">
          <Loader2 className="h-5 w-5 animate-spin text-[#4cc8bb]" />
          <span>Đang tải thư viện học liệu...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-[#b6d3d0] bg-white/70 p-12 text-center dark:border-[#2f5f5e] dark:bg-[#1c2827]/70">
          <BookOpen className="mx-auto h-10 w-10 text-[#9bbab7] dark:text-[#2f5f5e]" />
          <h2 className="mt-3 text-base font-bold text-[#0f2524] dark:text-[#f3eee6]">
            Không tìm thấy học liệu phù hợp
          </h2>
          <p className="mt-1 text-xs text-[#557472] dark:text-[#93a2a3]">
            Hãy thử thay đổi bộ lọc Nhóm, Trình độ hoặc xóa từ khóa tìm kiếm.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => onSelectSlug(item.slug)}
              className="group flex flex-col justify-between rounded-[26px] border border-[#d4e3e1] bg-white p-4 text-left transition-all hover:-translate-y-1 hover:border-[#169e92] hover:shadow-xl hover:shadow-black/15 dark:border-[#2e423f] dark:bg-[#1c2827] dark:hover:border-[#4cc8bb] cursor-pointer"
            >
              <div>
                <ResourceCoverSvg group={item.group} index={idx} />

                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-[#e0f5f3] px-2.5 py-0.5 text-[11px] font-bold text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#4cc8bb]">
                    {item.group_label}
                  </span>
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-[#b47107] dark:bg-[#f6ad29]/15 dark:text-[#f6ad29]">
                    {item.level}
                  </span>
                  <span className="rounded-full border border-[#d4e3e1] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#557472] dark:border-[#2e423f] dark:text-[#93a2a3]">
                    {item.format_label}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-lg font-extrabold leading-snug text-[#0f2524] group-hover:text-[#0d7c71] dark:text-[#f3eee6] dark:group-hover:text-[#4cc8bb]">
                  {item.title}
                </h2>
                <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#557472] dark:text-[#bac9c8]">
                  {item.subtitle}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#e5efee] pt-3.5 text-xs dark:border-[#2e423f]">
                <span className="inline-flex items-center gap-1 text-[#65807e] dark:text-[#93a2a3]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{item.reading_minutes} phút đọc</span>
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-[#0d7c71] dark:text-[#4cc8bb]">
                  <span>Đọc ngay</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
