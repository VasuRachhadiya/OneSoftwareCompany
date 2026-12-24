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
  orbitYawRef: React.MutableRefObject<number>;
  orbitVelRef: React.MutableRefObject<number>;
  elevRef: React.MutableRefObject<number>;
  zoomDistRef: React.MutableRefObject<number>;
  zoomTargetRef: React.MutableRefObject<number>;
}

const AREA_PIVOTS: Record<
  string,
  { pivot: [number, number, number]; yaw: number; elev: number; dist: number }
> = {
  table: { pivot: [0, 0.36, 0], yaw: 0, elev: 0.32, dist: 9.1 },
  bossCabin: { pivot: [-13.4, 0.2, -13.8], yaw: 0.65, elev: 0.24, dist: 7.4 },
  reception: { pivot: [0, 0.2, -14.2], yaw: 0, elev: 0.2, dist: 6.2 },
  cabins: { pivot: [11.6, 0.2, -14.4], yaw: -0.45, elev: 0.22, dist: 8.6 },
  snacks: { pivot: [-15.2, 0.15, 0.4], yaw: Math.PI / 2, elev: 0.2, dist: 6.6 },
  gameZone: { pivot: [-12.6, 0.0, 13.0], yaw: 2.35, elev: 0.28, dist: 7.8 },
  washroom: { pivot: [14.7, 0.25, 14.5], yaw: Math.PI, elev: 0.2, dist: 7.2 },
};

