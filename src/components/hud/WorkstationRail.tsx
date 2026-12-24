'use client';

import React from 'react';
import { AGENTS } from '@/lib/agents';
import { useStudioStore } from '@/store/useStudioStore';
import { STATUS_COLORS, STATUS_LABELS } from '@/types/studio';
import { cn } from '@/lib/utils';

export function WorkstationRail() {
  const agents = useStudioStore((s) => s.agents);
  const hoveredAgentId = useStudioStore((s) => s.hoveredAgentId);
  const selectedAgentId = useStudioStore((s) => s.selectedAgentId);
  const setHoveredAgent = useStudioStore((s) => s.setHoveredAgent);
  const focusAgent = useStudioStore((s) => s.focusAgent);
  const viewMode = useStudioStore((s) => s.viewMode);

  if (viewMode !== 'table') return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[56px] z-30 flex flex-col items-center gap-1.5 px-3 md:top-[66px]">
      {/* All 8 AI systems clearly visible & clickable in one clean row */}
      <nav
        aria-label="AI Workstations"
        className="pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full px-1 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {AGENTS.map((meta) => {
          const st = agents[meta.id];
          const active = hoveredAgentId === meta.id || selectedAgentId === meta.id;
          const statusColor = STATUS_COLORS[st.status];

          return (
            <button
              key={meta.id}
              onClick={() => focusAgent(meta.id)}
              onMouseEnter={() => setHoveredAgent(meta.id)}
              onMouseLeave={() => setHoveredAgent(null)}
              title={`${meta.name} — ${meta.role} (${STATUS_LABELS[st.status]})`}
              className={cn(
                'studio-pill group flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition-all duration-150',
                active && 'scale-[1.03]'
              )}
              style={
                active
                  ? {
                      borderColor: meta.accentColor,
                      boxShadow: `0 0 0 1px ${meta.accentColor}55, 0 6px 20px ${meta.accentColor}28`,
                    }
                  : undefined
              }
            >
              <span
                className={cn(
                  'h-2 w-2 shrink-0 rounded-full',
                  st.status === 'working' && 'animate-led-pulse'
                )}
                style={{
                  backgroundColor: statusColor,
                  boxShadow: st.status === 'idle' ? undefined : `0 0 8px ${statusColor}`,
                }}
              />
              <span
                className="font-mono text-[10px] font-bold tracking-tight"
                style={{ color: meta.accentColor }}
              >
                {meta.badgeText}
              </span>
              <span className="whitespace-nowrap font-medium">{meta.shortName}</span>
            </button>
          );
        })}
      </nav>

      {/* Ultra-compact LED legend + interaction hint directly below rail */}
      <div className="hidden items-center gap-3 rounded-full px-3 py-0.5 text-[10px] font-medium opacity-70 md:flex">
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
          Idle
        </span>
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 animate-led-pulse rounded-full bg-cyan-400" />
          Working
        </span>
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          Waiting
        </span>
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Done
        </span>
        <span className="opacity-45">|</span>
        <span className="font-mono">
          {hoveredAgentId
            ? 'Click to open full-screen OS view'
            : 'Drag or scroll to spin · Click any system above or monitor in 3D'}
        </span>
      </div>
    </div>
  );
}
