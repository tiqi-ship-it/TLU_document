/**
 * Từ điển chạy trong trình duyệt. Cách tra giống backend/app/services/dictionary_service.py
 * và fuzzy_service.py. Sửa cách tra ở một bên thì sửa cả bên kia.
 */
import { loadData } from './data';
import type {
  AccentPronunciation,
  CollocationItem,
  ExampleItem,
  LanguagePair,
  LookupResult,
  RelationItem,
  SenseItem,
  SuggestionItem,
} from '../../types/dictionary';

export interface Rules {
  pos_map: Record<string, string>;
  pos_order: string[];
  irregular: Record<string, string>;
  prepositions: string[];
  stop_followers: string[];
}

type Nullable = string | null | undefined;

export interface RawEntry {
  o: string;
  ext?: 1;
  /** accent, ipa, source, audio_url, audio_mime */
  p?: Array<[string, Nullable, string, Nullable, Nullable]>;
  c?: Array<[string, string, string]>;
  /** pos, sense_order, definition_en, meaning_vi, source, register, region, domain */
  s?: Array<[string, number, Nullable, Nullable, string, Nullable, Nullable, Nullable]>;
  /** vị trí nghĩa (-1: thuộc cả mục từ), câu Anh, câu Việt, nguồn */
  x?: Array<[number, string, string | null, string]>;
  b?: Array<[string, string, string]>;
  /** loại, từ, pos, nghĩa Việt, nghĩa Anh, điểm, nguồn */
  r?: Array<[string, string, string | null, string | null, string | null, number | null, string]>;
  rs?: string[];
  u?: Array<[string, string | null, string | null, string | null, string | null, string]>;
  /** pos, cefr, ipa_uk, ipa_us, meaning_vi, definition_en, example_en, example_vi */
  k?: [
    string, string | null, string | null, string | null,
    string, string | null, string | null, string | null,
  ];
}

interface IndexFile {
  shard: number;
  preview: number;
  norms: string;
  types: string;
  ranks: string;
  heads: Record<string, string>;
}

type Bucket = 'en' | 'vi';

interface DictIndex extends Omit<IndexFile, 'norms'> {
  bucket: Bucket;
  norms: string[];
  position: Map<string, number>;
  folded: string[] | null;
}

const TYPES = ['word', 'phrase', 'phrasal_verb', 'idiom'];
const MAX_SENSES = 40;

export function normalizeHeadword(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\u2013/g, '-')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export const loadRules = () => loadData<Rules>('rules');

const POS_PREFIXES: Array<[string, string]> = [
  ['phrasal', 'phrasal_verb'], ['idiom', 'idiom'], ['noun', 'noun'], ['verb', 'verb'],
  ['adj', 'adjective'], ['adv', 'adverb'], ['prep', 'preposition'], ['conj', 'conjunction'],
  ['pron', 'pronoun'], ['interj', 'interjection'], ['det', 'determiner'],
];

export function canonicalPos(raw: string | null | undefined, rules: Rules): string {
  if (!raw) return 'phrase';
  const key = raw.trim().toLowerCase().replace(/_/g, ' ').replace(/\s+/g, ' ');
  if (rules.pos_map[key]) return rules.pos_map[key];
  return POS_PREFIXES.find(([prefix]) => key.includes(prefix))?.[1] ?? 'phrase';
}

const indexes: Partial<Record<Bucket, Promise<DictIndex>>> = {};

function loadIndex(bucket: Bucket): Promise<DictIndex> {
  const existing = indexes[bucket];
  if (existing) return existing;
  const pending = loadData<IndexFile>(`${bucket}-index`).then((file) => {
    const norms = file.norms.split('\n');
    return {
      ...file,
      bucket,
      norms,
      position: new Map(norms.map((n, i) => [n, i])),
      folded: bucket === 'vi' ? norms.map(foldVietnamese) : null,
    };
  });
  indexes[bucket] = pending;
  pending.catch(() => delete indexes[bucket]);
  return pending;
}

