import { Lang } from '../types';

export type RouteKey =
  | 'home'
  | 'about'
  | 'services'
  | 'gallery'
  | 'events'
  | 'contact'
  | 'privacy'
  | 'legal';

export interface RoutePair {
  key: RouteKey;
  fr: string;
  en: string;
  indexable: boolean;
}

export const SITE_ORIGIN = 'https://fitininternational.com';

export const ROUTE_PAIRS: RoutePair[] = [
  { key: 'home', fr: '/', en: '/en/', indexable: true },
  { key: 'about', fr: '/a-propos', en: '/en/about', indexable: true },
  { key: 'services', fr: '/services', en: '/en/services', indexable: true },
  { key: 'gallery', fr: '/galerie', en: '/en/gallery', indexable: true },
  { key: 'events', fr: '/evenements', en: '/en/events', indexable: true },
  { key: 'contact', fr: '/contact', en: '/en/contact', indexable: true },
  { key: 'privacy', fr: '/confidentialite', en: '/en/privacy', indexable: false },
  { key: 'legal', fr: '/mentions-legales', en: '/en/legal-notice', indexable: false },
];

export const INDEXABLE_ROUTES = ROUTE_PAIRS.filter((r) => r.indexable);

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  if (pathname === '/en' || pathname === '/en/') return '/en/';
  return pathname.replace(/\/+$/, '') || '/';
}

export function detectLangFromPathname(pathname: string): Lang {
  const norm = normalizePathname(pathname);
  return norm === '/en/' || norm.startsWith('/en/') ? 'en' : 'fr';
}

export function findRoutePairByPathname(pathname: string): RoutePair | null {
  const norm = normalizePathname(pathname);
  return ROUTE_PAIRS.find((pair) => pair.fr === norm || pair.en === norm) ?? null;
}

export function getRoutePath(key: RouteKey, lang: Lang): string {
  const pair = ROUTE_PAIRS.find((r) => r.key === key);
  if (!pair) return lang === 'en' ? '/en/' : '/';
  return pair[lang];
}

/**
 * Maps an internal French or English path (optionally containing a #hash or ?query)
 * to the corresponding localized route for the active language.
 */
export function localizePath(target: string, lang: Lang): string {
  const [pathAndQuery, hash] = target.split('#');
  const [rawPath, query] = pathAndQuery.split('?');
  const pair = findRoutePairByPathname(rawPath || '/');
  const resolvedPath = pair ? pair[lang] : rawPath || '/';
  const queryPart = query ? `?${query}` : '';
  const hashPart = hash ? `#${hash}` : '';
  return `${resolvedPath}${queryPart}${hashPart}`;
}

/**
 * Computes the destination URL when the user switches language on any route,
 * preserving query parameters (e.g., UTM attribution) and hash fragments.
 */
export function switchLanguageUrl(
  pathname: string,
  search: string,
  hash: string,
  targetLang: Lang,
): string {
  const pair = findRoutePairByPathname(pathname);
  const nextPath = pair ? pair[targetLang] : targetLang === 'en' ? '/en/' : '/';
  return `${nextPath}${search || ''}${hash || ''}`;
}
