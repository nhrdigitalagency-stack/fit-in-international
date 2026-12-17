import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildRouteStructuredData,
  getAlternateLinks,
  getCanonicalUrl,
  SEO_CONFIG,
} from '../src/config/seo';
import {
  detectLangFromPathname,
  INDEXABLE_ROUTES,
  localizePath,
  switchLanguageUrl,
} from '../src/config/routes';
import { MEDIA_REGISTRY } from '../src/config/media';
import { getPublishedCoaches } from '../src/data/coaches';
import { CONTACT_INFO } from '../src/data/contact';
import { CLUB_EVENTS, computeEventTemporalState } from '../src/data/events';
import { FAQ_ITEMS } from '../src/data/faq';
import { GALLERY_ITEMS } from '../src/data/gallery';
import {
  calculateMembershipEstimate,
  MEMBERSHIP_PLANS,
  resolvePlanPrice,
} from '../src/data/memberships';
import {
  CONFIRMED_WEEKLY_SESSIONS,
  DISCIPLINE_FILTERS,
  SCHEDULE_CONFIRMED,
  STUDIO_DISCIPLINES,
} from '../src/data/schedule';
import {
  getConsentPreferences,
  isSensitiveClinicalPayload,
  resetAnalyticsSessionForTests,
  sanitizeEventParams,
  saveConsentPreferences,
  trackEvent,
} from '../src/lib/analytics';
import {
  buildWhatsappDispatchUrl,
  captureAndGetAttribution,
  deriveAcquisitionChannel,
  purgeLegacyPiiStorage,
  submitCrmLead,
} from '../src/lib/crm';
import {
  isPastDateInDouala,
  validateEmail,
  validateFullName,
  validatePhoneNumber,
} from '../src/lib/validation';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('Memberships pricing & renewal policy', () => {
  it('matches official FIT IN FCFA grid and renewal rules', () => {
    const classes = MEMBERSHIP_PLANS.find((p) => p.id === 'classes');
    const wellness = MEMBERSHIP_PLANS.find((p) => p.id === 'wellness');
    const premium = MEMBERSHIP_PLANS.find((p) => p.id === 'premium');

    expect(classes).toBeDefined();
    expect(wellness).toBeDefined();
    expect(premium).toBeDefined();

    // New member day-1 estimates
    expect(calculateMembershipEstimate(classes!, 'monthly', false)).toEqual({
      baseAmount: 50000,
      registrationFee: 20000,
      totalAmount: 70000,
      renewalRequiresConfirmation: false,
    });
    expect(calculateMembershipEstimate(wellness!, 'monthly', false)).toEqual({
      baseAmount: 55000,
      registrationFee: 20000,
      totalAmount: 75000,
      renewalRequiresConfirmation: false,
    });
    expect(calculateMembershipEstimate(premium!, 'monthly', false)).toEqual({
      baseAmount: 90000,
      registrationFee: 50000,
      totalAmount: 140000,
      renewalRequiresConfirmation: false,
    });
    expect(calculateMembershipEstimate(premium!, 'semiannual', false).totalAmount).toBe(550000);
    expect(calculateMembershipEstimate(premium!, 'annual', false).totalAmount).toBe(950000);

    // Renewals: Premium waives one-time registration fee; Classes & Wellness require confirmation
    expect(calculateMembershipEstimate(premium!, 'monthly', true)).toEqual({
      baseAmount: 90000,
      registrationFee: 0,
      totalAmount: 90000,
      renewalRequiresConfirmation: false,
    });
    expect(calculateMembershipEstimate(classes!, 'monthly', true)).toEqual({
      baseAmount: 50000,
      registrationFee: null,
      totalAmount: null,
      renewalRequiresConfirmation: true,
    });
    expect(calculateMembershipEstimate(wellness!, 'monthly', true)).toEqual({
      baseAmount: 55000,
      registrationFee: null,
      totalAmount: null,
      renewalRequiresConfirmation: true,
    });

    expect(resolvePlanPrice(classes!, 'annual').amount).toBeNull();
    expect(resolvePlanPrice(wellness!, 'semiannual').amount).toBeNull();
  });
});