const bucketFor = (lang: LanguagePair): Bucket => (lang === 'vi-en' ? 'vi' : 'en');

async function loadEntry(index: DictIndex, i: number): Promise<RawEntry> {
  const shard = await loadData<RawEntry[]>(`${index.bucket}/${Math.floor(i / index.shard)}`);
  return shard[i % index.shard];
}

const headwordAt = (index: DictIndex, i: number) => index.heads[i] ?? index.norms[i];
const typeAt = (index: DictIndex, i: number) => TYPES[Number(index.types[i])];

// ---------------------------------------------------------------------------
// Tìm mục từ
// ---------------------------------------------------------------------------

export function englishLemmas(word: string, rules: Rules): string[] {
  const out: string[] = [];
  const add = (raw: string) => {
    const c = raw.trim();
    if (c.length >= 2 && c !== word && !out.includes(c)) out.push(c);
  };
  if (Object.hasOwn(rules.irregular, word)) add(rules.irregular[word]);

  const space = word.indexOf(' ');
  if (space >= 0) {
    const rest = word.slice(space + 1);
    for (const head of englishLemmas(word.slice(0, space), rules)) add(`${head} ${rest}`);
    return out;
  }

  const cut = (n: number) => word.slice(0, -n);
  const addStem = (stem: string) => {
    if (stem.length >= 3 && stem.at(-1) === stem.at(-2)) add(stem.slice(0, -1));
  };
  const ends = (suffix: string, longerThan: number) =>
    word.length > longerThan && word.endsWith(suffix);

  if (ends('ies', 4)) add(`${cut(3)}y`);
  if (ends('ves', 4)) {
    add(`${cut(3)}f`);
    add(`${cut(3)}fe`);
  }
  if (ends('es', 3)) {
    add(cut(2));
    add(cut(1));
  }
  if (ends('s', 3) && !word.endsWith('ss')) add(cut(1));
  if (ends('ying', 5)) add(`${cut(4)}ie`);
  if (ends('ing', 4)) {
    add(cut(3));
    add(`${cut(3)}e`);
    addStem(cut(3));
  }
  if (ends('ied', 4)) add(`${cut(3)}y`);
  if (ends('ed', 3)) {
    add(cut(2));
    add(cut(1));
    addStem(cut(2));
  }
  if (ends('ier', 4)) add(`${cut(3)}y`);
  if (ends('er', 4)) {
    add(cut(2));
    add(`${cut(2)}e`);
    addStem(cut(2));
  }
  if (ends('iest', 5)) add(`${cut(4)}y`);
  if (ends('est', 4)) {
    add(cut(3));
    add(`${cut(3)}e`);
    addStem(cut(3));
  }
  return out;
}

