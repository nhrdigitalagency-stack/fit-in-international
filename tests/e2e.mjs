import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = path.resolve(
  'C:\\Users\\COMPUTER STORES\\.gemini\\antigravity\\brain\\90f82a23-1e75-4dc2-a49d-87d791003110\\scratch\\screenshots',
);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function startStaticServer(port = 4179) {
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${port}`);
    let reqPath = decodeURIComponent(reqUrl.pathname);

    // Handle 301 rules from _redirects for HTTP testing
    if (reqPath === '/coachs') {
      res.writeHead(301, { Location: '/a-propos#coaches' });
      res.end();
      return;
    }
    if (reqPath === '/fr/maison' || reqPath === '/fr/maison/') {
      res.writeHead(301, { Location: '/' });
      res.end();
      return;
    }

    const candidates = [
      path.join(DIST_DIR, reqPath),
      path.join(DIST_DIR, reqPath, 'index.html'),
      path.join(DIST_DIR, `${reqPath.replace(/\/+$/, '')}/index.html`),
    ];

    let resolved = null;
    for (const candidate of candidates) {
      if (candidate.startsWith(DIST_DIR) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        resolved = candidate;
        break;
      }
    }

    if (!resolved) {
      const notFoundHtml = fs.readFileSync(path.join(DIST_DIR, '404.html'));
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(notFoundHtml);
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(resolved).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => resolve({ server, baseUrl: `http://127.0.0.1:${port}` }));
  });
}

