import React from 'react';
import {
  CheckCircle2,
  Database,
  ExternalLink,
  Globe2,
  Infinity as InfinityIcon,
  Moon,
  Settings,
  Sparkles,
  Sun,
  Type,
  Volume2,
} from 'lucide-react';
import { LANGUAGE_PAIRS, OPEN_DATA_ATTRIBUTIONS } from '../lib/constants';
import type {
  Accent,
  AppSettings,
  FontSizeSetting,
  HealthResponse,
  LanguagePair,
} from '../types/dictionary';
import { IS_STATIC } from '../lib/env';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  health: HealthResponse | null;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  health,
}) => {
  return (
    <div className="mx-auto max-w-[1120px] space-y-6 animate-fade-slide">
      <div className="rounded-[24px] border border-[#d4e3e1] bg-white p-6 dark:border-[#2e423f] dark:bg-[#1c2827]">
        <h1 className="font-display flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-[#0f2524] dark:text-[#f3eee6]">
          <Settings className="h-6 w-6 text-[#169e92] dark:text-[#4cc8bb]" />
          <span>Tùy chỉnh &amp; Nguồn dữ liệu mở</span>
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#557472] dark:text-[#bac9c8]">
          Cá nhân hóa giao diện Dark-Teal / Sáng, giọng phát âm mặc định, cỡ chữ đọc và xem đầy đủ giấy phép dữ liệu mở của LexiLibre.
        </p>
      </div>

      {/* Preferences Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Theme */}
        <section className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#1c2827]">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
            {settings.theme === 'dark' ? (
              <Moon className="h-4.5 w-4.5 text-[#4cc8bb]" />
            ) : (
              <Sun className="h-4.5 w-4.5 text-[#d98a0b]" />
            )}
            <span>Giao diện hiển thị</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {(['dark', 'light'] as const).map((mode) => {
              const active = settings.theme === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: mode })}
                  className={`flex items-center justify-center gap-2 rounded-[11px] border py-2.5 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'border-[#169e92] bg-[#e0f5f3] text-[#0d7c71] dark:border-[#4cc8bb] dark:bg-[#173b3d] dark:text-[#4cc8bb]'
                      : 'border-[#d4e3e1] bg-[#f4f7f6] text-[#557472] hover:bg-[#e8f2f1] dark:hover:bg-[#263a38] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#bac9c8]'
                  }`}
                >
                  {mode === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                  <span>{mode === 'dark' ? 'Dark-Teal (Mặc định)' : 'Sáng (Light)'}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Default Accent */}
        <section className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#1c2827]">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
            <Volume2 className="h-4.5 w-4.5 text-[#169e92] dark:text-[#4cc8bb]" />
            <span>Giọng phát âm mặc định</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { value: 'uk' as Accent, label: 'Anh – Anh (UK)' },
                { value: 'us' as Accent, label: 'Anh – Mỹ (US)' },
              ] as const
            ).map((opt) => {
              const active = settings.defaultAccent === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ defaultAccent: opt.value })}
                  className={`rounded-[11px] border py-2.5 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'border-[#169e92] bg-[#e0f5f3] text-[#0d7c71] dark:border-[#4cc8bb] dark:bg-[#173b3d] dark:text-[#4cc8bb]'
                      : 'border-[#d4e3e1] bg-[#f4f7f6] text-[#557472] hover:bg-[#e8f2f1] dark:hover:bg-[#263a38] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#bac9c8]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Default Language Pair */}
        <section className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#1c2827]">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
            <Globe2 className="h-4.5 w-4.5 text-[#169e92] dark:text-[#4cc8bb]" />
            <span>Cặp ngôn ngữ mặc định</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGE_PAIRS.map((lp) => {
              const active = settings.defaultLang === lp.value;
              return (
                <button
                  key={lp.value}
                  type="button"
                  onClick={() => onUpdateSettings({ defaultLang: lp.value as LanguagePair })}
                  className={`rounded-[11px] border py-2.5 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'border-[#169e92] bg-[#e0f5f3] text-[#0d7c71] dark:border-[#4cc8bb] dark:bg-[#173b3d] dark:text-[#4cc8bb]'
                      : 'border-[#d4e3e1] bg-[#f4f7f6] text-[#557472] hover:bg-[#e8f2f1] dark:hover:bg-[#263a38] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#bac9c8]'
                  }`}
                >
                  {lp.shortLabel}
                </button>
              );
            })}
          </div>
        </section>

        {/* Font Size */}
        <section className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#1c2827]">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
            <Type className="h-4.5 w-4.5 text-[#d98a0b] dark:text-[#f6ad29]" />
            <span>Cỡ chữ đọc nghĩa &amp; ví dụ</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { value: 'small' as FontSizeSetting, label: 'Nhỏ' },
                { value: 'medium' as FontSizeSetting, label: 'Tiêu chuẩn' },
                { value: 'large' as FontSizeSetting, label: 'Lớn' },
              ] as const
            ).map((opt) => {
              const active = settings.fontSize === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ fontSize: opt.value })}
                  className={`rounded-[11px] border py-2.5 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'border-[#169e92] bg-[#e0f5f3] text-[#0d7c71] dark:border-[#4cc8bb] dark:bg-[#173b3d] dark:text-[#4cc8bb]'
                      : 'border-[#d4e3e1] bg-[#f4f7f6] text-[#557472] hover:bg-[#e8f2f1] dark:hover:bg-[#263a38] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#bac9c8]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* System Status & Optional AI Status */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-[24px] border border-teal-200 bg-teal-50/70 p-5 dark:border-[#2f5f5e] dark:bg-[#173b3d]/70">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0d7c71] dark:text-[#4cc8bb]">
            <InfinityIcon className="h-4.5 w-4.5" />
            <span>Chính sách Không Giới Hạn Vĩnh Viễn</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#3e5755] dark:text-[#bac9c8]">
            Trạng thái:{' '}
            <strong className="text-[#0f2524] dark:text-[#f3eee6]">
              {health?.unlimited_policy === 'permanent_unlimited'
                ? 'Đang bật — Mở khóa toàn bộ không giới hạn'
                : 'Không giới hạn vĩnh viễn'}
            </strong>
            . {IS_STATIC ? 'Toàn bộ từ điển' : 'Toàn bộ từ điển cục bộ SQLite FTS5'}
            {health ? ` (${health.dictionary_entries.toLocaleString('vi-VN')} mục từ)` : ''}, 36 bài Grammar CEFR, 12 chủ đề từ vựng, 44 âm IPA và thẻ SRS đều hoạt động không giới hạn.
          </p>
        </div>

        {!IS_STATIC && (
          <div className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 dark:border-[#2e423f] dark:bg-[#1c2827]">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                <Sparkles className="h-4.5 w-4.5 text-[#d98a0b] dark:text-[#f6ad29]" />
                <span>Trạng thái Trợ lý AI mở rộng</span>
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  health?.ai_enabled
                    ? 'bg-[#e0f5f3] text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#4cc8bb]'
                    : 'bg-[#ebf3f2] text-[#557472] dark:bg-[#263331] dark:text-[#bac9c8]'
                }`}
              >
                {health?.ai_enabled ? 'Đang bật (Tùy chọn)' : 'Đang tắt (Mặc định)'}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#557472] dark:text-[#bac9c8]">
              AI hoàn toàn độc lập, không chặn tra cứu và không bao giờ tự bịa phiên âm hay dữ liệu từ điển. Quản trị viên có thể bật tùy chọn qua biến môi trường{' '}
              <code className="rounded bg-[#ebf3f2] px-1.5 py-0.5 font-mono text-[11px] dark:bg-[#263331] dark:text-[#4cc8bb]">
                AI_ENHANCE_ENABLED=true
              </code>
              .
            </p>
          </div>
        )}
      </section>

      {/* Data Sources & Open Licenses Attribution */}
      <section
        id="open-data"
        aria-label="Nguồn dữ liệu mở và giấy phép"
        className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 sm:p-6 dark:border-[#2e423f] dark:bg-[#1c2827]"
      >
        <div className="mb-4 flex items-center gap-2.5">
          <Database className="h-5 w-5 text-[#169e92] dark:text-[#4cc8bb]" />
          <div>
            <h2 className="font-display text-base font-bold text-[#0f2524] dark:text-[#f3eee6]">
              Nguồn dữ liệu từ điển &amp; Giấy phép mở (Open Licenses)
            </h2>
            <p className="text-xs text-[#557472] dark:text-[#93a2a3]">
              LexiLibre được xây dựng 100% từ các bộ dữ liệu từ điển mở đã được kiểm chứng và tuân thủ đầy đủ ghi công tác giả.
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#e5efee] dark:divide-[#2e423f]">
          {OPEN_DATA_ATTRIBUTIONS.map((ds) => (
            <div
              key={ds.name}
              className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
            >
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-[#0f2524] dark:text-[#f3eee6]">
                    {ds.name}
                  </span>
                  <span className="rounded-md border border-[#d4e3e1] bg-[#f4f7f6] px-2 py-0.5 font-mono text-[10.5px] font-medium text-[#3e5755] dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#4cc8bb]">
                    {ds.license}
                  </span>
                </div>
                <p className="text-xs text-[#557472] dark:text-[#93a2a3]">
                  {ds.author} — {ds.role}
                </p>
              </div>
              <a
                href={ds.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#0d7c71] hover:underline dark:text-[#4cc8bb]"
              >
                <span>Nguồn</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>

        {health && health.datasets && health.datasets.length > 0 && (
          <div className="mt-4 rounded-2xl border border-[#d4e3e1] bg-[#f4f7f6] p-4 dark:border-[#2e423f] dark:bg-[#151e1d]">
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-[#0f2524] dark:text-[#f3eee6]">
              <CheckCircle2 className="h-4 w-4 text-[#169e92] dark:text-[#4cc8bb]" />
              <span>Bản ghi đã nạp trong CSDL hiện tại:</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {health.datasets.map((d) => (
                <span
                  key={d.dataset_key}
                  className="rounded-lg border border-[#d4e3e1] bg-white px-2.5 py-1 text-[11px] text-[#3e5755] dark:border-[#2e423f] dark:bg-[#1c2827] dark:text-[#bac9c8]"
                >
                  {d.display_name}:{' '}
                  <strong className="font-mono text-[#0f2524] dark:text-[#f3eee6]">
                    {d.record_count.toLocaleString('vi-VN')}
                  </strong>
                </span>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
