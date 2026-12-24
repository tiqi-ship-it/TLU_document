import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { playPronunciation, type AudioPlaybackSource } from '../lib/audio';
import type { Accent } from '../types/dictionary';

interface AudioButtonProps {
  word: string;
  accent: Accent;
  ipa?: string | null;
  knownAudioUrl?: string | null;
  compact?: boolean;
  preferTtsOnly?: boolean;
  label?: string;
  onErrorToast?: (msg: string) => void;
}

export const AudioButton: React.FC<AudioButtonProps> = ({
  word,
  accent,
  ipa,
  knownAudioUrl,
  compact = false,
  preferTtsOnly = false,
  label,
  onErrorToast,
}) => {
  const [playing, setPlaying] = useState(false);
  const [sourceInfo, setSourceInfo] = useState<{ source: AudioPlaybackSource; label: string } | null>(
    null
  );

  const handlePlay = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!word.trim()) return;
    setPlaying(true);
    try {
      const res = await playPronunciation({
        word,
        accent,
        knownAudioUrl,
        preferTtsOnly,
      });
      setSourceInfo({ source: res.source, label: res.label });
      if (!res.played && onErrorToast) {
        onErrorToast(res.label);
      }
    } finally {
      setPlaying(false);
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handlePlay}
        title={label || `Phát âm (${accent.toUpperCase()})`}
        aria-label={label || `Phát âm ${word} giọng ${accent.toUpperCase()}`}
        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
          playing
            ? 'border-[#2ac8bb] bg-[#e0f5f3] text-[#0d7c71] dark:border-[#4cc8bb] dark:bg-[#2ac8bb]/20 dark:text-[#4cc8bb]'
            : 'border-[#d4e3e1] bg-white text-[#3e5755] hover:border-[#2ac8bb] hover:bg-[#e6f5f4] dark:hover:bg-[#263a38] hover:text-[#0d7c71] dark:border-[#2e423f] dark:bg-[#263331] dark:text-[#bac9c8] dark:hover:border-[#4cc8bb] dark:hover:text-[#4cc8bb]'
        }`}
      >
        {playing ? (
          <span className="inline-flex h-3.5 items-end gap-0.5" aria-hidden="true">
            <span className="w-0.5 h-full rounded-full bg-current animate-wave-1" />
            <span className="w-0.5 h-full rounded-full bg-current animate-wave-2" />
            <span className="w-0.5 h-full rounded-full bg-current animate-wave-3" />
          </span>
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
      </button>
    );
  }

  const isUk = accent === 'uk';

  return (
    <button
      type="button"
      onClick={handlePlay}
      title={sourceInfo?.label || `Nghe phát âm giọng ${isUk ? 'Anh–Anh (UK)' : 'Anh–Mỹ (US)'}`}
      aria-label={`Nghe phát âm ${word} giọng ${isUk ? 'Anh Anh' : 'Anh Mỹ'}`}
      className={`group inline-flex items-center gap-2.5 rounded-[12px] border px-3.5 py-2 text-left transition-all cursor-pointer ${
        playing
          ? 'border-[#2ac8bb] bg-[#e0f5f3] shadow-sm dark:border-[#4cc8bb] dark:bg-[#173b3d]'
          : 'border-[#d4e3e1] bg-[#f4f7f6] hover:border-[#169e92] hover:bg-[#e8f5f4] dark:border-[#2f5f5e] dark:bg-[#173b3d]/60 dark:hover:border-[#4cc8bb] dark:hover:bg-[#173b3d]'
      }`}
    >
      <span
        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-colors ${
          isUk
            ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
            : 'bg-teal-100 text-teal-800 dark:bg-[#2ac8bb]/20 dark:text-[#4cc8bb]'
        }`}
      >
        {playing ? (
          <span className="inline-flex h-3 items-end gap-0.5" aria-hidden="true">
            <span className="w-0.5 h-full rounded-full bg-current animate-wave-1" />
            <span className="w-0.5 h-full rounded-full bg-current animate-wave-2" />
            <span className="w-0.5 h-full rounded-full bg-current animate-wave-3" />
          </span>
        ) : (
          <Volume2 className="h-3.5 w-3.5" />
        )}
      </span>
      <span className="flex flex-col">
        <span className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#557472] dark:text-[#93a2a3]">
            {isUk ? 'UK' : 'US'}
          </span>
          <span className="font-mono text-sm font-medium text-[#0f2524] dark:text-[#f3eee6]">
            {ipa || 'Nghe phát âm'}
          </span>
        </span>
        {sourceInfo && (
          <span className="text-[10.5px] text-[#557472] dark:text-[#93a2a3]">
            {sourceInfo.source === 'native' ? 'Âm thanh bản xứ' : 'Giọng đọc trình duyệt'}
          </span>
        )}
      </span>
    </button>
  );
};
