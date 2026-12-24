import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types/dictionary';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2"
    >
      {toasts.map((t) => {
        const styleMap = {
          success:
            'border-teal-200 bg-white text-[#0f2524] dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#f3eee6]',
          info: 'border-[#d4e3e1] bg-white text-[#0f2524] dark:border-[#2e423f] dark:bg-[#1c2827] dark:text-[#f3eee6]',
          warning:
            'border-amber-200 bg-white text-[#0f2524] dark:border-amber-700/60 dark:bg-[#2a2417] dark:text-[#f3eee6]',
          error:
            'border-rose-200 bg-white text-[#0f2524] dark:border-rose-800/60 dark:bg-[#2c1d1f] dark:text-[#f3eee6]',
        };
        const Icon =
          t.type === 'success'
            ? CheckCircle2
            : t.type === 'error' || t.type === 'warning'
              ? AlertCircle
              : Info;
        const iconColor =
          t.type === 'success'
            ? 'text-[#169e92] dark:text-[#4cc8bb]'
            : t.type === 'warning'
              ? 'text-[#d98a0b] dark:text-[#f6ad29]'
              : t.type === 'error'
                ? 'text-rose-600 dark:text-[#ef8585]'
                : 'text-[#169e92] dark:text-[#4cc8bb]';

        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium shadow-xl shadow-black/20 animate-fade-slide ${styleMap[t.type]}`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} />
            <span className="flex-1 leading-snug">{t.text}</span>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Đóng thông báo"
              className="text-[#65807e] hover:text-[#0f2524] dark:text-[#93a2a3] dark:hover:text-[#f3eee6] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
