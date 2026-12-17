import { FEATURES } from '../config/features';
import { CONTACT_INFO } from '../data/contact';
import { BookingRequestType, Lang } from '../types';
import {
  FIELD_LIMITS,
  normalizePhoneNumber,
  normalizeWhitespace,
} from './validation';

export type { Lang };

export interface UtmAttribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
}

export interface MarketingAttribution {
  firstSource: string;
  lastSource: string;
  landingPage: string;
  conversionPage: string;
  utmParams: UtmAttribution;
}

export interface CrmLeadPayload {
  idempotencyKey: string;
  name: string;
  phone: string;
  email: string;
  serviceType?: BookingRequestType | 'contact';
  selectedService: string;
  selectedPlan?: string;
  selectedEvent?: string;
  desiredDate?: string;
  company?: string;
  participants?: string;
  duration?: string;
  subject?: string;
  message?: string;
  totalAmountFcfa?: number;
  acquisitionSource: string;
  sourcePage: string;
  attribution: MarketingAttribution;
  utmParams: UtmAttribution;
  submittedAt: string;
  consent: boolean;
  language: Lang;
  website?: string; // Honeypot field (always empty for real users)
}

export interface CrmSubmissionResult {
  mode: 'crm_saved' | 'whatsapp_fallback';
  leadId: string | null;
  message: string;
  whatsappUrl: string;
  payload: CrmLeadPayload;
}

const LEGACY_DRAFT_LEADS_KEY = 'fitin_crm_draft_leads_v1';
const ATTRIBUTION_SESSION_KEY = 'fitin_attribution_v2';

/**
 * Purges any legacy PII previously saved in localStorage by older builds.
 */
export function purgeLegacyPiiStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(LEGACY_DRAFT_LEADS_KEY);
    sessionStorage.removeItem(LEGACY_DRAFT_LEADS_KEY);
  } catch {
    // Ignore storage access errors
  }
}

function sanitizeUtmValue(raw: string | null): string | undefined {
  if (!raw) return undefined;
  const clean = raw.replace(/[^\w\-./:@ ]/g, '').trim().slice(0, 120);
  return clean || undefined;
}

export function deriveAcquisitionChannel(
  utm: UtmAttribution,
  referrer: string,
): string {
  const src = (utm.utm_source || '').toLowerCase();
  const med = (utm.utm_medium || '').toLowerCase();

  if (src.includes('instagram') || src === 'ig') return 'Instagram';
  if (src.includes('facebook') || src === 'fb') return 'Facebook';
  if (src.includes('tiktok')) return 'TikTok';
  if (src.includes('google') && (med.includes('cpc') || med.includes('ppc') || med.includes('paid'))) {
    return 'Google Ads';
  }
  if (src.includes('google')) return 'Google';
  if (utm.utm_source) return utm.utm_source;

  if (referrer) {
    try {
      const host = new URL(referrer).hostname.replace(/^www\./, '');
      if (host && host !== 'fitininternational.com') {
        if (host.includes('google.')) return 'Google Organic';
        if (host.includes('instagram.')) return 'Instagram';
        if (host.includes('facebook.') || host.includes('fb.')) return 'Facebook';
        if (host.includes('tiktok.')) return 'TikTok';
        return `Referral (${host})`;
      }
    } catch {
      // Ignore malformed referrer
    }
  }

  return 'Direct';
}

/**
 * Captures UTM parameters (including utm_term) and first/last touch attribution
 * without storing any personal data.
 */
