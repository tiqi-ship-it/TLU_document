import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, X } from 'lucide-react';
import { ApiError, enrichDeckItemsApi } from '../lib/api';
import { TOPIC_COLORS } from '../lib/constants';
import {
  collectCards,
  MAX_IMPORT_CARDS,
  parseCardFile,
  parsePastedCards,
  type ImportedCard,
} from '../lib/deckImport';
import type { EnrichedDeckItem } from '../types/learning';
import { asset } from '../lib/env';

type InputMode = 'manual' | 'paste' | 'file';

interface CreateDeckModalProps {
  onClose: () => void;
  onCreateDeck: (payload: {
    title: string;
    description: string;
    color: string;
    cards: EnrichedDeckItem[];
  }) => Promise<void>;
  onToast: (type: 'success' | 'info' | 'warning' | 'error', text: string) => void;
}

const MODES: Array<{ id: InputMode; label: string }> = [
  { id: 'manual', label: 'Nhập tay' },
  { id: 'paste', label: 'Dán danh sách' },
  { id: 'file', label: 'Nhập từ file' },
];

const FIELD_SEPS = [
  { value: '\t', label: 'Tab' },
  { value: ',', label: 'Dấu phẩy' },
];
const CARD_SEPS = [
  { value: '\n', label: 'Xuống dòng' },
  { value: ';', label: 'Chấm phẩy' },
];
const TEMPLATES = [
  { ext: 'csv', label: 'CSV' },
  { ext: 'tsv', label: 'TSV' },
  { ext: 'xlsx', label: 'Excel' },
];
const EMPTY_ROWS: Array<[string, string]> = [['', ''], ['', ''], ['', '']];

const fieldClass =
  'w-full rounded-[12px] border border-[#d4e3e1] bg-[#f4f7f6] px-3.5 text-[15px] text-[#0f2524] outline-none placeholder:text-[#65807e] focus:border-[#169e92] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#d3dedc] dark:placeholder:text-[#93a2a3] dark:focus:border-[#4cc8bb]';
const outlinePill =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#b6d3d0] px-5 text-sm font-bold text-[#0f2524] hover:border-[#169e92] dark:border-[#2e423f] dark:text-[#cde0dd] dark:hover:border-[#4cc8bb] cursor-pointer';

interface SeparatorPickerProps {
  legend: string;
  name: string;
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
}

