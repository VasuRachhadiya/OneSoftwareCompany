'use client';

import { create } from 'zustand';
import { COMPLIANCE_CONFIG } from '@/compliance/compliance.config';

export const CONSENT_STORAGE_KEY = 'osc_consent_prefs';

export interface ConsentPreferences {
  /** Strictly necessary storage: theme, consent log, request receipts */
  essential: true;
  /** Optional external CDN code editor (Monaco from jsDelivr) */
  externalEditorCdn: boolean;
  /** Optional Gemini Live API external processing acknowledgment (Demo Mode works without this) */
  liveAiProcessing: boolean;
  /** Saved timestamp & version */
  policyVersion: string;
  updatedAtUtc: string;
  /** Auto-detected US CCPA/CPRA Global Privacy Control signal */
  gpcDetected: boolean;
  /** Whether the user has actively answered the consent banner */
  decided: boolean;
  /** Whether the EU AI Act Art. 50 AI interaction notice was acknowledged */
  aiDisclosureSeen: boolean;
}

function readGpcSignal(): boolean {
  if (typeof navigator === 'undefined') return false;
  return Boolean((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl);
}

const defaultPrefs = (gpcDetected = false): ConsentPreferences => ({
  essential: true,
  externalEditorCdn: false,
  liveAiProcessing: false,
  policyVersion: COMPLIANCE_CONFIG.policyVersion,
  updatedAtUtc: new Date().toISOString(),
  gpcDetected,
  decided: false,
  aiDisclosureSeen: false,
});

interface ConsentStoreState {
  prefs: ConsentPreferences;
  hydrated: boolean;
  settingsOpen: boolean;
  hydrate: () => void;
  openSettings: () => void;
  closeSettings: () => void;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  saveCustom: (partial: Pick<ConsentPreferences, 'externalEditorCdn' | 'liveAiProcessing'>) => void;
  acknowledgeAiDisclosure: () => void;
  resetConsent: () => void;
}

function persistPrefs(prefs: ConsentPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

export const useConsentStore = create<ConsentStoreState>((set, get) => ({
  prefs: defaultPrefs(false),
  hydrated: false,
  settingsOpen: false,

  hydrate: () => {
    if (typeof window === 'undefined') return;
    const gpc = readGpcSignal();
    try {
      const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ConsentPreferences>;
        if (parsed.policyVersion === COMPLIANCE_CONFIG.policyVersion) {
          const merged: ConsentPreferences = {
            ...defaultPrefs(gpc),
            ...parsed,
            essential: true,
            gpcDetected: gpc,
            // If browser sends GPC === true, automatically keep optional external sharing off unless overridden
            externalEditorCdn: gpc ? false : Boolean(parsed.externalEditorCdn),
          };
          set({ prefs: merged, hydrated: true });
          return;
        }
      }
    } catch {
      // corrupt JSON falls through to fresh default
    }

    const fresh = defaultPrefs(gpc);
    if (gpc) {
      // CCPA Global Privacy Control automatically opts out of non-essential external loading/sharing
      fresh.decided = true;
      fresh.externalEditorCdn = false;
      fresh.liveAiProcessing = false;
      persistPrefs(fresh);
    }
    set({ prefs: fresh, hydrated: true });
  },

  openSettings: () => set({ settingsOpen: true }),
  closeSettings: () => set({ settingsOpen: false }),

  acceptAll: () => {
    const next: ConsentPreferences = {
      ...get().prefs,
      essential: true,
      externalEditorCdn: true,
      liveAiProcessing: true,
      policyVersion: COMPLIANCE_CONFIG.policyVersion,
      updatedAtUtc: new Date().toISOString(),
      decided: true,
    };
    persistPrefs(next);
    set({ prefs: next, settingsOpen: false });
  },

  rejectNonEssential: () => {
    const next: ConsentPreferences = {
      ...get().prefs,
      essential: true,
      externalEditorCdn: false,
      liveAiProcessing: false,
      policyVersion: COMPLIANCE_CONFIG.policyVersion,
      updatedAtUtc: new Date().toISOString(),
      decided: true,
    };
    persistPrefs(next);
    set({ prefs: next, settingsOpen: false });
  },

  saveCustom: (partial) => {
    const next: ConsentPreferences = {
      ...get().prefs,
      essential: true,
      externalEditorCdn: partial.externalEditorCdn,
      liveAiProcessing: partial.liveAiProcessing,
      policyVersion: COMPLIANCE_CONFIG.policyVersion,
      updatedAtUtc: new Date().toISOString(),
      decided: true,
    };
    persistPrefs(next);
    set({ prefs: next, settingsOpen: false });
  },

  acknowledgeAiDisclosure: () => {
    const next: ConsentPreferences = {
      ...get().prefs,
      aiDisclosureSeen: true,
      updatedAtUtc: new Date().toISOString(),
    };
    persistPrefs(next);
    set({ prefs: next });
  },

  resetConsent: () => {
    const fresh = defaultPrefs(readGpcSignal());
    if (typeof window !== 'undefined') {
      localStorage.removeItem(CONSENT_STORAGE_KEY);
    }
    set({ prefs: fresh, settingsOpen: false });
  },
}));