export function captureAndGetAttribution(currentPath?: string): MarketingAttribution {
  const fallbackPath =
    currentPath || (typeof window !== 'undefined' ? window.location.pathname : '/');

  if (typeof window === 'undefined') {
    return {
      firstSource: 'Direct',
      lastSource: 'Direct',
      landingPage: fallbackPath,
      conversionPage: fallbackPath,
      utmParams: {},
    };
  }

  const params = new URLSearchParams(window.location.search);
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;

  let stored: Partial<MarketingAttribution> = {};
  try {
    const raw = sessionStorage.getItem(ATTRIBUTION_SESSION_KEY);
    if (raw) stored = JSON.parse(raw) as Partial<MarketingAttribution>;
  } catch {
    stored = {};
  }

  const utmParams: UtmAttribution = { ...(stored.utmParams || {}) };
  let hasNewUtm = false;
  keys.forEach((k) => {
    const val = sanitizeUtmValue(params.get(k));
    if (val) {
      utmParams[k] = val;
      hasNewUtm = true;
    }
  });

  const derivedNow = deriveAcquisitionChannel(utmParams, document.referrer || '');
  const landingPage = stored.landingPage || fallbackPath;
  const firstSource = stored.firstSource || derivedNow;
  const lastSource = hasNewUtm || !stored.lastSource ? derivedNow : stored.lastSource;

  const next: MarketingAttribution = {
    firstSource,
    lastSource,
    landingPage,
    conversionPage: fallbackPath,
    utmParams,
  };

  try {
    sessionStorage.setItem(ATTRIBUTION_SESSION_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage error
  }

  return next;
}

export function captureAndGetUtmParams(): UtmAttribution {
  return captureAndGetAttribution().utmParams;
}

/**
 * Builds a clean, reception-friendly WhatsApp message containing only essential
 * customer inquiry details (omits internal URLs and marketing UTM telemetry).
 */
export function buildWhatsappDispatchUrl(payload: CrmLeadPayload): string {
  const base = CONTACT_INFO.whatsappHref;
  const lines =
    payload.language === 'fr'
      ? [
          'Bonjour FIT IN International,',
          `Nom : ${payload.name}`,
          `Téléphone : ${payload.phone}`,
          payload.email ? `Email : ${payload.email}` : '',
          `Demande : ${payload.selectedService}`,
          payload.selectedPlan ? `Formule : ${payload.selectedPlan}` : '',
          payload.selectedEvent ? `Événement : ${payload.selectedEvent}` : '',
          payload.desiredDate ? `Date souhaitée : ${payload.desiredDate}` : '',
          payload.company ? `Entreprise : ${payload.company}` : '',
          payload.participants ? `Participants : ${payload.participants}` : '',
          payload.duration ? `Durée : ${payload.duration}` : '',
          payload.totalAmountFcfa
            ? `Estimation indicative : ${payload.totalAmountFcfa.toLocaleString('fr-FR')} FCFA`
            : '',
          payload.subject ? `Sujet : ${payload.subject}` : '',
          payload.message ? `Précisions : ${payload.message}` : '',
        ]
      : [
          'Hello FIT IN International,',
          `Name: ${payload.name}`,
          `Phone: ${payload.phone}`,
          payload.email ? `Email: ${payload.email}` : '',
          `Inquiry: ${payload.selectedService}`,
          payload.selectedPlan ? `Plan: ${payload.selectedPlan}` : '',
          payload.selectedEvent ? `Event: ${payload.selectedEvent}` : '',
          payload.desiredDate ? `Preferred date: ${payload.desiredDate}` : '',
          payload.company ? `Company: ${payload.company}` : '',
          payload.participants ? `Participants: ${payload.participants}` : '',
          payload.duration ? `Duration: ${payload.duration}` : '',
          payload.totalAmountFcfa
            ? `Estimated total: ${payload.totalAmountFcfa.toLocaleString('en-US')} FCFA`
            : '',
          payload.subject ? `Subject: ${payload.subject}` : '',
          payload.message ? `Notes: ${payload.message}` : '',
        ];

  return `${base}?text=${encodeURIComponent(lines.filter(Boolean).join('\n'))}`;
}

export function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return '00000000-0000-4000-8000-' + Math.random().toString(16).slice(2, 14).padEnd(12, '0');
}

export async function submitCrmLead(
  input: Omit<CrmLeadPayload, 'utmParams' | 'attribution' | 'submittedAt' | 'sourcePage' | 'idempotencyKey'> & {
    idempotencyKey?: string;
    sourcePage?: string;
  },
): Promise<CrmSubmissionResult> {
  const sourcePage =
    input.sourcePage || (typeof window !== 'undefined' ? window.location.pathname : '/');
  const attribution = captureAndGetAttribution(sourcePage);

  const payload: CrmLeadPayload = {
    ...input,
    idempotencyKey: input.idempotencyKey || createIdempotencyKey(),
    name: normalizeWhitespace(input.name).slice(0, FIELD_LIMITS.nameMax),
    phone: normalizePhoneNumber(input.phone).slice(0, FIELD_LIMITS.phoneMax),
    email: input.email.trim().toLowerCase().slice(0, FIELD_LIMITS.emailMax),
    company: input.company ? normalizeWhitespace(input.company).slice(0, FIELD_LIMITS.companyMax) : undefined,
    subject: input.subject ? normalizeWhitespace(input.subject).slice(0, FIELD_LIMITS.subjectMax) : undefined,
    message: input.message ? input.message.trim().slice(0, FIELD_LIMITS.messageMax) : undefined,
    acquisitionSource: input.acquisitionSource || attribution.lastSource,
    sourcePage,
    attribution,
    utmParams: attribution.utmParams,
    submittedAt: new Date().toISOString(),
  };

  const whatsappUrl = buildWhatsappDispatchUrl(payload);

  if (FEATURES.crmEnabled && FEATURES.crmEndpoint) {
    try {
      const response = await fetch(FEATURES.crmEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': payload.idempotencyKey,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = (await response.json()) as { leadId?: string; configured?: boolean };
        if (data.leadId) {
          return {
            mode: 'crm_saved',
            leadId: data.leadId,
            message:
              payload.language === 'fr'
                ? 'Votre demande a bien été enregistrée dans notre système FIT IN. Notre équipe vous recontacte rapidement pour confirmation.'
                : 'Your inquiry has been saved in the FIT IN system. Our reception team will reach out shortly to confirm.',
            whatsappUrl,
            payload,
          };
        }
      } else if (response.status >= 400 && response.status < 500 && response.status !== 404) {
        // Validation or rate-limit rejection from server
        const errBody = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || `CRM HTTP ${response.status}`);
      }
    } catch (err) {
      if (err instanceof Error && !/fetch|network|failed/i.test(err.message) && err.message.startsWith('CRM')) {
        throw err;
      }
      // Backend unavailable / not configured -> fall through to honest WhatsApp preparation
    }
  }

  return {
    mode: 'whatsapp_fallback',
    leadId: null,
    message:
      payload.language === 'fr'
        ? 'Votre message est prêt. Aucun enregistrement automatique n’a été effectué en base : cliquez ci-dessous pour ouvrir WhatsApp et envoyer votre message à la réception (+237 682 98 65 55).'
        : 'Your inquiry is ready. No automatic database registration was made: click below to open WhatsApp and send the message yourself to reception (+237 682 98 65 55).',
    whatsappUrl,
    payload,
  };
}
