/**
 * Consent-gated Analytics & Attribution Adapter (GA4 + Meta Pixel ready).
 * - Never loads third-party trackers unless explicit consent is granted AND valid IDs exist.
 * - Separates Necessary, Analytics (GA4), and Marketing (Meta Pixel) categories.
 * - Never transmits PII or clinical/health-related interests to ad platforms.
 * - Never triggers fake Lead/Purchase conversions on local WhatsApp preparation.
 */

export type ConsentStatus = 'pending' | 'accepted' | 'declined' | 'custom';

export interface ConsentPreferences {
  status: ConsentStatus;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt?: string;
}

export type FitInAnalyticsEvent =
  | 'page_view'
  | 'view_service'
  | 'select_membership'
  | 'booking_start'
  | 'booking_step_complete'
  | 'booking_prepared'
  | 'click_whatsapp'
  | 'click_phone'
  | 'contact_form_attempt'
  | 'generate_lead'
  | 'event_registration_request'
  | 'event_registration_confirmed'
  | 'get_directions'
  | 'language_change';

const CONSENT_STORAGE_KEY = 'fitin_consent_v2';
const LEGACY_CONSENT_KEY = 'fitin_consent_v1';

const SENSITIVE_CATEGORIES = new Set(['clinique', 'clinic']);

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[][];
      loaded?: boolean;
      version?: string;
      push?: (...args: unknown[]) => void;
    };
    _fbq?: unknown;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

let initializedGa = false;
let initializedPixel = false;
let lastTrackedPagePath: string | null = null;

function getAnalyticsEnv(): { gaId?: string; pixelId?: string } {
  const env = (import.meta as { env?: Record<string, string | undefined> })?.env;
  const gaRaw = env?.VITE_GA_MEASUREMENT_ID?.trim();
  const pixelRaw = env?.VITE_META_PIXEL_ID?.trim();
  return {
    gaId: gaRaw && /^G-[A-Z0-9]+$/i.test(gaRaw) ? gaRaw : undefined,
    pixelId: pixelRaw && /^\d{10,20}$/.test(pixelRaw) ? pixelRaw : undefined,
  };
}

export function getConsentPreferences(): ConsentPreferences {
  if (typeof window === 'undefined') {
    return { status: 'pending', necessary: true, analytics: false, marketing: false };
  }
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ConsentPreferences>;
      if (
        parsed &&
        (parsed.status === 'accepted' ||
          parsed.status === 'declined' ||
          parsed.status === 'custom')
      ) {
        return {
          status: parsed.status,
          necessary: true,
          analytics: Boolean(parsed.analytics),
          marketing: Boolean(parsed.marketing),
          updatedAt: parsed.updatedAt,
        };
      }
    }
    const legacy = localStorage.getItem(LEGACY_CONSENT_KEY);
    if (legacy === 'accepted') {
      return { status: 'accepted', necessary: true, analytics: true, marketing: true };
    }
    if (legacy === 'declined') {
      return { status: 'declined', necessary: true, analytics: false, marketing: false };
    }
  } catch {
    // Ignore storage read errors
  }
  return { status: 'pending', necessary: true, analytics: false, marketing: false };
}

export function getConsentStatus(): ConsentStatus {
  return getConsentPreferences().status;
}

