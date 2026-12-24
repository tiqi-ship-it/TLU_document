import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Infinity as InfinityIcon, Loader2, Lock, Mail, ShieldCheck, User, X } from 'lucide-react';
import { ApiError, authLoginApi, authRegisterApi } from '../lib/api';
import type { UserProfile } from '../types/dictionary';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserProfile, isNewAccount: boolean) => Promise<void>;
}

export const AuthModal: React.FC<AuthModalProps> = ({ open, onClose, onAuthSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await authLoginApi({
          identifier: identifier.trim(),
          password,
        });
        if (res.user) {
          await onAuthSuccess(res.user, false);
          onClose();
        }
      } else {
        const res = await authRegisterApi({
          email: email.trim(),
          username: username.trim(),
          password,
        });
        if (res.user) {
          await onAuthSuccess(res.user, true);
          onClose();
        }
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.detail);
      } else {
        setError('Không thể kết nối máy chủ. Vui lòng thử lại.');
      }
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Đồng bộ tài khoản LexiLibre"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative z-10 w-full max-w-md max-h-[88vh] flex flex-col overflow-hidden rounded-[24px] border border-[#d4e3e1] bg-white shadow-2xl dark:border-[#2f5f5e] dark:bg-[#1c2827]">
        <div className="shrink-0 flex items-center justify-between border-b border-[#e5efee] bg-[#092f35] px-6 py-4 text-[#f3eee6] dark:border-[#2e423f]">
          <div>
            <h2 className="font-display text-lg font-bold">
              {mode === 'login' ? 'Đăng nhập đồng bộ' : 'Tạo tài khoản đồng bộ'}
            </h2>
            <p className="text-xs text-[#bac9c8]">
              Hoàn toàn tùy chọn — lưu XP, bộ thẻ SRS, từ đã lưu &amp; lịch sử lâu dài.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#bac9c8] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/80 p-3 text-xs text-teal-900 dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#bac9c8]">
            <InfinityIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#169e92] dark:text-[#4cc8bb]" />
            <span>
              <strong className="text-[#0f2524] dark:text-[#f3eee6]">
                Tra cứu &amp; học toàn bộ lộ trình luôn không giới hạn mà không cần tài khoản.
              </strong>{' '}
              Đăng nhập chỉ để đồng bộ Từ đã lưu, lịch sử, XP và bộ thẻ SRS giữa các thiết bị.
            </span>
          </div>

          <div className="grid grid-cols-2 rounded-xl bg-[#ebf3f2] p-1 dark:bg-[#151e1d]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#0d7c71] shadow-xs dark:bg-[#173b3d] dark:text-[#4cc8bb]'
                  : 'text-[#557472] dark:text-[#93a2a3]'
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-[#0d7c71] shadow-xs dark:bg-[#173b3d] dark:text-[#4cc8bb]'
                  : 'text-[#557472] dark:text-[#93a2a3]'
              }`}
            >
              Đăng ký mới
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'login' ? (
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3e5755] dark:text-[#bac9c8]">
                  Email hoặc Tên đăng nhập
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#65807e] dark:text-[#93a2a3]" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="vd: student@example.com"
                    className="w-full rounded-xl border border-[#d4e3e1] bg-[#f4f7f6] py-2.5 pl-9 pr-3 text-sm text-[#0f2524] focus:border-[#2ac8bb] focus:bg-white focus:outline-none dark:border-[#2e423f] dark:bg-[#151e1d] dark:text-[#f3eee6]"
                  />
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#3e5755] dark:text-[#bac9c8]">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#65807e] dark:text-[#93a2a3]" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ban@example.com"
                      className="w-full rounded-xl border border-[#d4e3e1] bg-[#f4f7f6] py-2.5 pl-9 pr-3 text-sm text-[#0f2524] focus:border-[#2ac8bb] focus:bg-white focus:outline-none dark:border-[#2e423f] dark:bg-[#151e1d] dark:text-[#f3eee6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#3e5755] dark:text-[#bac9c8]">
                    Tên đăng nhập
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#65807e] dark:text-[#93a2a3]" />
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={40}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="vd: minhthu_ielts"
                      className="w-full rounded-xl border border-[#d4e3e1] bg-[#f4f7f6] py-2.5 pl-9 pr-3 text-sm text-[#0f2524] focus:border-[#2ac8bb] focus:bg-white focus:outline-none dark:border-[#2e423f] dark:bg-[#151e1d] dark:text-[#f3eee6]"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#3e5755] dark:text-[#bac9c8]">
                Mật khẩu{' '}
                {mode === 'register' && (
                  <span className="font-normal text-[#65807e] dark:text-[#93a2a3]">
                    (tối thiểu 6 ký tự)
                  </span>
                )}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#65807e] dark:text-[#93a2a3]" />
                <input
                  type="password"
                  required
                  minLength={mode === 'register' ? 6 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#d4e3e1] bg-[#f4f7f6] py-2.5 pl-9 pr-3 text-sm text-[#0f2524] focus:border-[#2ac8bb] focus:bg-white focus:outline-none dark:border-[#2e423f] dark:bg-[#151e1d] dark:text-[#f3eee6]"
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-[#ef8585]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[11px] bg-[#2ac8bb] px-4 py-2.5 text-sm font-bold text-[#082524] shadow-sm transition-colors hover:bg-[#4cc8bb] disabled:opacity-70 cursor-pointer"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{mode === 'login' ? 'Đăng nhập & Đồng bộ' : 'Đăng ký & Đồng bộ'}</span>
            </button>
          </form>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#65807e] dark:text-[#93a2a3]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#4cc8bb]" />
            <span>Mật khẩu được mã hóa an toàn bằng Argon2id.</span>
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
};
