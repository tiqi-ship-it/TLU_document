import type { LanguagePair, NavTab } from '../types/dictionary';
import type { CefrLevel, ReviewSubTab, RoadmapTrack } from '../types/learning';
import { IS_STATIC } from './env';

export type AppRoute =
  | { page: 'home' }
  | { page: 'roadmap'; track: RoadmapTrack; level?: CefrLevel; topic?: string }
  | { page: 'review'; sub: ReviewSubTab }
  | { page: 'resources'; slug?: string }
  | { page: 'tools-hub' }
  | { page: 'tools-lookup'; q?: string; lang?: LanguagePair }
  | { page: 'tools-ipa' }
  | { page: 'settings' };

const VALID_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

function parseLang(raw: string | null): LanguagePair | undefined {
  if (raw === 'en-vi' || raw === 'en-en' || raw === 'vi-en') return raw;
  return undefined;
}

function parseLevel(raw: string | null): CefrLevel | undefined {
  if (!raw) return undefined;
  const up = raw.toUpperCase() as CefrLevel;
  return VALID_LEVELS.includes(up) ? up : undefined;
}

/**
 * Bản web tĩnh giữ đường dẫn sau dấu # ("#/roadmap?track=cefr"), vì GitHub Pages báo 404
 * khi tải lại một đường dẫn không có tệp thật.
 */
function currentPath(): [pathname: string, search: string] {
  if (!IS_STATIC) return [window.location.pathname, window.location.search];
  const [path, query = ''] = window.location.hash.replace(/^#/, '').split('?');
  return [path || '/', query];
}

export function parseLocation(): AppRoute {
  const [pathname, search] = currentPath();
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const sp = new URLSearchParams(search);
  const q = (sp.get('q') || '').trim();
  const lang = parseLang(sp.get('lang'));

  // Backward compatibility: /?q=run&lang=en-vi OR /?tab=favorites|history|settings|lookup
  if (cleanPath === '/') {
    if (q) {
      return { page: 'tools-lookup', q, lang };
    }
    const legacyTab = sp.get('tab');
    if (legacyTab === 'lookup') return { page: 'tools-lookup' };
    if (legacyTab === 'favorites') return { page: 'review', sub: 'favorites' };
    if (legacyTab === 'history') return { page: 'review', sub: 'history' };
    if (legacyTab === 'settings') return { page: 'settings' };
    return { page: 'home' };
  }

  if (cleanPath === '/roadmap' || cleanPath.startsWith('/roadmap/')) {
    const rawTrack = sp.get('track');
    let track: RoadmapTrack =
      rawTrack === 'topics' || rawTrack === 'cefr' || rawTrack === 'grammar'
        ? rawTrack
        : 'grammar';
    if (cleanPath.includes('/topics')) track = 'topics';
    else if (cleanPath.includes('/cefr')) track = 'cefr';
    const level = parseLevel(sp.get('level'));
    const topic = sp.get('topic') || undefined;
    return { page: 'roadmap', track, level, topic };
  }

  if (cleanPath === '/review' || cleanPath.startsWith('/review/')) {
    const rawSub = sp.get('sub');
    const sub: ReviewSubTab =
      rawSub === 'favorites' || rawSub === 'history' || rawSub === 'decks' ? rawSub : 'decks';
    return { page: 'review', sub };
  }

  if (cleanPath === '/hoc-lieu') {
    return { page: 'resources' };
  }
  if (cleanPath.startsWith('/hoc-lieu/')) {
    const slug = decodeURIComponent(cleanPath.slice('/hoc-lieu/'.length)).trim();
    return slug ? { page: 'resources', slug } : { page: 'resources' };
  }

  if (cleanPath === '/cong-cu') {
    return { page: 'tools-hub' };
  }
  if (cleanPath === '/cong-cu/tra-cuu-tu-vung') {
    return { page: 'tools-lookup', q: q || undefined, lang };
  }
  if (cleanPath === '/cong-cu/bang-ipa') {
    return { page: 'tools-ipa' };
  }

  if (cleanPath === '/settings') {
    return { page: 'settings' };
  }

  return { page: 'home' };
}

export function buildRouteUrl(route: AppRoute): string {
  const path = buildRoutePath(route);
  return IS_STATIC ? `#${path}` : path;
}

function buildRoutePath(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '/';
    case 'roadmap': {
      const sp = new URLSearchParams();
      if (route.track && route.track !== 'grammar') sp.set('track', route.track);
      if (route.level) sp.set('level', route.level);
      if (route.topic) sp.set('topic', route.topic);
      const qs = sp.toString();
      return `/roadmap${qs ? `?${qs}` : ''}`;
    }
    case 'review': {
      if (route.sub && route.sub !== 'decks') {
        return `/review?sub=${route.sub}`;
      }
      return '/review';
    }
    case 'resources':
      return route.slug ? `/hoc-lieu/${encodeURIComponent(route.slug)}` : '/hoc-lieu';
    case 'tools-hub':
      return '/cong-cu';
    case 'tools-lookup': {
      const sp = new URLSearchParams();
      if (route.q && route.q.trim()) {
        sp.set('q', route.q.trim());
        if (route.lang) sp.set('lang', route.lang);
      }
      const qs = sp.toString();
      return `/cong-cu/tra-cuu-tu-vung${qs ? `?${qs}` : ''}`;
    }
    case 'tools-ipa':
      return '/cong-cu/bang-ipa';
    case 'settings':
      return '/settings';
  }
}

export function routeToNavTab(route: AppRoute): NavTab | null {
  switch (route.page) {
    case 'home':
      return 'home';
    case 'roadmap':
      return 'roadmap';
    case 'review':
      return 'review';
    case 'resources':
      return 'resources';
    case 'tools-hub':
    case 'tools-lookup':
    case 'tools-ipa':
      return 'tools';
    case 'settings':
      return null;
  }
}
