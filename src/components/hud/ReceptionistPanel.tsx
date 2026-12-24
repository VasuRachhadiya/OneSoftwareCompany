'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, UserCheck, X } from 'lucide-react';
import { useStudioStore } from '@/store/useStudioStore';

const RECEPTION_QUICK_COMMANDS = [
  'Greet visitors & escort to sofa lounge',
  'Switch office to bright daylight mode',
  'Switch office to evening executive mode',
  'Prepare fresh coffee for the team',
  'Show me the Boss Cabin',
  'Adjust AC temperature to 22°C',
  'Announce team standup meeting',
];

export function ReceptionistPanel() {
  const open = useStudioStore((s) => s.receptionOpen);
  const setOpen = useStudioStore((s) => s.setReceptionOpen);
  const message = useStudioStore((s) => s.receptionMessage);
  const status = useStudioStore((s) => s.receptionStatus);
  const lastOrder = useStudioStore((s) => s.receptionLastOrder);
  const commandReceptionist = useStudioStore((s) => s.commandReceptionist);

  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    commandReceptionist(input);
    setInput('');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ opacity: 0, x: -28 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -28 }}
          transition={{ duration: 0.2 }}
          className="studio-glass fixed bottom-32 left-3 z-40 flex w-[min(360px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl md:left-5"
        >
          <div className="flex items-center justify-between border-b border-slate-500/20 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400/20 text-amber-300">
                <UserCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold">Receptionist Desk</h3>
                <p className="text-[11px] opacity-70">{status}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close receptionist panel"
              className="rounded-full p-1 opacity-70 transition hover:opacity-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-3 p-4">
            <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-3 text-xs leading-relaxed">
              {message}
            </div>
            {lastOrder && (
              <p className="font-mono text-[10px] opacity-60">Last Boss order: &ldquo;{lastOrder}&rdquo;</p>
            )}

            <div className="flex flex-wrap gap-1.5">
              {RECEPTION_QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => commandReceptionist(cmd)}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-500/25 bg-slate-500/10 px-2.5 py-1 text-[10.5px] transition hover:border-cyan-400/60"
                >
                  <Sparkles className="h-2.5 w-2.5 text-amber-300" aria-hidden="true" />
                  {cmd}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-1">
              <input
                aria-label="Command the receptionist"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Order Receptionist… e.g. greet guests"
                className="min-w-0 flex-1 rounded-full border border-slate-500/30 bg-slate-950/35 px-3 py-2 text-xs outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send command to receptionist"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-slate-950 transition hover:bg-cyan-300 disabled:opacity-45"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
