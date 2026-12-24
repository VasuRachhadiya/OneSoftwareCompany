'use client';

import React, { useState } from 'react';
import { LegalPageLayout } from '@/compliance/LegalPageLayout';
import { COMPLIANCE_CONFIG } from '@/compliance/compliance.config';
import { useConsentStore } from '@/compliance/consentStore';

export default function DeleteAccountPage() {
  const resetConsent = useConsentStore((s) => s.resetConsent);
  const [localWiped, setLocalWiped] = useState(false);
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');
  const [receipt, setReceipt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleWipeLocal = () => {
    const keys = COMPLIANCE_CONFIG.storageInventory.map((s) => s.name);
    for (const k of keys) {
      localStorage.removeItem(k);
    }
    resetConsent();
    setLocalWiped(true);
  };

  const handleServerRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/compliance/delete-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, reason }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; receiptId?: string };
      if (!res.ok || !data.ok || !data.receiptId) {
        setError(data.error || 'Could not submit deletion request.');
        return;
      }
      setReceipt(data.receiptId);
      setEmail('');
      setReason('');
    } catch {
      setError('Network error submitting request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LegalPageLayout
      title="Delete Account & Data"
      subtitle={`Public no-login erasure page for ${COMPLIANCE_CONFIG.appName} (Developer: ${COMPLIANCE_CONFIG.legalEntityName}).`}
    >
      <section>
        <h2>What Gets Deleted vs. Retained</h2>
        <p>
          <strong>No User Accounts Exist:</strong> {COMPLIANCE_CONFIG.appName} does not maintain user accounts, passwords, or a persistent database. All user settings, optional Gemini API keys, consent preferences, and local receipt copies live strictly inside your browser&apos;s <code>localStorage</code>.
        </p>
        <ul>
          <li><strong>Deleted immediately:</strong> All <code>osc_*</code> keys in your browser (theme, Gemini API key, model choice, consent record, local grievance/privacy receipts).</li>
          <li><strong>Legally retained (masked):</strong> Minimal server security audit log entries with masked IP and zero raw secrets, retained for {COMPLIANCE_CONFIG.auditLogRetentionDays} days per India CERT-In &amp; DPDP Rule 8 guidelines.</li>
        </ul>
      </section>

      <section className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-5">
        <h2>Option 1: Erase All Local Browser Data Immediately</h2>
        <p className="text-xs text-slate-200">
          Clicking below permanently removes your saved Gemini API key, preferences, consent record, and local receipts from this browser.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleWipeLocal}
            className="rounded-lg bg-rose-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-400"
          >
            Erase All Local Data Now
          </button>
          {localWiped && (
            <span className="text-xs font-semibold text-emerald-300" role="status">
              All local OneSoftwareCompany storage keys erased.
            </span>
          )}
        </div>
      </section>

      <section>
        <h2>Option 2: Submit a Formal Erasure Request</h2>
        <form onSubmit={handleServerRequest} className="space-y-4 rounded-xl border border-slate-700/70 bg-slate-900/50 p-5">
          <div>
            <label htmlFor="del-email" className="block text-xs font-medium text-slate-200">
              Email Address (for deletion receipt)
            </label>
            <input
              id="del-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="del-reason" className="block text-xs font-medium text-slate-200">
              Optional Note
            </label>
            <input
              id="del-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Remove my previously submitted grievance contact"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>
          {error && <p className="text-xs text-rose-300" role="alert">{error}</p>}
          {receipt && (
            <p className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-3 font-mono text-xs text-emerald-300" role="status">
              Erasure Request Receipt: {receipt} (GDPR 30-day / DPDP 90-day tracked SLA)
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
          >
            {submitting ? 'Submitting…' : 'Request Formal Erasure'}
          </button>
        </form>
      </section>
    </LegalPageLayout>
  );
}
