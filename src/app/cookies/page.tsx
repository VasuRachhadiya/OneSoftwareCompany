'use client';

import React from 'react';
import { LegalPageLayout } from '@/compliance/LegalPageLayout';
import { COMPLIANCE_CONFIG } from '@/compliance/compliance.config';
import { useConsentStore } from '@/compliance/consentStore';

export default function CookiesPage() {
  const openSettings = useConsentStore((s) => s.openSettings);
  const prefs = useConsentStore((s) => s.prefs);

  return (
    <LegalPageLayout
      title="Cookies & Local Storage Policy"
      subtitle={`Complete disclosure of every storage key, cookie, and external SDK actually detected in ${COMPLIANCE_CONFIG.appName}.`}
    >
      <section>
        <h2>1. Cookies Used</h2>
        <p>
          <strong>None.</strong> {COMPLIANCE_CONFIG.appName} does not set first-party cookies, advertising cookies, Meta Pixels, Google Analytics cookies, or cross-site tracking identifiers.
        </p>
      </section>

      <section>
        <h2>2. Browser Storage Keys Actually Used</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-700/70">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-200">
              <tr>
                <th className="px-3 py-2.5">Key Name</th>
                <th className="px-3 py-2.5">Mechanism</th>
                <th className="px-3 py-2.5">Optional?</th>
                <th className="px-3 py-2.5">Purpose</th>
                <th className="px-3 py-2.5">Retention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {COMPLIANCE_CONFIG.storageInventory.map((item) => (
                <tr key={item.name}>
                  <td className="px-3 py-2.5 font-mono text-cyan-300">{item.name}</td>
                  <td className="px-3 py-2.5">{item.storageType}</td>
                  <td className="px-3 py-2.5">{item.optional ? 'Yes' : 'No (Essential)'}</td>
                  <td className="px-3 py-2.5 text-slate-300">{item.purpose}</td>
                  <td className="px-3 py-2.5 text-slate-300">{item.retention}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>3. Your Current Consent State</h2>
        <div className="rounded-xl border border-slate-700/70 bg-slate-900/60 p-4 text-xs space-y-1.5">
          <p><strong>Strictly Necessary Storage:</strong> Active (Required)</p>
          <p><strong>External Code Editor CDN (Monaco):</strong> {prefs.externalEditorCdn ? 'Opted In' : 'Blocked (Offline editor active)'}</p>
          <p><strong>Live Gemini API Processing:</strong> {prefs.liveAiProcessing ? 'Opted In' : 'Off (Demo Mode default)'}</p>
          <p><strong>Global Privacy Control (GPC):</strong> {prefs.gpcDetected ? 'Detected (Auto opt-out applied)' : 'Not detected'}</p>
          <div className="pt-2">
            <button
              type="button"
              onClick={openSettings}
              className="rounded-lg border border-cyan-400/60 bg-cyan-500/15 px-3.5 py-2 font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
            >
              Change Privacy &amp; Consent Settings
            </button>
          </div>
        </div>
      </section>
    </LegalPageLayout>
  );
}