describe('Events temporal status calculation (Africa/Douala)', () => {
  it('marks October and November 2026 events as past on December 16, 2026 and disables registration', () => {
    const dec16 = new Date('2026-12-16T18:00:00+01:00');
    const blueMotion = CLUB_EVENTS.find((e) => e.id === 'blue-motion-2026')!;
    const pinkTakeover = CLUB_EVENTS.find((e) => e.id === 'pink-takeover-2026')!;

    expect(computeEventTemporalState(blueMotion, dec16)).toEqual({
      status: 'past',
      registrationStatus: 'closed',
      canRegister: false,
    });
    expect(computeEventTemporalState(pinkTakeover, dec16)).toEqual({
      status: 'past',
      registrationStatus: 'closed',
      canRegister: false,
    });
  });

  it('computes upcoming, ongoing, past, cancelled, and registration window transitions accurately', () => {
    const sample = {
      ...CLUB_EVENTS[0],
      id: 'sample-2027',
      startsAt: '2027-02-15T09:00:00+01:00',
      endsAt: '2027-02-15T18:00:00+01:00',
      registrationOpensAt: '2027-01-15T00:00:00+01:00',
      registrationClosesAt: '2027-02-14T23:59:59+01:00',
      cancelledAt: null,
      manualRegistrationClosed: false,
      registrationMode: 'open' as const,
    };

    // Before registration opens
    expect(computeEventTemporalState(sample, new Date('2027-01-10T12:00:00+01:00'))).toEqual({
      status: 'upcoming',
      registrationStatus: 'closed',
      canRegister: false,
    });

    // While registration is open
    expect(computeEventTemporalState(sample, new Date('2027-02-01T12:00:00+01:00'))).toEqual({
      status: 'upcoming',
      registrationStatus: 'open',
      canRegister: true,
    });

    // During event day (registration closed)
    expect(computeEventTemporalState(sample, new Date('2027-02-15T12:00:00+01:00'))).toEqual({
      status: 'ongoing',
      registrationStatus: 'closed',
      canRegister: false,
    });

    // After event ends
    expect(computeEventTemporalState(sample, new Date('2027-02-16T10:00:00+01:00'))).toEqual({
      status: 'past',
      registrationStatus: 'closed',
      canRegister: false,
    });

    // Cancelled event
    expect(
      computeEventTemporalState(
        { ...sample, cancelledAt: '2027-01-20T00:00:00+01:00' },
        new Date('2027-02-01T12:00:00+01:00'),
      ),
    ).toEqual({
      status: 'cancelled',
      registrationStatus: 'closed',
      canRegister: false,
    });

    // Manual registration closure
    expect(
      computeEventTemporalState(
        { ...sample, manualRegistrationClosed: true },
        new Date('2027-02-01T12:00:00+01:00'),
      ),
    ).toEqual({
      status: 'upcoming',
      registrationStatus: 'closed',
      canRegister: false,
    });
  });
});

describe('Form validation & Cameroonian/international phone numbers', () => {
  it('validates names, emails, phones, and past dates properly', () => {
    expect(validateFullName('Jean Dupont')).toBe(true);
    expect(validateFullName('A')).toBe(false);
    expect(validateEmail('client@example.cm')).toBe(true);
    expect(validateEmail('invalid@')).toBe(false);

    expect(validatePhoneNumber('+237 682 98 65 55')).toBe(true);
    expect(validatePhoneNumber('682986555')).toBe(true);
    expect(validatePhoneNumber('+33 6 12 34 56 78')).toBe(true);
    expect(validatePhoneNumber('12345')).toBe(false);
    expect(validatePhoneNumber('abc123456')).toBe(false);

    const refNow = new Date('2026-12-16T12:00:00+01:00');
    expect(isPastDateInDouala('2026-12-15', refNow)).toBe(true);
    expect(isPastDateInDouala('2026-12-16', refNow)).toBe(false);
    expect(isPastDateInDouala('2027-01-05', refNow)).toBe(false);
  });
});

