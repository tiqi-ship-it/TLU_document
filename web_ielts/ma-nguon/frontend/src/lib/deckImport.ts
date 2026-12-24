export interface ImportedCard {
  word: string;
  meaning: string;
  pos: string | null;
}

export const MAX_IMPORT_CARDS = 1000;
export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

const POS_TAGS: Record<string, string> = {
  n: 'noun',
  noun: 'noun',
  v: 'verb',
  verb: 'verb',
  a: 'adjective',
  adj: 'adjective',
  adv: 'adverb',
  prep: 'preposition',
  conj: 'conjunction',
  pron: 'pronoun',
  interj: 'interjection',
  det: 'determiner',
  'phr v': 'phrasal_verb',
  phr: 'phrase',
  idiom: 'idiom',
};

/** Read "Deliberately(adv)" as the word plus its part of speech. */
function toCard(rawWord: string, rawMeaning: string): ImportedCard | null {
  let word = rawWord.trim();
  let pos: string | null = null;
  const tag = word.match(/^(.+?)\s*\(([a-z ]+)\.?\)$/i);
  if (tag && POS_TAGS[tag[2].toLowerCase().trim()]) {
    word = tag[1].trim();
    pos = POS_TAGS[tag[2].toLowerCase().trim()];
  }
  if (!word) return null;
  return { word: word.slice(0, 120), meaning: rawMeaning.trim().slice(0, 400), pos };
}

export function collectCards(rows: Array<[string, string]>): ImportedCard[] {
  const seen = new Set<string>();
  const out: ImportedCard[] = [];
  for (const [word, meaning] of rows) {
    const card = toCard(word, meaning);
    if (!card || seen.has(card.word.toLowerCase())) continue;
    seen.add(card.word.toLowerCase());
    out.push(card);
    if (out.length >= MAX_IMPORT_CARDS) break;
  }
  return out;
}

export function parsePastedCards(text: string, fieldSep: string, cardSep: string): ImportedCard[] {
  const normalized = text.replace(/\r\n?/g, '\n');
  const chunks = cardSep ? normalized.split(cardSep) : [normalized];
  return collectCards(
    chunks.map((chunk): [string, string] => {
      const line = chunk.trim();
      const at = fieldSep ? line.indexOf(fieldSep) : -1;
      if (at > 0) return [line.slice(0, at), line.slice(at + fieldSep.length)];
      // Also understand "word - nghĩa" and "word : nghĩa" when the chosen separator is absent
      const loose = line.match(/^([^\t:–—]+?)(?:\t|\s+[-–—]\s+|\s*:\s*)(.+)$/s);
      return loose ? [loose[1], loose[2]] : [line, ''];
    })
  );
}

function parseDelimited(text: string, sep: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell === '') quoted = true;
    else if (ch === sep) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  row.push(cell);
  rows.push(row);
  return rows;
}

/** Unzip the named entries of an .xlsx with the browser's own decompressor. */
async function readZipEntries(buffer: ArrayBuffer): Promise<(name: string) => Promise<string | null>> {
  const view = new DataView(buffer);
  let end = buffer.byteLength - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('not a zip file');

  const entries = new Map<string, { method: number; size: number; offset: number }>();
  let pos = view.getUint32(end + 16, true);
  for (let i = view.getUint16(end + 10, true); i > 0; i--) {
    const nameLength = view.getUint16(pos + 28, true);
    const name = new TextDecoder().decode(new Uint8Array(buffer, pos + 46, nameLength));
    entries.set(name, {
      method: view.getUint16(pos + 10, true),
      size: view.getUint32(pos + 20, true),
      offset: view.getUint32(pos + 42, true),
    });
    pos += 46 + nameLength + view.getUint16(pos + 30, true) + view.getUint16(pos + 32, true);
  }

  return async (name) => {
    const entry = entries.get(name);
    if (!entry) return null;
    const start =
      entry.offset + 30 + view.getUint16(entry.offset + 26, true) + view.getUint16(entry.offset + 28, true);
    const data = new Blob([new Uint8Array(buffer, start, entry.size)]);
    if (entry.method === 0) return data.text();
    return new Response(data.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  };
}

async function parseXlsx(buffer: ArrayBuffer): Promise<string[][]> {
  const read = await readZipEntries(buffer);
  const xml = (text: string) => new DOMParser().parseFromString(text, 'application/xml');
  const textOf = (el: Element) =>
    Array.from(el.getElementsByTagNameNS('*', 't'))
      .filter((t) => t.parentElement?.localName !== 'rPh')
      .map((t) => t.textContent ?? '')
      .join('');

  // The first tab of the workbook is not always sheet1.xml
  let sheetPath = 'xl/worksheets/sheet1.xml';
  const workbook = await read('xl/workbook.xml');
  const rels = await read('xl/_rels/workbook.xml.rels');
  if (workbook && rels) {
    const relId = xml(workbook)
      .getElementsByTagNameNS('*', 'sheet')[0]
      ?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    const target = Array.from(xml(rels).getElementsByTagNameNS('*', 'Relationship'))
      .find((r) => r.getAttribute('Id') === relId)
      ?.getAttribute('Target');
    if (target) sheetPath = target.startsWith('/') ? target.slice(1) : `xl/${target}`;
  }

  const sheet = await read(sheetPath);
  if (!sheet) throw new Error('worksheet missing');
  const sharedXml = await read('xl/sharedStrings.xml');
  const shared = sharedXml
    ? Array.from(xml(sharedXml).getElementsByTagNameNS('*', 'si')).map(textOf)
    : [];

  return Array.from(xml(sheet).getElementsByTagNameNS('*', 'row')).map((row) => {
    const cells = ['', ''];
    for (const cell of Array.from(row.getElementsByTagNameNS('*', 'c'))) {
      const column = (cell.getAttribute('r') ?? '').replace(/\d+/g, '');
      const index = column === 'A' ? 0 : column === 'B' ? 1 : -1;
      if (index < 0) continue;
      const value = cell.getElementsByTagNameNS('*', 'v')[0]?.textContent ?? '';
      const type = cell.getAttribute('t');
      cells[index] =
        type === 's' ? (shared[Number(value)] ?? '') : type === 'inlineStr' ? textOf(cell) : value;
    }
    return cells;
  });
}

export async function parseCardFile(file: File): Promise<ImportedCard[]> {
  if (file.size > MAX_IMPORT_BYTES) throw new Error('File lớn hơn 5 MB.');
  const extension = file.name.toLowerCase().split('.').pop();
  let rows: string[][];
  if (extension === 'xlsx') {
    try {
      rows = await parseXlsx(await file.arrayBuffer());
    } catch {
      throw new Error('Không đọc được file Excel này. Hãy lưu lại dưới dạng .xlsx hoặc .csv.');
    }
  } else if (extension === 'csv' || extension === 'tsv' || extension === 'txt') {
    const text = (await file.text()).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const firstLine = text.split('\n', 1)[0];
    // Excel on Vietnamese Windows writes .csv with semicolons
    const sep = firstLine.includes('\t') ? '\t' : !firstLine.includes(',') && firstLine.includes(';') ? ';' : ',';
    rows = parseDelimited(text, sep);
  } else {
    throw new Error('Chỉ nhận file .csv, .tsv hoặc .xlsx.');
  }
  const isHeader = /^(từ|word|từ vựng|từ tiếng anh|english)$/i.test((rows[0]?.[0] ?? '').trim().normalize('NFC'));
  return collectCards(rows.slice(isHeader ? 1 : 0).map((r): [string, string] => [r[0] ?? '', r[1] ?? '']));
}