const EDGE_PUNCT = /^[\s?!.,;:"'()[\]{}]+|[\s?!.,;:"'()[\]{}]+$/g;

function findEntry(
  index: DictIndex,
  norm: string,
  rules: Rules
): { at: number; inflectedFrom: string | null } | null {
  const get = (w: string) => index.position.get(w);
  const exact = get(norm);
  if (exact !== undefined) return { at: exact, inflectedFrom: null };

  const stripped = norm.replace(EDGE_PUNCT, '').trim();
  const base = stripped || norm;
  const variants = stripped && stripped !== norm ? [stripped] : [];
  if (base.includes('-')) variants.push(base.replaceAll('-', ' '), base.replaceAll('-', ''));
  else if (base.includes(' ')) variants.push(base.replaceAll(' ', '-'));
  for (const v of variants) {
    const at = get(v);
    if (at !== undefined) return { at, inflectedFrom: null };
  }
  if (index.bucket === 'vi') return null;

  for (const lemma of englishLemmas(base, rules)) {
    const at = get(lemma);
    if (at !== undefined) return { at, inflectedFrom: norm };
  }
  // "ran out of" -> "run out"
  const tokens = base.split(' ');
  if (tokens.length >= 3 && rules.prepositions.includes(tokens[tokens.length - 1])) {
    const trimmed = tokens.slice(0, -1).join(' ');
    for (const cand of [trimmed, ...englishLemmas(trimmed, rules)]) {
      const at = get(cand);
      if (at !== undefined && cand.includes(' ') && typeAt(index, at) !== 'word') {
        return { at, inflectedFrom: norm };
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Dựng kết quả tra cứu
// ---------------------------------------------------------------------------

function buildPronunciation(entry: RawEntry, headword: string, addSource: (s: string) => void) {
  const blank = (tts: string): AccentPronunciation => ({
    ipa: null, ipa_variants: [], audio_url: null, audio_mime: null, source: null, tts_lang: tts,
  });
  const uk = blank('en-GB');
  const us = blank('en-US');
  let general: AccentPronunciation | null = null;
  for (const [accent, ipa, source, url, mime] of entry.p ?? []) {
    addSource(source);
    const target = accent === 'uk' ? uk : accent === 'us' ? us : (general ??= blank('en-US'));
    if (ipa) {
      if (!target.ipa) {
        target.ipa = ipa;
        target.source = source;
      }
      if (!target.ipa_variants.includes(ipa)) target.ipa_variants.push(ipa);
    }
    if (url && !target.audio_url) {
      target.audio_url = url;
      target.audio_mime = mime ?? null;
      target.source ??= source;
    }
  }
  return { word: headword, uk, us, general };
}

function buildMeanings(
  entry: RawEntry,
  lang: LanguagePair,
  rules: Rules,
  addSource: (s: string) => void
) {
  const examples = (entry.x ?? []).map(([sense, en, vi, source]) => ({
    sense,
    item: { sentence_en: en, sentence_vi: vi, source } as ExampleItem,
  }));
  for (const e of examples) addSource(e.item.source);
  const bilingual = examples.some((e) => e.item.sentence_vi);

  const rows = (entry.s ?? [])
    .map((row, id) => ({ row, id, pos: canonicalPos(row[0], rules) }))
    .sort((a, b) => (a.row[0] < b.row[0] ? -1 : a.row[0] > b.row[0] ? 1 : a.row[1] - b.row[1] || a.id - b.id));
  for (const r of rows) addSource(r.row[4]);

  const rank = (pos: string) => {
    const at = rules.pos_order.indexOf(pos);
    return at < 0 ? 99 : at;
  };
  const posList = [...new Set(rows.map((r) => r.pos))].sort(
    (a, b) => rank(a) - rank(b) || (a < b ? -1 : 1)
  );

  const groups: Array<{ pos: string; senses: SenseItem[] }> = [];
  for (const pos of posList) {
    let active = rows.filter((r) => r.pos === pos);
    if (lang === 'en-en') {
      const english = active.filter((r) => r.row[2]);
      if (english.length) active = english;
    } else if (lang === 'en-vi') {
      const weight = (r: (typeof active)[number]) => (r.row[3] ? (r.row[2] ? 0 : 1) : 2);
      active = [...active].sort(
        (a, b) => weight(a) - weight(b) || a.row[1] - b.row[1] || a.id - b.id
      );
    }
    const senses: SenseItem[] = [];
    const seen = new Set<string>();
    for (const { row, id } of active) {
      const en = row[2] ?? null;
      const vi = lang === 'en-en' ? null : (row[3] ?? null);
      if (!en && !vi) continue;
      const key = `${(en ?? '').toLowerCase()}\n${(vi ?? '').toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      senses.push({
        order: senses.length + 1,
        definition_en: en,
        meaning_vi: vi,
        register: row[5] ?? null,
        region: row[6] ?? null,
        domain: row[7] ?? null,
        source: row[4],
        examples: examples.filter((e) => e.sense === id).slice(0, 6).map((e) => e.item),
      });
      if (senses.length >= MAX_SENSES) break;
    }
    if (senses.length) groups.push({ pos, senses });
  }

  const first = groups[0]?.senses[0];
  if (first) {
    const has = (en: string) =>
      first.examples.some((e) => e.sentence_en.toLowerCase() === en.toLowerCase());
    for (const e of examples) {
      if (e.sense === -1 && first.examples.length < 5 && !has(e.item.sentence_en)) {
        first.examples.push(e.item);
      }
    }
    if (lang !== 'vi-en' && ((lang === 'en-vi' && !bilingual) || examples.length === 0)) {
      for (const [en, vi, source] of entry.b ?? []) {
        if (has(en)) continue;
        first.examples.push({ sentence_en: en, sentence_vi: lang === 'en-en' ? null : vi, source });
        addSource(source);
      }
    }
  }
  return groups;
}

const RELATION_SECTION: Record<string, string> = {
  synonym: 'synonyms',
  antonym: 'antonyms',
  word_family: 'word_family',
  related: 'related_words',
  phrasal_verb: 'phrasal_verbs',
  idiom: 'idioms',
  common_expression: 'common_expressions',
};

function buildSections(entry: RawEntry, addSource: (s: string) => void) {
  const sections: LookupResult['sections'] = {
    synonyms: [], antonyms: [], word_family: [], related_words: [], collocations: [],
    phrasal_verbs: [], idioms: [], common_expressions: [], uk_us_differences: [], usage_notes: [],
  };
  entry.rs?.forEach(addSource);
  for (const [kind, word, pos, vi, en, score, source] of entry.r ?? []) {
    const item: RelationItem = { word, pos, meaning_vi: vi, definition_en: en, score, source };
    if (kind === 'collocation') sections.collocations.push({ ...item, phrase: word });
    else {
      const key = RELATION_SECTION[kind] as 'synonyms' | undefined;
      if (key) sections[key].push(item);
    }
  }
  for (const [diff_type, uk_term, us_term, uk_note, us_note, source] of entry.u ?? []) {
    addSource(source);
    sections.uk_us_differences.push({ diff_type, uk_term, us_term, uk_note, us_note, source });
  }
  return sections;
}

export async function lookup(word: string, lang: LanguagePair): Promise<LookupResult> {
  const started = performance.now();
  const query = word.trim();
  const norm = normalizeHeadword(query);
  const [index, rules] = await Promise.all([loadIndex(bucketFor(lang)), loadRules()]);
  const elapsed = () => Math.max(1, Math.round(performance.now() - started));
  const found = norm ? findEntry(index, norm, rules) : null;

  if (!found) {
    return {
      query,
      headword: query,
      headword_norm: norm,
      language_pair: lang,
      entry_type: norm.includes(' ') ? 'phrase' : 'word',
      found: false,
      inflected_from: null,
      lookup_policy: { unlimited: true, remaining: null },
      resolution: { tier: 'not_found', latency_ms: elapsed(), sources: [] },
      cefr: [],
      pronunciation: buildPronunciation({ o: '' }, query, () => {}),
      meanings_by_pos: [],
      sections: buildSections({ o: '' }, () => {}),
      suggestions: norm ? await withPreviews(index, fuzzy(index, norm, 8), lang) : [],
    };
  }

  const entry = await loadEntry(index, found.at);
  const sources: string[] = [];
  const addSource = (s: string) => {
    if (s && !sources.includes(s)) sources.push(s);
  };
  addSource(entry.o);
  const headword = headwordAt(index, found.at);
  const pronunciation = buildPronunciation(entry, headword, addSource);
  const cefr = (entry.c ?? []).map(([level, pos, source]) => {
    addSource(source);
    return { level, pos, source };
  });
  const meanings = buildMeanings(entry, lang, rules, addSource);
  let differences = entry.u ?? [];
  if (norm !== index.norms[found.at] && index.bucket === 'en') {
    // "colours" có ghi chú Anh–Mỹ riêng dù mục từ là "colour"
    const extra = await loadData<Record<string, typeof differences>>('ukus-extra').catch(() => null);
    differences = [...differences, ...(extra?.[norm] ?? [])];
  }
  const sections = buildSections({ ...entry, u: differences }, addSource);
  return {
    query,
    headword,
    headword_norm: index.norms[found.at],
    language_pair: lang,
    entry_type: typeAt(index, found.at),
    found: true,
    inflected_from: found.inflectedFrom,
    lookup_policy: { unlimited: true, remaining: null },
    resolution: { tier: entry.ext ? 'external_cache' : 'local_db', latency_ms: elapsed(), sources },
    cefr: cefr as LookupResult['cefr'],
    pronunciation,
    meanings_by_pos: meanings,
    sections,
    suggestions: [],
  };
}

/** Mục từ thô cho phần tạo thẻ và "Điền từ"; `lemmas` cho phép tìm về dạng gốc. */
export async function rawEntry(
  norm: string,
  lemmas: boolean
): Promise<{ headword: string; norm: string; entry: RawEntry } | null> {
  const [index, rules] = await Promise.all([loadIndex('en'), loadRules()]);
  const candidates = [norm];
  if (lemmas) {
    if (norm.includes('-')) candidates.push(norm.replaceAll('-', ' '), norm.replaceAll('-', ''));
    else if (norm.includes(' ')) candidates.push(norm.replaceAll(' ', '-'));
    candidates.push(...englishLemmas(norm, rules));
  }
  for (const c of candidates) {
    const at = index.position.get(c);
    if (at !== undefined) {
      return { headword: headwordAt(index, at), norm: c, entry: await loadEntry(index, at) };
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Gợi ý khi gõ và sửa lỗi chính tả
// ---------------------------------------------------------------------------

interface Candidate {
  at: number;
  match: SuggestionItem['match_type'];
  score: number;
}

function foldVietnamese(text: string): string {
  return text
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .toLowerCase();
}

/** Độ giống nhau 0..1 theo khoảng cách Damerau–Levenshtein; 0 khi dưới ngưỡng. */
function similarity(a: string, b: string, cutoff: number): number {
  const longest = Math.max(a.length, b.length);
  const limit = Math.floor((1 - cutoff) * longest + 1e-9);
  if (Math.abs(a.length - b.length) > limit) return 0;
  let before: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d = Math.min(d, before[j - 2] + 1);
      }
      row.push(d);
      if (d < best) best = d;
    }
    if (best > limit) return 0;
    before = prev;
    prev = row;
  }
  const score = 1 - prev[b.length] / longest;
  return score >= cutoff ? score : 0;
}

function fuzzy(index: DictIndex, norm: string, limit: number): Candidate[] {
  const { norms, folded } = index;
  const size = norm.length;
  const delta = size <= 3 ? 1 : 2;
  const cutoff = size <= 4 ? 0.62 : size <= 7 ? 0.7 : 0.74;
  const single = !norm.includes(' ');
  const results: Candidate[] = [];
  const seen = new Set<number>();
  const push = (at: number, score: number) => {
    if (norms[at] === norm || seen.has(at)) return;
    seen.add(at);
    results.push({ at, match: 'fuzzy', score });
  };
  const top = (list: Array<{ at: number; score: number }>, count: number) =>
    list.sort((a, b) => b.score - a.score).slice(0, count);

  const plain = folded ? foldVietnamese(norm) : '';
  if (folded && plain) {
    folded.forEach((f, at) => {
      if (f === plain) push(at, 0.995);
    });
  }

  const scan = (sameFirstLetter: boolean) => {
    const hits: Array<{ at: number; score: number }> = [];
    for (let at = 0; at < norms.length; at++) {
      const cand = norms[at];
      if (Math.abs(cand.length - size) > delta || cand.includes(' ') === single) continue;
      if (sameFirstLetter && cand[0] !== norm[0]) continue;
      const score = similarity(norm, cand, cutoff);
      if (score) hits.push({ at, score });
    }
    return top(hits, limit * 2);
  };
  for (const h of scan(true)) push(h.at, Math.min(0.999, h.score + 0.02));
  if (!results.some((r) => r.score >= 0.8) && results.length < limit) {
    for (const h of scan(false)) push(h.at, h.score);
  }
  if (folded && plain && results.length < limit) {
    const hits: Array<{ at: number; score: number }> = [];
    folded.forEach((f, at) => {
      const score = Math.abs(f.length - plain.length) > delta ? 0 : similarity(plain, f, 0.74);
      if (score) hits.push({ at, score });
    });
    for (const h of top(hits, limit)) push(h.at, h.score);
  }

  return results
    .sort(
      (a, b) =>
        b.score - a.score ||
        norms[a.at].length - norms[b.at].length ||
        (norms[a.at] < norms[b.at] ? -1 : 1)
    )
    .slice(0, limit);
}

/** Vị trí đầu tiên có norm >= `text` trong danh sách đã sắp theo mã ký tự. */
function lowerBound(norms: string[], text: string): number {
  let lo = 0;
  let hi = norms.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (norms[mid] < text) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function byLength(index: DictIndex) {
  const words = (at: number) => index.norms[at].split(' ').length;
  return (a: number, b: number) =>
    words(a) - words(b) ||
    index.norms[a].length - index.norms[b].length ||
    Number(index.ranks[a]) - Number(index.ranks[b]) ||
    a - b;
}

async function withPreviews(
  index: DictIndex,
  candidates: Candidate[],
  lang: LanguagePair
): Promise<SuggestionItem[]> {
  return Promise.all(
    candidates.map(async ({ at, match, score }) => {
      let pos: string | null = null;
      let text: string | null = null;
      try {
        const file = await loadData<Array<[string?, string?]>>(
          `${index.bucket}-preview/${Math.floor(at / index.preview)}`
        );
        [pos = null, text = null] = file[at % index.preview] as [string | null, string | null];
      } catch {
        // gợi ý vẫn dùng được khi thiếu nghĩa rút gọn
      }
      if (lang === 'en-en') {
        const shard = await loadEntry(index, at).catch(() => null);
        const english = shard?.s?.find((s) => s[2]);
        if (english?.[2]) text = shorten(english[2]);
      }
      return {
        word: headwordAt(index, at),
        entry_type: typeAt(index, at),
        pos,
        meaning_preview: text,
        match_type: match,
        score: Math.round(score * 10000) / 10000,
      };
    })
  );
}

export function shorten(text: string, limit = 92): string {
  const flat = text.trim().replace(/\s+/g, ' ');
  return flat.length <= limit ? flat : `${flat.slice(0, limit - 1).replace(/[ ,;:-]+$/, '')}…`;
}

export async function suggest(
  query: string,
  lang: LanguagePair,
  limit: number
): Promise<SuggestionItem[]> {
  const norm = normalizeHeadword(query);
  if (!norm) return [];
  const index = await loadIndex(bucketFor(lang));
  const { norms } = index;
  const picked: Candidate[] = [];
  const seen = new Set<number>();
  const add = (at: number, match: Candidate['match'], score: number) => {
    if (picked.length >= limit || seen.has(at)) return;
    seen.add(at);
    picked.push({ at, match, score });
  };

  const exact = index.position.get(norm);
  if (exact !== undefined) add(exact, 'exact', 1);

  const prefixed: number[] = [];
  for (let at = lowerBound(norms, norm); at < norms.length && norms[at].startsWith(norm); at++) {
    prefixed.push(at);
  }
  for (const at of prefixed.sort(byLength(index))) add(at, 'prefix', 0.95);

  const tokens = norm.split(/[^\p{L}\p{N}]+/u).filter((t) => t.length >= 2).slice(0, 4);
  if (picked.length < limit && tokens.length) {
    const inside: number[] = [];
    for (let at = 0; at < norms.length; at++) {
      if (!tokens.every((t) => norms[at].includes(t))) continue;
      const parts = norms[at].split(/[^\p{L}\p{N}]+/u);
      if (tokens.every((t) => parts.some((p) => p.startsWith(t)))) inside.push(at);
    }
    for (const at of inside.sort(byLength(index))) add(at, 'prefix', 0.9);
  }
  if (picked.length < limit && norm.length >= 2) {
    for (const c of fuzzy(index, norm, limit - picked.length + 4)) add(c.at, 'fuzzy', c.score);
  }
  return withPreviews(index, picked, lang);
}

// ---------------------------------------------------------------------------
// Nguồn mở trực tuyến (tùy chọn, mất mạng thì bỏ qua)
// ---------------------------------------------------------------------------

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, { signal: AbortSignal.timeout(4000), credentials: 'omit' });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

export async function collocations(word: string, limit: number): Promise<CollocationItem[]> {
  const norm = normalizeHeadword(word);
  const [index, rules] = await Promise.all([loadIndex('en'), loadRules()]);
  const found = findEntry(index, norm, rules);
  if (found) {
    const entry = await loadEntry(index, found.at);
    const local = buildSections(entry, () => {}).collocations;
    if (local.length) return local.slice(0, limit);
  }
  if (!norm || norm.length > 60) return [];

  const kinds = [
    { key: 'rel_jjb', max: 8, weight: 1, phrase: (w: string) => `${w} ${norm}` },
    { key: 'rel_jja', max: 8, weight: 1, phrase: (w: string) => `${norm} ${w}` },
    { key: 'rel_bga', max: 10, weight: 0.8, phrase: (w: string) => `${norm} ${w}` },
  ];
  const lists = await Promise.allSettled(
    kinds.map(({ key, max }) =>
      getJson(`https://api.datamuse.com/words?${new URLSearchParams({ [key]: norm, max: String(max) })}`)
    )
  );
  const out = new Map<string, CollocationItem>();
  lists.forEach((res, i) => {
    if (res.status !== 'fulfilled' || !Array.isArray(res.value)) return;
    for (const item of res.value as Array<{ word?: string; score?: number }>) {
      const w = (item.word ?? '').trim();
      const low = w.toLowerCase();
      if (w.length <= 2 || low === norm || rules.stop_followers.includes(low) || !/\p{L}/u.test(w)) {
        continue;
      }
      const phrase = kinds[i].phrase(w);
      if (out.has(phrase.toLowerCase())) continue;
      out.set(phrase.toLowerCase(), {
        word: phrase, phrase, pos: null, meaning_vi: null, definition_en: null,
        score: (item.score || 1) * kinds[i].weight, source: 'datamuse_api',
      });
    }
  });
  return [...out.values()].sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, limit);
}

/** Bản thu giọng người thật trên Wikimedia Commons; null thì dùng giọng đọc của trình duyệt. */
export async function commonsAudio(
  word: string,
  accent: 'uk' | 'us'
): Promise<{ url: string; mime: string } | null> {
  const norm = normalizeHeadword(word);
  if (!norm || norm.length > 60) return null;
  const index = await loadIndex('en');
  const at = index.position.get(norm);
  if (at !== undefined) {
    const entry = await loadEntry(index, at);
    const stored = entry.p?.find((p) => p[0] === accent && p[3]);
    if (stored?.[3]) return { url: stored[3], mime: stored[4] || 'audio/ogg' };
  }
  const slug = norm.replaceAll(' ', '_');
  const prefix = `File:En-${accent}-`;
  const params = new URLSearchParams({
    action: 'query',
    titles: [`${slug}.ogg`, `${slug}.oga`, `${slug[0].toUpperCase()}${slug.slice(1)}.ogg`, `${slug}.wav`]
      .map((name) => prefix + name)
      .join('|'),
    prop: 'imageinfo',
    iiprop: 'url|mime',
    format: 'json',
    origin: '*',
  });
  const data = (await getJson(`https://commons.wikimedia.org/w/api.php?${params}`)) as {
    query?: { pages?: Record<string, { imageinfo?: Array<{ url?: string; mime?: string }> }> };
  };
  for (const page of Object.values(data.query?.pages ?? {})) {
    const info = page.imageinfo?.[0];
    if (info?.url) return { url: info.url, mime: info.mime || 'audio/ogg' };
  }
  return null;
}
