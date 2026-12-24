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

  const lookAtCurrentRef = useRef(new THREE.Vector3(0, 0.4, 0));
  const desiredPosRef = useRef(new THREE.Vector3(0, 3.2, 8.6));
  const desiredLookRef = useRef(new THREE.Vector3(0, 0.4, 0));
  const focusProgressRef = useRef(0);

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

    const presetViews: Record<string, { pos: [number, number, number]; look: [number, number, number] }> = {
      bossCabin: { pos: [-9.2, 1.4, -7.2], look: [-13.4, 0.25, -13.8] },
      reception: { pos: [0, 1.05, -8.6], look: [0, 0.35, -14.2] },
      cabins: { pos: [8.4, 1.45, -7.6], look: [11.6, 0.3, -14.4] },
      snacks: { pos: [-9.0, 1.25, 1.6], look: [-15.2, 0.2, 0.6] },
      gameZone: { pos: [-7.2, 1.55, 7.2], look: [-12.6, 0.0, 13.0] },
      washroom: { pos: [14.8, 1.35, 7.6], look: [14.8, 0.35, 14.8] },
    };

    const preset = presetViews[cameraTarget];
    if (preset) {
      desiredPosRef.current.set(...preset.pos);
      desiredLookRef.current.set(...preset.look);
      camera.position.lerp(desiredPosRef.current, Math.min(1, dt * 4.2));
      lookAtCurrentRef.current.lerp(desiredLookRef.current, Math.min(1, dt * 4.8));
      camera.lookAt(lookAtCurrentRef.current);
      return;
    }

    // Smooth inertia for 360° drag orbit + smooth scroll wheel zoom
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

    const dist = zoomDistRef.current;
    const elev = elevRef.current;
    const horiz = Math.cos(elev) * dist;
    desiredPosRef.current.set(
      Math.sin(orbitYawRef.current) * horiz,
      Math.sin(elev) * dist,
      Math.cos(orbitYawRef.current) * horiz
    );
    desiredLookRef.current.set(0, 0.36, 0);
    camera.position.lerp(desiredPosRef.current, Math.min(1, dt * 6.5));
    lookAtCurrentRef.current.lerp(desiredLookRef.current, Math.min(1, dt * 6.8));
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
  const cameraTarget = useStudioStore((s) => s.cameraTarget);
  const setCameraTarget = useStudioStore((s) => s.setCameraTarget);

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
      if (cameraTarget !== 'table') setCameraTarget('table');
    }

    // Orbit 360 degrees smoothly around the entire 3D office (walls, table, reception, cabin, lounge!)
    orbitYawRef.current -= dx * 0.0068;
    orbitVelRef.current = -dx * 0.22;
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
    if (cameraTarget !== 'table') setCameraTarget('table');
    // Scroll wheel smoothly zooms in & out; drag mouse to orbit 360° around the entire office
    zoomTargetRef.current = THREE.MathUtils.clamp(
      zoomTargetRef.current + e.deltaY * 0.0085,
      4.8,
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
