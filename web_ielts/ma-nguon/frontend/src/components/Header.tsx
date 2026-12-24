import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  ChevronDown,
  Clock,
  Compass,
  Database,
  HelpCircle,
  Home,
  Layers,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import type { NavTab, ThemeMode, UserProfile } from '../types/dictionary';
import type { AppRoute } from '../lib/router';
import { IS_STATIC } from '../lib/env';

interface HeaderProps {
  activeTab: NavTab | null;
  reviewBadgeCount: number;
  favoritesCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  user: UserProfile | null;
  onNavigate: (route: AppRoute) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenOnboarding: () => void;
}

const NAV_ITEMS: Array<{
  tab: NavTab;
  label: string;
  route: AppRoute;
  icon: React.FC<{ className?: string }>;
}> = [
  { tab: 'home', label: 'Trang chủ', route: { page: 'home' }, icon: Home },
  { tab: 'roadmap', label: 'Lộ trình', route: { page: 'roadmap', track: 'grammar' }, icon: Compass },
  { tab: 'review', label: 'Ôn tập', route: { page: 'review', sub: 'decks' }, icon: Layers },
  { tab: 'resources', label: 'Học liệu', route: { page: 'resources' }, icon: BookOpen },
  { tab: 'tools', label: 'Công cụ', route: { page: 'tools-hub' }, icon: Wrench },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  reviewBadgeCount,
  favoritesCount,
  theme,
  onToggleTheme,
  user,
  onNavigate,
  onOpenAuth,
  onLogout,
  onOpenOnboarding,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setAccountOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  const go = (route: AppRoute) => {
    setDrawerOpen(false);
    setAccountOpen(false);
    onNavigate(route);
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-[58px] md:h-[80px] border-b border-[#d4e3e1] bg-white/95 backdrop-blur-md transition-colors dark:border-transparent dark:bg-[#151e1d]/95">
        <div className="mx-auto flex h-full max-w-[1340px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* LEFT: Brand Wordmark */}
          <div className="shrink-0">
            <BrandLogo onClick={() => go({ page: 'home' })} />
          </div>

          {/* CENTER: Exact 5 Desktop Navigation Tabs with crisp #4cc8bb bottom indicator */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex h-full items-center gap-1 lg:gap-2"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.tab;
              const showBadge = item.tab === 'review' && reviewBadgeCount > 0;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => go(item.route)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative inline-flex h-full items-center gap-1.5 whitespace-nowrap shrink-0 px-3 text-sm font-bold transition-colors cursor-pointer ${
                    active
                      ? 'text-[#0d7c71] dark:text-[#cde0dd]'
                      : 'text-[#4c6967] hover:text-[#0f2524] dark:text-[#93a2a3] dark:hover:text-[#f3eee6]'
                  }`}
                >
                  <span>{item.label}</span>
                  {showBadge && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold leading-none ${
                        active
                          ? 'bg-[#169e92] text-white dark:bg-[#2ac8bb] dark:text-[#082524]'
                          : 'bg-[#e3f2f0] text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#4cc8bb]'
                      }`}
                    >
                      {reviewBadgeCount > 99 ? '99+' : reviewBadgeCount}
                    </span>
                  )}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-[17px] left-3 right-3 h-[3px] rounded-full bg-[#169e92] dark:bg-[#4cc8bb]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* RIGHT: Theme Toggle + Account Dropdown Pill (Desktop) & Hamburger (Mobile) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Dark-Teal'}
              aria-label={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Dark-Teal'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[11px] border border-[#d4e3e1] bg-[#f4f7f6] text-[#3e5755] transition-colors hover:border-[#169e92] hover:text-[#0d7c71] dark:border-[#2e423f] dark:bg-[#1c2827] dark:text-[#bac9c8] dark:hover:border-[#4cc8bb] dark:hover:text-[#f3eee6] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4.5 w-4.5 text-[#f6ad29]" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            {/* Desktop Account Dropdown Pill */}
            <div className="relative hidden md:block" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((o) => !o)}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#d4e3e1] bg-white pl-3.5 pr-2.5 text-[13.5px] font-semibold text-[#0f2524] transition-all hover:border-[#169e92] dark:border-[#2f5f5e] dark:bg-[#173b3d]/80 dark:text-[#f3eee6] dark:hover:border-[#4cc8bb] cursor-pointer whitespace-nowrap"
              >
                {user ? (
                  <>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2ac8bb] text-[11px] font-extrabold uppercase text-[#082524]">
                      {user.username.slice(0, 1)}
                    </span>
                    <span className="max-w-[110px] truncate">{user.username}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#65807e] dark:text-[#93a2a3] transition-transform ${
                        accountOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </>
                ) : (
                  <>
                    <span>{IS_STATIC ? 'Của tôi' : 'Đăng nhập'}</span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#092f35] text-[#4cc8bb] dark:bg-[#092f35] dark:text-[#4cc8bb]">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-[#65807e] dark:text-[#93a2a3] transition-transform ${
                        accountOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </>
                )}
              </button>

              {accountOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-[calc(100%+10px)] z-50 w-64 overflow-hidden rounded-2xl border border-[#d4e3e1] bg-white p-1.5 shadow-xl shadow-black/15 dark:border-[#2f5f5e] dark:bg-[#1c2827] animate-fade-slide"
                >
                  {user ? (
                    <div className="border-b border-[#e5efee] px-3 py-2.5 dark:border-[#2e423f]">
                      <p className="truncate text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                        {user.username}
                      </p>
                      <p className="truncate text-xs text-[#65807e] dark:text-[#93a2a3]">
                        {user.email}
                      </p>
                    </div>
                  ) : IS_STATIC ? null : (
                    <div className="border-b border-[#e5efee] p-2 dark:border-[#2e423f]">
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          onOpenAuth();
                        }}
                        className="flex w-full items-center justify-between rounded-xl bg-[#2ac8bb] px-3.5 py-2.5 text-xs font-bold text-[#082524] transition-colors hover:bg-[#4cc8bb] cursor-pointer"
                      >
                        <span>Đăng nhập / Đồng bộ</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <p className="mt-1.5 px-1 text-[11px] text-[#65807e] dark:text-[#93a2a3]">
                        Tùy chọn — tra cứu &amp; học luôn không giới hạn.
                      </p>
                    </div>
                  )}

                  <div className="py-1 space-y-0.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => go({ page: 'settings' })}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#233d3b] hover:bg-[#ebf3f2] dark:text-[#f3eee6] dark:hover:bg-[#263331] cursor-pointer"
                    >
                      <Settings className="h-4 w-4 text-[#169e92] dark:text-[#4cc8bb]" />
                      <span>Tùy chỉnh &amp; Cài đặt</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => go({ page: 'review', sub: 'favorites' })}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#233d3b] hover:bg-[#ebf3f2] dark:text-[#f3eee6] dark:hover:bg-[#263331] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Bookmark className="h-4 w-4 text-[#d98a0b] dark:text-[#f6ad29]" />
                        <span>Từ đã lưu</span>
                      </span>
                      {favoritesCount > 0 && (
                        <span className="rounded-full bg-[#e3f2f0] px-2 py-0.5 text-[10.5px] font-bold text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#4cc8bb]">
                          {favoritesCount}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => go({ page: 'review', sub: 'history' })}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#233d3b] hover:bg-[#ebf3f2] dark:text-[#f3eee6] dark:hover:bg-[#263331] cursor-pointer"
                    >
                      <Clock className="h-4 w-4 text-[#169e92] dark:text-[#4cc8bb]" />
                      <span>Lịch sử tra cứu</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false);
                        onOpenOnboarding();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#233d3b] hover:bg-[#ebf3f2] dark:text-[#f3eee6] dark:hover:bg-[#263331] cursor-pointer"
                    >
                      <HelpCircle className="h-4 w-4 text-[#169e92] dark:text-[#4cc8bb]" />
                      <span>Hướng dẫn</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => go({ page: 'settings' })}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#233d3b] hover:bg-[#ebf3f2] dark:text-[#f3eee6] dark:hover:bg-[#263331] cursor-pointer"
                    >
                      <Database className="h-4 w-4 text-[#169e92] dark:text-[#4cc8bb]" />
                      <span>Nguồn dữ liệu mở</span>
                    </button>
                  </div>

                  {user && (
                    <div className="border-t border-[#e5efee] pt-1 dark:border-[#2e423f]">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountOpen(false);
                          onLogout();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-[#ef8585] dark:hover:bg-rose-950/35 cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Mở menu điều hướng"
              aria-expanded={drawerOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[11px] border border-[#d4e3e1] bg-[#f4f7f6] text-[#0f2524] transition-colors hover:border-[#169e92] dark:border-[#2e423f] dark:bg-[#1c2827] dark:text-[#f3eee6] md:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu điều hướng LexiLibre"
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="fixed inset-y-0 right-0 flex w-[84vw] max-w-[320px] flex-col border-l border-[#d4e3e1] bg-white shadow-2xl dark:border-[#2e423f] dark:bg-[#151e1d]">
            <div className="flex h-[58px] items-center justify-between border-b border-[#d4e3e1] px-4 dark:border-[#2e423f]">
              <BrandLogo compact onClick={() => go({ page: 'home' })} />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Đóng menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#3e5755] hover:bg-[#ebf3f2] dark:text-[#bac9c8] dark:hover:bg-[#263331] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.tab;
                const showBadge = item.tab === 'review' && reviewBadgeCount > 0;
                return (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={() => go(item.route)}
                    className={`flex min-h-[46px] w-full items-center justify-between rounded-xl px-3.5 text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#e3f4f2] text-[#0d7c71] dark:bg-[#173b3d] dark:text-[#4cc8bb]'
                        : 'text-[#233d3b] hover:bg-[#ebf3f2] dark:text-[#f3eee6] dark:hover:bg-[#1c2827]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-3">
                      <Icon className="h-4.5 w-4.5" />
                      <span>{item.label}</span>
                    </span>
                    {showBadge && (
                      <span className="rounded-full bg-[#2ac8bb] px-2 py-0.5 text-xs font-bold text-[#082524]">
                        {reviewBadgeCount}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="my-3 border-t border-[#d4e3e1] dark:border-[#2e423f]" />

              <button
                type="button"
                onClick={() => go({ page: 'review', sub: 'favorites' })}
                className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3.5 text-sm font-medium text-[#3e5755] hover:bg-[#ebf3f2] dark:text-[#bac9c8] dark:hover:bg-[#1c2827] cursor-pointer"
              >
                <span className="inline-flex items-center gap-3">
                  <Bookmark className="h-4 w-4 text-[#f6ad29]" />
                  <span>Từ đã lưu</span>
                </span>
                <span className="text-xs font-semibold">{favoritesCount}</span>
              </button>

              <button
                type="button"
                onClick={() => go({ page: 'review', sub: 'history' })}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-[#3e5755] hover:bg-[#ebf3f2] dark:text-[#bac9c8] dark:hover:bg-[#1c2827] cursor-pointer"
              >
                <Clock className="h-4 w-4 text-[#4cc8bb]" />
                <span>Lịch sử tra cứu</span>
              </button>

              <button
                type="button"
                onClick={() => go({ page: 'settings' })}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-[#3e5755] hover:bg-[#ebf3f2] dark:text-[#bac9c8] dark:hover:bg-[#1c2827] cursor-pointer"
              >
                <Settings className="h-4 w-4 text-[#4cc8bb]" />
                <span>Tùy chỉnh &amp; Nguồn dữ liệu</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenOnboarding();
                }}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-[#3e5755] hover:bg-[#ebf3f2] dark:text-[#bac9c8] dark:hover:bg-[#1c2827] cursor-pointer"
              >
                <HelpCircle className="h-4 w-4 text-[#4cc8bb]" />
                <span>Hướng dẫn nhanh</span>
              </button>
            </div>

            <div className="border-t border-[#d4e3e1] p-4 dark:border-[#2e423f]">
              {user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2ac8bb] text-sm font-bold text-[#082524]">
                      <User className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                        {user.username}
                      </p>
                      <p className="truncate text-xs text-[#65807e] dark:text-[#93a2a3]">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onLogout();
                    }}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-rose-300 text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-800/60 dark:text-[#ef8585] dark:hover:bg-rose-950/30 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              ) : IS_STATIC ? null : (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenAuth();
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#2ac8bb] px-4 text-sm font-bold text-[#082524] hover:bg-[#4cc8bb] cursor-pointer"
                >
                  <span>Đăng nhập đồng bộ (Tùy chọn)</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
