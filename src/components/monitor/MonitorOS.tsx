'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  LayoutDashboard,
  RefreshCw,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import { AGENTS, AGENT_MAP } from '@/lib/agents';
import { runTargetedAgentCommand } from '@/lib/orchestrator';
import { useStudioStore } from '@/store/useStudioStore';
import { CodeEditorPane } from '@/components/monitor/CodeEditorPane';
import { SpecializedViews } from '@/components/monitor/SpecializedViews';
import { STATUS_COLORS, STATUS_LABELS } from '@/types/studio';
import { cn } from '@/lib/utils';
import { AiGeneratedBadge } from '@/compliance/AiDisclosure';

type MonitorTab = 'overview' | 'stream' | 'code';

export function MonitorOS() {
  const viewMode = useStudioStore((s) => s.viewMode);
  const selectedAgentId = useStudioStore((s) => s.selectedAgentId);
  const backToTable = useStudioStore((s) => s.backToTable);
  const focusAgent = useStudioStore((s) => s.focusAgent);
  const agents = useStudioStore((s) => s.agents);
  const isRunning = useStudioStore((s) => s.isRunning);
  const setSettingsModalOpen = useStudioStore((s) => s.setSettingsModalOpen);

  const [tab, setTab] = useState<MonitorTab>('overview');
  const streamEndRef = useRef<HTMLDivElement>(null);

  const isVisible = viewMode === 'monitor' && selectedAgentId !== null;
  const meta = selectedAgentId ? AGENT_MAP[selectedAgentId] : null;
  const state = selectedAgentId ? agents[selectedAgentId] : null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isVisible) {
        backToTable();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isVisible, backToTable]);

  useEffect(() => {
    if (tab === 'stream' && streamEndRef.current) {
      streamEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [state?.thoughtStream, tab]);

  if (!meta || !state) return null;

  const statusColor = STATUS_COLORS[state.status];
  const prevIdx = (meta.seatIndex - 1 + AGENTS.length) % AGENTS.length;
  const nextIdx = (meta.seatIndex + 1) % AGENTS.length;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="monitor-os-overlay"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#040711]/92 p-3 pb-28 pt-16 backdrop-blur-md md:p-6 md:pb-28 md:pt-18"
        >
          {/* Full-screen monitor chassis frame */}
          <div
            className="flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-2xl border bg-[#080d18]/98 shadow-2xl"
            style={{
              borderColor: `${meta.accentColor}48`,
              boxShadow: `0 0 0 1px ${meta.accentColor}1c, 0 28px 90px rgba(0,0,0,0.75)`,
            }}
          >
            {/* OS Window Chrome Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#0b1222] px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  onClick={backToTable}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:border-cyan-400/60 hover:bg-slate-800"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Table
                </button>

                <div className="h-5 w-px bg-slate-800" />

                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={cn(
                      'h-2.5 w-2.5 shrink-0 rounded-full',
                      state.status === 'working' && 'animate-led-pulse'
                    )}
                    style={{
                      backgroundColor: statusColor,
                      boxShadow: `0 0 12px ${statusColor}`,
                    }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate font-display text-sm font-bold text-white md:text-base">
                        {meta.name}
                      </h2>
                      <span
                        className="rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase"
                        style={{
                          background: `${meta.accentColor}22`,
                          color: meta.accentColor,
                        }}
                      >
                        {meta.badgeText}
                      </span>
                      <AiGeneratedBadge className="hidden sm:inline-flex" />
                    </div>
                    <p className="truncate text-[11px] text-slate-400">
                      {meta.role} · {state.currentTask}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right controls */}
              <div className="flex items-center gap-2">
                <div className="hidden items-center gap-2 rounded-full border border-slate-800 bg-slate-950/70 px-3 py-1 sm:flex">
                  <Cpu className="h-3 w-3 text-slate-400" />
                  <span className="font-mono text-[11px]" style={{ color: statusColor }}>
                    {STATUS_LABELS[state.status]}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    {state.progress}%
                  </span>
                </div>

                <button
                  disabled={isRunning}
                  onClick={() =>
                    runTargetedAgentCommand(
                      meta.id,
                      `Regenerate and refine ${meta.name} deliverables with higher polish.`
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-white disabled:opacity-45"
                  title="Regenerate this workstation's output"
                >
                  <RefreshCw className={cn('h-3.5 w-3.5', state.status === 'working' && 'animate-spin')} />
                  <span className="hidden sm:inline">Regenerate</span>
                </button>

                <div className="flex items-center overflow-hidden rounded-full border border-slate-700/80 bg-slate-900">
                  <button
                    onClick={() => focusAgent(AGENTS[prevIdx].id)}
                    className="p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
                    aria-label={`Previous workstation: ${AGENTS[prevIdx].shortName}`}
                    title={`Previous: ${AGENTS[prevIdx].shortName}`}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="px-1 font-mono text-[10px] text-slate-500">
                    {meta.seatIndex + 1}/8
                  </span>
                  <button
                    onClick={() => focusAgent(AGENTS[nextIdx].id)}
                    className="p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
                    aria-label={`Next workstation: ${AGENTS[nextIdx].shortName}`}
                    title={`Next: ${AGENTS[nextIdx].shortName}`}
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Thin glowing progress track */}
            <div className="h-1 w-full bg-slate-900">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${Math.max(state.status === 'working' ? 6 : 0, state.progress)}%`,
                  backgroundColor: statusColor,
                }}
              />
            </div>

            {/* Tabs & Quick Directives Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#090f1d] px-4 py-2">
              <div className="flex items-center gap-1">
                {[
                  { id: 'overview', label: 'Workspace', icon: LayoutDashboard },
                  { id: 'stream', label: 'Thought Stream', icon: ScrollText },
                  { id: 'code', label: `Artifacts & Code (${state.outputFiles.length})`, icon: Code2 },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setTab(item.id as MonitorTab)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition',
                        active
                          ? 'bg-slate-800 text-white shadow-sm ring-1 ring-slate-700'
                          : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" style={active ? { color: meta.accentColor } : undefined} />
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="hidden items-center gap-1.5 xl:flex">
                {meta.quickCommands.slice(0, 2).map((cmd) => (
                  <button
                    key={cmd}
                    disabled={isRunning}
                    onClick={() => runTargetedAgentCommand(meta.id, cmd)}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-cyan-500/40 hover:text-white disabled:opacity-45"
                  >
                    <Sparkles className="h-3 w-3" style={{ color: meta.accentColor }} />
                    {cmd}
                  </button>
                ))}
              </div>
            </div>

            {/* Inline error banner if live Gemini returned an issue */}
            {state.lastError && (
              <div className="flex items-center justify-between gap-3 border-b border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs text-rose-200">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{state.lastError}</span>
                </div>
                <button
                  onClick={() => setSettingsModalOpen(true)}
                  className="rounded-full border border-rose-400/40 px-2.5 py-1 text-[11px] font-medium text-rose-100 hover:bg-rose-500/20"
                >
                  Open Settings
                </button>
              </div>
            )}

            {/* Monitor Body Content */}
            <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-5">
              {tab === 'overview' && <SpecializedViews agentId={meta.id} />}

              {tab === 'stream' && (
                <div className="flex h-full min-h-[300px] flex-col rounded-xl border border-slate-800 bg-[#050912]">
                  <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-2 font-mono text-[11px] text-slate-400">
                    <span>LIVE AGENT REASONING & OUTPUT STREAM</span>
                    <span>~{state.metrics.tokensApprox} tokens · rev {state.metrics.iterations}</span>
                  </div>
                  <pre className="flex-1 overflow-y-auto whitespace-pre-wrap p-4 font-mono text-xs leading-6 text-slate-200">
                    {state.thoughtStream ||
                      `[${meta.name}] Standing by.\nUse the Boss Command Bar below to issue a targeted instruction directly to this workstation.`}
                    {state.status === 'working' && (
                      <span className="ml-1 inline-block h-3.5 w-2 animate-pulse bg-cyan-400 align-middle" />
                    )}
                    <div ref={streamEndRef} />
                  </pre>
                </div>
              )}

              {tab === 'code' && <CodeEditorPane agentId={meta.id} />}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
