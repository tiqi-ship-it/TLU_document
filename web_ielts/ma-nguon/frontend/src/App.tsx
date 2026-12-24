import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Database,
  HelpCircle,
  Infinity as InfinityIcon,
  Sparkles,
} from 'lucide-react';
import { Header } from './components/Header';
import { HomeDashboardView } from './components/HomeDashboardView';
import { RoadmapView } from './components/RoadmapView';
import { SiteFooter } from './components/SiteFooter';
import { ReviewView } from './components/ReviewView';
import { ResourcesView } from './components/ResourcesView';
import { ToolsHubView } from './components/ToolsHubView';
import { IpaChartView } from './components/IpaChartView';
import { SearchConsole } from './components/SearchConsole';
import { LookupResultView } from './components/LookupResultView';
import { SettingsView } from './components/SettingsView';
import { AuthModal } from './components/AuthModal';
import { OnboardingModal } from './components/OnboardingModal';
import { ToastContainer } from './components/ToastContainer';
import {
  ApiError,
  authLogoutApi,
  authMeApi,
  addCardsToDeckApi,
  createDeckApi,
  createTopicApi,
  deleteDeckApi,
  deleteFavoriteApi,
  deleteHistoryApi,
  deleteTopicApi,
  fetchCollocationsApi,
  fetchDecksApi,
  fetchFavoritesApi,
  fetchFeaturedApi,
  fetchHealthApi,
  fetchHistoryApi,
  fetchLearningOverviewApi,
  fetchLearningProgressApi,
  lookupWordApi,
  recordLearningXpApi,
  reviewCardApi,
  saveFavoriteApi,
  syncGuestApi,
  updateFavoriteApi,
} from './lib/api';
import { DEFAULT_QUICK_TRY, TOPIC_COLORS } from './lib/constants';
import {
  buildRouteUrl,
  parseLocation,
  routeToNavTab,
  type AppRoute,
} from './lib/router';
import {
  applyClientSm2Review,
  computeTopicCounts,
  extractSnapshotFromLookup,
  loadGuestDecks,
  loadGuestFavorites,
  loadGuestHistory,
  loadGuestProgress,
  loadGuestTopics,
  loadSettings,
  markOnboardingSeen,
  recordGuestXp,
  saveGuestDecks,
  saveGuestFavorites,
  saveGuestHistory,
  saveGuestTopics,
  saveSettings,
} from './lib/storage';
import type {
  AppSettings,
  FavoriteItem,
  FeaturedResponse,
  HealthResponse,
  HistoryItem,
  LanguagePair,
  LookupResult,
  ToastMessage,
  TopicItem,
  UserProfile,
} from './types/dictionary';
import type {
  EnrichedDeckItem,
  FlashcardCardItem,
  FlashcardDeckItem,
  LearningOverviewResponse,
  LearningProgressState,
  LearningWordCard,
  SrsRating,
} from './types/learning';
import { IS_STATIC } from './lib/env';