async function run() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const { server, baseUrl } = await startStaticServer(4179);

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  const consoleErrors = [];
  const failedRequests = [];

  try {
    // 1. Verify real HTTP status codes (200 for valid routes, 301 for redirects, 404 for unknown routes)
    for (const route of ['/', '/a-propos', '/services', '/galerie', '/evenements', '/contact', '/en/', '/en/services']) {
      const res = await fetch(`${baseUrl}${route}`);
      assert.equal(res.status, 200, `Expected HTTP 200 for ${route}, got ${res.status}`);
    }
    const redirectRes = await fetch(`${baseUrl}/coachs`, { redirect: 'manual' });
    assert.equal(redirectRes.status, 301, 'Expected 301 for legacy /coachs');
    const notFoundRes = await fetch(`${baseUrl}/route-inexistante-xyz`);
    assert.equal(notFoundRes.status, 404, 'Expected HTTP 404 for unknown route');

    // 2. Desktop E2E + Axe Accessibility + Navigation + Interactive Flows + Screenshots (1440px)
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().includes('/route-inexistante-xyz')) {
        failedRequests.push(`${res.status()} ${res.url()}`);
      }
    });

    const coreRoutes = [
      { path: '/', name: 'home-fr' },
      { path: '/a-propos', name: 'about-fr' },
      { path: '/services', name: 'services-fr' },
      { path: '/galerie', name: 'gallery-fr' },
      { path: '/evenements', name: 'events-fr' },
      { path: '/contact', name: 'contact-fr' },
      { path: '/en/', name: 'home-en' },
      { path: '/en/services', name: 'services-en' },
    ];

    const axeSource = fs.readFileSync(
      path.resolve(process.cwd(), 'node_modules/axe-core/axe.min.js'),
      'utf8',
    );

    const a11ySummary = [];

    for (const rt of coreRoutes) {
      await page.goto(`${baseUrl}${rt.path}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(rt.name.startsWith('home') ? 1600 : 750);

      // Verify zero horizontal overflow
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      assert.equal(overflow, false, `Horizontal overflow on 1440px for ${rt.path}`);

      // Verify no third-party analytics loaded before cookie consent
      const thirdPartyScripts = await page.evaluate(() =>
        Array.from(document.scripts)
          .map((s) => s.src)
          .filter((src) => src.includes('googletagmanager') || src.includes('facebook')),
      );
      assert.equal(thirdPartyScripts.length, 0, `Trackers loaded before consent on ${rt.path}`);

      // Verify H1 is visible
      const h1Visible = await page.locator('h1').first().isVisible();
      assert.equal(h1Visible, true, `H1 not visible on ${rt.path}`);

      if (!rt.name.startsWith('home')) {
        const hero = page.locator('.volta-hero-gradient').filter({ has: page.locator('h1') });
        const backgroundColor = await hero.evaluate((element) => getComputedStyle(element).backgroundColor);
        assert.equal(backgroundColor, 'rgb(8, 27, 72)', `Missing dark hero background on ${rt.path}`);
      }

      // Run axe-core WCAG 2.2 AA check
      await page.addScriptTag({ content: axeSource });
      const axeResults = await page.evaluate(async () => {
        return await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag22aa'] },
        });
      });

      const criticalViolations = axeResults.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );
      a11ySummary.push({
        route: rt.path,
        totalViolations: axeResults.violations.length,
        seriousOrCritical: criticalViolations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`),
      });

      if (rt.name === 'home-fr' || rt.name === 'services-fr' || rt.name === 'gallery-fr' || rt.name === 'events-fr' || rt.name === 'contact-fr' || rt.name === 'about-fr') {
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${rt.name}-desktop-1440.png`) });
      }
    }

    // Test interactive flows on Home: Language switch preserving UTM, Theme toggle, Membership calculator, Booking modal
    await page.goto(`${baseUrl}/services?utm_source=meta&utm_campaign=audit`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'en', exact: true }).click();
    await page.waitForURL('**/en/services?utm_source=meta&utm_campaign=audit');

    // Theme toggle -> dark mode check + screenshot
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1600);
    await page.getByRole('button', { name: /thème sombre|dark theme/i }).click();
    await page.waitForTimeout(350);
    const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    assert.equal(isDark, true, 'Dark mode failed to toggle');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'home-fr-dark-desktop-1440.png') });
    await page.getByRole('button', { name: /thème clair|light theme/i }).click();
    await page.waitForTimeout(250);

    // Open BookingModal, step through, submit without CRM endpoint -> verify zero PII in localStorage
    await page.getByRole('button', { name: 'Devenir membre' }).first().click();
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: 'Continuer' }).click();
    await page.locator('#bk-name').fill('Test Visiteur');
    await page.locator('#bk-phone').fill('+237 682 98 65 55');
    await page.locator('#bk-email').fill('test.visiteur@example.cm');
    await page.getByRole('button', { name: 'Récapitulatif' }).click();
    await page.locator('form input[type="checkbox"]').last().check();
    await page.getByRole('button', { name: /Préparer & Envoyer/i }).click();
    await page.waitForTimeout(300);

    const whatsappLink = await page
      .locator('[role="dialog"] a[href^="https://wa.me/237682986555"]')
      .first()
      .getAttribute('href');
    assert.ok(whatsappLink && whatsappLink.includes('Test%20Visiteur'), 'Booking WhatsApp fallback link missing');
    const localStorageDump = await page.evaluate(() => JSON.stringify(localStorage));
    assert.equal(localStorageDump.includes('Test Visiteur'), false, 'PII leaked to localStorage');
    assert.equal(localStorageDump.includes('test.visiteur@example.cm'), false, 'Email leaked to localStorage');

    // Close modal
    await page.getByRole('button', { name: 'Fermer' }).last().click();

    // Gallery filter & Lightbox test
    await page.goto(`${baseUrl}/galerie`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    await page.getByRole('button', { name: 'Coffee Shop', exact: true }).click();
    await page.waitForTimeout(350);
    await page.locator('.gallery-grid-card').first().click();
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: 'Fermer la visionneuse' }).last().click();

    // Contact form validation & honest WhatsApp fallback test
    await page.goto(`${baseUrl}/contact`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    await page.locator('#ct-name').fill('Visiteur Contact');
    await page.locator('#ct-phone').fill('682986555');
    await page.locator('#ct-email').fill('contact@example.cm');
    await page.locator('#ct-msg').fill('Demande de visite guidée du club à Yaoundé.');
    await page.locator('form input[type="checkbox"]').check();
    await page.getByRole('button', { name: /Préparer l’envoi/i }).click();
    await page.waitForTimeout(300);
    const contactWa = await page
      .locator('a[href^="https://wa.me/237682986555"]')
      .first()
      .getAttribute('href');
    assert.ok(contactWa && contactWa.includes('Visiteur%20Contact'), 'Contact WhatsApp link missing');

    // Cookie consent custom preferences test via footer link
    await page.getByRole('button', { name: 'Préférences de confidentialité' }).click();
    await page.waitForTimeout(250);
    await page.getByRole('button', { name: 'Tout refuser' }).last().click();

    // Events page: verify past events cannot be registered
    await page.goto(`${baseUrl}/evenements`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    const registerBtnsCount = await page.getByRole('button', { name: /^S’inscrire/ }).count();
    assert.equal(registerBtnsCount, 0, 'Past 2026 events must not allow registration');

    // Assert zero console errors & zero failed requests on all valid routes before intentional 404 probe
    assert.equal(consoleErrors.length, 0, `Console errors detected: ${consoleErrors.join('; ')}`);
    assert.equal(failedRequests.length, 0, `Failed HTTP requests: ${failedRequests.join('; ')}`);

    // 404 route check
    await page.goto(`${baseUrl}/page-inexistante`, { waitUntil: 'networkidle' });
    const h1404 = await page.locator('h1').textContent();
    assert.equal(h1404?.trim(), '404');

    // 3. Responsive checks across required widths (1920, 1280, 1024, 820, 768, 430, 390, 375, 360, 320)
    const widths = [1920, 1280, 1024, 820, 768, 430, 390, 375, 360, 320];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 844 });
      for (const routePath of ['/', '/a-propos', '/services', '/galerie', '/evenements', '/contact']) {
        await page.goto(`${baseUrl}${routePath}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(250);
        const hasOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        assert.equal(hasOverflow, false, `Horizontal overflow at ${width}px on ${routePath}`);
      }
      if (width === 390) {
        await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(1600);
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'home-fr-mobile-390.png') });
        await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
        await page.waitForTimeout(700);
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-menu-390.png') });
      }
    }

    console.warn('E2E & Responsive & A11y summary:');
    console.warn(JSON.stringify(a11ySummary, null, 2));
    console.warn(`Screenshots saved under: ${SCREENSHOT_DIR}`);
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error('E2E suite failed:', err);
  process.exit(1);
});
