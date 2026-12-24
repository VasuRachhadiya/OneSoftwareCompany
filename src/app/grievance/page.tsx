'use client';

import React, { useEffect, useState } from 'react';
import { LegalPageLayout } from '@/compliance/LegalPageLayout';
import { COMPLIANCE_CONFIG } from '@/compliance/compliance.config';

interface SavedTicket {
  id: string;
  category: string;
  submitted_utc: string;
  ack_due_utc: string;
  cp_due_utc: string;
  dpdp_due_utc: string;
}

const STORAGE_KEY = 'osc_grievance_tickets';

export default function GrievancePage() {
  const [category, setCategory] = useState('Privacy / Data Protection');
  const [email, setEmail] = useState('');
  const [summary, setSummary] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tickets, setTickets] = useState<SavedTicket[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setTickets(JSON.parse(raw) as SavedTicket[]);
    } catch {
      // ignore
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/compliance/grievance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, email, summary }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; ticket?: SavedTicket };
      if (!res.ok || !data.ok || !data.ticket) {
        setError(data.error || 'Could not submit grievance ticket.');
        return;
      }
      const next = [data.ticket, ...tickets].slice(0, 10);
      setTickets(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSummary('');
    } catch {
      setError('Network error submitting grievance ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LegalPageLayout
      title="Grievance Redressal"
      subtitle="Submit a privacy, security, copyright, or consumer protection grievance directly to our Grievance Officer."
    >
      <section className="rounded-xl border border-slate-700/70 bg-slate-900/60 p-5">
        <h2>Grievance Officer Details</h2>
        <div className="mt-2 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
          <div>
            <div className="text-slate-400">Designated Officer</div>
            <div className="font-semibold text-white">{COMPLIANCE_CONFIG.grievanceOfficerName}</div>
          </div>
          <div>
            <div className="text-slate-400">Official Email</div>
            <div className="font-semibold text-cyan-300">{COMPLIANCE_CONFIG.grievanceOfficerEmail}</div>
          </div>
          <div>
            <div className="text-slate-400">Entity &amp; Location</div>
            <div className="text-slate-200">
              {COMPLIANCE_CONFIG.legalEntityName} · {COMPLIANCE_CONFIG.registeredLocation}
            </div>
          </div>
          <div>
            <div className="text-slate-400">Resolution SLAs</div>
            <div className="text-slate-200">
              {COMPLIANCE_CONFIG.grievanceAckHours}h Ack · {COMPLIANCE_CONFIG.consumerProtectionResponseDays}d Consumer Protection · {COMPLIANCE_CONFIG.dpdpResponseDays}d DPDP Act
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2>File a Grievance Ticket</h2>
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-700/70 bg-slate-900/50 p-5">
          <div>
            <label htmlFor="grv-category" className="block text-xs font-medium text-slate-200">
              Category
            </label>
            <select
              id="grv-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            >
              <option>Privacy / Data Protection</option>
              <option>AI Output / Content Concern</option>
              <option>Copyright / DMCA Takedown</option>
              <option>Security Vulnerability Report</option>
              <option>Accessibility Barrier</option>
            </select>
          </div>

          <div>
            <label htmlFor="grv-email" className="block text-xs font-medium text-slate-200">
              Contact Email (masked in server logs)
            </label>
            <input
              id="grv-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="grv-summary" className="block text-xs font-medium text-slate-200">
              Description of Concern
            </label>
            <textarea
              id="grv-summary"
              required
              minLength={10}
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Describe the issue clearly (avoid pasting secrets or passwords)."
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>

          {error && <p className="text-xs text-rose-300" role="alert">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-cyan-400 px-5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50"
          >
            {submitting ? 'Submitting…' : 'Submit Grievance Ticket'}
          </button>
        </form>
      </section>

      {tickets.length > 0 && (
        <section>
          <h2>Your Recent Ticket Receipts</h2>
          <div className="space-y-2">
            {tickets.map((t) => (
              <div key={t.id} className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs">
                <div className="font-mono font-bold text-emerald-300">{t.id}</div>
                <div className="mt-0.5 text-slate-200">{t.category}</div>
                <div className="mt-1 text-[11px] text-slate-400">
                  Ack due: {new Date(t.ack_due_utc).toLocaleString()} · Consumer Protection due:{' '}
                  {new Date(t.cp_due_utc).toLocaleDateString()} · DPDP due:{' '}
                  {new Date(t.dpdp_due_utc).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </LegalPageLayout>
  );
}
