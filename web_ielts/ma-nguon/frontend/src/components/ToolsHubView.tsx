import React from 'react';
import { ArrowRight, Infinity as InfinityIcon } from 'lucide-react';
import type { AppRoute } from '../lib/router';

interface ToolsHubViewProps {
  dictionaryCount: number;
  favoritesCount: number;
  historyCount: number;
  onNavigate: (route: AppRoute) => void;
}

export const ToolsHubView: React.FC<ToolsHubViewProps> = ({
  dictionaryCount,
  favoritesCount,
  historyCount,
  onNavigate,
}) => {
  const rows: Array<{
    badge: string;
    title: string;
    desc: string;
    status: string;
    route: AppRoute;
  }> = [
    {
      badge: 'Aa',
      title: 'Tra cứu từ vựng',
      desc: 'Từ điển Anh–Việt, Anh–Anh & Việt–Anh cục bộ tức thì: IPA UK/US, phát âm chuẩn, ví dụ song ngữ, cụm động từ, thành ngữ và collocations.',
      status: 'Không giới hạn mỗi ngày',
      route: { page: 'tools-lookup' },
    },
    {
      badge: 'ə',
      title: 'Bảng IPA tiếng Anh',
      desc: 'Trọn bộ 44 âm chuẩn quốc tế (12 nguyên âm đơn, 8 nguyên âm đôi, 24 phụ âm) kèm vị trí lưỡi, khẩu hình môi và 176 từ mẫu phát âm trực tiếp.',
      status: '44 âm chuẩn quốc tế',
      route: { page: 'tools-ipa' },
    },
    {
      badge: '★',
      title: 'Từ đã lưu & Xuất CSV/JSON',
      desc: 'Sổ từ vựng cá nhân phân loại theo chủ đề, thêm ghi chú tự học và xuất file CSV UTF-8 BOM mở trực tiếp bằng Excel không lỗi tiếng Việt.',
      status: favoritesCount > 0 ? `${favoritesCount} từ đã lưu · Không giới hạn` : 'Lưu không giới hạn',
      route: { page: 'review', sub: 'favorites' },
    },
    {
      badge: '⏱',
      title: 'Lịch sử tra cứu',
      desc: 'Xem lại toàn bộ từ đã tra cứu gần đây kèm phiên âm & nghĩa tóm tắt, chọn nhiều mục để xóa hoặc tra lại bằng 1 chạm.',
      status: historyCount > 0 ? `${historyCount} mục · Không mất khi tải lại` : 'Không mất khi tải lại',
      route: { page: 'review', sub: 'history' },
    },
    {
      badge: '⚡',
      title: 'Bộ thẻ ôn tập SRS',
      desc: 'Tạo bộ thẻ cá nhân bằng cách dán danh sách từ (tự động tra & điền IPA/nghĩa) và ôn tập theo thuật toán lặp lại ngắt quãng SM-2.',
      status: 'Flashcard + Nghe viết',
      route: { page: 'review', sub: 'decks' },
    },
  ];

  return (
    <div className="mx-auto max-w-[1120px] space-y-6 animate-fade-slide">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-[2.5rem] font-extrabold tracking-[-0.03em] text-[#0f2524] dark:text-[#f3eee6]">
          Công cụ
        </h1>
        <p className="text-sm sm:text-[15px] text-[#557472] dark:text-[#bac9c8]">
          Công cụ hỗ trợ học tiếng Anh chuẩn mở — miễn phí &amp; không giới hạn vĩnh viễn.
        </p>
      </div>

      {/* Emerald-Mint Unlimited Highlight Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-teal-200 bg-teal-50/85 px-5 py-4 dark:border-[#2f5f5e] dark:bg-[#173b3d]/80">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2ac8bb] text-[#082524]">
            <InfinityIcon className="h-5 w-5" />
          </span>
          <p className="text-xs sm:text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
            Không giới hạn vĩnh viễn ·{' '}
            <span className="text-[#0d7c71] dark:text-[#4cc8bb]">
              {(dictionaryCount || 235601).toLocaleString('vi-VN')} mục từ điển cục bộ
            </span>{' '}
            · Không yêu cầu đăng nhập
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'tools-lookup' })}
          className="inline-flex items-center gap-1.5 rounded-[11px] bg-[#2ac8bb] px-4 py-2 text-xs font-extrabold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
        >
          <span>Mở Tra cứu ngay</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Stacked Tool Rows */}
      <div className="space-y-3.5">
        {rows.map((row) => (
          <button
            key={row.title}
            type="button"
            onClick={() => onNavigate(row.route)}
            className="group flex w-full flex-col gap-4 rounded-[24px] border border-[#d4e3e1] bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 text-left transition-all hover:-translate-y-0.5 hover:border-[#169e92] hover:shadow-lg hover:shadow-black/10 dark:border-[#2e423f] dark:bg-[#1c2827] dark:hover:border-[#4cc8bb] cursor-pointer"
          >
            <div className="flex items-start sm:items-center gap-4 min-w-0">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] bg-[#2ac8bb] font-display text-2xl font-extrabold text-[#082524] shadow-sm transition-transform group-hover:scale-[1.04]">
                {row.badge}
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0f2524] group-hover:text-[#0d7c71] dark:text-[#f3eee6] dark:group-hover:text-[#4cc8bb]">
                  {row.title}
                </h2>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#557472] dark:text-[#bac9c8]">
                  {row.desc}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 border-t border-[#e5efee] pt-3 sm:border-t-0 sm:pt-0 dark:border-[#2e423f]">
              <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-bold text-[#0d7c71] whitespace-nowrap dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#4cc8bb]">
                {row.status}
              </span>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d4e3e1] bg-[#f4f7f6] text-[#0f2524] transition-all group-hover:translate-x-0.5 group-hover:border-[#2ac8bb] group-hover:bg-[#2ac8bb] group-hover:text-[#082524] dark:border-[#2f5f5e] dark:bg-[#212d2b] dark:text-[#4cc8bb] dark:group-hover:bg-[#2ac8bb] dark:group-hover:text-[#082524]">
                <ArrowRight className="h-4.5 w-4.5" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