function CameraAndTableRig({
  orbitYawRef,
  orbitVelRef,
  elevRef,
  zoomDistRef,
  zoomTargetRef,
}: SceneControllerProps) {
  const { camera } = useThree();
  const viewMode = useStudioStore((s) => s.viewMode);
  const cameraTarget = useStudioStore((s) => s.cameraTarget);
  const selectedAgentId = useStudioStore((s) => s.selectedAgentId);
  const setViewMode = useStudioStore((s) => s.setViewMode);

  const lookAtCurrentRef = useRef(new THREE.Vector3(0, 0.36, 0));
  const pivotTargetRef = useRef(new THREE.Vector3(0, 0.36, 0));
  const desiredPosRef = useRef(new THREE.Vector3(0, 3.2, 8.6));
  const desiredLookRef = useRef(new THREE.Vector3(0, 0.36, 0));
  const focusProgressRef = useRef(0);

  // When switching room target (table / bossCabin / cabins / reception / snacks / gameZone / washroom),
  // move the orbit pivot to that room so the Boss can orbit 360° & zoom smoothly around ANY area!
  useEffect(() => {
    const cfg = AREA_PIVOTS[cameraTarget] ?? AREA_PIVOTS.table;
    pivotTargetRef.current.set(...cfg.pivot);
    orbitYawRef.current = cfg.yaw;
    orbitVelRef.current = 0;
    elevRef.current = cfg.elev;
    zoomTargetRef.current = cfg.dist;
  }, [cameraTarget, orbitYawRef, orbitVelRef, elevRef, zoomTargetRef]);

  // Align camera orbit yaw to the selected workstation so Back to Table pulls out cleanly
  useEffect(() => {
    if ((viewMode === 'focusing' || viewMode === 'monitor') && selectedAgentId) {
      orbitYawRef.current = AGENT_MAP[selectedAgentId].angle;
      orbitVelRef.current = 0;
      focusProgressRef.current = 0;
    } else if (viewMode === 'table') {
      focusProgressRef.current = 0;
    }
  }, [viewMode, selectedAgentId, orbitYawRef, orbitVelRef]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if ((viewMode === 'focusing' || viewMode === 'monitor') && selectedAgentId) {
      // Zoom straight in front of the selected stationary curved monitor (ahead of chair & seated employee!)
      const meta = AGENT_MAP[selectedAgentId];
      const worldAngle = meta.angle;
      const wx = Math.sin(worldAngle) * WORKSTATION_RADIUS;
      const wz = Math.cos(worldAngle) * WORKSTATION_RADIUS;
      const forwardX = Math.sin(worldAngle);
      const forwardZ = Math.cos(worldAngle);

      desiredPosRef.current.set(wx + forwardX * 1.16, MONITOR_LOCAL_POS[1] + 0.12, wz + forwardZ * 1.16);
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
      return;
    }

    // Smooth inertia for 360° drag orbit + smooth scroll wheel zoom around the ACTIVE room pivot!
    orbitYawRef.current += orbitVelRef.current * dt;
    orbitVelRef.current *= Math.exp(-5.0 * dt);
    if (Math.abs(orbitVelRef.current) < 0.0004) {
      orbitVelRef.current = 0;
    }

    zoomDistRef.current = THREE.MathUtils.lerp(
      zoomDistRef.current,
      zoomTargetRef.current,
      Math.min(1, dt * 8.5)
    );

    const p = pivotTargetRef.current;
    const dist = zoomDistRef.current;
    const elev = elevRef.current;
    const horiz = Math.cos(elev) * dist;

    // Clamp camera softly inside outer office walls (17.2m) so 360° orbit around corner cabins never clips outside!
    const rawX = p.x + Math.sin(orbitYawRef.current) * horiz;
    const rawY = p.y + Math.sin(elev) * dist;
    const rawZ = p.z + Math.cos(orbitYawRef.current) * horiz;

    desiredPosRef.current.set(
      THREE.MathUtils.clamp(rawX, -17.0, 17.0),
      THREE.MathUtils.clamp(rawY, -0.5, 4.9),
      THREE.MathUtils.clamp(rawZ, -17.0, 17.0)
    );
    desiredLookRef.current.copy(p);
    camera.position.lerp(desiredPosRef.current, Math.min(1, dt * 5.8));
    lookAtCurrentRef.current.lerp(desiredLookRef.current, Math.min(1, dt * 6.2));
    camera.lookAt(lookAtCurrentRef.current);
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

  const orbitYawRef = useRef(0);
  const orbitVelRef = useRef(0);
  const elevRef = useRef(0.32); // Low cinematic eye-level framing table, chairs, sofa lounge, reception & skyline
  const zoomDistRef = useRef(9.1);
  const zoomTargetRef = useRef(9.1);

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
    (window as Window & { __oscDragging?: boolean }).__oscDragging = false;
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
      (window as Window & { __oscDragging?: boolean }).__oscDragging = true;
      setCursorGrabbing(true);
    }

    // Orbit 360 degrees smoothly around whichever office area you're currently viewing!
    orbitYawRef.current -= dx * 0.0068;
    orbitVelRef.current = -dx * 0.22;
    elevRef.current = THREE.MathUtils.clamp(elevRef.current + dy * 0.0032, 0.14, 0.48);
  };

  const handlePointerUp = () => {
    pointerDownRef.current.active = false;
    setCursorGrabbing(false);
    // Keep drag flag briefly so click event on mesh ignores drag release
    window.setTimeout(() => {
      isDraggingRef.current = false;
      (window as Window & { __oscDragging?: boolean }).__oscDragging = false;
    }, 40);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (viewMode !== 'table') return;
    // Scroll wheel smoothly zooms in & out on whichever office area you're currently visiting
    zoomTargetRef.current = THREE.MathUtils.clamp(
      zoomTargetRef.current + e.deltaY * 0.0085,
      4.0,
      15.2
    );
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
          shadows="percentage"
          dpr={[1, 2]}
          camera={{ position: [0, 3.6, 8.2], fov: 44, near: 0.1, far: 95 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <StudioEnvironment theme={theme} />

          <group>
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
            orbitYawRef={orbitYawRef}
            orbitVelRef={orbitVelRef}
            elevRef={elevRef}
            zoomDistRef={zoomDistRef}
            zoomTargetRef={zoomTargetRef}
          />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
