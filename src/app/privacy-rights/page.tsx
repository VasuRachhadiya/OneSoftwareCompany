'use client';

import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { LegalPageLayout } from '@/compliance/LegalPageLayout';
import { COMPLIANCE_CONFIG } from '@/compliance/compliance.config';
import { useConsentStore } from '@/compliance/consentStore';

interface SavedPrivacyReq {
  id: string;
  request_type: string;
  submitted_utc: string;
  gdpr_due_utc: string;
  dpdp_due_utc: string;
}

const STORAGE_KEY = 'osc_privacy_requests';

export default function PrivacyRightsPage() {
  const openSettings = useConsentStore((s) => s.openSettings);
  const [reqType, setReqType] = useState<'export' | 'correction' | 'erasure' | 'nomination'>('export');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [requests, setRequests] = useState<SavedPrivacyReq[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setRequests(JSON.parse(raw) as SavedPrivacyReq[]);
    } catch {
      // ignore
    }
  }, []);

  const handleInstantJsonExport = () => {
    const dump: Record<string, string | null> = {};
    for (const item of COMPLIANCE_CONFIG.storageInventory) {
      // Never export raw Gemini API key unmasked in a shareable dump; clearly note presence
      if (item.name === 'osc_gemini_api_key') {
        const present = Boolean(localStorage.getItem(item.name));
        dump[item.name] = present ? '[REDACTED_PRESENT_IN_LOCALSTORAGE]' : null;
      } else {
        dump[item.name] = localStorage.getItem(item.name);
      }
    }
    const payload = {
      appName: COMPLIANCE_CONFIG.appName,
      policyVersion: COMPLIANCE_CONFIG.policyVersion,
      exportedAtUtc: new Date().toISOString(),
      localStorageSnapshot: dump,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'onesoftwarecompany-my-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/compliance/privacy-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: reqType, email, note }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; request?: SavedPrivacyReq };
      if (!res.ok || !data.ok || !data.request) {
        setError(data.error || 'Could not submit privacy request.');
        return;
      }
      const next = [data.request, ...requests].slice(0, 10);
      setRequests(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setNote('');
    } catch {
      setError('Network error submitting request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LegalPageLayout
      title="Data & Privacy Rights Portal"
      subtitle="Exercise your rights under India DPDP Act 2023 (incl. Sec. 14 Nomination), EU GDPR, and US CCPA/CPRA."
    >
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-cyan-500/35 bg-cyan-500/10 p-5">
        <div>
          <h2>Instant Browser Data Export (JSON)</h2>
          <p className="text-xs text-slate-200">
            Download a JSON snapshot of your stored preferences, consent choice, and receipts (your Gemini API key is redacted for safety).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleInstantJsonExport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export My Data (.json)
          </button>
          <button
            type="button"
            onClick={openSettings}
            className="rounded-lg border border-slate-600 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-100 hover:border-cyan-400"
          >
            Withdraw / Edit Consent
          </button>
        </div>
      </section>

      <section>
        <h2>Submit a Tracked Privacy Request</h2>
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-700/70 bg-slate-900/50 p-5">
          <div>
            <label htmlFor="prv-type" className="block text-xs font-medium text-slate-200">
              Request Type
            </label>
            <select
              id="prv-type"
              value={reqType}
              onChange={(e) => setReqType(e.target.value as typeof reqType)}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            >
              <option value="export">Access / Export Data Copy</option>
              <option value="correction">Correction / Update Details</option>
              <option value="erasure">Erasure / Deletion Request</option>
              <option value="nomination">Nominate a Representative (DPDP Sec. 14)</option>
            </select>
          </div>
          <div>
            <label htmlFor="prv-email" className="block text-xs font-medium text-slate-200">
              Contact Email
            </label>
            <input
              id="prv-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="prv-note" className="block text-xs font-medium text-slate-200">
              Details (or Nominee Name for DPDP Sec. 14)
            </label>
            <textarea
              id="prv-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Provide details for our Privacy Officer…"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>
          {error && <p className="text-xs text-rose-300" role="alert">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-cyan-400 px-5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50"
          >
            {submitting ? 'Submitting…' : 'Submit Privacy Request'}
          </button>
        </form>
      </section>

      {requests.length > 0 && (
        <section>
          <h2>Tracked Request Deadlines</h2>
          <div className="space-y-2">
            {requests.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-700 bg-slate-900/70 p-3.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-bold text-cyan-300">{r.id}</span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 uppercase text-[10px] text-slate-200">
                    {r.request_type}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  GDPR deadline (30d): {new Date(r.gdpr_due_utc).toLocaleDateString()} · DPDP deadline (90d):{' '}
                  {new Date(r.dpdp_due_utc).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </LegalPageLayout>
  );
}
