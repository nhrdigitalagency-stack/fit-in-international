import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const SSR_DIR = path.resolve(process.cwd(), 'dist-ssr');
const SITE_ORIGIN = 'https://fitininternational.com';
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/images/hero/og-fit-in-yaounde.jpg`;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const ROUTES_TO_PRERENDER = [
  { route: '/', outFile: 'index.html', indexable: true },
  { route: '/a-propos', outFile: 'a-propos/index.html', indexable: true },
  { route: '/services', outFile: 'services/index.html', indexable: true },
  { route: '/galerie', outFile: 'galerie/index.html', indexable: true },
  { route: '/evenements', outFile: 'evenements/index.html', indexable: true },
  { route: '/contact', outFile: 'contact/index.html', indexable: true },
  { route: '/confidentialite', outFile: 'confidentialite/index.html', indexable: false },
  { route: '/mentions-legales', outFile: 'mentions-legales/index.html', indexable: false },
  { route: '/en/', outFile: 'en/index.html', indexable: true },
  { route: '/en/about', outFile: 'en/about/index.html', indexable: true },
  { route: '/en/services', outFile: 'en/services/index.html', indexable: true },
  { route: '/en/gallery', outFile: 'en/gallery/index.html', indexable: true },
  { route: '/en/events', outFile: 'en/events/index.html', indexable: true },
  { route: '/en/contact', outFile: 'en/contact/index.html', indexable: true },
  { route: '/en/privacy', outFile: 'en/privacy/index.html', indexable: false },
  { route: '/en/legal-notice', outFile: 'en/legal-notice/index.html', indexable: false },
  { route: '/404', outFile: '404.html', indexable: false },
];

function buildSeoHeadTags(seo) {
  const title = escapeHtml(seo.title);
  const description = escapeHtml(seo.description);
  const keywords = seo.keywords ? escapeHtml(seo.keywords) : '';
  const canonicalUrl = escapeHtml(seo.canonicalUrl);
  const robots = seo.noIndex ? 'noindex, nofollow' : 'index, follow';
  const ogLocale = seo.lang === 'fr' ? 'fr_CM' : 'en_US';
  const ogLocaleAlt = seo.lang === 'fr' ? 'en_US' : 'fr_CM';

  const alternateTags = seo.alternates
    ? [
        `<link rel="alternate" hreflang="fr" href="${escapeHtml(seo.alternates.frUrl)}" />`,
        `<link rel="alternate" hreflang="en" href="${escapeHtml(seo.alternates.enUrl)}" />`,
        `<link rel="alternate" hreflang="x-default" href="${escapeHtml(seo.alternates.xDefaultUrl)}" />`,
      ].join('\n    ')
    : '';

  const schemaTag = seo.jsonLd
    ? `<script id="fitin-route-schema" type="application/ld+json">${JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c')}</script>`
    : '';

  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    keywords ? `<meta name="keywords" content="${keywords}" />` : '',
    `<meta name="robots" content="${robots}" />`,
    `<link rel="canonical" href="${canonicalUrl}" />`,
    alternateTags,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${canonicalUrl}" />`,
    `<meta property="og:locale" content="${ogLocale}" />`,
    `<meta property="og:locale:alternate" content="${ogLocaleAlt}" />`,
    `<meta property="og:site_name" content="FIT IN International" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${DEFAULT_OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="FIT IN International — Fitness, Wellness & Lifestyle" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${DEFAULT_OG_IMAGE}" />`,
    schemaTag,
  ]
    .filter(Boolean)
    .join('\n    ');
}

function generateSitemapXml() {
  const indexableEntries = ROUTES_TO_PRERENDER.filter((r) => r.indexable);
  const urlNodes = indexableEntries.map(({ route }) => {
    const loc = `${SITE_ORIGIN}${route}`;
    return `  <url>\n    <loc>${loc}</loc>\n  </url>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlNodes.join('\n')}\n</urlset>\n`;
}

async function run() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing client build template at ${templatePath}`);
  }
  const templateHtml = fs.readFileSync(templatePath, 'utf8');

  const ssrEntryFile = fs
    .readdirSync(SSR_DIR)
    .find((f) => /^entry-server\.(m?js|cjs)$/.test(f));
  if (!ssrEntryFile) {
    throw new Error(`Missing SSR bundle in ${SSR_DIR}`);
  }

  const ssrModule = await import(pathToFileURL(path.join(SSR_DIR, ssrEntryFile)).href);
  const { renderRoute } = ssrModule;

  for (const item of ROUTES_TO_PRERENDER) {
    const { html: appHtml, seo } = renderRoute(item.route);
    if (!seo) {
      throw new Error(`No SEO metadata collected for prerendered route: ${item.route}`);
    }

    let pageHtml = templateHtml;
    pageHtml = pageHtml.replace('<html lang="fr">', `<html lang="${seo.lang}">`);
    pageHtml = pageHtml.replace(
      /<!-- fitin:seo:start -->[\s\S]*?<!-- fitin:seo:end -->/,
      () => `<!-- fitin:seo:start -->\n    ${buildSeoHeadTags(seo)}\n    <!-- fitin:seo:end -->`,
    );
    pageHtml = pageHtml.replace('<!--app-html-->', () => appHtml);

    const targetPath = path.join(DIST_DIR, item.outFile);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, pageHtml, 'utf8');

    // Support hosts that resolve extensionless URLs to .html before trying directory indexes.
    if (item.outFile.endsWith('/index.html')) {
      const cleanUrlFile = item.outFile.replace(/\/index\.html$/, '.html');
      fs.writeFileSync(path.join(DIST_DIR, cleanUrlFile), pageHtml, 'utf8');
    }
  }

  const sitemapContent = generateSitemapXml();
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapContent, 'utf8');
  fs.writeFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), sitemapContent, 'utf8');

  // Best-effort cleanup of temporary SSR build folder (Windows may hold file handles until exit)
  try {
    fs.rmSync(SSR_DIR, { recursive: true, force: true });
  } catch {
    // Cleaned on next build or via npm run clean
  }
  console.warn(`Prerendered ${ROUTES_TO_PRERENDER.length} static routes and generated bilingual sitemap.xml.`);
}

run().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
