'use client';

import React from 'react';
import Link from 'next/link';
import { LegalPageLayout } from '@/compliance/LegalPageLayout';
import { COMPLIANCE_CONFIG } from '@/compliance/compliance.config';

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      subtitle={`How ${COMPLIANCE_CONFIG.appName} handles your data under India's DPDP Act 2023 / Rules 2025, EU GDPR / ePrivacy, US CCPA / CPRA, and EU AI Act Art. 50.`}
    >
      <section>
        <h2>1. Who We Are</h2>
        <p>
          <strong>{COMPLIANCE_CONFIG.appName}</strong> ({COMPLIANCE_CONFIG.platform}) is operated by{' '}
          <strong>{COMPLIANCE_CONFIG.legalEntityName}</strong>, located at{' '}
          <strong>{COMPLIANCE_CONFIG.registeredLocation}</strong>. You can reach us at{' '}
          <strong>{COMPLIANCE_CONFIG.supportEmail}</strong>.
        </p>
        <p>
          This application currently operates <strong>without user accounts, advertising SDKs, analytics trackers, or persistent databases</strong>.
        </p>
      </section>

      <section>
        <h2>2. Real Data &amp; Storage Inventory</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-700/70">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-200">
              <tr>
                <th className="px-3 py-2.5">Key / Field</th>
                <th className="px-3 py-2.5">Type</th>
                <th className="px-3 py-2.5">Category</th>
                <th className="px-3 py-2.5">Purpose</th>
                <th className="px-3 py-2.5">Retention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {COMPLIANCE_CONFIG.storageInventory.map((item) => (
                <tr key={item.name}>
                  <td className="px-3 py-2.5 font-mono text-cyan-300">{item.name}</td>
                  <td className="px-3 py-2.5">{item.storageType}</td>
                  <td className="px-3 py-2.5 capitalize">{item.category.replace('_', ' ')}</td>
                  <td className="px-3 py-2.5 text-slate-300">{item.purpose}</td>
                  <td className="px-3 py-2.5 text-slate-300">{item.retention}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          Cookies set by {COMPLIANCE_CONFIG.appName}: <strong>None</strong>.
        </p>
      </section>

      <section>
        <h2>3. External AI &amp; Third-Party Processors</h2>
        <p>
          Because {COMPLIANCE_CONFIG.appName} includes AI-powered software workstations, here is every third-party processor actually referenced in this codebase:
        </p>
        <div className="space-y-3">
          {COMPLIANCE_CONFIG.thirdPartyServices.map((svc) => (
            <div key={svc.name} className="rounded-xl border border-slate-700/70 bg-slate-900/50 p-4">
              <div className="font-semibold text-white">{svc.name}</div>
              <p className="mt-1 text-xs text-slate-300">
                <strong>Provider:</strong> {svc.provider} · <strong>When used:</strong> {svc.conditional}
              </p>
              <p className="mt-1 text-xs text-slate-300">
                <strong>Data shared:</strong> {svc.dataShared}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>4. Purpose, Legal Basis &amp; Consent (DPDP / GDPR / CCPA)</h2>
        <ul>
          <li>
            <strong>Essential browser operation:</strong> Theme preference, versioned consent record, and confirmation receipts (legitimate/necessary functionality).
          </li>
          <li>
            <strong>Optional external services:</strong> Loading the Monaco code editor from jsDelivr CDN and sending live prompts to Google Gemini API require your affirmative opt-in. You may reject or withdraw consent anytime via <strong>Privacy Choices</strong>.
          </li>
          <li>
            <strong>Global Privacy Control (GPC):</strong> When your browser sends <code>navigator.globalPrivacyControl === true</code>, non-essential external CDN loading and live AI sharing opt-ins default to OFF automatically.
          </li>
          <li>
            <strong>No Sale or Sharing for Cross-Context Ads:</strong> We do not sell personal data or run third-party advertising trackers.
          </li>
        </ul>
      </section>

      <section>
        <h2>5. Retention &amp; Security Controls</h2>
        <ul>
          <li>Client-side preferences persist only in your browser until you clear them or use <Link href="/delete-account" className="text-cyan-300 underline">Delete Data</Link>.</li>
          <li>Server-side security audit logs (with masked IPs and PII/API keys scrubbed) carry a minimum <strong>{COMPLIANCE_CONFIG.auditLogRetentionDays}-day retention</strong> period per India CERT-In and DPDP Rule 8 guidelines.</li>
          <li>HTTP responses enforce security headers (CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy), and API endpoints apply rate limiting.</li>
          <li><strong>API Key Caution:</strong> Do not enter sensitive personal data or confidential secrets inside AI prompts sent to external LLM providers.</li>
        </ul>
      </section>

      <section>
        <h2>6. Children&apos;s Privacy</h2>
        <p>
          {COMPLIANCE_CONFIG.appName} is intended for adult/developer audiences and does not knowingly collect personal data from children under 18 (India DPDP Act), under 16 (EU GDPR), or under 13 (US COPPA). If you believe a minor submitted personal information, contact our Grievance Officer immediately for erasure.
        </p>
      </section>

      <section>
        <h2>7. Your Privacy Rights</h2>
        <p>
          Under the India DPDP Act 2023, EU GDPR, and US CCPA/CPRA, you have the right to access/export your data, request correction, request erasure, withdraw consent, and nominate a representative (DPDP Sec. 14). Submit requests directly via our{' '}
          <Link href="/privacy-rights" className="text-cyan-300 underline">Privacy Rights Portal</Link>.
        </p>
      </section>

      <section>
        <h2>8. Grievance Officer &amp; Right to Complain</h2>
        <p>
          <strong>Grievance Officer:</strong> {COMPLIANCE_CONFIG.grievanceOfficerName} (
          {COMPLIANCE_CONFIG.grievanceOfficerEmail}) — file a tracked ticket on our{' '}
          <Link href="/grievance" className="text-cyan-300 underline">Grievance Redressal</Link> page.
          Acknowledgments are issued within <strong>{COMPLIANCE_CONFIG.grievanceAckHours} hours</strong>, Consumer Protection issues within <strong>{COMPLIANCE_CONFIG.consumerProtectionResponseDays} days</strong>, and DPDP requests within <strong>{COMPLIANCE_CONFIG.dpdpResponseDays} days</strong>.
        </p>
        <p>
          If you remain unsatisfied with our resolution, you have the right to lodge a complaint with the <strong>Data Protection Board of India</strong> (under the DPDP Act 2023) or your local EU/EEA Data Protection Authority or US state privacy regulator.
        </p>
      </section>
    </LegalPageLayout>
  );
}
