import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Infinity as InfinityIcon,
  Volume2,
  X,
} from 'lucide-react';

interface OnboardingModalProps {
  open: boolean;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ open, onClose }) => {
  const [step, setStep] = useState<1 | 2>(1);

  useEffect(() => {
    if (open) setStep(1);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Hướng dẫn nhanh LexiLibre"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative z-10 w-full max-w-md max-h-[88vh] flex flex-col overflow-hidden rounded-[24px] border border-[#d4e3e1] bg-white shadow-2xl dark:border-[#2f5f5e] dark:bg-[#1c2827]">
        <div className="shrink-0 flex items-center justify-between border-b border-[#e5efee] bg-[#092f35] px-5 py-3.5 dark:border-[#2e423f]">
          <span className="rounded-full bg-[#173b3d] border border-[#2f5f5e] px-3 py-0.5 text-xs font-bold text-[#4cc8bb]">
            Bước {step} / 2
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Bỏ qua hướng dẫn"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#bac9c8] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {step === 1 ? (
            <div className="space-y-3.5">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e3f4f2] text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#4cc8bb]">
                <InfinityIcon className="h-6 w-6" />
              </div>
              <h2 className="font-display text-lg font-bold text-[#0f2524] dark:text-[#f3eee6]">
                Tra cứu tức thì &amp; Không giới hạn vĩnh viễn
              </h2>
              <p className="text-sm leading-relaxed text-[#3e5755] dark:text-[#bac9c8]">
                Nhập bất kỳ từ đơn, cụm động từ (<code className="font-mono text-xs text-[#0d7c71] dark:text-[#4cc8bb]">give up</code>), hay thành ngữ (<code className="font-mono text-xs text-[#0d7c71] dark:text-[#4cc8bb]">break the ice</code>). Nhấn phím{' '}
                <kbd className="rounded border border-[#d4e3e1] px-1.5 py-0.5 font-mono text-xs dark:border-[#2f5f5e]">/</kbd>{' '}
                bất cứ đâu để nhập nhanh. Gõ nhầm chính tả? Gợi ý gần đúng xuất hiện ngay lập tức!
              </p>
              <div className="rounded-xl border border-teal-200 bg-teal-50/80 px-3.5 py-2.5 text-xs font-medium text-teal-900 dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#4cc8bb]">
                Không cần đăng nhập · Không đếm lượt tra cứu · Mỗi lần tra đều cộng +5 XP nuôi cây!
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e3f4f2] text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#4cc8bb]">
                  <Volume2 className="h-6 w-6" />
                </span>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-[#d98a0b] dark:bg-amber-500/15 dark:text-[#f6ad29]">
                  <Bookmark className="h-6 w-6" />
                </span>
              </div>
              <h2 className="font-display text-lg font-bold text-[#0f2524] dark:text-[#f3eee6]">
                Phát âm UK/US chuẩn &amp; Lưu sang Ôn tập SRS
              </h2>
              <p className="text-sm leading-relaxed text-[#3e5755] dark:text-[#bac9c8]">
                Nghe trực tiếp giọng Anh–Anh (UK) và Anh–Mỹ (US) cho cả từ vựng lẫn câu ví dụ. Bấm <strong>Lưu từ</strong> để phân loại theo chủ đề, ôn thẻ lặp lại ngắt quãng (SRS) tại mục <strong>Ôn tập</strong> và xuất file <strong>CSV chuẩn Excel</strong> hoặc <strong>JSON</strong>.
              </p>
              <p className="text-xs text-[#65807e] dark:text-[#93a2a3]">
                Mẹo: Nhấn vào bất kỳ từ đồng nghĩa, trái nghĩa hay cụm động từ nào để tra tiếp không cần gõ lại.
              </p>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between gap-2 border-t border-[#e5efee] pt-4 dark:border-[#2e423f]">
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-medium text-[#65807e] hover:text-[#0f2524] dark:text-[#93a2a3] dark:hover:text-[#f3eee6] cursor-pointer"
            >
              Bỏ qua
            </button>

            <div className="flex items-center gap-2">
              {step === 2 && (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex h-9 items-center gap-1 rounded-[11px] border border-[#d4e3e1] px-3 text-xs font-semibold text-[#3e5755] hover:bg-[#ebf3f2] dark:border-[#2e423f] dark:text-[#bac9c8] dark:hover:bg-[#263331] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Quay lại</span>
                </button>
              )}

              {step === 1 ? (
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex h-9 items-center gap-1 rounded-[11px] bg-[#2ac8bb] px-4 text-xs font-bold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                >
                  <span>Tiếp theo</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-9 items-center gap-1 rounded-[11px] bg-[#2ac8bb] px-4 text-xs font-bold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Bắt đầu ngay</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
