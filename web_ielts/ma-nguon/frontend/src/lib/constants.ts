import type { AiMode, CefrItem, LanguagePair } from '../types/dictionary';
import type { CefrLevel, XpStageMeta } from '../types/learning';

export interface PosMeta {
  vi: string;
  en: string;
  badgeClass: string;
}

export const POS_METADATA: Record<string, PosMeta> = {
  noun: {
    vi: 'Danh từ',
    en: 'Noun',
    badgeClass:
      'bg-teal-50 text-teal-800 border-teal-200 dark:bg-[#173b3d] dark:text-[#55ded0] dark:border-[#2f5f5e]',
  },
  verb: {
    vi: 'Động từ',
    en: 'Verb',
    badgeClass:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/55 dark:text-emerald-300 dark:border-emerald-700/60',
  },
  adjective: {
    vi: 'Tính từ',
    en: 'Adjective',
    badgeClass:
      'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-700/60',
  },
  adverb: {
    vi: 'Trạng từ',
    en: 'Adverb',
    badgeClass:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/45 dark:text-[#f6ad29] dark:border-amber-700/55',
  },
  phrasal_verb: {
    vi: 'Cụm động từ',
    en: 'Phrasal Verb',
    badgeClass:
      'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-950/50 dark:text-cyan-300 dark:border-cyan-700/60',
  },
  idiom: {
    vi: 'Thành ngữ',
    en: 'Idiom',
    badgeClass:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/45 dark:text-[#ef8585] dark:border-rose-700/55',
  },
  preposition: {
    vi: 'Giới từ',
    en: 'Preposition',
    badgeClass:
      'bg-teal-50 text-teal-800 border-teal-200 dark:bg-[#173b3d] dark:text-[#4cc8bb] dark:border-[#2f5f5e]',
  },
  conjunction: {
    vi: 'Liên từ',
    en: 'Conjunction',
    badgeClass:
      'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-700/60',
  },
  pronoun: {
    vi: 'Đại từ',
    en: 'Pronoun',
    badgeClass:
      'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200 dark:bg-fuchsia-950/45 dark:text-fuchsia-300 dark:border-fuchsia-700/55',
  },
  interjection: {
    vi: 'Thán từ',
    en: 'Interjection',
    badgeClass:
      'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/45 dark:text-orange-300 dark:border-orange-700/55',
  },
  determiner: {
    vi: 'Từ hạn định',
    en: 'Determiner',
    badgeClass:
      'bg-slate-100 text-slate-700 border-slate-300 dark:bg-[#263331] dark:text-[#bac9c8] dark:border-[#2e423f]',
  },
  phrase: {
    vi: 'Cụm từ',
    en: 'Phrase',
    badgeClass:
      'bg-slate-100 text-slate-700 border-slate-300 dark:bg-[#263331] dark:text-[#bac9c8] dark:border-[#2e423f]',
  },
};

const POS_ABBR: Record<string, string> = {
  noun: 'n',
  verb: 'v',
  adjective: 'adj',
  adverb: 'adv',
  phrasal_verb: 'phr v',
  idiom: 'idiom',
  preposition: 'prep',
  conjunction: 'conj',
  pronoun: 'pron',
  interjection: 'interj',
  determiner: 'det',
};

/** "adverb" → "adv"; empty when the part of speech says nothing useful. */
export function getPosAbbr(pos: string | null): string {
  return (pos && POS_ABBR[pos.toLowerCase().trim().replace(/\s+/g, '_')]) || '';
}

export function getPosMeta(pos: string): PosMeta {
  const key = pos.toLowerCase().trim().replace(/\s+/g, '_');
  if (POS_METADATA[key]) return POS_METADATA[key];
  return {
    vi: pos,
    en: pos.charAt(0).toUpperCase() + pos.slice(1),
    badgeClass:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-[#263331] dark:text-[#bac9c8] dark:border-[#2e423f]',
  };
}

export const CEFR_BADGE_CLASSES: Record<CefrItem['level'], string> = {
  A1: 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700/70',
  A2: 'bg-teal-50 text-teal-800 border-teal-300 dark:bg-[#173b3d] dark:text-[#4cc8bb] dark:border-[#2f5f5e]',
  B1: 'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/50 dark:text-[#ef8585] dark:border-rose-700/60',
  B2: 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-[#f6ad29] dark:border-amber-700/60',
  C1: 'bg-violet-50 text-violet-800 border-violet-300 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-700/70',
  C2: 'bg-sky-50 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-700/70',
};

/** Distinct soft-pastel badge squares for the Roadmap sidebar */
export const ROADMAP_CEFR_SQUARES: Record<
  CefrLevel,
  { bg: string; text: string; ring: string; label: string }
> = {
  A1: {
    bg: 'bg-[#d4f5ee] dark:bg-[#224d47]',
    text: 'text-[#0c6c5f] dark:text-[#55ded0]',
    ring: 'border-[#7de0cd] dark:border-[#2f6e66]',
    label: 'Nền tảng',
  },
  A2: {
    bg: 'bg-[#ccf0f5] dark:bg-[#19464d]',
    text: 'text-[#0b5e6b] dark:text-[#66d9e8]',
    ring: 'border-[#7cd4e0] dark:border-[#2c6670]',
    label: 'Sơ cấp',
  },
  B1: {
    bg: 'bg-[#fde2e2] dark:bg-[#4e2a2d]',
    text: 'text-[#a83232] dark:text-[#ef8585]',
    ring: 'border-[#f4b0b0] dark:border-[#784045]',
    label: 'Trung cấp',
  },
  B2: {
    bg: 'bg-[#fef1cf] dark:bg-[#4c3b1c]',
    text: 'text-[#9e6608] dark:text-[#f6ad29]',
    ring: 'border-[#f5d27a] dark:border-[#785c29]',
    label: 'Trung cao cấp',
  },
  C1: {
    bg: 'bg-[#ebe4fe] dark:bg-[#382b57]',
    text: 'text-[#5b38b5] dark:text-[#c4b5fd]',
    ring: 'border-[#c4b5fd] dark:border-[#554282]',
    label: 'Cao cấp',
  },
  C2: {
    bg: 'bg-[#dbeffe] dark:bg-[#1e3c54]',
    text: 'text-[#0d5a91] dark:text-[#7dd3fc]',
    ring: 'border-[#93d2fc] dark:border-[#305e82]',
    label: 'Thành thạo',
  },
};

export const XP_STAGES_DEFAULT: XpStageMeta[] = [
  { stage: 1, name: 'Hạt giống', min_xp: 0, next_xp: 100, icon: 'seed' },
  { stage: 2, name: 'Nảy mầm', min_xp: 100, next_xp: 250, icon: 'sprout' },
  { stage: 3, name: 'Phát triển thân', min_xp: 250, next_xp: 500, icon: 'stem' },
  { stage: 4, name: 'Phân cành', min_xp: 500, next_xp: 900, icon: 'branch' },
  { stage: 5, name: 'Ra lá', min_xp: 900, next_xp: 1500, icon: 'leaf' },
  { stage: 6, name: 'Kết trái', min_xp: 1500, next_xp: null, icon: 'fruit' },
];

export const ENTRY_TYPE_LABELS: Record<string, { label: string; badgeClass: string }> = {
  phrasal_verb: {
    label: 'Phrasal Verb',
    badgeClass:
      'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-950/50 dark:text-cyan-300 dark:border-cyan-700/60',
  },
  idiom: {
    label: 'Idiom',
    badgeClass:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-[#ef8585] dark:border-rose-700/60',
  },
  phrase: {
    label: 'Phrase',
    badgeClass:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-[#263331] dark:text-[#bac9c8] dark:border-[#2e423f]',
  },
  collocation: {
    label: 'Collocation',
    badgeClass:
      'bg-teal-50 text-teal-800 border-teal-200 dark:bg-[#173b3d] dark:text-[#4cc8bb] dark:border-[#2f5f5e]',
  },
};

export const LANGUAGE_PAIRS: Array<{
  value: LanguagePair;
  shortLabel: string;
  fullLabel: string;
  placeholder: string;
}> = [
  {
    value: 'en-vi',
    shortLabel: 'EN → VI',
    fullLabel: 'Anh – Việt',
    placeholder: 'Nhập từ tiếng Anh bạn muốn tra cứu...',
  },
  {
    value: 'en-en',
    shortLabel: 'EN → EN',
    fullLabel: 'Anh – Anh',
    placeholder: 'Nhập từ tiếng Anh bạn muốn tra cứu...',
  },
  {
    value: 'vi-en',
    shortLabel: 'VI → EN',
    fullLabel: 'Việt – Anh',
    placeholder: 'Nhập từ tiếng Việt cần tra sang tiếng Anh...',
  },
];

export const DEFAULT_QUICK_TRY = [
  'run',
  'ephemeral',
  'give up',
  'break the ice',
  'colour',
  'environment',
];

export const AI_MODES: Array<{ mode: AiMode; label: string; description: string }> = [
  { mode: 'explain', label: 'Giải thích dễ hiểu', description: 'Diễn giải cốt lõi ngắn gọn' },
  { mode: 'confusable', label: 'Phân biệt từ dễ nhầm', description: 'So sánh với từ gần nghĩa/dễ lẫn' },
  { mode: 'examples', label: 'Ví dụ ngữ cảnh', description: 'Thêm câu ví dụ thực tế' },
  { mode: 'usage', label: 'Cách dùng', description: 'Ngữ cảnh trang trọng & giao tiếp' },
  { mode: 'collocations', label: 'Collocations', description: 'Cụm từ hay đi kèm' },
  { mode: 'quiz', label: 'Câu hỏi luyện tập', description: 'Kiểm tra nhanh hiểu nghĩa' },
  { mode: 'mistakes', label: 'Phân tích lỗi', description: 'Các lỗi người học thường gặp' },
];

export const SOURCE_DISPLAY_NAMES: Record<string, string> = {
  fvdp_anhviet109k: 'FVDP Anh–Việt (109K)',
  fvdp_vietanh: 'FVDP Việt–Anh',
  oewn_2026_plus: 'Open English WordNet 2026+',
  ipa_dict_uk: 'IPA-Dict (UK)',
  ipa_dict_us: 'IPA-Dict (US)',
  'cefrj_v1.5': 'CEFR-J v1.5 (TUFS)',
  'octanove_c1c2_v1.0': 'Octanove C1/C2 v1.0',
  tatoeba_manythings_cc_by: 'Tatoeba EN–VI',
  tatoeba_vie_eng: 'Tatoeba EN–VI',
  hyperreality_mit: 'UK–US Translator (MIT)',
  baiango_idioms: 'English Idioms (PD)',
  datamuse: 'Datamuse API (Cached)',
  freedict_api: 'Free Dictionary API (Cached)',
  wiktionary_en: 'EN Wiktionary (Cached)',
  wiktionary_vi: 'VI Wiktionary (Cached)',
  wikimedia_commons: 'Wikimedia Commons Audio',
};

export function formatSourceName(source: string): string {
  return SOURCE_DISPLAY_NAMES[source] || source;
}

export const TOPIC_COLORS = [
  '#2ac8bb',
  '#f6ad29',
  '#ef8585',
  '#38bdf8',
  '#a78bfa',
  '#34d399',
  '#fb923c',
  '#f472b6',
];

export const DEFAULT_GUEST_TOPICS = [
  { id: 'topic-ielts', name: 'IELTS', color: '#2ac8bb', count: 0 },
  { id: 'topic-work', name: 'Công việc', color: '#f6ad29', count: 0 },
  { id: 'topic-phrasal', name: 'Cụm động từ', color: '#38bdf8', count: 0 },
];

export const OPEN_DATA_ATTRIBUTIONS = [
  {
    name: 'Free Vietnamese Dictionary Project (FVDP)',
    author: 'Dr. Hồ Ngọc Đức & Cộng đồng',
    license: 'GPL-2.0-or-later',
    role: 'Từ điển Anh–Việt (~109.000 mục từ) & Việt–Anh (~23.400 mục từ), ví dụ song ngữ & thành ngữ',
    url: 'https://www.informatik.uni-leipzig.de/~duc/Dict/',
  },
  {
    name: 'Open English WordNet 2026+ Edition',
    author: 'Global WordNet Association & Princeton WordNet',
    license: 'CC-BY 4.0',
    role: 'Định nghĩa tiếng Anh, ví dụ, từ đồng nghĩa, trái nghĩa, họ từ & cụm động từ',
    url: 'https://en-word.net/',
  },
  {
    name: 'open-dict-data / ipa-dict (UK & US)',
    author: 'Open Dict Data Contributors',
    license: 'MIT License',
    role: 'Phiên âm chuẩn quốc tế IPA tách biệt giọng Anh–Anh (UK) và Anh–Mỹ (US)',
    url: 'https://github.com/open-dict-data/ipa-dict',
  },
  {
    name: 'CEFR-J Vocabulary Profile v1.5 & Octanove C1/C2 v1.0',
    author: 'Tono Laboratory (TUFS) & Open Language Profiles',
    license: 'Free w/ Attribution & CC-BY-SA 4.0',
    role: 'Xếp hạng trình độ CEFR (A1–C2) xác thực theo từng từ và từ loại',
    url: 'https://github.com/openlanguageprofiles/olp-en-cefrj',
  },
  {
    name: 'Tatoeba EN–VI Bilingual Corpus',
    author: 'Tatoeba Project (via ManyThings.org)',
    license: 'CC-BY 2.0 FR',
    role: 'Kho câu ví dụ song ngữ Anh–Việt tự nhiên do con người dịch',
    url: 'https://tatoeba.org/',
  },
  {
    name: 'American–British English Translator Dataset',
    author: 'hyperreality (Open Dataset)',
    license: 'MIT License',
    role: 'So sánh chính tả, từ vựng & khác biệt nghĩa giữa tiếng Anh–Anh và Anh–Mỹ',
    url: 'https://github.com/hyperreality/American-British-English-Translator',
  },
  {
    name: 'English Idioms Collection',
    author: 'Public Domain (Unlicense)',
    license: 'Unlicense',
    role: 'Thành ngữ tiếng Anh thông dụng kèm giải thích',
    url: 'https://github.com/baiango/english_idioms',
  },
  {
    name: 'Wiktionary, Wikimedia Commons & Datamuse API',
    author: 'Wikimedia Contributors & Datamuse',
    license: 'CC-BY-SA 4.0 / Free API',
    role: 'Âm thanh phát âm người bản xứ, kết hợp từ thống kê & dự phòng mở rộng có cache vĩnh viễn',
    url: 'https://commons.wikimedia.org/',
  },
];
