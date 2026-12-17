import React, { createContext, useContext, useEffect } from 'react';
import { RouteKey, detectLangFromPathname, normalizePathname } from '../../config/routes';
import {
  DEFAULT_OG_IMAGE,
  SEO_CONFIG,
  buildRouteStructuredData,
  getAlternateLinks,
  getCanonicalUrl,
} from '../../config/seo';
import { Lang } from '../../types';

export interface CollectedSeoData {
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
  lang: Lang;
  noIndex: boolean;
  alternates: { frUrl: string; enUrl: string; xDefaultUrl: string } | null;
  jsonLd: Record<string, unknown> | null;
}

const SeoCollectorContext = createContext<((data: CollectedSeoData) => void) | null>(null);

export const SeoCollectorProvider: React.FC<{
  onCollect: (data: CollectedSeoData) => void;
  children: React.ReactNode;
}> = ({ onCollect, children }) => (
  <SeoCollectorContext.Provider value={onCollect}>{children}</SeoCollectorContext.Provider>
);

interface SEOHeadProps {
  routeKey?: RouteKey;
  title?: string;
  description?: string;
  path: string;
  lang?: Lang;
  noIndex?: boolean;
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  routeKey,
  title: customTitle,
  description: customDescription,
  path,
  lang: propLang,
  noIndex: propNoIndex,
}) => {
  const collect = useContext(SeoCollectorContext);
  const resolvedLang: Lang = propLang || detectLangFromPathname(path);
  const seoEntry = routeKey ? SEO_CONFIG[routeKey] : undefined;
  const title = customTitle || seoEntry?.title[resolvedLang] || 'FIT IN International';
  const description = customDescription || seoEntry?.description[resolvedLang] || '';
  const keywords = seoEntry?.keywords[resolvedLang] || '';
  const noIndex = propNoIndex ?? seoEntry?.noIndex ?? false;
  const normPath = normalizePathname(path);
  const canonicalUrl = getCanonicalUrl(normPath);
  const alternates = noIndex ? null : getAlternateLinks(normPath);
  const jsonLd = buildRouteStructuredData({
    routeKey,
    title,
    description,
    pathname: normPath,
    lang: resolvedLang,
    noIndex,
  });

  if (collect) {
    collect({
      title,
      description,
      keywords,
      canonicalUrl,
      lang: resolvedLang,
      noIndex,
      alternates,
      jsonLd,
    });
  }

  useEffect(() => {
    document.title = title;
    document.documentElement.lang = resolvedLang;

    const updateMeta = (
      selector: string,
      attr: 'name' | 'property',
      key: string,
      value: string,
    ) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    updateMeta('meta[name="description"]', 'name', 'description', description);
    if (keywords) {
      updateMeta('meta[name="keywords"]', 'name', 'keywords', keywords);
    }
    updateMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow',
    );
    updateMeta('meta[property="og:title"]', 'property', 'og:title', title);
    updateMeta('meta[property="og:description"]', 'property', 'og:description', description);
    updateMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    updateMeta('meta[property="og:image"]', 'property', 'og:image', DEFAULT_OG_IMAGE);
    updateMeta(
      'meta[property="og:locale"]',
      'property',
      'og:locale',
      resolvedLang === 'fr' ? 'fr_CM' : 'en_US',
    );
    updateMeta(
      'meta[property="og:locale:alternate"]',
      'property',
      'og:locale:alternate',
      resolvedLang === 'fr' ? 'en_US' : 'fr_CM',
    );
    updateMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    updateMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    updateMeta('meta[name="twitter:image"]', 'name', 'twitter:image', DEFAULT_OG_IMAGE);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
    if (alternates) {
      const pairs: [string, string][] = [
        ['fr', alternates.frUrl],
        ['en', alternates.enUrl],
        ['x-default', alternates.xDefaultUrl],
      ];
      pairs.forEach(([hrefLang, href]) => {
        const link = document.createElement('link');
        link.rel = 'alternate';
        link.hreflang = hrefLang;
        link.href = href;
        document.head.appendChild(link);
      });
    }

    const existingSchema = document.getElementById('fitin-route-schema');
    if (!jsonLd) {
      existingSchema?.remove();
      return;
    }

    const schemaEl = existingSchema || document.createElement('script');
    schemaEl.id = 'fitin-route-schema';
    schemaEl.setAttribute('type', 'application/ld+json');
    schemaEl.textContent = JSON.stringify(jsonLd);
    if (!existingSchema) {
      document.head.appendChild(schemaEl);
    }
  }, [title, description, keywords, canonicalUrl, resolvedLang, noIndex, alternates, jsonLd]);

  return null;
};
