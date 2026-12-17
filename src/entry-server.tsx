import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppShell } from './App';
import { CollectedSeoData, SeoCollectorProvider } from './components/shared/SEOHead';

export interface PrerenderResult {
  html: string;
  seo: CollectedSeoData | null;
}

export function renderRoute(urlPath: string): PrerenderResult {
  let collectedSeo: CollectedSeoData | null = null;

  const html = renderToString(
    <SeoCollectorProvider
      onCollect={(data) => {
        collectedSeo = data;
      }}
    >
      <StaticRouter location={urlPath}>
        <AppShell />
      </StaticRouter>
    </SeoCollectorProvider>,
  );

  return { html, seo: collectedSeo };
}
