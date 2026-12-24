import React, { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Clock,
  Flame,
  Layers,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { GrowthPlantSvg } from './GrowthPlantSvg';
import { XP_STAGES_DEFAULT } from '../lib/constants';
import type { AppRoute } from '../lib/router';
import type { LearningOverviewResponse, LearningProgressState } from '../types/learning';
import { asset, IS_STATIC } from '../lib/env';

interface HomeDashboardViewProps {
  overview: LearningOverviewResponse | null;
  progress: LearningProgressState;
  favoritesCount: number;
  historyCount: number;
  onNavigate: (route: AppRoute) => void;
  onOpenOnboarding: () => void;
}

export const HomeDashboardView: React.FC<HomeDashboardViewProps> = ({
  overview,
  progress,
  favoritesCount,
  historyCount,
  onNavigate,
  onOpenOnboarding,
}) => {
  const [previewStage, setPreviewStage] = useState<number | null>(null);

  const stages = progress.stages && progress.stages.length === 6 ? progress.stages : XP_STAGES_DEFAULT;
  const activeStageObj = stages.find((st) => st.stage === progress.stage) || stages[0];
  const displayStageNum = previewStage ?? progress.stage;
  const displayStageObj = stages.find((st) => st.stage === displayStageNum) || activeStageObj;

  const nextStageObj = stages.find((st) => st.stage === progress.stage + 1) || null;
  const stageSpan =
    progress.next_stage_xp !== null
      ? Math.max(1, progress.next_stage_xp - progress.stage_min_xp)
      : 1;
  const pct =
    progress.next_stage_xp !== null
      ? Math.min(100, Math.max(0, Math.round(((progress.total_xp - progress.stage_min_xp) / stageSpan) * 100)))
      : 100;
  const remainingXp =
    progress.next_stage_xp !== null ? Math.max(0, progress.next_stage_xp - progress.total_xp) : 0;

  const dictCountLabel = overview?.dictionary_entries_count
    ? `${Math.floor(overview.dictionary_entries_count / 1000)}k+`
    : '235k+';
  const grammarCountLabel = overview?.grammar_lessons_count ?? 36;

  return (
    <div className="mx-auto max-w-[1340px] space-y-8 sm:space-y-10 animate-fade-slide">
      {/* 1. HERO BANNER (#092f35, rounded-[32px], 2-col 48%/52%) */}
      <section className="relative overflow-hidden rounded-[32px] border border-[#1d4c52] bg-[#092f35] shadow-xl shadow-black/20">
        <div className="grid grid-cols-1 lg:grid-cols-[48%_52%] items-stretch">
          {/* Left Content */}
          <div className="relative z-10 flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-9 lg:pr-6">
            <h1 className="font-display text-[2.15rem] sm:text-[2.85rem] lg:text-[3.25rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#f3eee6]">
              Học theo từng chặng,
              <span className="mt-1 block text-[#4cc8bb]">nhớ theo từng bài.</span>
            </h1>

            {/* 3 Vertical-Divider-Separated Live Stat Blocks */}
            <div className="mt-7 grid grid-cols-3 divide-x divide-[#245055] py-1">
              <div className="px-3 sm:px-4">
                <p className="font-display text-xl sm:text-2xl font-extrabold text-[#f3eee6]">
                  {grammarCountLabel}
                </p>
                <p className="mt-0.5 text-[11.5px] font-medium text-[#93a2a3]">
                  bài Grammar
                </p>
              </div>
              <div className="px-3 sm:px-4">
                <p className="font-display text-xl sm:text-2xl font-extrabold text-[#4cc8bb]">
                  {dictCountLabel}
                </p>
                <p className="mt-0.5 text-[11.5px] font-medium text-[#93a2a3]">
                  mục từ điển mở
                </p>
              </div>
              <div className="px-3 sm:px-4">
                <p className="font-display text-xl sm:text-2xl font-extrabold text-[#f6ad29]">
                  CEFR
                </p>
                <p className="mt-0.5 text-[11.5px] font-medium text-[#93a2a3]">
                  A1 – C2
                </p>
              </div>
            </div>

            {/* Quick Launch Action Pills */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'tools-lookup' })}
                className="inline-flex h-12 items-center gap-2 rounded-[11px] bg-[#2ac8bb] px-5 text-sm font-extrabold text-[#082524] shadow-md shadow-[#2ac8bb]/20 transition-all hover:bg-[#4cc8bb] cursor-pointer"
              >
                <span>Tra cứu từ vựng</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'roadmap', track: 'grammar' })}
                className="inline-flex h-12 items-center gap-2 rounded-[11px] border border-[#2f5f5e] bg-[#133b40]/80 px-5 text-sm font-bold text-[#f3eee6] transition-all hover:border-[#4cc8bb] hover:bg-[#173b3d] cursor-pointer"
              >
                <span>Bắt đầu Lộ trình</span>
              </button>
            </div>
          </div>

          {/* Right: Seamless /art/hero-study.jpg blended into #092f35 */}
          <div className="relative min-h-[240px] sm:min-h-[320px] lg:min-h-full overflow-hidden bg-[#092f35]">
            <img
              src={asset('art/hero-study.jpg')}
              alt="Góc học tiếng Anh cùng LexiLibre"
              className="h-full w-full object-cover object-center"
            />
            {/* Seamless edge blend into #092f35 */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#092f35] via-[#092f35]/20 to-transparent hidden lg:block"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#092f35] via-transparent to-[#092f35]/30 lg:hidden"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#092f35]/40"
            />
          </div>
        </div>
      </section>

      {/* 2. GAMIFIED GROWTH & STREAK PANEL */}
      <section
        aria-label="Tiến độ học tập & Chuỗi ngày"
        className="rounded-[32px] border border-[#d4e3e1] bg-[#e6f0ef] p-6 sm:p-8 lg:p-10 dark:border-[#244a4b] dark:bg-[#102b2d]"
      >
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1.15fr_0.85fr] items-stretch">
          {/* Left Column: Stage Heading + XP Card + Streak Card */}
          <div className="flex flex-col justify-between gap-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0d7c71] dark:text-[#4cc8bb]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Hành trình trưởng thành · {progress.total_xp} XP</span>
              </span>
              <h2 className="mt-1.5 font-display text-2xl sm:text-[2rem] font-extrabold tracking-[-0.03em] text-[#0f2524] dark:text-[#f3eee6]">
                {activeStageObj.name}
              </h2>
              <p className="mt-1.5 text-sm text-[#3e5755] dark:text-[#bac9c8]">
                Mỗi lần tra từ (+5 XP), ôn thẻ (+15 XP) hay hoàn thành bài học (+30 XP) đều cộng XP giúp cây lớn dần.
              </p>
            </div>

            {/* XP Progress Card */}
            <div className="rounded-[24px] border border-[#c3d9d6] bg-white p-5 dark:border-[#2f5f5e] dark:bg-[#173b3d] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#0f2524] dark:text-[#f3eee6]">
                  {nextStageObj
                    ? `Còn ${remainingXp} XP để đạt ${nextStageObj.name}`
                    : 'Chúc mừng! Cây học tập đã đạt mốc Kết trái tối đa.'}
                </p>
                <span className="rounded-full bg-[#e0f5f3] px-2.5 py-0.5 font-mono text-xs font-extrabold text-[#0d7c71] dark:bg-[#092f35] dark:text-[#4cc8bb]">
                  {pct}%
                </span>
              </div>

              <div className="h-3 w-full overflow-hidden rounded-full bg-[#e4f0ee] dark:bg-[#092f35]">
                <div
                  className="mint-progress-bar h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(4, pct)}%` }}
                />
              </div>

              {/* 6 Clickable Milestone Stage Pills */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {stages.map((st) => {
                  const isCurrent = st.stage === progress.stage;
                  const isReached = st.stage <= progress.stage;
                  const isPreviewed = previewStage === st.stage;
                  return (
                    <button
                      key={st.stage}
                      type="button"
                      onClick={() =>
                        setPreviewStage((prev) => (prev === st.stage ? null : st.stage))
                      }
                      title={`Nhấn để xem trước chặng 0${st.stage}: ${st.name} (${st.min_xp} XP)`}
                      className={`inline-flex items-center gap-1 rounded-[10px] border px-2.5 py-1.5 text-[11.5px] font-bold transition-all cursor-pointer ${
                        isPreviewed
                          ? 'border-[#f6ad29] bg-amber-50 text-[#9e6608] dark:border-[#f6ad29] dark:bg-[#f6ad29]/20 dark:text-[#f6ad29]'
                          : isCurrent
                            ? 'border-[#2ac8bb] bg-[#2ac8bb] text-[#082524]'
                            : isReached
                              ? 'border-teal-200 bg-teal-50/70 text-[#0d7c71] dark:border-[#2f5f5e] dark:bg-[#092f35]/80 dark:text-[#4cc8bb]'
                              : 'border-[#d4e3e1] bg-[#f4f7f6] text-[#557472] hover:border-[#169e92] dark:border-[#2e423f] dark:bg-[#1c2827]/70 dark:text-[#93a2a3] dark:hover:border-[#4cc8bb] dark:hover:text-[#f3eee6]'
                      }`}
                    >
                      <span className="font-mono text-[10.5px] opacity-80">0{st.stage}</span>
                      <span>{st.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Streak Card */}
            <div className="rounded-[24px] border border-[#c3d9d6] bg-white p-5 dark:border-[#2f5f5e] dark:bg-[#173b3d]">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-[#d98a0b] dark:bg-[#f6ad29]/15 dark:text-[#f6ad29]">
                    <Flame className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="font-display text-lg font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                      {progress.streak_days} ngày học liên tiếp
                    </p>
                    <p className="text-xs text-[#557472] dark:text-[#93a2a3]">
                      Kỷ lục: {progress.longest_streak} ngày · {progress.completed_lesson_ids.length} bài hoàn thành
                    </p>
                  </div>
                </div>

                {/* 7 Circular Day Nodes (T2..CN) */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {progress.week_activity.map((node) => (
                    <div
                      key={node.day}
                      title={`${node.day}: ${node.xp} XP${node.is_today ? ' (Hôm nay)' : ''}`}
                      className="flex flex-col items-center gap-1"
                    >
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-extrabold transition-all ${
                          node.active
                            ? 'bg-[#2ac8bb] text-[#082524] shadow-md shadow-[#2ac8bb]/35'
                            : node.is_today
                              ? 'border-2 border-dashed border-[#f6ad29] bg-amber-50/70 text-[#b47107] dark:bg-[#f6ad29]/10 dark:text-[#f6ad29]'
                              : 'border border-[#d4e3e1] bg-[#f4f7f6] text-[#65807e] dark:border-[#2e423f] dark:bg-[#092f35]/70 dark:text-[#93a2a3]'
                        }`}
                      >
                        {node.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Original Animated 6-Stage Botanical Growth SVG */}
          <GrowthPlantSvg
            stage={displayStageObj.stage}
            stageName={displayStageObj.name}
            isPreview={previewStage !== null && previewStage !== progress.stage}
            onResetPreview={() => setPreviewStage(null)}
          />
        </div>
      </section>

      {/* 3. CHỌN NỘI DUNG HỌC (3-Column Grid of rounded-[27px] cards on #173b3d) */}
      <section aria-label="Chọn nội dung học" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0d7c71] dark:text-[#4cc8bb]">
              <span className="h-2 w-2 rounded-full bg-[#2ac8bb]" />
              <span>LỘ TRÌNH HỌC MỞ</span>
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-[2rem] font-extrabold tracking-[-0.03em] text-[#0f2524] dark:text-[#f3eee6]">
              Chọn nội dung học
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'roadmap', track: 'grammar' })}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0d7c71] hover:underline dark:text-[#4cc8bb] cursor-pointer"
          >
            <span>Xem toàn bộ Lộ trình</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              img: asset('art/card-grammar.jpg'),
              title: 'Ngữ pháp theo bậc CEFR',
              desc: '36 bài học trọng tâm trải đều 6 bậc A1 đến C2. Lý thuyết cô đọng kèm công thức, lỗi thường gặp và bài tập tương tác.',
              badge: `${overview?.grammar_lessons_count ?? 36} bài học`,
              route: { page: 'roadmap', track: 'grammar' } as AppRoute,
            },
            {
              img: asset('art/card-topic-vocab.jpg'),
              title: 'Từ vựng theo chủ đề',
              desc: '12 chủ đề học thuật & IELTS thực tiễn kết nối trực tiếp kho từ điển mở: phát âm UK/US, ví dụ song ngữ, thẻ từ và nghe viết.',
              badge: `${overview?.topic_vocab_count ?? 12} chủ đề · ${overview?.topic_vocab_words_count ?? 432} từ`,
              route: { page: 'roadmap', track: 'topics' } as AppRoute,
            },
            {
              img: asset('art/card-cefr-vocab.jpg'),
              title: 'Từ vựng theo bậc CEFR',
              desc: `${(overview?.cefr_vocab_words_count ?? 9513).toLocaleString('vi-VN')}+ mục từ chuẩn CEFR A1–C2 chia thành từng bài 12 từ dễ học, mở khóa toàn bộ không giới hạn.`,
              badge: 'A1 – C2 · Mở toàn bộ',
              route: { page: 'roadmap', track: 'cefr' } as AppRoute,
            },
          ].map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() => onNavigate(card.route)}
              className="group flex flex-col rounded-[27px] border border-[#d4e3e1] bg-white p-4 sm:p-5 text-left transition-all duration-200 hover:-translate-y-1 hover:border-[#169e92] hover:shadow-xl hover:shadow-black/15 dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:hover:border-[#4cc8bb] cursor-pointer"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-[20px] bg-[#e5f1f0] dark:bg-[#1f3a3b]">
                <img
                  src={card.img}
                  alt={card.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-[#092f35]/85 px-3 py-1 text-[11px] font-bold text-[#4cc8bb] backdrop-blur-xs">
                  {card.badge}
                </span>
              </div>

              <div className="mt-4 flex flex-1 flex-col justify-between">
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#0f2524] group-hover:text-[#0d7c71] dark:text-[#f3eee6] dark:group-hover:text-[#4cc8bb]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-[13.5px] leading-relaxed text-[#557472] dark:text-[#bac9c8]">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#e5efee] pt-3.5 dark:border-[#2f5f5e]/70">
                  <span className="text-xs font-bold text-[#0d7c71] dark:text-[#4cc8bb]">
                    Khám phá ngay
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e3f4f2] text-[#0d7c71] transition-all group-hover:translate-x-1 group-hover:bg-[#2ac8bb] group-hover:text-[#082524] dark:bg-[#092f35] dark:text-[#4cc8bb] dark:group-hover:bg-[#2ac8bb] dark:group-hover:text-[#082524]">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. CÔNG CỤ SHOWCASE GRID */}
      <section aria-label="Công cụ học tập không giới hạn" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0d7c71] dark:text-[#4cc8bb]">
              <span className="h-2 w-2 rounded-full bg-[#f6ad29]" />
              <span>HỆ SINH THÁI CÔNG CỤ</span>
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-[2rem] font-extrabold tracking-[-0.03em] text-[#0f2524] dark:text-[#f3eee6]">
              Công cụ không giới hạn
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'tools-hub' })}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0d7c71] hover:underline dark:text-[#4cc8bb] cursor-pointer"
          >
            <span>Tất cả công cụ</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: 'Tra cứu từ vựng',
              pill: 'Không giới hạn vĩnh viễn',
              desc: 'Từ điển Anh–Việt, Anh–Anh, Việt–Anh cục bộ <15ms kèm IPA UK/US, ví dụ song ngữ & collocations.',
              icon: Search,
              route: { page: 'tools-lookup' } as AppRoute,
            },
            {
              title: 'Bảng IPA tiếng Anh',
              pill: '44 âm chuẩn quốc tế',
              desc: '12 nguyên âm đơn, 8 nguyên âm đôi, 24 phụ âm kèm vị trí lưỡi, khẩu hình môi và 176 từ mẫu có loa.',
              icon: Volume2,
              route: { page: 'tools-ipa' } as AppRoute,
            },
            {
              title: 'Bộ thẻ ôn tập SRS',
              pill: 'Flashcard + Nhập hàng loạt',
              desc: 'Tạo bộ thẻ từ danh sách dán nhanh (tự điền IPA & nghĩa từ từ điển) và ôn lặp lại ngắt quãng SM-2.',
              icon: Layers,
              route: { page: 'review', sub: 'decks' } as AppRoute,
            },
            {
              title: 'Từ đã lưu & Xuất Excel',
              pill: favoritesCount > 0 ? `${favoritesCount} từ đã lưu` : 'Chủ đề & CSV/JSON',
              desc: 'Gắn nhãn chủ đề, viết ghi chú cá nhân và xuất CSV UTF-8 BOM mở trực tiếp trên Excel không lỗi dấu.',
              icon: Bookmark,
              route: { page: 'review', sub: 'favorites' } as AppRoute,
            },
            {
              title: 'Lịch sử tra cứu',
              pill: historyCount > 0 ? `${historyCount} mục đã lưu` : IS_STATIC ? 'Lưu trên trình duyệt' : 'Lưu bền vững & đồng bộ',
              desc: IS_STATIC
                ? 'Ghi nhớ tự động mọi lần tra cứu ngay trên trình duyệt này.'
                : 'Ghi nhớ tự động mọi lần tra cứu trên trình duyệt và đồng bộ an toàn khi bạn đăng nhập tài khoản.',
              icon: Clock,
              route: { page: 'review', sub: 'history' } as AppRoute,
            },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.title}
                type="button"
                onClick={() => onNavigate(tool.route)}
                className="group flex flex-col justify-between rounded-[24px] border border-[#d4e3e1] bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#169e92] dark:border-[#2e423f] dark:bg-[#1c2827] dark:hover:border-[#4cc8bb] cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-[13px] bg-[#2ac8bb] text-[#082524] shadow-sm">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-[#0d7c71] dark:border-[#2f5f5e] dark:bg-[#173b3d] dark:text-[#4cc8bb]">
                      {tool.pill}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-extrabold text-[#0f2524] group-hover:text-[#0d7c71] dark:text-[#f3eee6] dark:group-hover:text-[#4cc8bb]">
                    {tool.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#557472] dark:text-[#bac9c8]">
                    {tool.desc}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-end">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0d7c71] dark:text-[#4cc8bb]">
                    <span>Mở công cụ</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. ROUNDED FOOTER BANNER (#082e34, rounded-[32px]) */}
      <footer className="rounded-[32px] border border-[#1d4c52] bg-[#082e34] p-7 sm:p-10 text-[#f3eee6]">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_0.8fr] items-center">
          <div className="space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight tracking-[-0.03em] text-[#f3eee6]">
              Bắt đầu hành trình tiếng Anh không giới hạn cùng LexiLibre
            </h2>
            <p className="max-w-xl text-sm text-[#bac9c8]">
              Mở khóa trọn vẹn từ điển 235.601 mục từ, 36 bài ngữ pháp CEFR, 12 chủ đề học thuật, bảng 44 âm IPA và thẻ ôn tập SRS — hoàn toàn miễn phí.
            </p>
            <div>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'tools-lookup' })}
                className="inline-flex h-12 items-center gap-2 rounded-[11px] bg-[#2ac8bb] px-6 text-sm font-extrabold text-[#082524] transition-colors hover:bg-[#4cc8bb] cursor-pointer"
              >
                <span>Tra từ ngay</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col items-start lg:items-end justify-between gap-4 border-t border-[#1e4a50] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <BrandLogo forceDark onClick={() => onNavigate({ page: 'home' })} />

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-[#bac9c8]">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'settings' })}
                className="hover:text-[#4cc8bb] cursor-pointer"
              >
                Nguồn dữ liệu &amp; Giấy phép mở
              </button>
              <button
                type="button"
                onClick={onOpenOnboarding}
                className="hover:text-[#4cc8bb] cursor-pointer"
              >
                Hướng dẫn
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'settings' })}
                className="hover:text-[#4cc8bb] cursor-pointer"
              >
                Tùy chỉnh
              </button>
            </div>

            <p className="text-[11.5px] leading-relaxed text-[#93a2a3] lg:text-right">
              Dữ liệu mở: FVDP · OEWN 2026+ · ipa-dict · CEFR-J · Tatoeba
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
