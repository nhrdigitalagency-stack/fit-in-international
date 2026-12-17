/**
 * Cloudflare Pages Function: POST /api/leads
 * Secure server-side ingestion boundary between FIT IN website and Supabase CRM.
 * Never exposes service_role or Resend keys to the client bundle.
 */

interface Env {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  FITIN_NOTIFY_EMAIL?: string;
  ALLOWED_ORIGINS?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 8;
const rateBuckets = new Map<string, number[]>();

const ALLOWED_SERVICE_TYPES = new Set([
  'visite',
  'fitness',
  'wellness',
  'clinique',
  'salle-de-reunion',
  'abonnement',
  'evenement',
  'contact',
]);

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  return false;
}

function cleanStr(val: unknown, maxLen: number): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.replace(/\s+/g, ' ').trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function isValidPhone(phone: string): boolean {
  if (!/^[+\d\s().-]+$/.test(phone) || phone.length > 30) return false;
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('237')) {
    return /^[26]\d{8}$/.test(digits.slice(3));
  }
  if (/^[26]\d{8}$/.test(digits)) return true;
  return digits.length >= 8 && digits.length <= 15;
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;

  const origin = request.headers.get('Origin');
  const allowedOrigins = (env.ALLOWED_ORIGINS || 'https://fitininternational.com')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  if (origin && !allowedOrigins.includes(origin) && !origin.endsWith('.pages.dev')) {
    return jsonResponse({ error: 'Forbidden origin' }, 403);
  }

  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown';

  if (isRateLimited(clientIp)) {
    return jsonResponse({ error: 'Too many requests. Please try again shortly.' }, 429);
  }

  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return jsonResponse(
      { configured: false, error: 'CRM endpoint not configured on this environment.' },
      503,
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  // Honeypot anti-spam check
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return jsonResponse({ error: 'Invalid submission' }, 400);
  }

  const name = cleanStr(body.name, 120);
  const phone = cleanStr(body.phone, 30);
  const emailRaw = cleanStr(body.email, 160)?.toLowerCase() ?? null;
  const selectedService = cleanStr(body.selectedService, 120);
  const serviceTypeRaw = cleanStr(body.serviceType, 40) || 'contact';
  const consent = body.consent === true;

  if (!name || name.length < 2) {
    return jsonResponse({ error: 'Valid full name is required.' }, 400);
  }
  if (!phone || !isValidPhone(phone)) {
    return jsonResponse({ error: 'Valid phone number is required.' }, 400);
  }
  if (!emailRaw || !isValidEmail(emailRaw)) {
    return jsonResponse({ error: 'Valid email address is required.' }, 400);
  }
  if (!selectedService) {
    return jsonResponse({ error: 'Selected service is required.' }, 400);
  }
  if (!consent) {
    return jsonResponse({ error: 'Explicit consent is required.' }, 400);
  }

  const idempotencyKey =
    cleanStr(request.headers.get('Idempotency-Key') || body.idempotencyKey, 64) ||
    crypto.randomUUID();

  const utm = (typeof body.utmParams === 'object' && body.utmParams !== null
    ? body.utmParams
    : {}) as Record<string, unknown>;
  const attribution = (typeof body.attribution === 'object' && body.attribution !== null
    ? body.attribution
    : {}) as Record<string, unknown>;

  const record = {
    idempotency_key: idempotencyKey,
    name,
    phone,
    email: emailRaw,
    service_type: ALLOWED_SERVICE_TYPES.has(serviceTypeRaw) ? serviceTypeRaw : 'contact',
    selected_service: selectedService,
    selected_plan: cleanStr(body.selectedPlan, 160),
    selected_event: cleanStr(body.selectedEvent, 160),
    desired_date: cleanStr(body.desiredDate, 80),
    company: cleanStr(body.company, 120),
    participants: cleanStr(body.participants, 40),
    duration: cleanStr(body.duration, 40),
    subject: cleanStr(body.subject, 160),
    message: typeof body.message === 'string' ? body.message.trim().slice(0, 1500) || null : null,
    total_amount_fcfa:
      typeof body.totalAmountFcfa === 'number' && Number.isFinite(body.totalAmountFcfa) && body.totalAmountFcfa >= 0
        ? Math.round(body.totalAmountFcfa)
        : null,
    acquisition_source: cleanStr(body.acquisitionSource, 120) || 'Direct',
    first_source: cleanStr(attribution.firstSource, 120),
    last_source: cleanStr(attribution.lastSource, 120),
    landing_page: cleanStr(attribution.landingPage, 200),
    source_page: cleanStr(body.sourcePage, 200) || '/',
    utm_source: cleanStr(utm.utm_source, 120),
    utm_medium: cleanStr(utm.utm_medium, 120),
    utm_campaign: cleanStr(utm.utm_campaign, 120),
    utm_content: cleanStr(utm.utm_content, 120),
    utm_term: cleanStr(utm.utm_term, 120),
    consent: true,
    consent_at: new Date().toISOString(),
    status: 'new',
    language: body.language === 'en' ? 'en' : 'fr',
  };

  const supabaseBase = env.SUPABASE_URL.replace(/\/$/, '');
  const insertRes = await fetch(`${supabaseBase}/rest/v1/leads?on_conflict=idempotency_key`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify(record),
  });

  if (!insertRes.ok) {
    return jsonResponse({ error: 'Unable to store lead in CRM.' }, 502);
  }

  const inserted = (await insertRes.json()) as { id?: string }[];
  const leadId = inserted?.[0]?.id;
  if (!leadId) {
    return jsonResponse({ error: 'CRM insert returned no identifier.' }, 502);
  }

  // Optional Resend commercial notification (never transmits sensitive clinical details)
  if (env.RESEND_API_KEY && env.RESEND_FROM_EMAIL && env.FITIN_NOTIFY_EMAIL) {
    const isClinic = record.service_type === 'clinique';
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: env.RESEND_FROM_EMAIL,
          to: [env.FITIN_NOTIFY_EMAIL],
          subject: `[FIT IN] Nouvelle demande (${record.selected_service})`,
          text: [
            `Lead ID: ${leadId}`,
            `Nom: ${record.name}`,
            `Téléphone: ${record.phone}`,
            `Service: ${record.selected_service}`,
            record.selected_plan ? `Formule: ${record.selected_plan}` : '',
            record.desired_date ? `Date souhaitée: ${record.desired_date}` : '',
            isClinic
              ? 'Note: demande liée à la Clinique — aucune information médicale transmise par email.'
              : record.message
                ? `Message: ${record.message}`
                : '',
            `Source: ${record.acquisition_source}`,
          ]
            .filter(Boolean)
            .join('\n'),
        }),
      });
    } catch {
      // Notification failure must not invalidate a successfully persisted lead
    }
  }

  return jsonResponse({ ok: true, leadId }, 201);
}