function expireNonEssentialCookies(): void {
  if (typeof document === 'undefined') return;
  const cookieNames = document.cookie
    .split(';')
    .map((c) => c.trim().split('=')[0])
    .filter((name) => name === '_ga' || name.startsWith('_ga_') || name === '_gid' || name === '_fbp' || name === '_fbc');

  const hostParts = window.location.hostname.split('.');
  const domainCandidates = ['', window.location.hostname];
  if (hostParts.length >= 2) {
    domainCandidates.push(`.${hostParts.slice(-2).join('.')}`);
  }

  cookieNames.forEach((name) => {
    domainCandidates.forEach((domain) => {
      const domainAttr = domain ? `; domain=${domain}` : '';
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainAttr}`;
    });
  });
}

export function saveConsentPreferences(input: {
  analytics: boolean;
  marketing: boolean;
}): ConsentPreferences {
  const status: ConsentStatus =
    input.analytics && input.marketing
      ? 'accepted'
      : !input.analytics && !input.marketing
        ? 'declined'
        : 'custom';

  const prefs: ConsentPreferences = {
    status,
    necessary: true,
    analytics: input.analytics,
    marketing: input.marketing,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
      localStorage.removeItem(LEGACY_CONSENT_KEY);
    } catch {
      // Ignore storage errors
    }

    const { gaId } = getAnalyticsEnv();
    if (gaId) {
      window[`ga-disable-${gaId}`] = !prefs.analytics;
    }

    if (!prefs.analytics && !prefs.marketing) {
      expireNonEssentialCookies();
    }

    applyConsentToTrackers(prefs);
  }

  return prefs;
}

export function setConsentStatus(status: 'accepted' | 'declined'): ConsentPreferences {
  return saveConsentPreferences({
    analytics: status === 'accepted',
    marketing: status === 'accepted',
  });
}

export function applyConsentToTrackers(prefs: ConsentPreferences = getConsentPreferences()): void {
  if (typeof window === 'undefined') return;
  const { gaId, pixelId } = getAnalyticsEnv();

  if (prefs.analytics && gaId) {
    window[`ga-disable-${gaId}`] = false;
    if (!initializedGa) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag(...args: unknown[]) {
        window.dataLayer?.push(args);
      };
      window.gtag('js', new Date());
      window.gtag('config', gaId, {
        send_page_view: false,
        anonymize_ip: true,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });

      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(script);
      initializedGa = true;
    }
  }

  if (prefs.marketing && pixelId && !initializedPixel) {
    if (!window.fbq) {
      const fbqFn = function fbq(...args: unknown[]) {
        if (fbqFn.callMethod) {
          fbqFn.callMethod(...args);
        } else {
          fbqFn.queue?.push(args);
        }
      } as NonNullable<Window['fbq']>;
      fbqFn.push = fbqFn;
      fbqFn.loaded = true;
      fbqFn.version = '2.0';
      fbqFn.queue = [];
      window.fbq = fbqFn;
      window._fbq = fbqFn;
    }

    const fbScript = document.createElement('script');
    fbScript.async = true;
    fbScript.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(fbScript);

    window.fbq('init', pixelId);
    initializedPixel = true;
  }
}

export function initializeAnalyticsIfConsented(): void {
  applyConsentToTrackers(getConsentPreferences());
}

const PII_SAFE_KEYS = new Set([
  'page_path',
  'service_category',
  'plan_id',
  'billing_period',
  'source',
  'language',
  'event_title',
  'action_location',
  'step_number',
  'event_id',
]);

export function sanitizePagePath(rawPath: string): string {
  const withoutHash = rawPath.split('#')[0] || '/';
  const cleanPath = withoutHash.split('?')[0] || '/';
  return cleanPath;
}

export function isSensitiveClinicalPayload(
  params?: Record<string, string | number | boolean | undefined>,
): boolean {
  if (!params) return false;
  const category = String(params.service_category || '').toLowerCase();
  const actionLoc = String(params.action_location || '').toLowerCase();
  return SENSITIVE_CATEGORIES.has(category) || actionLoc.includes('clinic') || actionLoc.includes('clinique');
}

export function sanitizeEventParams(
  params?: Record<string, string | number | boolean | undefined>,
): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  if (!params) return clean;
  const sensitive = isSensitiveClinicalPayload(params);

  Object.entries(params).forEach(([key, value]) => {
    if (!PII_SAFE_KEYS.has(key) || value === undefined) return;
    if (key === 'page_path' && typeof value === 'string') {
      clean[key] = sanitizePagePath(value);
      return;
    }
    if (key === 'service_category' && sensitive) {
      clean[key] = 'general_club_inquiry';
      return;
    }
    clean[key] = value;
  });
  return clean;
}

export function createEventId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `evt-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

export function trackEvent(
  eventName: FitInAnalyticsEvent,
  params?: Record<string, string | number | boolean | undefined>,
): void {
  if (typeof window === 'undefined') return;
  const prefs = getConsentPreferences();
  if (!prefs.analytics && !prefs.marketing) return;

  const isSensitive = isSensitiveClinicalPayload(params);
  const safeParams = sanitizeEventParams(params);

  if (eventName === 'page_view') {
    const cleanPath = String(safeParams.page_path || '/');
    if (lastTrackedPagePath === cleanPath) return;
    lastTrackedPagePath = cleanPath;
  }

  if (prefs.analytics && typeof window.gtag === 'function') {
    window.gtag('event', eventName, safeParams);
  }

  // Never send clinical/health-related events to advertising platforms (Meta Pixel)
  if (prefs.marketing && !isSensitive && typeof window.fbq === 'function') {
    const eventID = typeof safeParams.event_id === 'string' ? safeParams.event_id : undefined;
    const opts = eventID ? { eventID } : undefined;

    if (eventName === 'page_view') {
      window.fbq('track', 'PageView', {}, opts);
    } else if (eventName === 'generate_lead') {
      window.fbq(
        'track',
        'Lead',
        { content_category: safeParams.service_category || 'general' },
        opts,
      );
    } else if (eventName === 'click_whatsapp' || eventName === 'click_phone') {
      window.fbq('track', 'Contact', {}, opts);
    } else if (eventName === 'view_service' || eventName === 'select_membership') {
      window.fbq('track', 'ViewContent', {}, opts);
    } else if (eventName === 'event_registration_confirmed') {
      window.fbq('track', 'CompleteRegistration', {}, opts);
    }
  }
}

export function resetAnalyticsSessionForTests(): void {
  lastTrackedPagePath = null;
  initializedGa = false;
  initializedPixel = false;
}
