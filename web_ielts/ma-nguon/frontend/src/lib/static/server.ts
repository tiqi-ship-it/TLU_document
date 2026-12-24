/**
 * Trả lời các đường dẫn /api/v1/* ngay trong trình duyệt, cho bản web tĩnh không có máy chủ.
 * Chỉ có phần khách dùng: đăng nhập và đồng bộ không tồn tại ở bản này.
 */
import { ApiError } from '../api';
import { loadData } from './data';
import {
  collocations,
  commonsAudio,
  lookup,
  normalizeHeadword,
  rawEntry,
  shorten,
  suggest,
} from './dictionary';
import { checkTyping, prepareTyping } from './typing';
import type { FeaturedResponse, FeaturedWordItem, LanguagePair } from '../../types/dictionary';
import type {
  CefrLevel,
  CefrLevelSummary,
  EnrichedDeckItem,
  GrammarRoadmapResponse,
  LearningWordCard,
  ResourcesListResponse,
  TopicDetailResponse,
} from '../../types/learning';

const CEFR: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

/** Số ngày kể từ 1/1/0001, như date.toordinal() của Python. */
function dayOrdinal(now = new Date()): number {
  return Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000) + 719163;
}

async function featured(): Promise<FeaturedResponse> {
  const { wotd, ...rest } = await loadData<
    Omit<FeaturedResponse, 'word_of_the_day'> & { wotd: FeaturedWordItem[] }
  >('featured');
  return { ...rest, word_of_the_day: wotd[dayOrdinal() % wotd.length] ?? null };
}

async function cefrVocab(sp: URLSearchParams) {
  const level = (sp.get('level') || 'A1').toUpperCase() as CefrLevel;
  if (!CEFR.includes(level)) throw new ApiError(400, `Không có trình độ ${level}.`);
  const size = Math.max(1, Math.min(Number(sp.get('lesson_size')) || 12, 24));
  const q = normalizeHeadword(sp.get('q') || '');
  const file = await loadData<{ levels: CefrLevelSummary[]; words: LearningWordCard[] }>(
    `cefr/${level}`
  );
  const words = q ? file.words.filter((w) => w.headword_norm.includes(q)) : file.words;
  const totalLessons = Math.ceil(words.length / size);
  const lesson = Math.max(1, Math.min(Number(sp.get('lesson')) || 1, totalLessons || 1));
  return {
    levels: file.levels.map((l) => ({ ...l, total_lessons: Math.ceil(l.total_words / size) })),
    active_level: level,
    lesson_number: lesson,
    lesson_size: size,
    total_lessons: totalLessons,
    total_words: words.length,
    words: words.slice((lesson - 1) * size, lesson * size),
  };
}

function levelMatches(wanted: string, range: string): boolean {
  if (range.includes(wanted)) return true;
  const ends = range.split(/[-–—]/).map((l) => CEFR.indexOf(l as CefrLevel));
  const at = CEFR.indexOf(wanted as CefrLevel);
  return ends.length === 2 && !ends.includes(-1) && at >= ends[0] && at <= ends[1];
}

async function resourcesList(sp: URLSearchParams): Promise<ResourcesListResponse> {
  const all = await loadData<ResourcesListResponse>('resources');
  const q = (sp.get('q') || '').trim().toLowerCase();
  const group = sp.get('group');
  const format = sp.get('format');
  const level = (sp.get('level') || '').toUpperCase();
  const items = all.items.filter((r) => {
    if (group && r.group !== group) return false;
    if (format && r.format !== format) return false;
    const range = r.level.toUpperCase();
    if (level && level !== 'ALL' && range !== 'ALL' && !levelMatches(level, range)) return false;
    const text = [r.title, r.subtitle, r.group_label, r.format_label, ...r.tags].join(' ');
    return !q || text.toLowerCase().includes(q);
  });
  return { ...all, total: items.length, items };
}

async function topicDetail(slug: string, sp: URLSearchParams): Promise<TopicDetailResponse> {
  const topic = await loadData<TopicDetailResponse>(`topics/${slug}`);
  const lesson = Number(sp.get('lesson'));
  return lesson ? { ...topic, words: topic.lessons[lesson - 1]?.words ?? topic.words } : topic;
}

