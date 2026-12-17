import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');

const EXPECTED_FILES = [
  { file: 'index.html', lang: 'fr', canonical: 'https://fitininternational.com/', noIndex: false },
  { file: 'a-propos/index.html', lang: 'fr', canonical: 'https://fitininternational.com/a-propos', noIndex: false },
  { file: 'services/index.html', lang: 'fr', canonical: 'https://fitininternational.com/services', noIndex: false },
  { file: 'galerie/index.html', lang: 'fr', canonical: 'https://fitininternational.com/galerie', noIndex: false },
  { file: 'evenements/index.html', lang: 'fr', canonical: 'https://fitininternational.com/evenements', noIndex: false },
  { file: 'contact/index.html', lang: 'fr', canonical: 'https://fitininternational.com/contact', noIndex: false },
  { file: 'en/index.html', lang: 'en', canonical: 'https://fitininternational.com/en/', noIndex: false },
  { file: 'en/about/index.html', lang: 'en', canonical: 'https://fitininternational.com/en/about', noIndex: false },
  { file: 'en/services/index.html', lang: 'en', canonical: 'https://fitininternational.com/en/services', noIndex: false },
  { file: 'en/gallery/index.html', lang: 'en', canonical: 'https://fitininternational.com/en/gallery', noIndex: false },
  { file: 'en/events/index.html', lang: 'en', canonical: 'https://fitininternational.com/en/events', noIndex: false },
  { file: 'en/contact/index.html', lang: 'en', canonical: 'https://fitininternational.com/en/contact', noIndex: false },
  { file: 'confidentialite/index.html', lang: 'fr', canonical: 'https://fitininternational.com/confidentialite', noIndex: true },
  { file: 'mentions-legales/index.html', lang: 'fr', canonical: 'https://fitininternational.com/mentions-legales', noIndex: true },
  { file: 'en/privacy/index.html', lang: 'en', canonical: 'https://fitininternational.com/en/privacy', noIndex: true },
  { file: 'en/legal-notice/index.html', lang: 'en', canonical: 'https://fitininternational.com/en/legal-notice', noIndex: true },
  { file: '404.html', lang: 'fr', canonical: 'https://fitininternational.com/404', noIndex: true },
];

const seenTitles = new Map();
const seenDescriptions = new Map();

for (const entry of EXPECTED_FILES) {
  const fullPath = path.join(distDir, entry.file);
  assert.ok(fs.existsSync(fullPath), `Missing prerendered file: ${entry.file}`);
  const html = fs.readFileSync(fullPath, 'utf8');

  if (entry.file.endsWith('/index.html')) {
    const cleanUrlFile = entry.file.replace(/\/index\.html$/, '.html');
    assert.equal(fs.readFileSync(path.join(distDir, cleanUrlFile), 'utf8'), html, `Wrong clean URL page for ${entry.file}`);
  }

  const langMatch = html.match(/<html lang="([^"]+)">/);
  assert.equal(langMatch?.[1], entry.lang, `Incorrect html lang in ${entry.file}`);

  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  assert.ok(titleMatch?.[1], `Missing title in ${entry.file}`);
  assert.ok(!seenTitles.has(titleMatch[1]), `Duplicate title "${titleMatch[1]}" in ${entry.file} and ${seenTitles.get(titleMatch[1])}`);
  seenTitles.set(titleMatch[1], entry.file);

  const descMatch = html.match(/<meta name="description" content="([^"]+)" \/>/);
  assert.ok(descMatch?.[1], `Missing description in ${entry.file}`);
  assert.ok(!seenDescriptions.has(descMatch[1]), `Duplicate description in ${entry.file}`);
  seenDescriptions.set(descMatch[1], entry.file);

  assert.ok(
    html.includes(`<link rel="canonical" href="${entry.canonical}" />`),
    `Missing or wrong canonical in ${entry.file}`,
  );
  assert.ok(
    html.includes(`name="robots" content="${entry.noIndex ? 'noindex, nofollow' : 'index, follow'}"`),
    `Wrong robots meta in ${entry.file}`,
  );

  if (!entry.noIndex) {
    assert.ok(html.includes('hreflang="fr"'), `Missing hreflang="fr" in ${entry.file}`);
    assert.ok(html.includes('hreflang="en"'), `Missing hreflang="en" in ${entry.file}`);
    assert.ok(html.includes('hreflang="x-default"'), `Missing hreflang="x-default" in ${entry.file}`);
    assert.ok(html.includes('id="fitin-route-schema"'), `Missing JSON-LD in ${entry.file}`);
  }

  assert.ok(/<h1[\s>]/.test(html), `Missing <h1> in prerendered HTML of ${entry.file}`);
  assert.ok(!html.includes('<!--app-html-->'), `Unreplaced SSR marker in ${entry.file}`);
}

assert.ok(!fs.existsSync(path.join(distDir, 'assets/aistudio')), 'Raw aistudio folder leaked into dist/');
assert.ok(!fs.existsSync(path.join(distDir, 'src/assets')), 'Unbundled src/assets leaked into dist/');

const sitemap = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
assert.ok(!sitemap.includes('/404'), '404 must not be in sitemap');
assert.ok(!sitemap.includes('<lastmod>'), 'Fake lastmod must not be in sitemap');
assert.ok(sitemap.includes('https://fitininternational.com/en/services'), 'EN services missing from sitemap');

console.warn(`Verified ${EXPECTED_FILES.length} prerendered HTML files, unique metadata, JSON-LD, and clean dist/ bundle.`);
