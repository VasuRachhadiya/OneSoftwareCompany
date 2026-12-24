'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, X } from 'lucide-react';
import { COMPLIANCE_CONFIG } from '@/compliance/compliance.config';
import { useConsentStore } from '@/compliance/consentStore';

export function ConsentBanner() {
  const prefs = useConsentStore((s) => s.prefs);
  const hydrated = useConsentStore((s) => s.hydrated);
  const settingsOpen = useConsentStore((s) => s.settingsOpen);
  const hydrate = useConsentStore((s) => s.hydrate);
  const acceptAll = useConsentStore((s) => s.acceptAll);
  const rejectNonEssential = useConsentStore((s) => s.rejectNonEssential);
  const saveCustom = useConsentStore((s) => s.saveCustom);
  const closeSettings = useConsentStore((s) => s.closeSettings);

  const [customizing, setCustomizing] = useState(false);
  const [cdnOptIn, setCdnOptIn] = useState(false);
  const [aiOptIn, setAiOptIn] = useState(false);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (settingsOpen) {
      setCustomizing(true);
      setCdnOptIn(prefs.externalEditorCdn);
      setAiOptIn(prefs.liveAiProcessing);
    }
  }, [settingsOpen, prefs.externalEditorCdn, prefs.liveAiProcessing]);

  const showBanner = hydrated && (!prefs.decided || settingsOpen);
  if (!showBanner) return null;

  const isModal = settingsOpen || customizing;

  const handleSaveCustom = () => {
    saveCustom({
      externalEditorCdn: cdnOptIn,
      liveAiProcessing: aiOptIn,
    });
    setCustomizing(false);
  };

  return (
    <div
      role="dialog"
      aria-modal={isModal}
      aria-labelledby="osc-consent-title"
      className={
        isModal
          ? 'fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm'
          : 'fixed inset-x-0 bottom-3 z-[65] flex justify-center px-3 md:bottom-4'
      }
    >
      <div className="w-full max-w-2xl rounded-2xl border border-slate-500/40 bg-[#0c1322] p-5 text-slate-100 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" aria-hidden="true" />
            <div>
              <h2 id="osc-consent-title" className="font-display text-base font-bold text-white">
                {settingsOpen ? 'Privacy & Consent Settings' : 'Your Privacy Choices'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {COMPLIANCE_CONFIG.appName} sets <strong>zero advertising or analytics cookies</strong>.
                We only use strictly necessary local storage (theme, consent record, request receipts)
                unless you opt in to optional external services below.
                {prefs.gpcDetected && (
                  <span className="ml-1 inline-block rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                    GPC Opt-Out Active
                  </span>
                )}
              </p>
            </div>
          </div>
          {settingsOpen && (
            <button
              type="button"
              onClick={() => {
                setCustomizing(false);
                closeSettings();
              }}
              aria-label="Close privacy settings"
              className="rounded-full p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Itemized real data categories */}
        {isModal && (
          <div className="mt-4 space-y-2.5 border-y border-slate-700/70 py-3.5 text-xs">
            <div className="flex items-start justify-between gap-4 rounded-xl bg-slate-900/70 p-3">
              <div>
                <div className="font-semibold text-white">Strictly Necessary Storage (Always On)</div>
                <p className="mt-0.5 text-slate-300">
                  Stores UI theme (<code className="font-mono">osc_theme</code>), your versioned consent
                  choice (<code className="font-mono">osc_consent_prefs</code>), and grievance/privacy
                  request receipts. No cross-site tracking.
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-slate-700 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-100">
                Required
              </span>
            </div>

            <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl bg-slate-900/70 p-3">
              <div>
                <div className="font-semibold text-white">External Code Editor CDN (Optional)</div>
                <p className="mt-0.5 text-slate-300">
                  Loads Microsoft Monaco Editor assets from jsDelivr CDN when viewing Artifacts &amp; Code.
                  When off, the built-in local offline editor is used with zero external CDN requests.
                </p>
              </div>
              <input
                type="checkbox"
                checked={cdnOptIn}
                onChange={(e) => setCdnOptIn(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-cyan-400"
              />
            </label>

            <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl bg-slate-900/70 p-3">
              <div>
                <div className="font-semibold text-white">Live Google Gemini API Processing (Optional)</div>
                <p className="mt-0.5 text-slate-300">
                  Sends your typed prompts and artifact snippets to Google LLC (Gemini API) only when you
                  activate Live Mode with an API key. Demo Mode works 100% locally without this.
                </p>
              </div>
              <input
                type="checkbox"
                checked={aiOptIn}
                onChange={(e) => setAiOptIn(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-cyan-400"
              />
            </label>
          </div>
        )}

        {/* Legal disclosure links */}
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-cyan-300">
          <Link href="/privacy-policy" className="underline hover:text-cyan-200">
            Privacy Policy
          </Link>
          <Link href="/cookies" className="underline hover:text-cyan-200">
            Cookies &amp; Storage
          </Link>
          <Link href="/grievance" className="underline hover:text-cyan-200">
            Grievance Redressal
          </Link>
          <Link href="/privacy-rights" className="underline hover:text-cyan-200">
            Your Rights
          </Link>
        </div>

        {/* Strictly symmetrical action buttons (equal size, contrast, visual weight) */}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => {
              setCustomizing(false);
              rejectNonEssential();
            }}
            className="h-10 rounded-lg border border-slate-400 bg-slate-800 px-3 text-xs font-semibold text-white transition hover:bg-slate-700"
          >
            Reject Non-Essential
          </button>

          {isModal ? (
            <button
              type="button"
              onClick={handleSaveCustom}
              className="h-10 rounded-lg border border-slate-400 bg-slate-800 px-3 text-xs font-semibold text-white transition hover:bg-slate-700"
            >
              Save Preferences
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setCdnOptIn(prefs.externalEditorCdn);
                setAiOptIn(prefs.liveAiProcessing);
                setCustomizing(true);
              }}
              className="h-10 rounded-lg border border-slate-400 bg-slate-800 px-3 text-xs font-semibold text-white transition hover:bg-slate-700"
            >
              Customize
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setCustomizing(false);
              acceptAll();
            }}
            className="h-10 rounded-lg border border-slate-400 bg-slate-800 px-3 text-xs font-semibold text-white transition hover:bg-slate-700"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
