'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { COMPLIANCE_CONFIG } from '@/compliance/compliance.config';
import { useConsentStore } from '@/compliance/consentStore';

interface LegalPageLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function LegalPageLayout({ title, subtitle, children }: LegalPageLayoutProps) {
  const openSettings = useConsentStore((s) => s.openSettings);

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-100">
      <a
        href="#legal-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-cyan-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#080d18]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 md:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-slate-100 transition hover:border-cyan-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Studio
          </Link>

          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-cyan-400" aria-hidden="true" />
            <span className="font-display text-sm font-bold text-white">
              {COMPLIANCE_CONFIG.appName} Legal Center
            </span>
          </div>

          <button
            type="button"
            onClick={openSettings}
            className="rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-cyan-300 transition hover:border-cyan-400 hover:text-cyan-200"
          >
            Privacy Choices
          </button>
        </div>
      </header>

      <nav
        aria-label="Legal documents navigation"
        className="border-b border-slate-800/80 bg-[#0a101e]"
      >
        <div className="mx-auto flex max-w-5xl flex-wrap gap-2 px-4 py-2.5 md:px-6">
          {COMPLIANCE_CONFIG.routes.map((route) => (
            <Link
              key={route.path}
              href={route.path}
              className="rounded-full border border-slate-700/80 bg-slate-900/70 px-3 py-1 text-xs text-slate-200 transition hover:border-cyan-400 hover:text-cyan-200"
            >
              {route.label}
            </Link>
          ))}
        </div>
      </nav>

      <main id="legal-main" className="mx-auto max-w-4xl px-4 py-10 md:px-6">
        <div className="mb-8 border-b border-slate-800 pb-6">
          <p className="font-mono text-xs text-cyan-400">
            Policy v{COMPLIANCE_CONFIG.policyVersion} · Effective {COMPLIANCE_CONFIG.effectiveDate}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">{subtitle}</p>
        </div>

        <article className="space-y-8 text-sm leading-relaxed text-slate-200 [&_h2]:mb-2 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-white [&_h3]:mb-1.5 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-cyan-200 [&_li]:ml-5 [&_li]:list-disc [&_p+p]:mt-2.5">
          {children}
        </article>
      </main>

      <footer className="mt-12 border-t border-slate-800 bg-[#060a13] py-8 text-xs text-slate-400">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 md:flex-row md:items-center md:justify-between md:px-6">
          <div>
            <p className="font-medium text-slate-200">
              {COMPLIANCE_CONFIG.appName} — Operated by {COMPLIANCE_CONFIG.legalEntityName}
            </p>
            <p className="mt-0.5">
              {COMPLIANCE_CONFIG.registeredLocation} · Support: {COMPLIANCE_CONFIG.supportEmail}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/grievance" className="underline hover:text-slate-200">
              Grievance Officer
            </Link>
            <Link href="/delete-account" className="underline hover:text-slate-200">
              Delete Data
            </Link>
            <button
              type="button"
              onClick={openSettings}
              className="underline hover:text-slate-200"
            >
              Manage Consent
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
