'use client';

import React from 'react';
import { Bot } from 'lucide-react';
import { useConsentStore } from '@/compliance/consentStore';
import { cn } from '@/lib/utils';

/** EU AI Act Art. 50 visible output tag */
export function AiGeneratedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-cyan-500/40 bg-cyan-500/12 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-cyan-300',
        className
      )}
    >
      <Bot className="h-3 w-3" aria-hidden="true" />
      AI-Generated
    </span>
  );
}

/** Unavoidable disclosure notice shown before/at first interaction with AI workstations */
export function AiInteractionNotice() {
  const seen = useConsentStore((s) => s.prefs.aiDisclosureSeen);
  const acknowledge = useConsentStore((s) => s.acknowledgeAiDisclosure);
  const hydrated = useConsentStore((s) => s.hydrated);

  if (!hydrated || seen) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto mb-1.5 flex w-full max-w-4xl flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/35 bg-[#0b1324]/95 px-3 py-1.5 text-[11px] text-slate-200 shadow-lg"
    >
      <span className="flex items-center gap-1.5">
        <Bot className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
        <span>
          <strong>AI Disclosure:</strong> You are interacting with AI assistants. Outputs are{' '}
          <strong>AI-Generated</strong> and should be reviewed before production use.
        </span>
      </span>
      <button
        type="button"
        onClick={acknowledge}
        className="rounded-full border border-cyan-400/50 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
      >
        Got it
      </button>
    </div>
  );
}
