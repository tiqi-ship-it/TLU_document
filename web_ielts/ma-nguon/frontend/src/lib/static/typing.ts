/** Chấm "Điền từ" trong trình duyệt, cùng quy tắc với backend/app/services/typing_service.py. */
import {
  canonicalPos,
  englishLemmas,
  loadRules,
  normalizeHeadword,
  rawEntry,
  type Rules,
} from './dictionary';
import type { TypingCheckResponse, TypingPrepareResponse } from '../../types/learning';

interface TypingItem {
  word: string;
  pos?: string | null;
  meaning?: string | null;
  definition_en?: string | null;
}

const TONES = /[\u0300\u0301\u0303\u0309\u0323]/g;
const XREF = /^\s*(?:như|xem)\s+([a-z][a-z' -]*?)\s*$/i;

/** Đưa dấu thanh ra sau để "hoà"/"hòa" khớp nhau, và coi "kĩ" như "kỹ". */
function canonicalSyllable(syllable: string): string {
  const decomposed = syllable.normalize('NFD');
  const tones = (decomposed.match(TONES) ?? []).join('');
  let letters = decomposed.replace(TONES, '');
  if (letters.length === 2) letters = letters.replace(/^([hklmstv])y/, '$1i');
  return letters + tones;
}

export function normalizeAnswer(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map(canonicalSyllable)
    .join(' ');
}

const FILLERS = [
  'một cách', 'có thể', 'sự', 'việc', 'tính', 'cái', 'con', 'chiếc',
  'những', 'các', 'có', 'thì', 'là',
].map(normalizeAnswer);
const NEGATIONS = new Set(
  ['không', 'chưa', 'chẳng', 'vô', 'phi', 'bất', 'thiếu', 'mất'].map(normalizeAnswer)
);
const PERSON = normalizeAnswer('người');
const PASSIVE = normalizeAnswer('được');
const CAN = normalizeAnswer('có thể');

function core(text: string): string {
  let norm = text;
  const canBe = norm.startsWith(`${CAN} `);
  for (let changed = true; changed; ) {
    changed = false;
    for (const filler of FILLERS) {
      if (norm.startsWith(`${filler} `)) {
        norm = norm.slice(filler.length + 1);
        changed = true;
      }
    }
  }
  let words = norm.split(' ');
  if (words.length >= 3 && words[0] === PERSON) words = words.slice(1);
  if (canBe && words.length >= 2 && words[words.length - 1] === PASSIVE) words = words.slice(0, -1);
  return words.join(' ');
}

const stripMarks = (norm: string) =>
  norm.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');

export function splitGlosses(meaning: string): string[] {
  let text = meaning;
  for (;;) {
    const next = text.replace(/\([^()]*\)|\[[^[\]]*\]/g, ' ');
    if (next === text) break;
    text = next;
  }
  const out: string[] = [];
  const parts = text
    .replace(/[()[\]]/g, ' ')
    .split(/[,;/|\n.!?…]+|(?<![\p{L}\p{N}_])hoặc(?![\p{L}\p{N}_])/u);
  for (const part of parts) {
    const clean = part
      .replace(/^[ "'“”‘’:\-–—]+|[ "'“”‘’:\-–—]+$/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .join(' ');
    if (clean && normalizeAnswer(clean) && !out.includes(clean)) out.push(clean);
  }
  return out;
}

function adjectiveBases(adverb: string): string[] {
  if (!adverb.endsWith('ly') || adverb.length < 5) return [];
  const stem = adverb.slice(0, -2);
  const bases = [stem];
  if (stem.endsWith('i')) bases.push(`${stem.slice(0, -1)}y`);
  if (stem.endsWith('ical')) bases.push(stem.slice(0, -2));
  bases.push(`${stem}le`, `${stem}e`);
  return bases;
}

type Sense = { pos: string; meaning: string };

async function sensesOf(word: string, rules: Rules): Promise<Sense[]> {
  const hit = await rawEntry(word, false);
  return (hit?.entry.s ?? []).map((s) => ({ pos: canonicalPos(s[0], rules), meaning: s[3] ?? '' }));
}

const isXref = (meaning: string) => XREF.exec(meaning)?.[1] ?? null;

async function resolveCard(item: TypingItem, meaning: string) {
  const rules = await loadRules();
  const norm = normalizeHeadword(item.word);
  let senses = await sensesOf(norm, rules);
  if (!senses.length) {
    for (const lemma of englishLemmas(norm, rules)) {
      senses = await sensesOf(lemma, rules);
      if (senses.length) break;
    }
  }

  const known = senses.find((s) => s.pos !== 'phrase');
  let pos = item.pos ? canonicalPos(item.pos, rules) : 'phrase';
  if (pos === 'phrase' && known && !norm.includes(' ')) pos = known.pos;

  const direct = senses.filter((s) => s.meaning && !isXref(s.meaning));
  const samePos = direct.filter((s) => s.pos === pos);
  let own = (samePos.length ? samePos : direct).map((s) => s.meaning);

  if (!own.length) {
    // "xem deliberate", hoặc trạng từ chỉ có giải nghĩa tiếng Anh
    const targets = senses.map((s) => isXref(s.meaning)).filter((t): t is string => !!t);
    if (pos === 'adverb') targets.push(...adjectiveBases(norm));
    const wanted = pos === 'adverb' ? 'adjective' : pos;
    for (const target of targets) {
      const base = (await sensesOf(normalizeHeadword(target), rules)).filter(
        (s) => s.meaning && !isXref(s.meaning)
      );
      const match = base.filter((s) => s.pos === wanted);
      own = (match.length ? match : base).map((s) => s.meaning);
      if (own.length) break;
    }
  }

  const trimmed = meaning.trim();
  const cardMeaning = isXref(trimmed) ? '' : trimmed;
  const glosses = [...new Set([cardMeaning, ...own].flatMap(splitGlosses))];
  return { pos, meaning: cardMeaning || [...new Set(own.slice(0, 2))].join('; '), glosses };
}

export async function prepareTyping(items: TypingItem[]): Promise<TypingPrepareResponse> {
  return {
    items: await Promise.all(
      items.map(async (item) => {
        const definition = (item.definition_en ?? '').trim();
        let meaning = (item.meaning ?? '').trim();
        if (definition && meaning === definition) meaning = ''; // nghĩa tiếng Anh không phải đáp án
        const key = await resolveCard(item, meaning);
        return { pos: key.pos, meaning_vi: key.meaning, answerable: key.glosses.length > 0 };
      })
    ),
  };
}

export async function checkTyping(
  item: TypingItem & { answer: string }
): Promise<TypingCheckResponse> {
  const key = await resolveCard(item, item.meaning ?? '');
  return { ...grade(item.answer, key.glosses), meaning_vi: key.meaning } as TypingCheckResponse;
}

/** Giống rapidfuzz.fuzz.ratio: 100 * 2 * LCS / tổng độ dài. */
function ratio(a: string, b: string): number {
  let prev = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const row = [0];
    for (let j = 1; j <= b.length; j++) {
      row.push(a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], row[j - 1]));
    }
    prev = row;
  }
  return (200 * prev[b.length]) / (a.length + b.length || 1);
}

export function grade(answer: string, glosses: string[]) {
  const exact = new Map<string, string>();
  for (const gloss of glosses) {
    const norm = normalizeAnswer(gloss);
    for (const key of [norm, core(norm)]) if (!exact.has(key)) exact.set(key, gloss);
  }
  const result = (verdict: string, reason: string | null = null, matched: string | null = null) => ({
    verdict,
    reason,
    matched,
  });

  const parts = splitGlosses(answer).map(normalizeAnswer).filter(Boolean);
  if (!parts.length) return result('wrong');
  const hits = parts.map((p) => exact.get(p) ?? exact.get(core(p)));
  const firstHit = hits.find(Boolean);
  if (hits.every(Boolean)) return result('correct', null, hits[0]);
  if (firstHit) return result('close', 'extra', firstHit);

  const typed = core(normalizeAnswer(answer));
  const plain = stripMarks(typed);
  const candidates = [...exact.keys()];
  if (candidates.some((c) => stripMarks(c) === plain)) return result('close', 'marks');

  const typedWords = typed.split(' ');
  const negated = (words: string[]) => words.some((w) => NEGATIONS.has(w));
  for (const candidate of candidates) {
    const words = candidate.split(' ');
    if (negated(words) !== negated(typedWords)) continue;
    const [small, large] =
      typedWords.length <= words.length ? [typedWords, words] : [words, typedWords];
    const contained = ` ${large.join(' ')} `.includes(` ${small.join(' ')} `);
    if (contained && small.length >= 2 && small.length * 2 >= large.length) {
      return result('close', 'partial');
    }
    if (typed.length >= 5 && ratio(typed, candidate) >= 85) return result('close', 'spelling');
  }
  return result('wrong');
}