describe('CRM privacy, WhatsApp dispatch & UTM attribution', () => {
  it('never stores PII in localStorage or sessionStorage on submission fallback', async () => {
    const mockLocal = createMemoryStorage();
    const mockSession = createMemoryStorage();
    mockLocal.setItem('fitin_crm_draft_leads_v1', JSON.stringify([{ name: 'Legacy PII' }]));

    Object.defineProperty(globalThis, 'window', {
      value: {
        location: {
          pathname: '/contact',
          search: '?utm_source=instagram&utm_medium=social&utm_campaign=launch&utm_term=fitness_yaounde',
          hostname: 'fitininternational.com',
        },
      },
      configurable: true,
    });
    Object.defineProperty(globalThis, 'document', {
      value: { referrer: '', cookie: '' },
      configurable: true,
    });
    Object.defineProperty(globalThis, 'localStorage', { value: mockLocal, configurable: true });
    Object.defineProperty(globalThis, 'sessionStorage', { value: mockSession, configurable: true });

    purgeLegacyPiiStorage();
    expect(mockLocal.getItem('fitin_crm_draft_leads_v1')).toBeNull();

    const res = await submitCrmLead({
      name: 'Client Privé',
      phone: '+237 682 98 65 55',
      email: 'prive@example.org',
      serviceType: 'visite',
      selectedService: 'Visite de FIT IN',
      acquisitionSource: 'Instagram',
      consent: true,
      language: 'fr',
    });

    expect(res.mode).toBe('whatsapp_fallback');
    expect(res.leadId).toBeNull();
    expect(mockLocal.getItem('fitin_crm_draft_leads_v1')).toBeNull();

    for (let i = 0; i < mockLocal.length; i++) {
      const val = mockLocal.getItem(mockLocal.key(i)!)!;
      expect(val).not.toContain('Client Privé');
      expect(val).not.toContain('prive@example.org');
    }
    for (let i = 0; i < mockSession.length; i++) {
      const val = mockSession.getItem(mockSession.key(i)!)!;
      expect(val).not.toContain('Client Privé');
      expect(val).not.toContain('prive@example.org');
    }

    const attribution = captureAndGetAttribution('/contact');
    expect(attribution.utmParams.utm_term).toBe('fitness_yaounde');
    expect(attribution.firstSource).toBe('Instagram');
    expect(deriveAcquisitionChannel({ utm_source: 'facebook' }, '')).toBe('Facebook');
    expect(deriveAcquisitionChannel({}, 'https://www.google.com/search?q=gym+yaounde')).toBe(
      'Google Organic',
    );
  });

  it('builds clean encoded WhatsApp URL to +237 682 98 65 55 without internal UTM noise', () => {
    const url = buildWhatsappDispatchUrl({
      idempotencyKey: '11111111-1111-4111-8111-111111111111',
      name: 'Client Test',
      phone: '+237 682 98 65 55',
      email: 'client@example.org',
      serviceType: 'abonnement',
      selectedService: 'Abonnement',
      selectedPlan: 'Premium — 90 000 FCFA / mois',
      totalAmountFcfa: 140000,
      acquisitionSource: 'Instagram',
      sourcePage: '/',
      attribution: {
        firstSource: 'Instagram',
        lastSource: 'Instagram',
        landingPage: '/',
        conversionPage: '/',
        utmParams: { utm_campaign: 'secret_internal_tag' },
      },
      utmParams: { utm_campaign: 'secret_internal_tag' },
      submittedAt: '2026-12-16T08:00:00.000Z',
      consent: true,
      language: 'fr',
    });

    expect(url.startsWith('https://wa.me/237682986555?text=')).toBe(true);
    const decoded = decodeURIComponent(url.split('?text=')[1]);
    expect(decoded).toContain('Client Test');
    expect(decoded).toMatch(/140\s?000 FCFA/);
    expect(decoded).not.toContain('secret_internal_tag');
    expect(decoded).not.toContain('Page d’origine');
  });
});

describe('Analytics privacy, clinical suppression & cookie consent', () => {
  it('strips PII, suppresses clinical interests from ad platforms, and enforces consent gates', () => {
    const mockLocal = createMemoryStorage();
    const gtagCalls: unknown[][] = [];
    const fbqCalls: unknown[][] = [];

    Object.defineProperty(globalThis, 'window', {
      value: {
        location: { hostname: 'fitininternational.com', pathname: '/services' },
        gtag: (...args: unknown[]) => gtagCalls.push(args),
        fbq: (...args: unknown[]) => fbqCalls.push(args),
      },
      configurable: true,
    });
    Object.defineProperty(globalThis, 'document', {
      value: { cookie: '' },
      configurable: true,
    });
    Object.defineProperty(globalThis, 'localStorage', { value: mockLocal, configurable: true });
    resetAnalyticsSessionForTests();

    const sanitized = sanitizeEventParams({
      service_category: 'wellness',
      plan_id: 'premium',
      language: 'fr',
      name: 'Should Be Stripped',
      email: 'secret@example.org',
      phone: '+237600000000',
      medical_note: 'Should Be Stripped',
    });
    expect(sanitized).toEqual({
      service_category: 'wellness',
      plan_id: 'premium',
      language: 'fr',
    });

    expect(isSensitiveClinicalPayload({ service_category: 'clinique' })).toBe(true);
    expect(sanitizeEventParams({ service_category: 'clinique' }).service_category).toBe(
      'general_club_inquiry',
    );

    // Pending consent: zero calls
    expect(getConsentPreferences().status).toBe('pending');
    trackEvent('page_view', { page_path: '/', language: 'fr' });
    expect(gtagCalls.length).toBe(0);
    expect(fbqCalls.length).toBe(0);

    // Analytics-only consent: GA4 receives non-PII, Meta Pixel does not
    saveConsentPreferences({ analytics: true, marketing: false });
    trackEvent('page_view', { page_path: '/services', language: 'fr' });
    expect(gtagCalls.length).toBe(1);
    expect(fbqCalls.length).toBe(0);

    // Full consent: clinical events still NEVER sent to Meta Pixel
    saveConsentPreferences({ analytics: true, marketing: true });
    trackEvent('generate_lead', { service_category: 'clinique', language: 'fr' });
    expect(fbqCalls.length).toBe(0);

    // Non-clinical lead sends to Meta Pixel with eventID
    trackEvent('generate_lead', {
      service_category: 'wellness',
      language: 'fr',
      event_id: 'evt-123',
    });
    expect(fbqCalls.length).toBe(1);
    expect(fbqCalls[0][0]).toBe('track');
    expect(fbqCalls[0][1]).toBe('Lead');
  });
});

