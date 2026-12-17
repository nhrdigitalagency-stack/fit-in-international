export const FIELD_LIMITS = {
  nameMax: 120,
  phoneMax: 30,
  emailMax: 160,
  companyMax: 120,
  subjectMax: 160,
  messageMax: 1500,
} as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export function validateFullName(value: string): boolean {
  const clean = normalizeWhitespace(value);
  return clean.length >= 2 && clean.length <= FIELD_LIMITS.nameMax;
}

export function validateEmail(value: string): boolean {
  const clean = value.trim();
  return clean.length > 0 && clean.length <= FIELD_LIMITS.emailMax && EMAIL_REGEX.test(clean);
}

/**
 * Validates Cameroonian (+237 6XX XX XX XX / 6XXXXXXXX / 2XXXXXXXX)
 * and international E.164 phone numbers (8 to 15 digits).
 */
export function validatePhoneNumber(value: string): boolean {
  const raw = value.trim();
  if (!raw || raw.length > FIELD_LIMITS.phoneMax) return false;
  if (!/^[+\d\s().-]+$/.test(raw)) return false;

  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('237')) {
    const local = digits.slice(3);
    return /^[26]\d{8}$/.test(local);
  }
  if (/^[26]\d{8}$/.test(digits)) {
    return true;
  }
  return digits.length >= 8 && digits.length <= 15;
}

export function normalizePhoneNumber(value: string): string {
  return normalizeWhitespace(value);
}

export function getTodayDateInDouala(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Douala',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

export function isPastDateInDouala(dateStr: string, now: Date = new Date()): boolean {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  return dateStr < getTodayDateInDouala(now);
}
