import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Info, Loader2, Sparkles } from 'lucide-react';
import { enhanceWithAiApi } from '../lib/api';
import { AI_MODES } from '../lib/constants';
import type { AiEnhanceResponse, AiMode, LanguagePair } from '../types/dictionary';

interface AiEnhancePanelProps {
  word: string;
  languagePair: LanguagePair;
}

export const AiEnhancePanel: React.FC<AiEnhancePanelProps> = ({ word, languagePair }) => {
  const [expanded, setExpanded] = useState(false);
  const [activeMode, setActiveMode] = useState<AiMode | null>(null);
  const [loading, setLoading] = useState(false);
  const [cache, setCache] = useState<Partial<Record<AiMode, AiEnhanceResponse>>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setActiveMode(null);
    setCache({});
    setErrorMsg(null);
  }, [word, languagePair]);

  const handleSelectMode = async (mode: AiMode) => {
    setExpanded(true);
    setActiveMode(mode);
    setErrorMsg(null);

    if (cache[mode]) return;

    setLoading(true);
    try {
      const res = await enhanceWithAiApi(word, languagePair, mode);
      setCache((prev) => ({ ...prev, [mode]: res }));
    } catch {
      setErrorMsg('Không thể kết nối mô-đun AI mở rộng lúc này. Từ điển cốt lõi vẫn hoạt động bình thường.');
    } finally {
      setLoading(false);
    }
  };

  const activeResult = activeMode ? cache[activeMode] : null;

  return (
    <section
      aria-label="Trợ lý AI mở rộng tùy chọn"
      className="rounded-[24px] border border-[#d4e3e1] bg-white dark:border-[#2e423f] dark:bg-[#1c2827]"
    >
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-[#f4f7f6] dark:hover:bg-[#212d2b] rounded-[24px] cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e3f4f2] text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#4cc8bb]">
            <Sparkles className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                Trợ lý AI mở rộng (Tùy chọn)
              </h3>
              <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0d7c71] dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#4cc8bb]">
                AI mở rộng · Không chặn tra cứu
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#557472] dark:text-[#93a2a3]">
              Chỉ gọi khi bạn bấm chọn chế độ bên dưới — không thay thế dữ liệu từ điển chuẩn.
            </p>
          </div>
        </div>

        <span className="shrink-0 text-[#65807e] dark:text-[#93a2a3]">
          {expanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-[#e5efee] px-5 py-4 dark:border-[#2e423f] space-y-4 animate-fade-slide">
          <div className="flex flex-wrap gap-2">
            {AI_MODES.map((item) => {
              const selected = activeMode === item.mode;
              return (
                <button
                  key={item.mode}
                  type="button"
                  onClick={() => handleSelectMode(item.mode)}
                  title={item.description}
                  className={`rounded-[11px] border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    selected
                      ? 'border-[#2ac8bb] bg-[#2ac8bb] text-[#082524] shadow-xs'
                      : 'border-[#d4e3e1] bg-[#f4f7f6] text-[#233d3b] hover:border-[#169e92] hover:bg-[#e3f4f2] dark:hover:bg-[#263a38] dark:border-[#2e423f] dark:bg-[#263331] dark:text-[#bac9c8] dark:hover:border-[#4cc8bb] dark:hover:text-[#f3eee6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {loading && (
            <div className="flex items-center gap-2.5 rounded-xl border border-[#d4e3e1] bg-[#f4f7f6] px-4 py-3 text-sm text-[#3e5755] dark:border-[#2e423f] dark:bg-[#151e1d] dark:text-[#bac9c8]">
              <Loader2 className="h-4 w-4 animate-spin text-[#169e92] dark:text-[#4cc8bb]" />
              <span>Đang tải phân tích mở rộng cho &ldquo;{word}&rdquo;...</span>
            </div>
          )}

          {errorMsg && !loading && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/35 dark:text-[#f6ad29]">
              {errorMsg}
            </div>
          )}

          {!loading && activeResult && !activeResult.available && (
            <div className="flex items-start gap-3 rounded-xl border border-[#d4e3e1] bg-[#f4f7f6] p-4 dark:border-[#2f5f5e] dark:bg-[#173b3d]/55">
              <Info className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#169e92] dark:text-[#4cc8bb]" />
              <div className="space-y-1 text-xs leading-relaxed text-[#3e5755] dark:text-[#bac9c8]">
                <p className="font-bold text-[#0f2524] dark:text-[#f3eee6]">
                  AI đang tắt / tùy chọn — tra từ điển cốt lõi vẫn miễn phí &amp; không giới hạn
                </p>
                <p>
                  {activeResult.message ||
                    'Máy chủ chưa bật khóa API AI (AI_ENHANCE_ENABLED=false). Toàn bộ từ điển Anh–Việt, phiên âm UK/US, ví dụ, từ đồng nghĩa và collocations vẫn hoạt động cục bộ 100% không giới hạn.'}
                </p>
              </div>
            </div>
          )}

          {!loading && activeResult && activeResult.available && (
            <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-4 dark:border-[#2f5f5e] dark:bg-[#173b3d]/60 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#2ac8bb] px-2.5 py-0.5 text-[11px] font-bold text-[#082524]">
                    <Sparkles className="h-3 w-3" />
                    AI mở rộng
                  </span>
                  {activeResult.title && (
                    <h4 className="text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                      {activeResult.title}
                    </h4>
                  )}
                </div>
                {activeResult.model && (
                  <span className="font-mono text-[11px] text-[#557472] dark:text-[#93a2a3]">
                    {activeResult.model}
                  </span>
                )}
              </div>

              {activeResult.content_md && (
                <div className="whitespace-pre-line text-sm leading-relaxed text-[#233d3b] dark:text-[#f3eee6]">
                  {activeResult.content_md}
                </div>
              )}

              {activeResult.bullets.length > 0 && (
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-[#233d3b] dark:text-[#f3eee6]">
                  {activeResult.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}

              {activeResult.examples.length > 0 && (
                <div className="space-y-2 pt-1">
                  {activeResult.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-[#d4e3e1] bg-white px-3 py-2 text-sm dark:border-[#2e423f] dark:bg-[#1c2827]"
                    >
                      {ex.en && <p className="font-medium text-[#0f2524] dark:text-[#f3eee6]">{ex.en}</p>}
                      {ex.vi && <p className="mt-0.5 text-xs text-[#557472] dark:text-[#bac9c8]">{ex.vi}</p>}
                    </div>
                  ))}
                </div>
              )}

              <p className="border-t border-[#d4e3e1] pt-2 text-[11px] text-[#557472] dark:border-[#2f5f5e] dark:text-[#93a2a3]">
                {activeResult.disclaimer}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
