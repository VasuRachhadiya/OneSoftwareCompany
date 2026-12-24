/**
 * Central Compliance Configuration for OneSoftwareCompany.
 *
 * INTERNAL NOTICE: These templates are auto-generated from the real codebase inventory
 * and must be reviewed by qualified legal counsel before commercial publication.
 * Replace every TODO_* placeholder (or set the matching env variable) before launch.
 */

export interface StorageItemDisclosure {
  name: string;
  storageType: 'localStorage' | 'sessionStorage' | 'cookie';
  category: 'essential' | 'preferences' | 'external_cdn';
  purpose: string;
  retention: string;
  optional: boolean;
}

export interface ThirdPartyServiceDisclosure {
  name: string;
  provider: string;
  purpose: string;
  dataShared: string;
  conditional: string;
  privacyUrl: string;
}

export interface ComplianceFeatureFlags {
  hasUserAccounts: boolean;
  hasBackendOrDatabase: boolean;
  hasAnalyticsOrAds: boolean;
  hasPaymentsOrSubscriptions: boolean;
  hasAiFeatures: boolean;
  isAndroidOrPlayStore: boolean;
}

export const COMPLIANCE_CONFIG = {
  appName: 'OneSoftwareCompany',
  packageName: 'one-software-company',
  platform: 'Web (Next.js App Router)',
  legalEntityName: process.env.NEXT_PUBLIC_LEGAL_ENTITY_NAME || 'TODO_LEGAL_NAME',
  registeredLocation:
    process.env.NEXT_PUBLIC_REGISTERED_LOCATION || 'TODO_CITY_STATE_INDIA',
  supportEmail:
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'TODO_SUPPORT_EMAIL@example.com',
  grievanceOfficerName:
    process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER_NAME || 'TODO_GRIEVANCE_OFFICER_NAME',
  grievanceOfficerEmail:
    process.env.NEXT_PUBLIC_GRIEVANCE_EMAIL || 'TODO_GRIEVANCE_EMAIL@example.com',
  policyVersion: '1.0.0',
  effectiveDate: '2026-12-24',
  auditLogRetentionDays: 365,
  gdprResponseDays: 30,
  dpdpResponseDays: 90,
  consumerProtectionResponseDays: 30,
  grievanceAckHours: 48,
  preErasureNoticeHours: 48,

  /** Auto-detected strictly from codebase inspection */
  features: {
    hasUserAccounts: false,
    hasBackendOrDatabase: true, // Next.js API Route Handlers (/api/agent/stream, /api/health, /api/compliance/*); no persistent DB
    hasAnalyticsOrAds: false,
    hasPaymentsOrSubscriptions: false,
    hasAiFeatures: true, // @google/genai streaming orchestration + 8 AI agent workstations
    isAndroidOrPlayStore: false,
  } satisfies ComplianceFeatureFlags,

  /** Real client-side storage keys actually used in the codebase (zero cookies set) */
  storageInventory: [
    {
      name: 'osc_theme',
      storageType: 'localStorage',
      category: 'essential',
      purpose: 'Stores Dark Studio / Bright Modern Office UI theme preference.',
      retention: 'Until cleared by user',
      optional: false,
    },
    {
      name: 'osc_consent_prefs',
      storageType: 'localStorage',
      category: 'essential',
      purpose: 'Stores versioned privacy consent choices, GPC status, and AI disclosure acknowledgment.',
      retention: '365 days (or until withdrawn/cleared)',
      optional: false,
    },
    {
      name: 'osc_gemini_model',
      storageType: 'localStorage',
      category: 'preferences',
      purpose: 'Remembers the selected Google Gemini model (e.g., gemini-2.5-flash).',
      retention: 'Until cleared by user',
      optional: true,
    },
    {
      name: 'osc_gemini_api_key',
      storageType: 'localStorage',
      category: 'preferences',
      purpose:
        'Optional user-supplied Google Gemini API key (only stored if the user explicitly enters and saves it in Settings; never required in Demo Mode).',
      retention: 'Until user clicks Clear Key or wipes browser data',
      optional: true,
    },
    {
      name: 'osc_grievance_tickets',
      storageType: 'localStorage',
      category: 'essential',
      purpose: 'Stores client-side confirmation copies of grievance ticket receipts submitted by the user.',
      retention: 'Until cleared by user',
      optional: false,
    },
    {
      name: 'osc_privacy_requests',
      storageType: 'localStorage',
      category: 'essential',
      purpose: 'Stores client-side tracking copies of privacy rights requests (export, correction, erasure, nomination).',
      retention: 'Until cleared by user',
      optional: false,
    },
  ] satisfies StorageItemDisclosure[],

  /** Real third-party processors / external network origins detected in code */
  thirdPartyServices: [
    {
      name: 'Google Gemini API (@google/genai)',
      provider: 'Google LLC',
      purpose: 'Powers live streaming responses across the 8 AI software workstations when Live Gemini Mode is enabled.',
      dataShared: 'Prompt text, project title, targeted instructions, upstream artifact excerpts, and API key header (only in Live Mode; Demo Mode makes zero calls to Google).',
      conditional: 'Only when Live Gemini Mode is active (API key provided by user or server env).',
      privacyUrl: 'https://ai.google.dev/gemini-api/terms',
    },
    {
      name: 'Monaco Editor CDN (@monaco-editor/react)',
      provider: 'jsDelivr / Microsoft Monaco Editor',
      purpose: 'Optionally loads rich syntax-highlighted code editor assets in the workstation Artifacts & Code tab.',
      dataShared: 'Standard HTTP request metadata (IP address, user-agent) sent to CDN when enabled.',
      conditional: 'Only when the user opts into "External Code Editor CDN" in Privacy Settings (otherwise the built-in offline plain editor is used).',
      privacyUrl: 'https://www.jsdelivr.com/terms/privacy-policy-jsdelivr-net',
    },
    {
      name: 'Browser Web Speech API (optional voice input)',
      provider: 'User Browser Vendor (e.g., Chrome/Edge)',
      purpose: 'Converts spoken Boss commands into text inside the command bar.',
      dataShared: 'Audio processed by the browser vendor speech recognition service when the user explicitly clicks the microphone icon.',
      conditional: 'Only when user clicks the microphone button.',
      privacyUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API',
    },
    {
      name: 'Google Fonts (preview iframe only)',
      provider: 'Google LLC',
      purpose: 'Loads Inter and Space Grotesk fonts inside exported/previewed HTML generated in Demo Mode.',
      dataShared: 'Standard HTTP font request metadata when opening generated Live Preview.',
      conditional: 'Inside Live Preview modal / exported preview HTML.',
      privacyUrl: 'https://policies.google.com/privacy',
    },
  ] satisfies ThirdPartyServiceDisclosure[],

  /** Real routes exposed by this compliance layer */
  routes: [
    { path: '/privacy-policy', label: 'Privacy Policy' },
    { path: '/terms', label: 'Terms of Service' },
    { path: '/cookies', label: 'Cookies & Storage' },
    { path: '/grievance', label: 'Grievance Redressal' },
    { path: '/privacy-rights', label: 'Privacy Rights' },
    { path: '/delete-account', label: 'Delete Data' },
    { path: '/accessibility', label: 'Accessibility' },
    { path: '/licenses', label: 'Open-Source Licenses' },
  ],
} as const;

export function getPublicBaseUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_BASE_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, '');
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'http://localhost:3000';
}

export function getLegalLink(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${getPublicBaseUrl()}${normalized}`;
}
