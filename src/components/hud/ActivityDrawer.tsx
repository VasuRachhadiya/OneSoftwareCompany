'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { AGENT_MAP } from '@/lib/agents';
import { useStudioStore } from '@/store/useStudioStore';
import { formatTime } from '@/lib/utils';

export function ActivityDrawer() {
  const open = useStudioStore((s) => s.activityOpen);
  const setOpen = useStudioStore((s) => s.setActivityOpen);
  const events = useStudioStore((s) => s.events);
  const focusAgent = useStudioStore((s) => s.focusAgent);

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 32 }}
          transition={{ duration: 0.2 }}
          className="studio-glass fixed bottom-28 right-3 top-16 z-40 flex w-[min(330px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl md:right-5 md:top-18"
        >
          <div className="flex items-center justify-between border-b border-slate-500/20 px-4 py-3">
            <div>
              <h3 className="font-display text-sm font-bold">Collaboration Stream</h3>
              <p className="text-[11px] opacity-65">Inter-agent handoffs & Boss directives</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close collaboration activity drawer"
              className="rounded-full p-1 opacity-70 transition hover:opacity-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {events.map((ev) => {
              const fromColor = ev.from === 'boss' ? '#22d3ee' : AGENT_MAP[ev.from].accentColor;
              const fromLabel = ev.from === 'boss' ? 'BOSS' : AGENT_MAP[ev.from].badgeText;
              const toLabel = ev.to === 'all' ? 'ALL' : AGENT_MAP[ev.to].badgeText;
              return (
                <div
                  key={ev.id}
                  onClick={() => {
                    if (ev.to !== 'all') focusAgent(ev.to);
                    else if (ev.from !== 'boss') focusAgent(ev.from);
                  }}
                  className="cursor-pointer rounded-xl border border-slate-500/20 bg-slate-500/10 p-2.5 text-xs transition hover:border-cyan-400/50 hover:bg-slate-500/15"
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 font-mono text-[10px] font-semibold">
                      <span style={{ color: fromColor }}>{fromLabel}</span>
                      <ArrowRight className="h-2.5 w-2.5 opacity-50" />
                      <span className="opacity-75">{toLabel}</span>
                    </div>
                    <span className="font-mono text-[10px] opacity-50">
                      {formatTime(ev.timestamp)}
                    </span>
                  </div>
                  <p className="leading-snug opacity-85">{ev.label}</p>
                </div>
              );
            })}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
