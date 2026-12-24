import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Loader2,
  Mic,
  Sparkles,
  Volume2,
  Wind,
} from 'lucide-react';
import { AudioButton } from './AudioButton';
import { fetchIpaChartApi } from '../lib/api';
import { playPronunciation } from '../lib/audio';
import type { Accent } from '../types/dictionary';
import type { IpaChartResponse, IpaGroupKey, IpaPhonemeItem } from '../types/learning';

interface IpaChartViewProps {
  defaultAccent: Accent;
  onBackToTools: () => void;
  onLookupWord: (word: string) => void;
  onToast: (type: 'success' | 'info' | 'warning' | 'error', text: string) => void;
}

const GROUP_TABS: Array<{ key: IpaGroupKey; label: string; countFallback: number }> = [
  { key: 'monophthongs', label: 'Nguyên âm đơn', countFallback: 12 },
  { key: 'diphthongs', label: 'Nguyên âm đôi', countFallback: 8 },
  { key: 'consonants', label: 'Phụ âm', countFallback: 24 },
];

export const IpaChartView: React.FC<IpaChartViewProps> = ({
  defaultAccent,
  onBackToTools,
  onLookupWord,
  onToast,
}) => {
  const [chart, setChart] = useState<IpaChartResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeGroup, setActiveGroup] = useState<IpaGroupKey>('monophthongs');
  const [selected, setSelected] = useState<IpaPhonemeItem | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchIpaChartApi()
      .then((res) => {
        if (!active) return;
        setChart(res);
        setSelected(res.groups.monophthongs[0] || null);
      })
      .catch(() => {
        if (active) setError('Không thể tải dữ liệu bảng IPA.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentItems: IpaPhonemeItem[] = chart ? chart.groups[activeGroup] || [] : [];

  const handleTabSwitch = (key: IpaGroupKey) => {
    setActiveGroup(key);
    if (chart && chart.groups[key]?.length > 0) {
      setSelected(chart.groups[key][0]);
    }
  };

  const handleSelectPhoneme = async (item: IpaPhonemeItem) => {
    setSelected(item);
    const sampleWord = item.examples[0]?.word;
    if (sampleWord) {
      setSpeakingId(item.id);
      try {
        await playPronunciation({ word: sampleWord, accent: defaultAccent });
      } finally {
        setSpeakingId(null);
      }
    }
  };

  return (
    <div className="mx-auto max-w-[1120px] space-y-6 animate-fade-slide">
      {/* Back breadcrumb & Title */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={onBackToTools}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0d7c71] hover:underline dark:text-[#4cc8bb] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Công cụ</span>
        </button>

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-2xl sm:text-[2.2rem] font-extrabold tracking-[-0.03em] text-[#0f2524] dark:text-[#f3eee6]">
              Bảng IPA tiếng Anh ({chart?.total_phonemes ?? 44} âm)
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#557472] dark:text-[#bac9c8]">
              Chạm vào bất kỳ ký hiệu phiên âm nào để nghe ngay từ mẫu ({defaultAccent.toUpperCase()}) và xem hướng dẫn đặt lưỡi, khẩu hình môi chuẩn quốc tế.
            </p>
          </div>
        </div>
      </div>

      {/* 3 Group Filter Tabs */}
      <div
        role="tablist"
        aria-label="Nhóm âm IPA"
        className="inline-flex flex-wrap gap-2 rounded-2xl border border-[#d4e3e1] bg-white p-1.5 dark:border-[#2e423f] dark:bg-[#1c2827]"
      >
        {GROUP_TABS.map((tab) => {
          const active = activeGroup === tab.key;
          const cnt = chart?.counts?.[tab.key] ?? tab.countFallback;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleTabSwitch(tab.key)}
              className={`rounded-[11px] px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-[#2ac8bb] text-[#082524] shadow-xs'
                  : 'text-[#3e5755] hover:bg-[#ebf3f2] dark:text-[#bac9c8] dark:hover:bg-[#263331]'
              }`}
            >
              {tab.label} · {cnt}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-[24px] border border-[#d4e3e1] bg-white p-12 text-sm text-[#557472] dark:border-[#2e423f] dark:bg-[#1c2827] dark:text-[#bac9c8]">
          <Loader2 className="h-5 w-5 animate-spin text-[#4cc8bb]" />
          <span>Đang tải 44 âm IPA chuẩn quốc tế...</span>
        </div>
      ) : error ? (
        <div className="rounded-[24px] border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/30 dark:text-[#ef8585]">
          {error}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr] items-start">
          {/* Interactive Phoneme Tile Grid */}
          <div className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#1c2827]">
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
              {currentItems.map((item) => {
                const isSelected = selected?.id === item.id;
                const isSpeaking = speakingId === item.id;
                const sample = item.examples[0]?.word || '';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPhoneme(item)}
                    className={`group relative flex flex-col items-center justify-center rounded-2xl border p-3.5 text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#4cc8bb] bg-[#2ac8bb] text-[#082524] shadow-lg shadow-[#2ac8bb]/25 ring-2 ring-[#4cc8bb]/45'
                        : 'border-[#d4e3e1] bg-[#f7fbfa] text-[#0f2524] hover:border-[#169e92] hover:bg-[#e8f5f4] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#f3eee6] dark:hover:border-[#4cc8bb] dark:hover:bg-[#263a38]'
                    }`}
                  >
                    <span
                      className={`font-mono text-2xl sm:text-[1.75rem] font-bold leading-none ${
                        isSelected
                          ? 'text-[#082524]'
                          : 'text-[#0f2524] dark:text-[#f3eee6]'
                      }`}
                    >
                      {item.symbol}
                    </span>
                    <span
                      className={`mt-2 truncate max-w-full text-xs font-semibold ${
                        isSelected
                          ? 'text-[#082524]/85 font-bold'
                          : 'text-[#557472] dark:text-[#bac9c8]'
                      }`}
                    >
                      {sample}
                    </span>
                    {item.voiced !== null && (
                      <span
                        className={`mt-1.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-bold ${
                          isSelected
                            ? 'bg-[#082524]/15 text-[#082524]'
                            : item.voiced
                              ? 'bg-teal-100 text-teal-800 dark:bg-[#092f35] dark:text-[#4cc8bb]'
                              : 'bg-amber-100 text-amber-800 dark:bg-[#f6ad29]/15 dark:text-[#f6ad29]'
                        }`}
                      >
                        {item.voiced ? 'Hữu thanh' : 'Vô thanh'}
                      </span>
                    )}
                    {isSpeaking && (
                      <Volume2
                        className={`absolute right-2 top-2 h-3.5 w-3.5 animate-pulse ${
                          isSelected ? 'text-[#082524]' : 'text-[#2ac8bb]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sleek Phoneme Detail Card */}
          {selected && (
            <aside className="sticky top-[96px] rounded-[24px] border border-[#c3d9d6] bg-white p-5 sm:p-6 dark:border-[#2f5f5e] dark:bg-[#173b3d] space-y-5 animate-fade-slide">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#092f35] font-mono text-3xl font-bold text-[#4cc8bb] shadow-md">
                    {selected.symbol}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                        {selected.name_vi}
                      </h2>
                      {selected.voiced !== null && (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            selected.voiced
                              ? 'bg-[#e0f5f3] text-[#0d7c71] dark:bg-[#092f35] dark:text-[#4cc8bb]'
                              : 'bg-amber-100 text-amber-800 dark:bg-[#f6ad29]/20 dark:text-[#f6ad29]'
                          }`}
                        >
                          {selected.voiced ? 'Âm hữu thanh (Voiced)' : 'Âm vô thanh (Unvoiced)'}
                        </span>
                      )}
                    </div>
                    {selected.common_spellings.length > 0 && (
                      <p className="mt-1 text-xs text-[#557472] dark:text-[#bac9c8]">
                        Mặt chữ thường gặp:{' '}
                        <span className="font-mono font-bold text-[#0f2524] dark:text-[#f3eee6]">
                          {selected.common_spellings.join(', ')}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Articulation Guides */}
              <div className="space-y-2.5 rounded-2xl border border-[#d4e3e1] bg-[#f4f7f6] p-4 text-xs leading-relaxed dark:border-[#2f5f5e] dark:bg-[#092f35]/75">
                <div className="flex items-start gap-2.5">
                  <Mic className="mt-0.5 h-4 w-4 shrink-0 text-[#169e92] dark:text-[#4cc8bb]" />
                  <div>
                    <span className="font-bold text-[#0f2524] dark:text-[#f3eee6]">Vị trí lưỡi: </span>
                    <span className="text-[#3e5755] dark:text-[#bac9c8]">
                      {selected.tongue_position_vi}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#d98a0b] dark:text-[#f6ad29]" />
                  <div>
                    <span className="font-bold text-[#0f2524] dark:text-[#f3eee6]">Khẩu hình môi: </span>
                    <span className="text-[#3e5755] dark:text-[#bac9c8]">
                      {selected.lip_shape_vi}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Wind className="mt-0.5 h-4 w-4 shrink-0 text-[#169e92] dark:text-[#4cc8bb]" />
                  <div>
                    <span className="font-bold text-[#0f2524] dark:text-[#f3eee6]">Luồng hơi &amp; mẹo phát âm: </span>
                    <span className="text-[#3e5755] dark:text-[#bac9c8]">
                      {selected.airflow_tip_vi}
                    </span>
                  </div>
                </div>
              </div>

              {/* 4 Live-Hydrated Example Words */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#557472] dark:text-[#93a2a3]">
                  Từ mẫu phát âm chuẩn (Chạm loa để nghe)
                </h3>
                <div className="space-y-2">
                  {selected.examples.map((ex) => (
                    <div
                      key={ex.word}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#d4e3e1] bg-white px-3.5 py-2.5 dark:border-[#2e423f] dark:bg-[#1c2827]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                            {ex.word}
                          </span>
                          {(ex.ipa_us || ex.ipa_uk) && (
                            <span className="font-mono text-xs text-[#0d7c71] dark:text-[#4cc8bb]">
                              {defaultAccent === 'uk'
                                ? ex.ipa_uk || ex.ipa_us
                                : ex.ipa_us || ex.ipa_uk}
                            </span>
                          )}
                        </div>
                        {ex.meaning_vi && (
                          <p className="mt-0.5 truncate text-xs text-[#557472] dark:text-[#bac9c8]">
                            {ex.meaning_vi}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <AudioButton
                          word={ex.word}
                          accent={defaultAccent}
                          compact
                          onErrorToast={(m) => onToast('warning', m)}
                        />
                        <button
                          type="button"
                          onClick={() => onLookupWord(ex.word)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#d4e3e1] bg-[#f4f7f6] px-2.5 text-[11px] font-bold text-[#0d7c71] hover:border-[#169e92] hover:bg-[#e0f5f3] dark:hover:bg-[#263a38] dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#4cc8bb] cursor-pointer"
                        >
                          <span>Tra từ</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
};
