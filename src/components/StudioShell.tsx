'use client';

import React, { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { TopBar } from '@/components/hud/TopBar';
import { WorkstationRail } from '@/components/hud/WorkstationRail';
import { BossCommandBar } from '@/components/hud/BossCommandBar';
import { LivePreviewModal } from '@/components/hud/LivePreviewModal';
import { SettingsModal } from '@/components/hud/SettingsModal';
import { ActivityDrawer } from '@/components/hud/ActivityDrawer';
import { MonitorOS } from '@/components/monitor/MonitorOS';
import { useStudioStore } from '@/store/useStudioStore';

const OfficeScene = dynamic(() => import('@/components/scene/OfficeScene'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#070b14]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-400/25 border-t-cyan-400" />
        <p className="font-mono text-xs tracking-wider text-slate-400">
          BOOTING 3D STUDIO FLOOR…
        </p>
      </div>
    </div>
  ),
});

export function StudioShell() {
  const hydrateFromStorage = useStudioStore((s) => s.hydrateFromStorage);
  const setServerKeyAvailable = useStudioStore((s) => s.setServerKeyAvailable);

  useEffect(() => {
    hydrateFromStorage();
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: { serverKeyAvailable?: boolean }) => {
        if (typeof data.serverKeyAvailable === 'boolean') {
          setServerKeyAvailable(data.serverKeyAvailable);
        }
      })
      .catch(() => {
        // Offline / static fallback silently stays in Demo Mode
      });
  }, [hydrateFromStorage, setServerKeyAvailable]);

  return (
    <main className="relative h-screen w-screen overflow-hidden">
      {/* Interactive 3D Circular Studio Table */}
      <div className="absolute inset-0 isolate">
        <OfficeScene />
      </div>

      {/* Floating Glassmorphic HUD */}
      <TopBar />

      {/* Always-visible 8-system Workstation Dock (Architect, Designer, Frontend, Backend, Database, Copywriter, QA, DevOps) */}
      <WorkstationRail />

      {/* Full-screen Monitor OS overlay when zoomed into a workstation */}
      <MonitorOS />

      {/* Floating Boss Command Bar (works in both Table & Monitor OS views) */}
      <BossCommandBar />

      {/* Slide-over Collaboration Stream Drawer */}
      <ActivityDrawer />

      {/* Live Preview & Export Modal */}
      <LivePreviewModal />

      {/* Gemini API / Demo Mode Settings Modal */}
      <SettingsModal />
    </main>
  );
}
