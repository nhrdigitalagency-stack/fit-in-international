const env = (import.meta as { env?: Record<string, string | undefined> })?.env;

/**
 * Production feature flags. Unconfigured or unfinished modules stay disabled publicly.
 */
export const FEATURES = {
  aiConciergeEnabled: env?.VITE_ENABLE_FITIN_AI === 'true',
  crmEndpoint: env?.VITE_CRM_ENDPOINT?.trim() || '/api/leads',
  crmEnabled: env?.VITE_CRM_ENABLED === 'true' || Boolean(env?.VITE_CRM_ENDPOINT?.trim()),
} as const;