export function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [route, setRoute] = useState<AppRoute>(() => parseLocation());

  const [query, setQuery] = useState<string>(() => {
    const initial = parseLocation();
    return initial.page === 'tools-lookup' && initial.q ? initial.q : '';
  });
  const [languagePair, setLanguagePair] = useState<LanguagePair>(() => {
    const initial = parseLocation();
    return (
      (initial.page === 'tools-lookup' && initial.lang) || loadSettings().defaultLang
    );
  });

  // Lookup State
  const [lookupResult, setLookupResult] = useState<LookupResult | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [focusTrigger, setFocusTrigger] = useState(0);
  const lookupAbortRef = useRef<AbortController | null>(null);
  const collocAbortRef = useRef<AbortController | null>(null);
  const lookupSeqRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      lookupAbortRef.current?.abort();
      collocAbortRef.current?.abort();
    };
  }, []);

  // Platform Overview, Health & Discovery
  const [overview, setOverview] = useState<LearningOverviewResponse | null>(null);
  const [featured, setFeatured] = useState<FeaturedResponse | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);

  // Auth & Personal Data (Guest localStorage vs Signed-In Server API)
  const [user, setUser] = useState<UserProfile | null>(null);
  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => loadGuestFavorites());
  const [topics, setTopics] = useState<TopicItem[]>(() =>
    computeTopicCounts(loadGuestTopics(), loadGuestFavorites())
  );
  const [history, setHistory] = useState<HistoryItem[]>(() => loadGuestHistory());
  const [progress, setProgress] = useState<LearningProgressState>(() => loadGuestProgress());
  const [decks, setDecks] = useState<FlashcardDeckItem[]>(() => loadGuestDecks());

  // Modals & Toasts
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((type: ToastMessage['type'], text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Apply Dark-Teal / Light Theme & Reading Font Size to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-font-size', settings.fontSize);
    saveSettings(settings);
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  // Clean SPA Navigation helper (history.pushState, ZERO reloads)
  const navigateTo = useCallback(
    (nextRoute: AppRoute, options?: { replace?: boolean; scrollTop?: boolean }) => {
      setRoute(nextRoute);
      const nextUrl = buildRouteUrl(nextRoute);
      if (options?.replace) {
        window.history.replaceState(nextRoute, '', nextUrl);
      } else {
        window.history.pushState(nextRoute, '', nextUrl);
      }
      if (nextRoute.page === 'tools-lookup' && !nextRoute.q) {
        setFocusTrigger((n) => n + 1);
      }
      if (options?.scrollTop !== false) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  // Refresh server personal state when signed in
  const refreshServerUserData = useCallback(async () => {
    try {
      const [favRes, histRes, progRes, deckRes] = await Promise.all([
        fetchFavoritesApi({ limit: 500 }),
        fetchHistoryApi({ limit: 150 }),
        fetchLearningProgressApi(),
        fetchDecksApi(true),
      ]);
      setFavorites(favRes.items || []);
      setTopics(favRes.topics || []);
      setHistory(histRes.items || []);
      if (progRes && progRes.authenticated) {
        setProgress(progRes);
      }
      if (deckRes && deckRes.authenticated) {
        setDecks(deckRes.decks || []);
      }
    } catch {
      // ignore transient network error
    }
  }, []);

  // Initial bootstrap: Auth check, Overview, Health, Featured
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [meRes, overviewRes, healthRes, featRes] = await Promise.allSettled([
          authMeApi(),
          fetchLearningOverviewApi(),
          fetchHealthApi(),
          fetchFeaturedApi(),
        ]);

        if (!active) return;

        if (overviewRes.status === 'fulfilled') setOverview(overviewRes.value);
        if (healthRes.status === 'fulfilled') setHealth(healthRes.value);
        if (featRes.status === 'fulfilled') setFeatured(featRes.value);

        if (meRes.status === 'fulfilled' && meRes.value.authenticated && meRes.value.user) {
          setUser(meRes.value.user);
          await refreshServerUserData();
        }
      } catch {
        // offline resilience
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshServerUserData]);

  // Unified XP Awarding Helper (Server when signed in + Guest localStorage otherwise)
  const awardXp = useCallback(
    async (payload: {
      event_type:
        | 'lookup'
        | 'flashcard_review'
        | 'lesson_complete'
        | 'quiz_complete'
        | 'dictation_complete'
        | 'custom';
      xp_delta?: number;
      lesson_id?: string;
      module_type?: string;
      score?: number;
      total_questions?: number;
    }) => {
      if (user) {
        try {
          const res = await recordLearningXpApi(payload);
          if (res && typeof res.total_xp === 'number') {
            setProgress(res);
          }
          return;
        } catch {
          // fallback silently
        }
      }
      const { progress: nextProg } = recordGuestXp(payload);
      setProgress(nextProg);
    },
    [user]
  );

  // Record Guest History locally
  const recordGuestHistory = useCallback((res: LookupResult) => {
    const snap = res.found ? extractSnapshotFromLookup(res) : null;
    const norm = (res.headword_norm || res.query).toLowerCase().trim();
    const nowIso = new Date().toISOString();

    setHistory((prev) => {
      const existing = prev.find(
        (h) => h.headword_norm === norm && h.language_pair === res.language_pair
      );
      const nextItem: HistoryItem = {
        id: existing ? existing.id : `gh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        query: res.found ? res.headword : res.query,
        headword_norm: norm,
        language_pair: res.language_pair,
        found: res.found,
        lookup_count: (existing?.lookup_count ?? 0) + 1,
        last_searched_at: nowIso,
        is_favorite: existing?.is_favorite ?? false,
        ipa_preview: snap?.ipa_snapshot ?? existing?.ipa_preview ?? null,
        pos_preview: snap?.pos_snapshot ?? existing?.pos_preview ?? null,
        meaning_preview: snap?.meaning_snapshot ?? existing?.meaning_preview ?? null,
        cefr_preview: snap?.cefr_snapshot ?? existing?.cefr_preview ?? null,
      };
      const updated = [
        nextItem,
        ...prev.filter(
          (h) => !(h.headword_norm === norm && h.language_pair === res.language_pair)
        ),
      ].slice(0, 200);
      saveGuestHistory(updated);
      return updated;
    });
  }, []);

  // Core Unlimited Dictionary Lookup Function (enrich=false <15ms + async collocations + +5 XP!)
  const performLookup = useCallback(
    async (
      rawWord: string,
      targetLang?: LanguagePair,
      options?: { pushHistory?: boolean; replaceHistory?: boolean }
    ) => {
      const cleaned = rawWord.trim();
      if (!cleaned) return;

      const lang = targetLang || languagePair;
      const shouldPushUrl = options?.pushHistory !== false;

      setQuery(cleaned);
      setLanguagePair(lang);
      setLookupError(null);

      const nextRoute: AppRoute = { page: 'tools-lookup', q: cleaned, lang };
      setRoute(nextRoute);

      if (shouldPushUrl) {
        const nextUrl = buildRouteUrl(nextRoute);
        if (options?.replaceHistory) {
          window.history.replaceState(nextRoute, '', nextUrl);
        } else {
          window.history.pushState(nextRoute, '', nextUrl);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      lookupAbortRef.current?.abort();
      collocAbortRef.current?.abort();
      const controller = new AbortController();
      lookupAbortRef.current = controller;
      const requestSeq = ++lookupSeqRef.current;

      setLookupLoading(true);
      const skeletonTimer = window.setTimeout(() => setShowSkeleton(true), 140);

      try {
        const res = await lookupWordApi(cleaned, lang, false, controller.signal);
        if (controller.signal.aborted || lookupSeqRef.current !== requestSeq) return;

        setLookupResult(res);
        document.title = res.found
          ? `${res.headword} — LexiLibre Từ điển Mở Không Giới Hạn`
          : `Tìm "${cleaned}" — LexiLibre`;

        // Award +5 XP for every successful dictionary lookup
        if (res.found) {
          awardXp({ event_type: 'lookup', module_type: 'dictionary' }).catch(() => {});
        }

        // Async non-blocking collocation hydration when empty
        if (
          res.found &&
          res.language_pair !== 'vi-en' &&
          (!res.sections.collocations || res.sections.collocations.length === 0)
        ) {
          const collocController = new AbortController();
          collocAbortRef.current = collocController;
          fetchCollocationsApi(res.headword, 15, collocController.signal)
            .then((cRes) => {
              if (
                collocController.signal.aborted ||
                lookupSeqRef.current !== requestSeq ||
                !cRes.collocations ||
                cRes.collocations.length === 0
              ) {
                return;
              }
              setLookupResult((prev) => {
                if (
                  !prev ||
                  prev.headword_norm !== res.headword_norm ||
                  prev.language_pair !== res.language_pair
                ) {
                  return prev;
                }
                return {
                  ...prev,
                  sections: {
                    ...prev.sections,
                    collocations: cRes.collocations,
                  },
                };
              });
            })
            .catch(() => {});
        }

        if (user) {
          fetchHistoryApi({ limit: 150 })
            .then((h) => setHistory(h.items || []))
            .catch(() => {});
        } else {
          recordGuestHistory(res);
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        if (err instanceof ApiError) {
          setLookupError(err.detail);
        } else {
          setLookupError(
            IS_STATIC
              ? 'Chưa tải được dữ liệu từ điển. Kiểm tra mạng rồi thử lại nhé.'
              : 'Không thể kết nối tới máy chủ từ điển LexiLibre. Hãy kiểm tra backend đang chạy.'
          );
        }
      } finally {
        window.clearTimeout(skeletonTimer);
        if (!controller.signal.aborted) {
          setLookupLoading(false);
          setShowSkeleton(false);
        }
      }
    },
    [awardXp, languagePair, recordGuestHistory, user]
  );

  // Handle initial URL (?q=run&lang=en-vi backward compatibility OR /cong-cu/tra-cuu-tu-vung?q=...)
  const initialTriggeredRef = useRef(false);
  useEffect(() => {
    if (initialTriggeredRef.current) return;
    initialTriggeredRef.current = true;
    const parsed = parseLocation();
    if (parsed.page === 'tools-lookup' && parsed.q) {
      const wasLegacyRoot = !IS_STATIC && window.location.pathname === '/';
      performLookup(parsed.q, parsed.lang || settings.defaultLang, {
        pushHistory: wasLegacyRoot,
        replaceHistory: wasLegacyRoot,
      });
    }
  }, [performLookup, settings.defaultLang]);

  // Handle browser Back / Forward cleanly
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseLocation();
      setRoute(parsed);
      if (parsed.page === 'tools-lookup') {
        if (parsed.q) {
          performLookup(parsed.q, parsed.lang || settings.defaultLang, {
            pushHistory: false,
          });
        } else {
          setLookupResult(null);
          setQuery('');
        }
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [performLookup, settings.defaultLang]);

  // Update document title on route transitions
  useEffect(() => {
    if (route.page === 'home') {
      document.title = 'LexiLibre — Học tiếng Anh & Từ điển Mở Không Giới Hạn Vĩnh Viễn';
    } else if (route.page === 'roadmap') {
      document.title = 'Lộ trình học CEFR — LexiLibre';
    } else if (route.page === 'review') {
      document.title = 'Ôn tập SRS & Từ đã lưu — LexiLibre';
    } else if (route.page === 'resources') {
      document.title = 'Học liệu tiếng Anh — LexiLibre';
    } else if (route.page === 'tools-hub') {
      document.title = 'Công cụ học tiếng Anh — LexiLibre';
    } else if (route.page === 'tools-ipa') {
      document.title = 'Bảng 44 âm IPA tiếng Anh — LexiLibre';
    } else if (route.page === 'settings') {
      document.title = 'Tùy chỉnh & Nguồn dữ liệu mở — LexiLibre';
    }
  }, [route.page]);

  // -------------------------------------------------------------------------
  // Favorites & Topics Unified Actions
  // -------------------------------------------------------------------------

  const favoriteWordSet = useMemo(() => {
    const set = new Set<string>();
    for (const f of favorites) {
      set.add(`${f.headword_norm.toLowerCase()}::${f.language_pair}`);
    }
    return set;
  }, [favorites]);

  const currentSavedFavorite = useMemo(() => {
    if (!lookupResult || !lookupResult.found) return null;
    const norm = lookupResult.headword_norm.toLowerCase();
    return (
      favorites.find(
        (f) =>
          f.headword_norm.toLowerCase() === norm &&
          f.language_pair === lookupResult.language_pair
      ) ?? null
    );
  }, [favorites, lookupResult]);

  const handleSaveFavorite = useCallback(
    async (res: LookupResult, selectedTopics: string[]) => {
      const snap = extractSnapshotFromLookup(res);

      if (user) {
        try {
          await saveFavoriteApi({
            word: res.headword,
            language_pair: res.language_pair,
            topics: selectedTopics,
            ...snap,
          });
          await refreshServerUserData();
          pushToast('success', `Đã lưu "${res.headword}" vào Ôn tập / Từ đã lưu`);
        } catch (err) {
          pushToast('error', err instanceof ApiError ? err.detail : 'Không thể lưu từ.');
        }
        return;
      }

      const nowIso = new Date().toISOString();
      const norm = res.headword_norm.toLowerCase();
      setFavorites((prev) => {
        const existing = prev.find(
          (f) => f.headword_norm.toLowerCase() === norm && f.language_pair === res.language_pair
        );
        const mappedTopics = topics.filter((t) => selectedTopics.includes(t.name));
        const item: FavoriteItem = {
          id: existing ? existing.id : `gf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          headword: res.headword,
          word: res.headword,
          headword_norm: norm,
          language_pair: res.language_pair,
          pos_snapshot: snap.pos_snapshot,
          ipa_snapshot: snap.ipa_snapshot,
          meaning_snapshot: snap.meaning_snapshot,
          cefr_snapshot: snap.cefr_snapshot,
          personal_note: existing?.personal_note || '',
          topics: mappedTopics,
          topic_names: selectedTopics,
          created_at: existing?.created_at || nowIso,
          updated_at: nowIso,
        };
        const updated = existing
          ? prev.map((f) => (f.id === existing.id ? item : f))
          : [item, ...prev];
        saveGuestFavorites(updated);
        setTopics((prevTopics) => computeTopicCounts(prevTopics, updated));
        return updated;
      });
      pushToast('success', `Đã lưu "${res.headword}" vào Ôn tập / Từ đã lưu`);
    },
    [pushToast, refreshServerUserData, topics, user]
  );

  // Save a LearningWordCard directly from Roadmap / Flashcards
  const handleSaveLearningWord = useCallback(
    async (card: LearningWordCard) => {
      const norm = card.headword_norm.toLowerCase();
      const existing = favorites.find(
        (f) => f.headword_norm.toLowerCase() === norm && f.language_pair === 'en-vi'
      );
      if (existing) {
        pushToast('info', `"${card.headword}" đã có trong Từ đã lưu.`);
        return;
      }

      if (user) {
        try {
          await saveFavoriteApi({
            word: card.headword,
            language_pair: 'en-vi',
            pos_snapshot: card.pos,
            ipa_snapshot: card.ipa_us || card.ipa_uk,
            meaning_snapshot: card.meaning_vi || card.definition_en,
            cefr_snapshot: card.cefr,
          });
          await refreshServerUserData();
          pushToast('success', `Đã lưu "${card.headword}" vào Ôn tập`);
        } catch {
          pushToast('error', 'Không thể lưu từ.');
        }
        return;
      }

      const nowIso = new Date().toISOString();
      const created: FavoriteItem = {
        id: `gf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        headword: card.headword,
        word: card.headword,
        headword_norm: norm,
        language_pair: 'en-vi',
        pos_snapshot: card.pos,
        ipa_snapshot: card.ipa_us || card.ipa_uk,
        meaning_snapshot: card.meaning_vi || card.definition_en,
        cefr_snapshot: card.cefr,
        personal_note: '',
        topics: [],
        topic_names: [],
        created_at: nowIso,
        updated_at: nowIso,
      };
      setFavorites((prev) => {
        const updated = [created, ...prev];
        saveGuestFavorites(updated);
        return updated;
      });
      pushToast('success', `Đã lưu "${card.headword}" vào Ôn tập`);
    },
    [favorites, pushToast, refreshServerUserData, user]
  );

  const handleUpdateFavorite = useCallback(
    async (id: number | string, updates: { topics?: string[]; personal_note?: string }) => {
      if (user) {
        try {
          await updateFavoriteApi(id, updates);
          await refreshServerUserData();
          pushToast('success', 'Đã cập nhật mục từ đã lưu');
        } catch (err) {
          pushToast('error', err instanceof ApiError ? err.detail : 'Không thể cập nhật.');
        }
        return;
      }

      setFavorites((prev) => {
        const updated = prev.map((item) => {
          if (item.id !== id) return item;
          const nextTopicNames = updates.topics ?? item.topic_names;
          return {
            ...item,
            topic_names: nextTopicNames,
            topics: topics.filter((t) => nextTopicNames.includes(t.name)),
            personal_note:
              updates.personal_note !== undefined ? updates.personal_note : item.personal_note,
            updated_at: new Date().toISOString(),
          };
        });
        saveGuestFavorites(updated);
        setTopics((prevTopics) => computeTopicCounts(prevTopics, updated));
        return updated;
      });
      pushToast('success', 'Đã cập nhật mục từ đã lưu');
    },
    [pushToast, refreshServerUserData, topics, user]
  );

  const handleRemoveFavorite = useCallback(
    async (id: number | string) => {
      if (user) {
        try {
          await deleteFavoriteApi(id);
          await refreshServerUserData();
          pushToast('info', 'Đã xóa khỏi Từ đã lưu');
        } catch (err) {
          pushToast('error', err instanceof ApiError ? err.detail : 'Không thể xóa.');
        }
        return;
      }

      setFavorites((prev) => {
        const updated = prev.filter((item) => item.id !== id);
        saveGuestFavorites(updated);
        setTopics((prevTopics) => computeTopicCounts(prevTopics, updated));
        return updated;
      });
      pushToast('info', 'Đã xóa khỏi Từ đã lưu');
    },
    [pushToast, refreshServerUserData, user]
  );

  const handleCreateTopic = useCallback(
    async (name: string, color?: string): Promise<TopicItem | null> => {
      const cleaned = name.trim();
      if (!cleaned) return null;
      const chosenColor = color || TOPIC_COLORS[topics.length % TOPIC_COLORS.length];

      if (user) {
        try {
          const created = await createTopicApi({ name: cleaned, color: chosenColor });
          await refreshServerUserData();
          pushToast('success', `Đã tạo chủ đề "${created.name}"`);
          return created;
        } catch (err) {
          pushToast('error', err instanceof ApiError ? err.detail : 'Không thể tạo chủ đề.');
          return null;
        }
      }

      const dup = topics.find((t) => t.name.toLowerCase() === cleaned.toLowerCase());
      if (dup) {
        pushToast('info', `Chủ đề "${dup.name}" đã tồn tại`);
        return dup;
      }

      const created: TopicItem = {
        id: `gt-${Date.now()}`,
        name: cleaned,
        color: chosenColor,
        count: 0,
        created_at: new Date().toISOString(),
      };
      const updated = [...topics, created];
      setTopics(updated);
      saveGuestTopics(updated);
      pushToast('success', `Đã tạo chủ đề "${cleaned}"`);
      return created;
    },
    [pushToast, refreshServerUserData, topics, user]
  );

  const handleDeleteTopic = useCallback(
    async (topicId: number | string) => {
      if (user) {
        try {
          await deleteTopicApi(topicId);
          await refreshServerUserData();
          pushToast('info', 'Đã xóa chủ đề');
        } catch (err) {
          pushToast('error', err instanceof ApiError ? err.detail : 'Không thể xóa chủ đề.');
        }
        return;
      }

      const target = topics.find((t) => t.id === topicId);
      const nextTopics = topics.filter((t) => t.id !== topicId);
      setTopics(nextTopics);
      saveGuestTopics(nextTopics);

      if (target) {
        setFavorites((prev) => {
          const updated = prev.map((f) => ({
            ...f,
            topic_names: f.topic_names.filter((n) => n !== target.name),
            topics: f.topics.filter((t) => t.name !== target.name),
          }));
          saveGuestFavorites(updated);
          return updated;
        });
      }
      pushToast('info', 'Đã xóa chủ đề');
    },
    [pushToast, refreshServerUserData, topics, user]
  );

  // -------------------------------------------------------------------------
  // History Actions
  // -------------------------------------------------------------------------

  const handleToggleFavoriteFromHistory = useCallback(
    async (item: HistoryItem) => {
      const existing = favorites.find(
        (f) =>
          f.headword_norm.toLowerCase() === item.headword_norm.toLowerCase() &&
          f.language_pair === item.language_pair
      );
      if (existing) {
        await handleRemoveFavorite(existing.id);
        return;
      }

      if (user) {
        try {
          await saveFavoriteApi({
            word: item.query,
            language_pair: item.language_pair,
            pos_snapshot: item.pos_preview,
            ipa_snapshot: item.ipa_preview,
            meaning_snapshot: item.meaning_preview,
            cefr_snapshot: item.cefr_preview,
          });
          await refreshServerUserData();
          pushToast('success', `Đã lưu "${item.query}" vào Từ đã lưu`);
        } catch {
          pushToast('error', 'Không thể lưu từ từ lịch sử.');
        }
        return;
      }

      const nowIso = new Date().toISOString();
      const created: FavoriteItem = {
        id: `gf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        headword: item.query,
        word: item.query,
        headword_norm: item.headword_norm,
        language_pair: item.language_pair,
        pos_snapshot: item.pos_preview,
        ipa_snapshot: item.ipa_preview,
        meaning_snapshot: item.meaning_preview,
        cefr_snapshot: item.cefr_preview,
        personal_note: '',
        topics: [],
        topic_names: [],
        created_at: nowIso,
        updated_at: nowIso,
      };
      setFavorites((prev) => {
        const updated = [created, ...prev];
        saveGuestFavorites(updated);
        return updated;
      });
      pushToast('success', `Đã lưu "${item.query}" vào Từ đã lưu`);
    },
    [favorites, handleRemoveFavorite, pushToast, refreshServerUserData, user]
  );

  const handleDeleteHistoryOne = useCallback(
    async (id: number | string) => {
      if (user) {
        try {
          await deleteHistoryApi({ id });
          await refreshServerUserData();
          pushToast('info', 'Đã xóa mục lịch sử');
        } catch {
          pushToast('error', 'Không thể xóa mục lịch sử.');
        }
        return;
      }
      setHistory((prev) => {
        const updated = prev.filter((h) => h.id !== id);
        saveGuestHistory(updated);
        return updated;
      });
    },
    [pushToast, refreshServerUserData, user]
  );

  const handleDeleteHistorySelected = useCallback(
    async (ids: Array<number | string>) => {
      if (ids.length === 0) return;
      if (user) {
        try {
          await deleteHistoryApi({ ids });
          await refreshServerUserData();
          pushToast('info', `Đã xóa ${ids.length} mục lịch sử`);
        } catch {
          pushToast('error', 'Không thể xóa các mục đã chọn.');
        }
        return;
      }
      const idSet = new Set(ids);
      setHistory((prev) => {
        const updated = prev.filter((h) => !idSet.has(h.id));
        saveGuestHistory(updated);
        return updated;
      });
      pushToast('info', `Đã xóa ${ids.length} mục lịch sử`);
    },
    [pushToast, refreshServerUserData, user]
  );

  const handleClearHistoryAll = useCallback(async () => {
    if (user) {
      try {
        await deleteHistoryApi();
        await refreshServerUserData();
        pushToast('info', 'Đã xóa toàn bộ lịch sử tra cứu');
      } catch {
        pushToast('error', 'Không thể xóa lịch sử.');
      }
      return;
    }
    setHistory([]);
    saveGuestHistory([]);
    pushToast('info', 'Đã xóa toàn bộ lịch sử tra cứu');
  }, [pushToast, refreshServerUserData, user]);

  // -------------------------------------------------------------------------
  // Flashcard Decks & SM-2 Review Actions (Guest localStorage + Signed-In API)
  // -------------------------------------------------------------------------

  const handleCreateDeck = useCallback(
    async (payload: {
      title: string;
      description: string;
      color: string;
      cards: EnrichedDeckItem[];
    }) => {
      if (user) {
        const cards = payload.cards.map((c) => ({
          headword: c.headword,
          pos: c.pos,
          cefr: c.cefr,
          ipa_uk: c.ipa_uk,
          ipa_us: c.ipa_us,
          meaning_vi: c.meaning_vi,
          definition_en: c.definition_en,
          example_en: c.example_en,
          example_vi: c.example_vi,
        }));
        const deck = await createDeckApi({
          title: payload.title,
          description: payload.description,
          color: payload.color,
          cards: cards.slice(0, 100),
        });
        // The API takes 100 cards per request
        for (let i = 100; i < cards.length; i += 100) {
          await addCardsToDeckApi(deck.id, cards.slice(i, i + 100));
        }
        await refreshServerUserData();
        pushToast('success', `Đã tạo bộ thẻ "${payload.title}" (${payload.cards.length} thẻ)!`);
        return;
      }

      const nowIso = new Date().toISOString();
      const deckId = `gd-${Date.now()}`;
      const cards: FlashcardCardItem[] = payload.cards.map((c, i) => ({
        id: `gc-${Date.now()}-${i}`,
        deck_id: deckId,
        headword: c.headword,
        headword_norm: c.headword_norm,
        pos: c.pos,
        cefr: c.cefr,
        ipa_uk: c.ipa_uk,
        ipa_us: c.ipa_us,
        meaning_vi: c.meaning_vi,
        definition_en: c.definition_en,
        example_en: c.example_en,
        example_vi: c.example_vi,
        note: '',
        ease_factor: 2.5,
        interval_days: 0,
        repetitions: 0,
        lapses: 0,
        next_review_at: nowIso,
        last_reviewed_at: null,
        is_due: true,
        mastered: false,
        created_at: nowIso,
      }));
      const newDeck: FlashcardDeckItem = {
        id: deckId,
        title: payload.title,
        description: payload.description,
        category: 'custom',
        level: null,
        color: payload.color,
        card_count: cards.length,
        due_count: cards.length,
        mastered_count: 0,
        created_at: nowIso,
        updated_at: nowIso,
        cards,
      };
      setDecks((prev) => {
        const updated = [newDeck, ...prev];
        saveGuestDecks(updated);
        return updated;
      });
      pushToast('success', `Đã tạo bộ thẻ "${payload.title}" (${cards.length} thẻ)!`);
    },
    [pushToast, refreshServerUserData, user]
  );

  const handleDeleteDeck = useCallback(
    async (deckId: number | string) => {
      if (user && typeof deckId === 'number') {
        try {
          await deleteDeckApi(deckId);
          await refreshServerUserData();
          pushToast('info', 'Đã xóa bộ thẻ');
        } catch {
          pushToast('error', 'Không thể xóa bộ thẻ.');
        }
        return;
      }

      setDecks((prev) => {
        const updated = prev.filter((d) => d.id !== deckId);
        saveGuestDecks(updated);
        return updated;
      });
      pushToast('info', 'Đã xóa bộ thẻ');
    },
    [pushToast, refreshServerUserData, user]
  );

  const handleReviewCard = useCallback(
    async (
      deckId: number | string,
      cardId: number | string,
      rating: SrsRating,
      isVirtualFavorite: boolean
    ) => {
      if (isVirtualFavorite) {
        await awardXp({ event_type: 'flashcard_review', module_type: 'favorites_srs' });
        return;
      }

      if (user && typeof cardId === 'number') {
        try {
          const res = await reviewCardApi(cardId, rating, true);
          if (res.progress) {
            setProgress(res.progress);
          }
          await refreshServerUserData();
          return;
        } catch {
          // fallback
        }
      }

      setDecks((prev) => {
        const updated = prev.map((deck) => {
          if (deck.id !== deckId) return deck;
          const nextCards = (deck.cards || []).map((c) =>
            c.id === cardId ? applyClientSm2Review(c, rating).updated : c
          );
          return {
            ...deck,
            cards: nextCards,
            card_count: nextCards.length,
            due_count: nextCards.filter((c) => c.is_due).length,
            mastered_count: nextCards.filter((c) => c.mastered).length,
          };
        });
        saveGuestDecks(updated);
        return updated;
      });
      await awardXp({ event_type: 'flashcard_review', module_type: 'deck_srs' });
    },
    [awardXp, refreshServerUserData, user]
  );

  // -------------------------------------------------------------------------
  // Auth Success & Logout
  // -------------------------------------------------------------------------

  const handleAuthSuccess = useCallback(
    async (loggedUser: UserProfile, isNewAccount: boolean) => {
      setUser(loggedUser);

      const guestFavs = loadGuestFavorites();
      const guestTopics = loadGuestTopics();
      const guestHist = loadGuestHistory();

      if (guestFavs.length > 0 || guestHist.length > 0 || guestTopics.length > 0) {
        try {
          const syncRes = await syncGuestApi({
            favorites: guestFavs.map((f) => ({
              word: f.headword,
              language_pair: f.language_pair,
              topics: f.topic_names || [],
              personal_note: f.personal_note || '',
              pos_snapshot: f.pos_snapshot,
              ipa_snapshot: f.ipa_snapshot,
              meaning_snapshot: f.meaning_snapshot,
              cefr_snapshot: f.cefr_snapshot,
            })),
            history: guestHist.map((h) => ({
              query: h.query,
              language_pair: h.language_pair,
              found: h.found,
              lookup_count: h.lookup_count,
              last_searched_at: h.last_searched_at,
            })),
            topics: guestTopics.map((t) => ({ name: t.name, color: t.color })),
          });
          if (syncRes.merged_favorites > 0 || syncRes.merged_history > 0) {
            pushToast(
              'success',
              `Chào ${loggedUser.username}! Đã đồng bộ ${syncRes.merged_favorites} từ đã lưu & ${syncRes.merged_history} mục lịch sử.`
            );
          } else {
            pushToast(
              'success',
              isNewAccount
                ? `Đã tạo tài khoản ${loggedUser.username} & kích hoạt đồng bộ!`
                : `Chào mừng trở lại, ${loggedUser.username}!`
            );
          }
        } catch {
          pushToast('success', `Đã đăng nhập tài khoản ${loggedUser.username}`);
        }
      } else {
        pushToast(
          'success',
          isNewAccount
            ? `Đã tạo tài khoản ${loggedUser.username}!`
            : `Chào mừng trở lại, ${loggedUser.username}!`
        );
      }

      await refreshServerUserData();
    },
    [pushToast, refreshServerUserData]
  );

  const handleLogout = useCallback(async () => {
    try {
      await authLogoutApi();
    } catch {
      // ignore
    }
    setUser(null);
    const localFavs = loadGuestFavorites();
    setFavorites(localFavs);
    setTopics(computeTopicCounts(loadGuestTopics(), localFavs));
    setHistory(loadGuestHistory());
    setProgress(loadGuestProgress());
    setDecks(loadGuestDecks());
    pushToast(
      'info',
      'Đã đăng xuất. Dữ liệu trên tài khoản của bạn vẫn được bảo toàn an toàn cho lần đăng nhập sau!'
    );
  }, [pushToast]);

  const handleCloseOnboarding = useCallback(() => {
    setOnboardingOpen(false);
    markOnboardingSeen();
  }, []);

  const quickDiscoverWords = useMemo(() => {
    if (featured?.categories) {
      const flat = Object.values(featured.categories).flat();
      if (flat.length > 0) return flat.slice(0, 6);
    }
    return DEFAULT_QUICK_TRY.map((w) => ({
      word: w,
      entry_type: 'word',
      pos: null,
      ipa_uk: null,
      ipa_us: null,
      cefr: null,
      meaning_vi: null,
      definition_en: null,
      category: 'Gợi ý',
    }));
  }, [featured]);

  const reviewBadgeCount = useMemo(() => {
    const dueDecks = decks.reduce((acc, d) => acc + (d.due_count || 0), 0);
    return dueDecks + favorites.length;
  }, [decks, favorites.length]);

  const activeNavTab = routeToNavTab(route);

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f6] text-[#0f2524] transition-colors duration-150 dark:bg-[#151e1d] dark:text-[#f3eee6]">
      <Header
        activeTab={activeNavTab}
        reviewBadgeCount={reviewBadgeCount}
        favoritesCount={favorites.length}
        theme={settings.theme}
        onToggleTheme={() =>
          updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
        }
        user={user}
        onNavigate={(r) => navigateTo(r)}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
        onOpenOnboarding={() => setOnboardingOpen(true)}
      />

      <main className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* MODULE 1: TRANG CHỦ (/) */}
        {route.page === 'home' && (
          <HomeDashboardView
            overview={overview}
            progress={progress}
            favoritesCount={favorites.length}
            historyCount={history.length}
            onNavigate={(r) => navigateTo(r)}
            onOpenOnboarding={() => setOnboardingOpen(true)}
          />
        )}

        {/* MODULE 2: LỘ TRÌNH (/roadmap) */}
        {route.page === 'roadmap' && (
          <RoadmapView
            track={route.track}
            initialLevel={route.level}
            initialTopic={route.topic}
            completedLessonIds={progress.completed_lesson_ids || []}
            savedWordSet={favoriteWordSet}
            defaultAccent={settings.defaultAccent}
            onChangeTrack={(track, level, topic) =>
              navigateTo({ page: 'roadmap', track, level, topic }, { scrollTop: false })
            }
            onLookupWord={(w) => performLookup(w, 'en-vi')}
            onSaveWord={handleSaveLearningWord}
            onRecordLessonComplete={async (payload) => {
              await awardXp(payload);
              pushToast(
                'success',
                `Tuyệt vời! Bạn vừa nhận thưởng XP và cập nhật tiến độ Lộ trình.`
              );
            }}
            onToast={pushToast}
          />
        )}

        {/* MODULE 3: ÔN TẬP (/review) */}
        {route.page === 'review' && (
          <ReviewView
            subTab={route.sub}
            decks={decks}
            favorites={favorites}
            topics={topics}
            history={history}
            favoriteWordSet={favoriteWordSet}
            user={user}
            defaultAccent={settings.defaultAccent}
            onChangeSubTab={(sub) =>
              navigateTo({ page: 'review', sub }, { scrollTop: false })
            }
            onGoToRoadmap={() => navigateTo({ page: 'roadmap', track: 'grammar' })}
            onLookupWord={(w, lang) => performLookup(w, lang || 'en-vi')}
            onCreateDeck={handleCreateDeck}
            onDeleteDeck={handleDeleteDeck}
            onReviewCard={handleReviewCard}
            onUpdateFavorite={handleUpdateFavorite}
            onDeleteFavorite={handleRemoveFavorite}
            onCreateTopic={handleCreateTopic}
            onDeleteTopic={handleDeleteTopic}
            onToggleFavoriteFromHistory={handleToggleFavoriteFromHistory}
            onDeleteHistoryOne={handleDeleteHistoryOne}
            onDeleteHistorySelected={handleDeleteHistorySelected}
            onClearHistoryAll={handleClearHistoryAll}
            onOpenAuth={() => setAuthModalOpen(true)}
            onToast={pushToast}
          />
        )}

        {/* MODULE 4: HỌC LIỆU (/hoc-lieu & /hoc-lieu/:slug) */}
        {route.page === 'resources' && (
          <ResourcesView
            activeSlug={route.slug}
            onSelectSlug={(slug) => navigateTo({ page: 'resources', slug })}
            onLookupWord={(w) => performLookup(w, 'en-vi')}
            onToast={pushToast}
          />
        )}

        {/* MODULE 5A: CÔNG CỤ HUB (/cong-cu) */}
        {route.page === 'tools-hub' && (
          <ToolsHubView
            dictionaryCount={
              overview?.dictionary_entries_count || health?.dictionary_entries || 235601
            }
            favoritesCount={favorites.length}
            historyCount={history.length}
            onNavigate={(r) => navigateTo(r)}
          />
        )}

        {/* MODULE 5B: TRA CỨU TỪ VỰNG (/cong-cu/tra-cuu-tu-vung) */}
        {route.page === 'tools-lookup' && (
          <div className="mx-auto max-w-[1120px] space-y-6 animate-fade-slide">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => navigateTo({ page: 'tools-hub' })}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0d7c71] hover:underline dark:text-[#4cc8bb] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Công cụ</span>
                </button>
                <h1 className="font-display text-2xl sm:text-[2.2rem] font-extrabold tracking-[-0.03em] text-[#0f2524] dark:text-[#f3eee6]">
                  Tra cứu từ vựng
                </h1>
                <p className="text-xs sm:text-sm text-[#557472] dark:text-[#bac9c8]">
                  Từ điển Anh–Việt &amp; Anh–Anh chuẩn mở — hỗ trợ từ đơn, cụm động từ, collocations &amp; thành ngữ không giới hạn vĩnh viễn.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOnboardingOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#d4e3e1] bg-white px-3.5 text-xs font-bold text-[#3e5755] hover:border-[#169e92] hover:text-[#0d7c71] dark:border-[#2f5f5e] dark:bg-[#1c2827] dark:text-[#bac9c8] dark:hover:border-[#4cc8bb] dark:hover:text-[#4cc8bb] cursor-pointer"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Hướng dẫn</span>
              </button>
            </div>

            <SearchConsole
              query={query}
              onQueryChange={setQuery}
              languagePair={languagePair}
              onLanguagePairChange={setLanguagePair}
              onSearch={(w, lang) => performLookup(w, lang)}
              isLoading={lookupLoading}
              defaultAccent={settings.defaultAccent}
              recentHistory={history}
              quickTryWords={featured?.quick_try}
              autoFocusTrigger={focusTrigger}
            />

            {lookupResult || showSkeleton || lookupError ? (
              <LookupResultView
                result={lookupResult}
                isLoading={showSkeleton}
                error={lookupError}
                defaultAccent={settings.defaultAccent}
                languagePair={languagePair}
                savedFavorite={currentSavedFavorite}
                topics={topics}
                onLookupWord={(w, lang) => performLookup(w, lang)}
                onSaveFavorite={handleSaveFavorite}
                onRemoveFavorite={handleRemoveFavorite}
                onCreateTopic={handleCreateTopic}
                onToast={pushToast}
              />
            ) : (
              <section
                aria-label="Gợi ý bắt đầu tra cứu"
                className="rounded-[24px] border border-[#d4e3e1] bg-white p-5 sm:p-7 dark:border-[#2e423f] dark:bg-[#1c2827] space-y-5 animate-fade-slide"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4.5 w-4.5 text-[#169e92] dark:text-[#4cc8bb]" />
                    <h2 className="font-display text-sm font-extrabold text-[#0f2524] dark:text-[#f3eee6]">
                      Bắt đầu tra cứu ngay với một số mục từ tiêu biểu
                    </h2>
                  </div>
                  {(health?.dictionary_entries || overview?.dictionary_entries_count) && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#557472] dark:text-[#bac9c8]">
                      <Database className="h-3.5 w-3.5 text-[#169e92] dark:text-[#4cc8bb]" />
                      <span>
                        {(
                          health?.dictionary_entries ||
                          overview?.dictionary_entries_count ||
                          235601
                        ).toLocaleString('vi-VN')}{' '}
                        mục từ sẵn sàng
                      </span>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {quickDiscoverWords.map((item) => (
                    <button
                      key={item.word}
                      type="button"
                      onClick={() => performLookup(item.word, 'en-vi')}
                      className="group flex flex-col items-start rounded-2xl border border-[#d4e3e1] bg-[#f7fbfa] p-4 text-left transition-all hover:border-[#169e92] hover:bg-[#e6f6f4] dark:border-[#2e423f] dark:bg-[#212d2b] dark:hover:border-[#4cc8bb] dark:hover:bg-[#173b3d] cursor-pointer"
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="font-display text-lg font-extrabold text-[#0f2524] group-hover:text-[#0d7c71] dark:text-[#f3eee6] dark:group-hover:text-[#4cc8bb]">
                          {item.word}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#65807e] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0d7c71] dark:text-[#93a2a3] dark:group-hover:text-[#4cc8bb]" />
                      </div>
                      {item.ipa_us && (
                        <span className="font-mono text-xs text-[#0d7c71] dark:text-[#4cc8bb]">
                          {item.ipa_us}
                        </span>
                      )}
                      {item.meaning_vi && (
                        <p className="mt-1 line-clamp-1 text-xs text-[#557472] dark:text-[#bac9c8]">
                          {item.meaning_vi}
                        </p>
                      )}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#e5efee] pt-4 text-xs text-[#557472] dark:border-[#2e423f] dark:text-[#93a2a3]">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-[#169e92] dark:text-[#4cc8bb]" />
                    <span>Hỗ trợ từ đơn, cụm động từ &amp; thành ngữ</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <InfinityIcon className="h-3.5 w-3.5 text-[#169e92] dark:text-[#4cc8bb]" />
                    <span>Không giới hạn số lần tra cứu mỗi ngày · +5 XP mỗi lượt tra</span>
                  </span>
                </div>
              </section>
            )}
          </div>
        )}

        {/* MODULE 5C: BẢNG IPA 44 ÂM (/cong-cu/bang-ipa) */}
        {route.page === 'tools-ipa' && (
          <IpaChartView
            defaultAccent={settings.defaultAccent}
            onBackToTools={() => navigateTo({ page: 'tools-hub' })}
            onLookupWord={(w) => performLookup(w, 'en-vi')}
            onToast={pushToast}
          />
        )}

        {/* SETTINGS & OPEN LICENSES (/settings) */}
        {route.page === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={updateSettings}
            health={health}
          />
        )}
      </main>

      {/* Home renders its own footer banner */}
      {route.page !== 'home' && (
        <SiteFooter
          onOpenSources={() => navigateTo({ page: 'settings' })}
          onOpenGuide={() => setOnboardingOpen(true)}
        />
      )}

      {/* Global Modals & Toasts */}
      <AuthModal
        open={authModalOpen && !IS_STATIC}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <OnboardingModal open={onboardingOpen} onClose={handleCloseOnboarding} />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