async function enrich(items: Array<{ word: string; meaning?: string }>) {
  const wanted = items
    .map((i) => ({ word: i.word.trim().replace(/\s+/g, ' '), meaning: i.meaning?.trim() || null }))
    .filter((i) => i.word);
  const out: EnrichedDeckItem[] = await Promise.all(
    wanted.map(async ({ word, meaning }) => {
      const norm = normalizeHeadword(word);
      const hit = await rawEntry(norm, true);
      if (!hit?.entry.k) {
        return {
          input_word: word, headword: word, headword_norm: norm, found: false, pos: null, cefr: null,
          ipa_uk: null, ipa_us: null, meaning_vi: meaning ?? '', dict_meaning_vi: null,
          definition_en: null, example_en: null, example_vi: null,
        };
      }
      const [cardPos, cefr, ipa_uk, ipa_us, cardMeaning, definition_en, example_en, example_vi] =
        hit.entry.k;
      let pos = cardPos;
      let dict = cardMeaning;
      if (dict.startsWith('xem ')) {
        // Mục chỉ ghi "xem deliberate" thì lấy nghĩa của từ được trỏ tới
        const [target] = (await prepareTyping([{ word: hit.headword, pos, meaning: dict }])).items;
        if (target.answerable) {
          pos = target.pos;
          dict = shorten(target.meaning_vi, 180);
        }
      }
      return {
        input_word: word, headword: hit.headword, headword_norm: hit.norm, found: true, pos, cefr,
        ipa_uk, ipa_us, meaning_vi: meaning ?? dict, dict_meaning_vi: dict, definition_en,
        example_en, example_vi,
      };
    })
  );
  return { total: out.length, matched: out.filter((i) => i.found).length, items: out };
}

async function audio(sp: URLSearchParams) {
  const accent = sp.get('accent') === 'uk' ? 'uk' : 'us';
  const word = sp.get('word') || '';
  const hit = await commonsAudio(word, accent).catch(() => null);
  return {
    word,
    accent,
    audio_url: hit?.url ?? null,
    mime: hit?.mime ?? null,
    source: hit ? 'wikimedia_commons' : 'browser_tts',
    fallback_tts_lang: accent === 'uk' ? 'en-GB' : 'en-US',
    verified: !!hit,
  };
}

async function route(path: string, sp: URLSearchParams, body: any): Promise<unknown> {
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  const lang = (sp.get('lang') || 'en-vi') as LanguagePair;
  switch (parts[0]) {
    case 'lookup':
      return lookup(sp.get('word') || '', lang);
    case 'suggest': {
      const q = sp.get('q') || '';
      const suggestions = await suggest(q, lang, Number(sp.get('limit')) || 10);
      return { query: q, language_pair: lang, suggestions, latency_ms: 0 };
    }
    case 'words': {
      const list = await collocations(parts[1], Number(sp.get('limit')) || 15);
      return { word: parts[1], collocations: list, total: list.length };
    }
    case 'audio':
      return audio(sp);
    case 'featured':
      return featured();
    case 'health':
      return loadData('health');
    case 'auth':
      return { authenticated: false, user: null };
    case 'learning':
      break;
    default:
      throw new ApiError(404, 'Bản web này không có chức năng đó.');
  }

  const [, section, id] = parts;
  if (section === 'overview' || section === 'ipa-chart') {
    return loadData(section === 'overview' ? 'overview' : 'ipa');
  }
  if (section === 'grammar') {
    const all = await loadData<GrammarRoadmapResponse>('grammar');
    if (!id) return all;
    const lesson = all.lessons.find((l) => l.id === id);
    if (!lesson) throw new ApiError(404, 'Không có bài ngữ pháp này.');
    return lesson;
  }
  if (section === 'cefr-vocab') return cefrVocab(sp);
  if (section === 'topics') return id ? topicDetail(id, sp) : loadData('topics');
  if (section === 'resources') return id ? loadData(`resources/${id}`) : resourcesList(sp);
  if (section === 'decks' && id === 'enrich') return enrich(body.items);
  if (section === 'typing') return id === 'check' ? checkTyping(body) : prepareTyping(body.items);
  throw new ApiError(404, 'Bản web này không có chức năng đó.');
}

export async function answer<T>(pathWithQuery: string, init?: RequestInit): Promise<T> {
  const [path, query = ''] = pathWithQuery.split('?');
  const body = typeof init?.body === 'string' ? JSON.parse(init.body) : null;
  try {
    const data = await route(path, new URLSearchParams(query), body);
    init?.signal?.throwIfAborted();
    return data as T;
  } catch (err) {
    if (err instanceof ApiError || (err as Error)?.name === 'AbortError') throw err;
    console.error(err);
    throw new ApiError(503, 'Chưa tải được dữ liệu. Kiểm tra mạng rồi thử lại nhé.');
  }
}