describe('Bilingual routing, SEO config, media authenticity & Cloudflare deployment rules', () => {
  it('maps FR/EN routes reciprocally while preserving UTM query params', () => {
    expect(detectLangFromPathname('/')).toBe('fr');
    expect(detectLangFromPathname('/services')).toBe('fr');
    expect(detectLangFromPathname('/en/')).toBe('en');
    expect(detectLangFromPathname('/en/services')).toBe('en');

    expect(localizePath('/services#clinique', 'en')).toBe('/en/services#clinique');
    expect(localizePath('/en/about', 'fr')).toBe('/a-propos');

    expect(
      switchLanguageUrl('/services', '?utm_source=meta&utm_campaign=fall', '#wellness', 'en'),
    ).toBe('/en/services?utm_source=meta&utm_campaign=fall#wellness');
    expect(switchLanguageUrl('/en/events', '', '', 'fr')).toBe('/evenements');
  });

  it('produces valid canonicals, reciprocal hreflang, and Schema.org JSON-LD per route', () => {
    expect(INDEXABLE_ROUTES.length).toBe(6);
    expect(getCanonicalUrl('/en/services')).toBe('https://fitininternational.com/en/services');
    expect(getAlternateLinks('/services')).toEqual({
      frUrl: 'https://fitininternational.com/services',
      enUrl: 'https://fitininternational.com/en/services',
      xDefaultUrl: 'https://fitininternational.com/services',
    });

    const schema = buildRouteStructuredData({
      routeKey: 'home',
      title: SEO_CONFIG.home.title.fr,
      description: SEO_CONFIG.home.description.fr,
      pathname: '/',
      lang: 'fr',
    });
    expect(schema).not.toBeNull();
    expect(JSON.stringify(schema)).toContain('HealthClub');
    expect(JSON.stringify(schema)).toContain('OfferCatalog');
    expect(JSON.stringify(schema)).not.toContain('info@fitininternational.com');
  });

  it('keeps placeholder coaches unpublished, schedule unconfirmed, and all gallery assets valid', () => {
    expect(getPublishedCoaches()).toEqual([]);
    expect(SCHEDULE_CONFIRMED).toBe(false);
    expect(CONFIRMED_WEEKLY_SESSIONS).toEqual([]);
    expect(DISCIPLINE_FILTERS.length).toBe(7);
    expect(STUDIO_DISCIPLINES.length).toBe(6);
    expect(FAQ_ITEMS.length).toBe(5);
    expect(CONTACT_INFO.phoneDisplay).toBe('+237 682 98 65 55');

    const publicDir = path.resolve(process.cwd(), 'public');
    for (const item of GALLERY_ITEMS) {
      expect(item.src.startsWith('/images/')).toBe(true);
      const resolved = path.join(publicDir, item.src.replace(/^\//, ''));
      expect(fs.existsSync(resolved)).toBe(true);
    }

    for (const reg of MEDIA_REGISTRY) {
      const resolved = path.join(publicDir, reg.path.replace(/^\//, ''));
      expect(fs.existsSync(resolved)).toBe(true);
    }
  });

  it('enforces Cloudflare redirects without global 200 catch-all and strict security headers', () => {
    const redirects = fs.readFileSync(path.resolve(process.cwd(), 'public/_redirects'), 'utf8');
    const headers = fs.readFileSync(path.resolve(process.cwd(), 'public/_headers'), 'utf8');

    expect(redirects).toContain('/fr/maison              /                              301');
    expect(redirects).toContain('/membership/            /en/#membership                301');
    expect(redirects).not.toMatch(/^\s*\/\*\s+\/index\.html\s+200/m);
    expect(headers).toContain('X-Content-Type-Options: nosniff');
    expect(headers).toContain('Content-Security-Policy:');
    expect(headers).not.toContain("script-src 'self' 'unsafe-inline'");
  });
});
