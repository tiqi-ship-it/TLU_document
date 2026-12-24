import { resolveAudioApi } from './api';
import type { Accent } from '../types/dictionary';

export type AudioPlaybackSource = 'native' | 'tts' | 'unavailable';

export interface PlayAudioResult {
  played: boolean;
  source: AudioPlaybackSource;
  label: string;
}

const resolvedUrlCache = new Map<string, { url: string | null; source: string }>();
let activeHtmlAudio: HTMLAudioElement | null = null;

function stopActiveAudio(): void {
  if (activeHtmlAudio) {
    try {
      activeHtmlAudio.pause();
      activeHtmlAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeHtmlAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function pickBestVoice(targetLang: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const lowerTarget = targetLang.toLowerCase();
  const preferredNames =
    lowerTarget === 'en-gb'
      ? ['google uk english', 'libby', 'ryan', 'hazel', 'sonia', 'george', 'daniel', 'serena']
      : ['google us english', 'aria', 'guy', 'jenny', 'zira', 'david', 'samantha', 'alex'];

  // 1. Exact locale + preferred natural voice
  for (const pref of preferredNames) {
    const match = voices.find(
      (v) => v.lang.toLowerCase().startsWith(lowerTarget) && v.name.toLowerCase().includes(pref)
    );
    if (match) return match;
  }

  // 2. Any exact locale match
  const exactLocale = voices.find((v) => v.lang.toLowerCase().startsWith(lowerTarget));
  if (exactLocale) return exactLocale;

  // 3. Fallback to any English voice
  if (lowerTarget.startsWith('en')) {
    const anyEn = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (anyEn) return anyEn;
  }

  return voices[0] ?? null;
}

function playWithWebSpeech(text: string, ttsLang: string): Promise<PlayAudioResult> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve({
        played: false,
        source: 'unavailable',
        label: 'Trình duyệt không hỗ trợ phát âm',
      });
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = ttsLang;
      utterance.rate = text.includes(' ') && text.length > 28 ? 0.96 : 0.92;
      const voice = pickBestVoice(ttsLang);
      if (voice) utterance.voice = voice;

      let settled = false;
      const finish = (played: boolean) => {
        if (settled) return;
        settled = true;
        resolve({
          played,
          source: played ? 'tts' : 'unavailable',
          label: played
            ? `Giọng đọc trình duyệt (${ttsLang === 'en-GB' ? 'UK' : 'US'})`
            : 'Không thể phát giọng đọc',
        });
      };

      utterance.onend = () => finish(true);
      utterance.onerror = () => finish(false);

      // Guard timeout in case browser speech engine hangs silently
      const fallbackTimer = window.setTimeout(() => finish(true), Math.max(4000, text.length * 140));
      const origOnEnd = utterance.onend;
      utterance.onend = (ev) => {
        window.clearTimeout(fallbackTimer);
        if (origOnEnd) origOnEnd.call(utterance, ev);
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      resolve({
        played: false,
        source: 'unavailable',
        label: 'Không thể phát giọng đọc',
      });
    }
  });
}

function playHtmlAudioUrl(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const audio = new Audio(url);
      activeHtmlAudio = audio;
      let done = false;
      const finish = (ok: boolean) => {
        if (done) return;
        done = true;
        if (activeHtmlAudio === audio) activeHtmlAudio = null;
        resolve(ok);
      };
      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => finish(false));
      }
    } catch {
      resolve(false);
    }
  });
}

/**
 * 3-Tier Resilient Pronunciation Playback:
 * 1. Verified native human recording via /api/v1/audio/resolve (Wikimedia Commons)
 * 2. Instant zero-limit Browser Web Speech API (en-GB / en-US)
 * 3. Graceful status reporting when TTS is absent
 */
export async function playPronunciation(options: {
  word: string;
  accent: Accent;
  knownAudioUrl?: string | null;
  preferTtsOnly?: boolean;
}): Promise<PlayAudioResult> {
  const { word, accent, knownAudioUrl, preferTtsOnly = false } = options;
  const trimmed = word.trim();
  if (!trimmed) {
    return { played: false, source: 'unavailable', label: 'Không có nội dung để đọc' };
  }

  stopActiveAudio();
  const ttsLang = accent === 'uk' ? 'en-GB' : 'en-US';

  // For full sentences or multi-word phrases > 2 words, go directly to instant Web Speech API
  const isLongText = preferTtsOnly || trimmed.split(/\s+/).length > 2 || trimmed.length > 32;

  if (!isLongText) {
    let audioUrl = knownAudioUrl ?? null;
    const cacheKey = `${trimmed.toLowerCase()}::${accent}`;

    if (!audioUrl) {
      const cached = resolvedUrlCache.get(cacheKey);
      if (cached) {
        audioUrl = cached.url;
      } else {
        try {
          const resolved = await resolveAudioApi(trimmed, accent);
          audioUrl = resolved.audio_url ?? null;
          resolvedUrlCache.set(cacheKey, { url: audioUrl, source: resolved.source });
        } catch {
          // Network or server error -> seamlessly fall back to Tier 2 Web Speech
          audioUrl = null;
        }
      }
    }

    if (audioUrl) {
      const ok = await playHtmlAudioUrl(audioUrl);
      if (ok) {
        return {
          played: true,
          source: 'native',
          label: `Âm thanh bản xứ (${accent.toUpperCase()})`,
        };
      }
      // If playback failed (e.g. unsupported OGG codec on Safari), cache null & fall through to TTS
      resolvedUrlCache.set(cacheKey, { url: null, source: 'browser_tts' });
    }
  }

  return playWithWebSpeech(trimmed, ttsLang);
}

export function stopAllPronunciation(): void {
  stopActiveAudio();
}