const SeparatorPicker: React.FC<SeparatorPickerProps> = ({ legend, name, options, value, onChange }) => {
  const custom = !options.some((o) => o.value === value);
  return (
    <fieldset className="rounded-[12px] border border-[#d4e3e1] px-3.5 pb-3 pt-1 dark:border-[#2e423f]">
      <legend className="px-1 text-[13px] font-bold text-[#0f2524] dark:text-[#cde0dd]">{legend}</legend>
      {options.map((o) => (
        <label key={o.value} className="flex min-h-8 items-center gap-2.5 text-[15px] text-[#0f2524] dark:text-[#d3dedc] cursor-pointer">
          <input
            type="radio"
            name={name}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
            className="accent-[#169e92]"
          />
          {o.label}
        </label>
      ))}
      <div className="flex items-center gap-2.5">
        <input
          type="radio"
          name={name}
          checked={custom}
          onChange={() => onChange('')}
          aria-label={`${legend}: tùy chỉnh`}
          className="accent-[#169e92]"
        />
        <input
          type="text"
          value={custom ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          maxLength={5}
          placeholder="Tùy chỉnh"
          aria-label={`${legend}: ký tự tùy chỉnh`}
          className={`${fieldClass} h-9 max-w-32 text-sm`}
        />
      </div>
    </fieldset>
  );
};

export const CreateDeckModal: React.FC<CreateDeckModalProps> = ({ onClose, onCreateDeck, onToast }) => {
  const [title, setTitle] = useState('');
  const [mode, setMode] = useState<InputMode>('manual');
  const [rows, setRows] = useState<Array<[string, string]>>(EMPTY_ROWS);
  const [pasted, setPasted] = useState('');
  const [fieldSep, setFieldSep] = useState('\t');
  const [cardSep, setCardSep] = useState('\n');
  const [fileName, setFileName] = useState('');
  const [fileCards, setFileCards] = useState<ImportedCard[]>([]);
  const [fileError, setFileError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const cards = useMemo(() => {
    if (mode === 'manual') return collectCards(rows);
    if (mode === 'paste') return parsePastedCards(pasted, fieldSep, cardSep);
    return fileCards;
  }, [mode, rows, pasted, fieldSep, cardSep, fileCards]);

  const updateRow = (index: number, column: 0 | 1, value: string) =>
    setRows((prev) =>
      prev.map((row, i): [string, string] =>
        i !== index ? row : column === 0 ? [value, row[1]] : [row[0], value]
      )
    );

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setFileName(file.name);
    setFileError('');
    setFileCards([]);
    try {
      const parsed = await parseCardFile(file);
      setFileCards(parsed);
      if (parsed.length === 0) setFileError('Không thấy thẻ nào trong file. Cột A là từ, cột B là nghĩa.');
    } catch (err) {
      setFileError(err instanceof Error ? err.message : 'Không đọc được file này.');
    }
  };

  const canSave = title.trim() !== '' && cards.length > 0 && !saving;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    setSaving(true);
    try {
      const enriched: EnrichedDeckItem[] = [];
      for (let i = 0; i < cards.length; i += 100) {
        const batch = cards.slice(i, i + 100);
        const res = await enrichDeckItemsApi(
          batch.map((c) => (c.meaning ? { word: c.word, meaning: c.meaning } : { word: c.word }))
        );
        enriched.push(...res.items.map((item, k) => ({ ...item, pos: batch[k]?.pos ?? item.pos })));
      }
      await onCreateDeck({
        title: title.trim(),
        description: '',
        color: TOPIC_COLORS[0],
        cards: enriched,
      });
      onClose();
    } catch (err) {
      onToast('error', err instanceof ApiError ? err.detail : 'Chưa tạo được bộ thẻ, bạn thử lại nhé.');
    } finally {
      setSaving(false);
    }
  };

  const preview = (
    <div className="rounded-[12px] bg-[#ebf3f2] px-4 py-3 dark:bg-[#263331]">
      <p className="text-sm font-bold text-[#0f2524] dark:text-[#cde0dd]">Xem trước {cards.length} thẻ</p>
      {cards.length === 0 ? (
        <p className="mt-1.5 text-[13px] text-[#557472] dark:text-[#93a2a3]">Chưa có gì để xem trước.</p>
      ) : (
        <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-[13px]">
          {cards.slice(0, 50).map((c) => (
            <li key={c.word} className="flex gap-3 text-[#0f2524] dark:text-[#d3dedc]">
              <strong className="w-2/5 shrink-0 truncate">{c.word}</strong>
              <span className="truncate text-[#557472] dark:text-[#93a2a3]">
                {c.meaning || 'Tự tra nghĩa trong từ điển'}
              </span>
            </li>
          ))}
          {cards.length > 50 && (
            <li className="text-[#557472] dark:text-[#93a2a3]">và {cards.length - 50} thẻ nữa</li>
          )}
        </ul>
      )}
    </div>
  );

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Tạo bộ thẻ của bạn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="flex h-[680px] max-h-[92dvh] w-full max-w-[600px] flex-col overflow-hidden rounded-[10px] border border-[#d4e3e1] bg-white shadow-2xl dark:border-[#2e423f] dark:bg-[#1c232b]"
      >
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-display text-xl text-[#0f2524] dark:text-[#cde0dd]">Tạo bộ thẻ của bạn</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="-mr-1.5 -mt-1.5 inline-flex h-10 w-10 items-center justify-center rounded-full text-[#3e5755] hover:bg-[#ebf3f2] dark:text-[#cde0dd] dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div>
            <label htmlFor="deck-title" className="mb-2 block text-[13px] font-bold text-[#0f2524] dark:text-[#cde0dd]">
              Tên bộ thẻ
            </label>
            <input
              id="deck-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              placeholder="Ví dụ: Từ vựng tuần này"
              className={`${fieldClass} h-11`}
            />
          </div>

          <div role="group" aria-label="Cách nhập thẻ" className="grid grid-cols-3 gap-1.5">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={mode === m.id}
                onClick={() => setMode(m.id)}
                className={`h-11 rounded-full border px-1.5 text-[13px] font-bold cursor-pointer ${
                  mode === m.id
                    ? 'border-[#11403d] bg-[#11403d] text-white'
                    : 'border-[#d4e3e1] bg-[#f4f7f6] text-[#557472] hover:border-[#169e92] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#93a2a3] dark:hover:border-[#4cc8bb]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {mode === 'manual' && (
            <div className="space-y-2">
              <div className="grid grid-cols-[1fr_1fr_40px] gap-2.5 text-[11px] font-bold uppercase text-[#557472] dark:text-[#93a2a3]">
                <span>Từ</span>
                <span>Nghĩa</span>
              </div>
              {rows.map((row, i) => (
                <div key={i} className="grid grid-cols-[1fr_1fr_40px] items-center gap-2.5">
                  <input
                    type="text"
                    value={row[0]}
                    onChange={(e) => updateRow(i, 0, e.target.value)}
                    maxLength={120}
                    placeholder="Từ"
                    aria-label={`Từ ở dòng ${i + 1}`}
                    className={`${fieldClass} h-11`}
                  />
                  <input
                    type="text"
                    value={row[1]}
                    onChange={(e) => updateRow(i, 1, e.target.value)}
                    maxLength={400}
                    placeholder="Nghĩa"
                    aria-label={`Nghĩa ở dòng ${i + 1}`}
                    className={`${fieldClass} h-11`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setRows((prev) => (prev.length > 1 ? prev.filter((_, k) => k !== i) : [['', '']]))
                    }
                    aria-label={`Xóa dòng ${i + 1}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#d4e3e1] text-[#557472] hover:border-[#dc5b5b] dark:border-[#2e423f] dark:text-[#cde0dd] dark:hover:border-[#ef8585] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setRows((prev) => [...prev, ['', '']])}
                disabled={rows.length >= MAX_IMPORT_CARDS}
                className="h-11 w-full rounded-[12px] border border-dashed border-[#b6d3d0] text-sm font-bold text-[#0f2524] hover:border-[#169e92] dark:border-[#2e423f] dark:text-[#cde0dd] dark:hover:border-[#4cc8bb] cursor-pointer"
              >
                + Thêm dòng
              </button>
              <p className="text-[13px] text-[#557472] dark:text-[#93a2a3]">
                Để trống ô nghĩa thì LexiLibre tự tra trong từ điển.
              </p>
            </div>
          )}

          {mode === 'paste' && (
            <>
              <textarea
                rows={5}
                value={pasted}
                onChange={(e) => setPasted(e.target.value)}
                aria-label="Danh sách từ"
                placeholder={'Mỗi dòng một thẻ, ví dụ:\ndeliberately (adv) : cố ý\nresilient (adj) : kiên cường'}
                className={`${fieldClass} py-3 leading-relaxed`}
              />
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <SeparatorPicker legend="Giữa từ và nghĩa" name="field-sep" options={FIELD_SEPS} value={fieldSep} onChange={setFieldSep} />
                <SeparatorPicker legend="Giữa các thẻ" name="card-sep" options={CARD_SEPS} value={cardSep} onChange={setCardSep} />
              </div>
              {preview}
            </>
          )}

          {mode === 'file' && (
            <>
              <h3 className="pt-1 text-[15px] font-bold text-[#0f2524] dark:text-[#cde0dd]">Tải file mẫu</h3>
              <p className="text-sm text-[#3e5755] dark:text-[#d3dedc]">
                Mỗi dòng là một thẻ: từ tiếng Anh ở cột A, nghĩa tiếng Việt ở cột B.
              </p>
              <div className="grid grid-cols-3 gap-2">
                {TEMPLATES.map((t) => (
                  <a
                    key={t.ext}
                    href={asset(`mau/bo-the-mau.${t.ext}`)}
                    download
                    className="rounded-[12px] border border-[#d4e3e1] bg-[#f4f7f6] py-2.5 text-center hover:border-[#169e92] dark:border-[#2e423f] dark:bg-[#212d2b] dark:hover:border-[#4cc8bb]"
                  >
                    <span className="block text-[15px] font-bold text-[#0f2524] dark:text-[#cde0dd]">{t.label}</span>
                    <span className="block text-xs text-[#557472] dark:text-[#93a2a3]">.{t.ext}</span>
                  </a>
                ))}
              </div>
              <h3 className="pt-1 text-[15px] font-bold text-[#0f2524] dark:text-[#cde0dd]">Nhập file đã điền</h3>
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  void handleFile(e.dataTransfer.files[0]);
                }}
                className={`flex min-h-24 flex-col items-center justify-center gap-1.5 rounded-[14px] border border-dashed bg-[#ebf3f2] px-4 text-center focus-within:border-[#169e92] dark:bg-[#263331] cursor-pointer ${
                  dragging ? 'border-[#169e92] dark:border-[#4cc8bb]' : 'border-[#b6d3d0] dark:border-[#2e423f]'
                }`}
              >
                <input
                  type="file"
                  accept=".csv,.tsv,.txt,.xlsx"
                  className="sr-only"
                  onChange={(e) => {
                    void handleFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <span className="text-[15px] font-bold text-[#0f2524] dark:text-[#cde0dd]">
                  {fileName || 'Chọn file hoặc thả file vào đây'}
                </span>
                <span className="text-[13px] text-[#557472] dark:text-[#93a2a3]">CSV, TSV hoặc Excel (.xlsx), tối đa 5 MB</span>
              </label>
              {fileError && (
                <p role="alert" className="text-sm font-bold text-[#c04545] dark:text-[#ef8585]">{fileError}</p>
              )}
              {preview}
            </>
          )}
        </div>

        <div className="shrink-0 border-t border-[#d4e3e1] bg-[#f4f7f6] p-5 pt-3 dark:border-[#2e423f] dark:bg-[#212d2b]">
          <p className="mb-2.5 text-[13px] text-[#557472] dark:text-[#93a2a3]">
            {cards.length > 0 ? `${cards.length} thẻ sẽ được tạo` : 'Chưa có thẻ nào'}, mỗi lần tối đa{' '}
            {MAX_IMPORT_CARDS.toLocaleString('vi-VN')} thẻ.
          </p>
          <div className="ml-auto grid max-w-[410px] grid-cols-2 gap-2.5">
            <button type="button" onClick={onClose} className={outlinePill}>
              Hủy
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className={`${outlinePill} enabled:border-[#11403d] enabled:bg-[#11403d] enabled:text-white disabled:cursor-not-allowed disabled:opacity-60`}
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Tạo bộ
            </button>
          </div>
        </div>
      </form>
    </div>,
    document.body
  );
};
