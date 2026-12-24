'use client';

import React, { Component, ErrorInfo, ReactNode, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AGENTS, AGENT_MAP } from '@/lib/agents';
import { CircularTable } from '@/components/scene/CircularTable';
import { DataPulses } from '@/components/scene/DataPulses';
import { StudioEnvironment } from '@/components/scene/StudioEnvironment';
import { Workstation } from '@/components/scene/Workstation';
import { MONITOR_LOCAL_POS, WORKSTATION_RADIUS } from '@/components/scene/constants';
import { useStudioStore } from '@/store/useStudioStore';
import { safeLogError } from '@/compliance/piiScrubber';
import { AgentWorkstationMeta } from '@/types/studio';

interface SceneControllerProps {
  tableGroupRef: React.RefObject<THREE.Group | null>;
  tableRotVelRef: React.MutableRefObject<number>;
  targetTableRotRef: React.MutableRefObject<number | null>;
  elevRef: React.MutableRefObject<number>;
  zoomDistRef: React.MutableRefObject<number>;
}

function CameraAndTableRig({
  tableGroupRef,
  tableRotVelRef,
  targetTableRotRef,
  elevRef,
  zoomDistRef,
}: SceneControllerProps) {
  const { camera } = useThree();
  const viewMode = useStudioStore((s) => s.viewMode);
  const selectedAgentId = useStudioStore((s) => s.selectedAgentId);
  const setViewMode = useStudioStore((s) => s.setViewMode);
  const isRunning = useStudioStore((s) => s.isRunning);

  const lookAtCurrentRef = useRef(new THREE.Vector3(0, 0.4, 0));
  const desiredPosRef = useRef(new THREE.Vector3(0, 3.6, 8.8));
  const desiredLookRef = useRef(new THREE.Vector3(0, 0.4, 0));
  const focusProgressRef = useRef(0);

  // When focusing an agent, smoothly rotate the table so that workstation aligns straight to camera (+Z)
  useEffect(() => {
    if ((viewMode === 'focusing' || viewMode === 'monitor') && selectedAgentId) {
      const targetAngle = -AGENT_MAP[selectedAgentId].angle;
      const curRot = tableGroupRef.current?.rotation.y ?? 0;
      let diff = ((targetAngle - curRot + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      targetTableRotRef.current = curRot + diff;
      tableRotVelRef.current = 0;
      focusProgressRef.current = 0;
    } else if (viewMode === 'table') {
      targetTableRotRef.current = null;
      focusProgressRef.current = 0;
    }
  }, [viewMode, selectedAgentId, tableGroupRef, targetTableRotRef, tableRotVelRef]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const table = tableGroupRef.current;

    if (table) {
      if (targetTableRotRef.current !== null) {
        table.rotation.y = THREE.MathUtils.lerp(
          table.rotation.y,
          targetTableRotRef.current,
          Math.min(1, dt * 6.5)
        );
      } else {
        // Momentum spinning + ultra-gentle idle turntable drift when running? Only when dragging or running gently
        table.rotation.y += tableRotVelRef.current * dt;
        tableRotVelRef.current *= Math.exp(-4.6 * dt);
        if (Math.abs(tableRotVelRef.current) < 0.0005) {
          tableRotVelRef.current = isRunning && viewMode === 'table' ? 0.055 : 0;
        }
      }
    }

    if ((viewMode === 'focusing' || viewMode === 'monitor') && selectedAgentId && table) {
      // Compute world position right in front of the selected curved monitor
      const meta = AGENT_MAP[selectedAgentId];
      const worldAngle = meta.angle + table.rotation.y;
      const wx = Math.sin(worldAngle) * WORKSTATION_RADIUS;
      const wz = Math.cos(worldAngle) * WORKSTATION_RADIUS;

      const forwardX = Math.sin(worldAngle);
      const forwardZ = Math.cos(worldAngle);

      // Stand ~1.35m straight in front of the curved monitor looking directly into it
      desiredPosRef.current.set(wx + forwardX * 1.32, MONITOR_LOCAL_POS[1] + 0.14, wz + forwardZ * 1.32);
      desiredLookRef.current.set(wx, MONITOR_LOCAL_POS[1], wz);

      camera.position.lerp(desiredPosRef.current, Math.min(1, dt * 6.2));
      lookAtCurrentRef.current.lerp(desiredLookRef.current, Math.min(1, dt * 7.5));
      camera.lookAt(lookAtCurrentRef.current);

      if (viewMode === 'focusing') {
        focusProgressRef.current += dt;
        const dist = camera.position.distanceTo(desiredPosRef.current);
        if (dist < 0.14 || focusProgressRef.current > 0.68) {
          setViewMode('monitor');
        }
      }
    } else {
      // Panoramic circular studio table orbit view
      const dist = zoomDistRef.current;
      const elev = elevRef.current;
      desiredPosRef.current.set(0, Math.sin(elev) * dist, Math.cos(elev) * dist);
      desiredLookRef.current.set(0, 0.36, 0);
      camera.position.lerp(desiredPosRef.current, Math.min(1, dt * 5.2));
      lookAtCurrentRef.current.lerp(desiredLookRef.current, Math.min(1, dt * 6.0));
      camera.lookAt(lookAtCurrentRef.current);
    }
  });

  return null;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    safeLogError('3D Scene ErrorBoundary', `${error.message} ${info.componentStack ?? ''}`);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#080c15] p-8 text-center text-slate-300">
          <div className="max-w-md rounded-2xl border border-slate-700/60 bg-slate-900/80 p-6">
            <h2 className="font-display text-lg font-semibold text-white">
              3D WebGL View Unavailable
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Your browser couldn&apos;t initialize WebGL ({this.state.message}). Use the top-bar
              workstation switcher to command all 8 AI agents seamlessly!
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function OfficeScene() {
  const theme = useStudioStore((s) => s.theme);
  const isRunning = useStudioStore((s) => s.isRunning);
  const viewMode = useStudioStore((s) => s.viewMode);
  const focusAgent = useStudioStore((s) => s.focusAgent);

  const tableGroupRef = useRef<THREE.Group | null>(null);
  const tableRotVelRef = useRef(0);
  const targetTableRotRef = useRef<number | null>(null);
  const elevRef = useRef(0.36); // Natural standing eye-level perspective revealing office walls, skyline windows & all 8 monitors
  const zoomDistRef = useRef(8.2);

  const isDraggingRef = useRef(false);
  const pointerDownRef = useRef<{ x: number; y: number; active: boolean; moved: number }>({
    x: 0,
    y: 0,
    active: false,
    moved: 0,
  });
  const [cursorGrabbing, setCursorGrabbing] = useState(false);

  const handleSelectAgent = (meta: AgentWorkstationMeta) => {
    focusAgent(meta.id);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewMode !== 'table') return;
    pointerDownRef.current = {
      x: e.clientX,
      y: e.clientY,
      active: true,
      moved: 0,
    };
    isDraggingRef.current = false;
    targetTableRotRef.current = null;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current.active || viewMode !== 'table') return;
    const dx = e.clientX - pointerDownRef.current.x;
    const dy = e.clientY - pointerDownRef.current.y;
    pointerDownRef.current.x = e.clientX;
    pointerDownRef.current.y = e.clientY;
    pointerDownRef.current.moved += Math.hypot(dx, dy);

    if (pointerDownRef.current.moved > 6) {
      isDraggingRef.current = true;
      setCursorGrabbing(true);
    }

    // Spin circular table smoothly around Y axis + gentle vertical camera tilt
    if (tableGroupRef.current) {
      tableGroupRef.current.rotation.y += dx * 0.0068;
      tableRotVelRef.current = dx * 0.24;
    }
    elevRef.current = THREE.MathUtils.clamp(elevRef.current + dy * 0.0032, 0.16, 0.46);
  };

  const handlePointerUp = () => {
    pointerDownRef.current.active = false;
    setCursorGrabbing(false);
    // Keep drag flag briefly so click event on mesh ignores drag release
    window.setTimeout(() => {
      isDraggingRef.current = false;
    }, 40);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (viewMode !== 'table') return;
    targetTableRotRef.current = null;
    if (e.ctrlKey || e.metaKey) {
      zoomDistRef.current = THREE.MathUtils.clamp(zoomDistRef.current + e.deltaY * 0.01, 5.8, 9.4);
    } else {
      // Smoothly spin table around its vertical axis on scroll wheel
      const delta = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 0.0012;
      if (tableGroupRef.current) {
        tableGroupRef.current.rotation.y += delta;
      }
      tableRotVelRef.current = THREE.MathUtils.clamp(tableRotVelRef.current + delta * 18, -4.5, 4.5);
    }
  };

  return (
    <div
      className="relative h-full w-full select-none overflow-hidden"
      style={{
        touchAction: 'none',
        cursor: viewMode === 'table' ? (cursorGrabbing ? 'grabbing' : 'grab') : 'default',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={handleWheel}
    >
      <CanvasErrorBoundary>
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [0, 3.6, 7.2], fov: 44, near: 0.1, far: 80 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <StudioEnvironment theme={theme} />

          <group ref={tableGroupRef}>
            <CircularTable theme={theme} isRunning={isRunning} />
            {AGENTS.map((meta) => (
              <Workstation
                key={meta.id}
                meta={meta}
                theme={theme}
                onSelect={handleSelectAgent}
                isDraggingRef={isDraggingRef}
              />
            ))}
            <DataPulses />
          </group>

          <CameraAndTableRig
            tableGroupRef={tableGroupRef}
            tableRotVelRef={tableRotVelRef}
            targetTableRotRef={targetTableRotRef}
            elevRef={elevRef}
            zoomDistRef={zoomDistRef}
          />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
