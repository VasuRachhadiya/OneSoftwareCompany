'use client';

import React, { useState } from 'react';
import {
  Activity,
  ChevronDown,
  ExternalLink,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import { AGENTS } from '@/lib/agents';
import { useStudioStore } from '@/store/useStudioStore';
import { STATUS_COLORS, STATUS_LABELS } from '@/types/studio';
import { cn } from '@/lib/utils';

export function TopBar() {
  const projectTitle = useStudioStore((s) => s.projectTitle);
  const setProjectTitle = useStudioStore((s) => s.setProjectTitle);
  const agents = useStudioStore((s) => s.agents);
  const theme = useStudioStore((s) => s.theme);
  const toggleTheme = useStudioStore((s) => s.toggleTheme);
  const hasGeneratedProject = useStudioStore((s) => s.hasGeneratedProject);
  const isRunning = useStudioStore((s) => s.isRunning);
  const setPreviewModalOpen = useStudioStore((s) => s.setPreviewModalOpen);
  const setSettingsModalOpen = useStudioStore((s) => s.setSettingsModalOpen);
  const activityOpen = useStudioStore((s) => s.activityOpen);
  const setActivityOpen = useStudioStore((s) => s.setActivityOpen);
  const focusAgent = useStudioStore((s) => s.focusAgent);
  const selectedAgentId = useStudioStore((s) => s.selectedAgentId);
  const simulationMode = useStudioStore((s) => s.simulationMode);
  const geminiApiKey = useStudioStore((s) => s.geminiApiKey);
  const serverKeyAvailable = useStudioStore((s) => s.serverKeyAvailable);

  const [switcherOpen, setSwitcherOpen] = useState(false);

  const completedCount = AGENTS.filter((a) => agents[a.id].status === 'completed').length;
  const isLive = !simulationMode && (Boolean(geminiApiKey) || serverKeyAvailable);
  const isDark = theme === 'dark';

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-2 px-3 py-2.5 md:px-5 md:py-3.5">
      {/* Top-left: Logo + Project Title */}
      <div className="pointer-events-auto flex items-center gap-2.5 studio-pill rounded-full px-3 py-1.5 md:px-4 md:py-2">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 shadow-md shadow-cyan-500/25">
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-950" fill="none" stroke="currentColor" strokeWidth="2.4">
            <circle cx="12" cy="12" r="8" />
            <circle cx="12" cy="12" r="2.6" fill="currentColor" />
            <path d="M12 4v3M12 17v3M4 12h3M17 12h3" strokeLinecap="round" />
          </svg>
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-display text-sm font-bold tracking-tight">
            OneSoftware<span className="text-cyan-400">Company</span>
          </span>
          <span className="hidden h-4 w-px bg-slate-500/30 sm:block" />
          <input
            aria-label="Project title"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            className="hidden w-32 bg-transparent text-xs font-medium opacity-80 outline-none transition focus:opacity-100 sm:block md:w-44"
            placeholder="Project Name"
          />
        </div>
      </div>

      {/* Top-right: Progress, Quick Switcher, Theme, Settings, Live Preview */}
      <div className="pointer-events-auto flex items-center gap-1.5 md:gap-2">
        {/* Quick Workstation Switcher + X/8 Complete */}
        <div className="relative">
          <button
            onClick={() => setSwitcherOpen((v) => !v)}
            className="studio-pill flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition hover:border-cyan-400/50 md:py-2"
          >
            <div className="hidden items-center gap-1 lg:flex">
              {AGENTS.map((a) => {
                const st = agents[a.id].status;
                return (
                  <span
                    key={a.id}
                    className={cn(
                      'h-2 w-2 rounded-full transition',
                      st === 'working' && 'animate-led-pulse'
                    )}
                    style={{ backgroundColor: STATUS_COLORS[st] }}
                    title={`${a.name}: ${STATUS_LABELS[st]}`}
                  />
                );
              })}
            </div>
            <span className="font-mono text-[11px] font-semibold">
              {completedCount}/8 <span className="hidden sm:inline opacity-70">Complete</span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 opacity-60" />
          </button>

          {switcherOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setSwitcherOpen(false)}
              />
              <div className="studio-glass absolute right-0 top-full z-20 mt-2 w-64 rounded-2xl p-2">
                <div className="px-2.5 pb-1.5 pt-1 font-mono text-[10px] font-semibold uppercase tracking-wider opacity-60">
                  Jump to Workstation
                </div>
                <div className="space-y-0.5">
                  {AGENTS.map((a) => {
                    const st = agents[a.id];
                    const active = selectedAgentId === a.id;
                    return (
                      <button
                        key={a.id}
                        onClick={() => {
                          focusAgent(a.id);
                          setSwitcherOpen(false);
                        }}
                        className={cn(
                          'flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition',
                          active
                            ? 'bg-cyan-500/15 text-cyan-300'
                            : isDark
                              ? 'hover:bg-slate-800/70'
                              : 'hover:bg-slate-200/70'
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: STATUS_COLORS[st.status] }}
                          />
                          <span className="truncate font-medium">{a.name}</span>
                        </div>
                        <span className="font-mono text-[10px] opacity-60">
                          {STATUS_LABELS[st.status]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Activity Drawer Toggle */}
        <button
          onClick={() => setActivityOpen(!activityOpen)}
          className={cn(
            'studio-pill flex h-8 w-8 items-center justify-center rounded-full transition md:h-9 md:w-9',
            activityOpen && 'border-cyan-400/60 text-cyan-400'
          )}
          aria-label="Toggle collaboration activity log"
          aria-pressed={activityOpen}
          title="Studio Collaboration Log"
        >
          <Activity className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="studio-pill flex h-8 w-8 items-center justify-center rounded-full transition hover:border-cyan-400/50 md:h-9 md:w-9"
          aria-label={isDark ? 'Switch to Bright Modern Office theme' : 'Switch to Dark Studio theme'}
          title={isDark ? 'Switch to Bright Modern Office' : 'Switch to Dark Studio'}
        >
          {isDark ? <Sun className="h-4 w-4 text-amber-300" aria-hidden="true" /> : <Moon className="h-4 w-4 text-slate-700" aria-hidden="true" />}
        </button>

        {/* Settings Button */}
        <button
          onClick={() => setSettingsModalOpen(true)}
          className="studio-pill relative flex h-8 w-8 items-center justify-center rounded-full transition hover:border-cyan-400/50 md:h-9 md:w-9"
          aria-label="Open Studio AI and Privacy Settings"
          title={isLive ? 'Gemini Live API Connected' : 'Settings (Currently Demo Mode)'}
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
          <span
            className={cn(
              'absolute right-1 top-1 h-2 w-2 rounded-full ring-2',
              isDark ? 'ring-slate-900' : 'ring-white',
              isLive ? 'bg-emerald-400' : 'bg-amber-400'
            )}
          />
        </button>

        {/* Live Preview Button */}
        <button
          onClick={() => setPreviewModalOpen(true)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition md:px-4 md:py-2',
            hasGeneratedProject && !isRunning
              ? 'bg-gradient-to-r from-cyan-400 to-indigo-400 text-slate-950 shadow-lg shadow-cyan-500/30 hover:brightness-110'
              : 'studio-pill hover:border-cyan-400/60'
          )}
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">View Built Project</span>
          <span className="sm:hidden">Preview</span>
        </button>
      </div>
    </header>
  );
}
