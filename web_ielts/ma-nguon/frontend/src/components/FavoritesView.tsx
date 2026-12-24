import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Download,
  Edit3,
  FileJson,
  FileSpreadsheet,
  Plus,
  Search,
  Tag,
  Trash2,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { AudioButton } from './AudioButton';
import { getFavoritesExportUrl } from '../lib/api';
import { CEFR_BADGE_CLASSES, TOPIC_COLORS } from '../lib/constants';
import {
  exportFavoritesClientCsv,
  exportFavoritesClientJson,
  formatRelativeTimeVi,
} from '../lib/storage';
import type {
  Accent,
  CefrItem,
  FavoriteItem,
  LanguagePair,
  TopicItem,
  UserProfile,
} from '../types/dictionary';
import { IS_STATIC } from '../lib/env';

interface FavoritesViewProps {
  favorites: FavoriteItem[];
  topics: TopicItem[];
  user: UserProfile | null;
  defaultAccent: Accent;
  embedded?: boolean;
  onLookupWord: (word: string, lang?: LanguagePair) => void;
  onUpdateFavorite: (
    id: number | string,
    updates: { topics?: string[]; personal_note?: string }
  ) => Promise<void>;
  onDeleteFavorite: (id: number | string) => Promise<void>;
  onCreateTopic: (name: string, color?: string) => Promise<TopicItem | null>;
  onDeleteTopic: (topicId: number | string) => Promise<void>;
  onOpenAuth: () => void;
  onToast: (type: 'success' | 'info' | 'warning' | 'error', text: string) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  favorites,
  topics,
  user,
  defaultAccent,
  embedded = false,
  onLookupWord,
  onUpdateFavorite,
  onDeleteFavorite,
  onCreateTopic,
  onDeleteTopic,
  onOpenAuth,
  onToast,
}) => {
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [newTopicName, setNewTopicName] = useState('');
  const [newTopicColor, setNewTopicColor] = useState(TOPIC_COLORS[0]);
  const [showCreateTopic, setShowCreateTopic] = useState(false);

  const [editingNoteId, setEditingNoteId] = useState<number | string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [editingTopicsId, setEditingTopicsId] = useState<number | string | null>(null);

  const filtered = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    return favorites.filter((item) => {
      if (selectedTopic !== 'all') {
        const hasTopic = (item.topic_names || []).some(
          (t) => t.toLowerCase() === selectedTopic.toLowerCase()
        );
        if (!hasTopic) return false;
      }
      if (!q) return true;
      return (
        item.headword.toLowerCase().includes(q) ||
        (item.meaning_snapshot || '').toLowerCase().includes(q) ||
        (item.personal_note || '').toLowerCase().includes(q) ||
        (item.topic_names || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [favorites, searchFilter, selectedTopic]);

  const handleCreateTopicSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTopicName.trim();
    if (!cleaned) return;
    const created = await onCreateTopic(cleaned, newTopicColor);
    if (created) {
      setNewTopicName('');
      setShowCreateTopic(false);
    }
  };

  const handleExport = (format: 'csv' | 'json') => {
    const topicParam = selectedTopic === 'all' ? undefined : selectedTopic;
    if (user) {
      const url = getFavoritesExportUrl(format, topicParam);
      window.location.href = url;
      onToast(
        'success',
        `Đang tải xuống file ${format.toUpperCase()} danh sách từ đã lưu...`
      );
      return;
    }

    if (filtered.length === 0) {
      onToast('warning', 'Chưa có từ nào trong danh sách để xuất file.');
      return;
    }
    if (format === 'csv') {
      exportFavoritesClientCsv(filtered, topicParam);
    } else {
      exportFavoritesClientJson(filtered, topicParam);
    }
    onToast(
      'success',
      `Đã xuất ${filtered.length} từ sang ${format.toUpperCase()} (hỗ trợ tiếng Việt UTF-8)!`
    );
  };

  const handleToggleItemTopic = async (item: FavoriteItem, topicName: string) => {
    const current = item.topic_names || [];
    const next = current.includes(topicName)
      ? current.filter((t) => t !== topicName)
      : [...current, topicName];
    await onUpdateFavorite(item.id, { topics: next });
  };

  const handleSaveNote = async (id: number | string) => {
    await onUpdateFavorite(id, { personal_note: noteDraft.trim() });
    setEditingNoteId(null);
  };

  return (
    <div className="space-y-5 animate-fade-slide">
      {/* Header & Export Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#d4e3e1] bg-white p-5 sm:flex-row sm:items-center sm:p-6 dark:border-[#2e423f] dark:bg-[#1c2827]">
        <div>
          <h2 className="font-display flex items-center gap-2 text-xl sm:text-2xl font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
            <Bookmark className="h-5 w-5 text-[#d98a0b] dark:text-[#f6ad29]" />
            <span>{embedded ? 'Kho từ đã lưu & Xuất file' : 'Từ đã lưu'}</span>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:bg-[#f6ad29]/20 dark:text-[#f6ad29]">
              {favorites.length}
            </span>
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#557472] dark:text-[#bac9c8]">
            Phân loại từ vựng theo chủ đề, thêm ghi chú cá nhân và xuất CSV (chuẩn Excel) / JSON không giới hạn.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="inline-flex h-10 items-center gap-1.5 rounded-[11px] border border-[#d4e3e1] bg-[#f4f7f6] px-3.5 text-xs font-bold text-[#0f2524] transition-colors hover:border-[#169e92] hover:bg-[#e0f5f3] dark:hover:bg-[#263a38] hover:text-[#0d7c71] dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#f3eee6] dark:hover:border-[#4cc8bb] cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#169e92] dark:text-[#4cc8bb]" />
            <span>Xuất CSV (Excel)</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport('json')}
            className="inline-flex h-10 items-center gap-1.5 rounded-[11px] border border-[#d4e3e1] bg-[#f4f7f6] px-3.5 text-xs font-bold text-[#0f2524] transition-colors hover:border-[#169e92] hover:bg-[#e0f5f3] dark:hover:bg-[#263a38] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#f3eee6] dark:hover:border-[#4cc8bb] cursor-pointer"
          >
            <FileJson className="h-4 w-4 text-[#d98a0b] dark:text-[#f6ad29]" />
            <span>Xuất JSON</span>
          </button>
        </div>
      </div>

      {/* Sync Status Notice */}
      {user ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 px-4 py-2.5 text-xs text-[#0d7c71] dark:border-[#2f5f5e] dark:bg-[#173b3d]/55 dark:text-[#bac9c8]">
          <span className="inline-flex items-center gap-2 font-medium">
            <UserCheck className="h-4 w-4 shrink-0 text-[#169e92] dark:text-[#4cc8bb]" />
            <span>
              Đang đồng bộ an toàn với tài khoản <strong className="text-[#0f2524] dark:text-[#f3eee6]">{user.username}</strong> — từ đã lưu luôn được bảo toàn.
            </span>
          </span>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d4e3e1] bg-white px-4 py-3 text-xs text-[#3e5755] dark:border-[#2f5f5e] dark:bg-[#173b3d]/45 dark:text-[#bac9c8]">
          <span>
            {IS_STATIC
              ? 'Từ đã lưu nằm trên trình duyệt này. Xóa dữ liệu duyệt web sẽ mất, nên hãy xuất CSV để giữ lại.'
              : 'Chế độ khách: từ đã lưu đang lưu ngay trên trình duyệt này. Đăng nhập (tùy chọn) để đồng bộ nhiều thiết bị.'}
          </span>
          {!IS_STATIC && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#2ac8bb] px-3 py-1.5 text-xs font-bold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Đồng bộ tài khoản</span>
            </button>
          )}
        </div>
      )}

      {/* Topics Filter Bar + Create Topic */}
      <div className="rounded-[24px] border border-[#d4e3e1] bg-white p-4 sm:p-5 dark:border-[#2e423f] dark:bg-[#1c2827] space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#65807e] dark:text-[#93a2a3]" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Tìm trong từ đã lưu, nghĩa hoặc ghi chú..."
              className="w-full rounded-xl border border-[#d4e3e1] bg-[#f4f7f6] py-2 pl-9 pr-8 text-sm text-[#0f2524] focus:border-[#2ac8bb] focus:bg-white focus:outline-none dark:border-[#2e423f] dark:bg-[#151e1d] dark:text-[#f3eee6]"
            />
            {searchFilter && (
              <button
                type="button"
                onClick={() => setSearchFilter('')}
                aria-label="Xóa bộ lọc tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#65807e] hover:text-[#0f2524] dark:text-[#93a2a3] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowCreateTopic((s) => !s)}
            className="inline-flex h-9 items-center gap-1.5 self-start rounded-[10px] border border-[#d4e3e1] bg-[#f4f7f6] px-3 text-xs font-bold text-[#233d3b] hover:border-[#169e92] hover:bg-[#e3f4f2] dark:hover:bg-[#263a38] dark:border-[#2f5f5e] dark:bg-[#212d2b] dark:text-[#f3eee6] cursor-pointer sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5 text-[#169e92] dark:text-[#4cc8bb]" />
            <span>Tạo chủ đề mới</span>
          </button>
        </div>

        {showCreateTopic && (
          <form
            onSubmit={handleCreateTopicSubmit}
            className="flex flex-wrap items-center gap-2.5 rounded-xl border border-teal-200 bg-teal-50/50 p-3 dark:border-[#2f5f5e] dark:bg-[#173b3d]/55 animate-fade-slide"
          >
            <input
              type="text"
              value={newTopicName}
              onChange={(e) => setNewTopicName(e.target.value)}
              placeholder="Tên chủ đề (vd: IELTS Writing, Giao tiếp...)"
              maxLength={40}
              className="min-w-[200px] flex-1 rounded-lg border border-[#d4e3e1] bg-white px-3 py-1.5 text-xs text-[#0f2524] focus:border-[#2ac8bb] focus:outline-none dark:border-[#2e423f] dark:bg-[#151e1d] dark:text-[#f3eee6]"
            />
            <div className="flex items-center gap-1.5">
              {TOPIC_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setNewTopicColor(color)}
                  aria-label={`Chọn màu ${color}`}
                  className={`h-5 w-5 rounded-full transition-transform cursor-pointer ${
                    newTopicColor === color ? 'scale-125 ring-2 ring-[#0f2524] dark:ring-white ring-offset-1' : ''
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#2ac8bb] px-3.5 py-1.5 text-xs font-bold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
            >
              Thêm
            </button>
          </form>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedTopic('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
              selectedTopic === 'all'
                ? 'bg-[#092f35] text-[#f3eee6] dark:bg-[#2ac8bb] dark:text-[#082524]'
                : 'bg-[#ebf3f2] text-[#3e5755] hover:bg-[#dcebe9] dark:bg-[#263331] dark:text-[#bac9c8]'
            }`}
          >
            Tất cả ({favorites.length})
          </button>

          {topics.map((topic) => {
            const active = selectedTopic.toLowerCase() === topic.name.toLowerCase();
            return (
              <div
                key={topic.id}
                className={`group inline-flex items-center rounded-full border text-xs font-semibold transition-all ${
                  active
                    ? 'border-[#169e92] bg-[#e0f5f3] text-[#0d7c71] dark:border-[#4cc8bb] dark:bg-[#173b3d] dark:text-[#4cc8bb]'
                    : 'border-[#d4e3e1] bg-white text-[#3e5755] hover:border-[#169e92] dark:border-[#2e423f] dark:bg-[#212d2b] dark:text-[#bac9c8]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedTopic(topic.name)}
                  className="inline-flex items-center gap-1.5 py-1.5 pl-3 pr-2 cursor-pointer"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: topic.color }}
                  />
                  <span>{topic.name}</span>
                  <span className="text-[11px] opacity-70">({topic.count})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (active) setSelectedTopic('all');
                    onDeleteTopic(topic.id);
                  }}
                  title={`Xóa chủ đề "${topic.name}"`}
                  aria-label={`Xóa chủ đề ${topic.name}`}
                  className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-[#65807e] opacity-65 hover:bg-rose-100 hover:text-rose-600 hover:opacity-100 dark:hover:bg-rose-950 dark:hover:text-[#ef8585] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Saved Words List */}
      {filtered.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-[#b6d3d0] bg-white/70 p-10 text-center dark:border-[#2f5f5e] dark:bg-[#1c2827]/70">
          <Bookmark className="mx-auto h-10 w-10 text-[#9bbab7] dark:text-[#2f5f5e]" />
          <h3 className="mt-3 text-base font-bold text-[#0f2524] dark:text-[#f3eee6]">
            {favorites.length === 0 ? 'Chưa có từ vựng nào được lưu' : 'Không có từ nào khớp bộ lọc'}
          </h3>
          <p className="mt-1 text-xs text-[#557472] dark:text-[#93a2a3]">
            {favorites.length === 0
              ? 'Nhấn nút "+ Lưu ôn tập" ở kết quả tra cứu hoặc trong các bài từ vựng Lộ trình để thêm vào đây.'
              : 'Thử xóa từ khóa tìm kiếm hoặc chọn chủ đề "Tất cả".'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {filtered.map((item) => {
            const isEditingNote = editingNoteId === item.id;
            const isEditingTopics = editingTopicsId === item.id;

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-[22px] border border-[#d4e3e1] bg-white p-4 sm:p-5 transition-colors hover:border-[#169e92] dark:border-[#2e423f] dark:bg-[#1c2827] dark:hover:border-[#2f5f5e]"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onLookupWord(item.headword, (item.language_pair as LanguagePair) || 'en-vi')
                          }
                          className="font-display text-xl font-extrabold text-[#0f2524] hover:text-[#0d7c71] dark:text-[#f3eee6] dark:hover:text-[#4cc8bb] cursor-pointer text-left"
                        >
                          {item.headword}
                        </button>
                        {item.cefr_snapshot &&
                          CEFR_BADGE_CLASSES[item.cefr_snapshot as CefrItem['level']] && (
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${
                                CEFR_BADGE_CLASSES[item.cefr_snapshot as CefrItem['level']]
                              }`}
                            >
                              {item.cefr_snapshot}
                            </span>
                          )}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#557472] dark:text-[#93a2a3]">
                        {item.ipa_snapshot && (
                          <span className="font-mono text-[#0d7c71] dark:text-[#4cc8bb]">
                            {item.ipa_snapshot}
                          </span>
                        )}
                        {item.pos_snapshot && (
                          <span className="rounded bg-[#ebf3f2] px-1.5 py-0.5 text-[11px] font-medium text-[#3e5755] dark:bg-[#263331] dark:text-[#bac9c8]">
                            {item.pos_snapshot}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <AudioButton
                        word={item.headword}
                        accent={defaultAccent}
                        compact
                        onErrorToast={(m) => onToast('warning', m)}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onLookupWord(item.headword, (item.language_pair as LanguagePair) || 'en-vi')
                        }
                        title="Xem đầy đủ chi tiết từ"
                        aria-label={`Mở chi tiết từ ${item.headword}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d4e3e1] bg-white text-[#3e5755] hover:border-[#169e92] hover:bg-[#e3f4f2] dark:hover:bg-[#263a38] hover:text-[#0d7c71] dark:border-[#2e423f] dark:bg-[#263331] dark:text-[#bac9c8] dark:hover:border-[#4cc8bb] dark:hover:text-[#4cc8bb] cursor-pointer"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteFavorite(item.id)}
                        title="Xóa khỏi từ đã lưu"
                        aria-label={`Xóa ${item.headword} khỏi từ đã lưu`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d4e3e1] bg-white text-[#65807e] hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-[#2e423f] dark:bg-[#263331] dark:text-[#93a2a3] dark:hover:text-[#ef8585] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {item.meaning_snapshot && (
                    <p className="text-sm text-[#233d3b] dark:text-[#f3eee6] line-clamp-2">
                      {item.meaning_snapshot}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {(item.topic_names || []).map((tName) => {
                      const foundT = topics.find(
                        (t) => t.name.toLowerCase() === tName.toLowerCase()
                      );
                      return (
                        <span
                          key={tName}
                          className="inline-flex items-center gap-1 rounded-full border border-[#d4e3e1] bg-[#f4f7f6] px-2.5 py-0.5 text-[11px] font-semibold text-[#233d3b] dark:border-[#2e423f] dark:bg-[#263331] dark:text-[#bac9c8]"
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: foundT?.color || '#2ac8bb' }}
                          />
                          <span>{tName}</span>
                        </span>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setEditingTopicsId(isEditingTopics ? null : item.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#b6d3d0] px-2 py-0.5 text-[11px] font-medium text-[#557472] hover:border-[#169e92] hover:text-[#0d7c71] dark:border-[#2f5f5e] dark:text-[#93a2a3] dark:hover:text-[#4cc8bb] cursor-pointer"
                    >
                      <Tag className="h-3 w-3" />
                      <span>Chủ đề</span>
                    </button>
                  </div>

                  {isEditingTopics && (
                    <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#d4e3e1] bg-[#f4f7f6] p-2.5 dark:border-[#2e423f] dark:bg-[#151e1d]">
                      {topics.map((t) => {
                        const checked = (item.topic_names || []).includes(t.name);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => handleToggleItemTopic(item, t.name)}
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                              checked
                                ? 'border-[#2ac8bb] bg-[#2ac8bb] text-[#082524]'
                                : 'border-[#d4e3e1] bg-white text-[#3e5755] dark:border-[#2e423f] dark:bg-[#1c2827] dark:text-[#bac9c8]'
                            }`}
                          >
                            {checked && <Check className="h-3 w-3" />}
                            <span>{t.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {isEditingNote ? (
                    <div className="space-y-2 pt-1">
                      <textarea
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        rows={2}
                        placeholder="Thêm ghi chú cách nhớ hoặc ví dụ riêng..."
                        className="w-full rounded-xl border border-[#2ac8bb] bg-white p-2.5 text-xs text-[#0f2524] focus:outline-none dark:bg-[#151e1d] dark:text-[#f3eee6]"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingNoteId(null)}
                          className="rounded-lg border border-[#d4e3e1] px-2.5 py-1 text-xs font-medium text-[#557472] dark:border-[#2e423f] dark:text-[#bac9c8] cursor-pointer"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveNote(item.id)}
                          className="rounded-lg bg-[#2ac8bb] px-3 py-1 text-xs font-bold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                        >
                          Lưu ghi chú
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2 rounded-xl bg-[#f4f7f6] px-3 py-2 text-xs text-[#3e5755] dark:bg-[#151e1d]/80 dark:text-[#bac9c8]">
                      <p className={item.personal_note ? '' : 'italic text-[#76908e] dark:text-[#93a2a3]'}>
                        {item.personal_note || 'Chưa có ghi chú cá nhân'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoteId(item.id);
                          setNoteDraft(item.personal_note || '');
                        }}
                        title="Sửa ghi chú cá nhân"
                        aria-label={`Sửa ghi chú cho ${item.headword}`}
                        className="shrink-0 text-[#65807e] hover:text-[#0d7c71] dark:text-[#93a2a3] dark:hover:text-[#4cc8bb] cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[#e5efee] pt-2.5 text-[11px] text-[#76908e] dark:border-[#2e423f] dark:text-[#93a2a3]">
                  <span>{item.language_pair.toUpperCase()}</span>
                  <span>Lưu {formatRelativeTimeVi(item.created_at)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {favorites.length > 0 && (
        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-[#65807e] dark:text-[#93a2a3]">
          <Download className="h-3.5 w-3.5" />
          <span>File CSV dùng mã hóa UTF-8 BOM — mở trực tiếp bằng Microsoft Excel không lỗi dấu tiếng Việt.</span>
        </p>
      )}
    </div>
  );
};
