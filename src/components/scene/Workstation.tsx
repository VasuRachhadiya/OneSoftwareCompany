'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import {
  MONITOR_CURVE,
  MONITOR_HEIGHT,
  MONITOR_LOCAL_POS,
  MONITOR_WIDTH,
  WORKSTATION_RADIUS,
} from '@/components/scene/constants';
import { ExecutiveChair } from '@/components/scene/OfficeFurniture';
import { SeatedEmployee } from '@/components/scene/OfficePeople';
import {
  drawBadgeCanvas,
  drawDeskPlateCanvas,
  drawMonitorCanvas,
  drawRearBadgeCanvas,
} from '@/components/scene/monitorTextures';
import { useStudioStore } from '@/store/useStudioStore';
import { AgentWorkstationMeta, STATUS_COLORS, ThemeMode } from '@/types/studio';

interface WorkstationProps {
  meta: AgentWorkstationMeta;
  theme: ThemeMode;
  onSelect: (meta: AgentWorkstationMeta) => void;
  isDraggingRef: React.MutableRefObject<boolean>;
}

function createCurvedScreenGeometry(width: number, height: number, curveDepth: number): THREE.BufferGeometry {
  const segX = 24;
  const segY = 1;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const nx = x / (width / 2); // -1 .. +1
    // Curve edges slightly toward +Z (wrapping softly around the viewer standing outside)
    const zOffset = curveDepth * nx * nx;
    pos.setZ(i, zOffset);
  }
  geo.computeVertexNormals();
  return geo;
}

export function Workstation({ meta, theme, onSelect, isDraggingRef }: WorkstationProps) {
  const ledRingRef = useRef<THREE.MeshStandardMaterial>(null);
  const badgeGroupRef = useRef<THREE.Group>(null);
  const lastDrawRef = useRef<number>(-10);
  const lastSignatureRef = useRef<string>('');
  const hoverScaleRef = useRef<number>(1);
  const rootRef = useRef<THREE.Group>(null);
  const scratchQuatRef = useRef<THREE.Quaternion>(new THREE.Quaternion());
  const scratchColorRef = useRef<THREE.Color>(new THREE.Color());

  const posX = Math.sin(meta.angle) * WORKSTATION_RADIUS;
  const posZ = Math.cos(meta.angle) * WORKSTATION_RADIUS;

  // Subscribe only to minimal slices so 3D scene stays ultra-fast
  const status = useStudioStore((s) => s.agents[meta.id].status);
  const hovered = useStudioStore((s) => s.hoveredAgentId === meta.id);
  const setHoveredAgent = useStudioStore((s) => s.setHoveredAgent);

  // Curved screen & bezel geometries created once
  const { screenGeo, backShellGeo } = useMemo(() => {
    return {
      screenGeo: createCurvedScreenGeometry(MONITOR_WIDTH, MONITOR_HEIGHT, MONITOR_CURVE),
      backShellGeo: createCurvedScreenGeometry(MONITOR_WIDTH + 0.06, MONITOR_HEIGHT + 0.06, MONITOR_CURVE),
    };
  }, []);

  // Offscreen HiDPI 2x canvas texture for crisp dynamic monitor display (1024x576)
  const { screenCanvas, screenTexture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 576;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return { screenCanvas: canvas, screenTexture: texture };
  }, []);

  // High-DPI floating role badge texture (680x140)
  const { badgeCanvas, badgeTexture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 680;
    canvas.height = 140;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return { badgeCanvas: canvas, badgeTexture: texture };
  }, []);

  // High-contrast rear monitor nameplate (visible when viewing across the circular table)
  const { rearCanvas, rearTexture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 180;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return { rearCanvas: canvas, rearTexture: texture };
  }, []);

  // Front inlaid desk nameplate
  const { plateCanvas, plateTexture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 420;
    canvas.height = 76;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return { plateCanvas: canvas, plateTexture: texture };
  }, []);

  useEffect(() => {
    return () => {
      screenGeo.dispose();
      backShellGeo.dispose();
      screenTexture.dispose();
      badgeTexture.dispose();
      rearTexture.dispose();
      plateTexture.dispose();
    };
  }, [screenGeo, backShellGeo, screenTexture, badgeTexture, rearTexture, plateTexture]);

  // Redraw floating badge, rear nameplate, and front desk plate whenever status or theme changes
  useEffect(() => {
    const bCtx = badgeCanvas.getContext('2d');
    if (bCtx) {
      drawBadgeCanvas(bCtx, meta.shortName, meta.badgeText, meta.department, meta.accentColor, status, theme);
      badgeTexture.needsUpdate = true;
    }
    const rCtx = rearCanvas.getContext('2d');
    if (rCtx) {
      drawRearBadgeCanvas(rCtx, meta.shortName, meta.badgeText, meta.accentColor, status);
      rearTexture.needsUpdate = true;
    }
    const pCtx = plateCanvas.getContext('2d');
    if (pCtx) {
      drawDeskPlateCanvas(pCtx, meta.shortName, meta.accentColor, status);
      plateTexture.needsUpdate = true;
    }
  }, [
    badgeCanvas,
    badgeTexture,
    rearCanvas,
    rearTexture,
    plateCanvas,
    plateTexture,
    meta,
    status,
    theme,
  ]);

  // Throttled live CanvasTexture updates + LED pulse animation inside useFrame (zero React re-renders!)
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const store = useStudioStore.getState();
    const agentState = store.agents[meta.id];
    const isWorking = agentState.status === 'working';

    // Smooth hover scale pop
    const targetScale = hovered ? 1.045 : 1;
    hoverScaleRef.current = THREE.MathUtils.lerp(hoverScaleRef.current, targetScale, Math.min(1, delta * 10));
    if (rootRef.current) {
      rootRef.current.scale.setScalar(hoverScaleRef.current);
    }

    // Gentle floating bob on role badge (elevated cleanly above monitor top)
    if (badgeGroupRef.current) {
      badgeGroupRef.current.position.y = 1.18 + Math.sin(t * 2.1 + meta.seatIndex * 0.9) * 0.022;
      // Keep badge readable facing active camera
      badgeGroupRef.current.quaternion.copy(state.camera.quaternion);
      // Wait: since root is rotated by meta.angle inside a rotating table group, world quaternion billboard needs parent inverse
      if (badgeGroupRef.current.parent) {
        badgeGroupRef.current.parent.getWorldQuaternion(scratchQuatRef.current);
        badgeGroupRef.current.quaternion.copy(
          scratchQuatRef.current.invert().multiply(state.camera.quaternion)
        );
      }
    }

    // Glowing LED ring pulse
    if (ledRingRef.current) {
      scratchColorRef.current.set(STATUS_COLORS[agentState.status]);
      ledRingRef.current.color.lerp(scratchColorRef.current, 0.15);
      ledRingRef.current.emissive.lerp(scratchColorRef.current, 0.15);
      if (agentState.status === 'working') {
        ledRingRef.current.emissiveIntensity = 1.4 + Math.sin(t * 5.2) * 0.9;
      } else if (agentState.status === 'waiting') {
        ledRingRef.current.emissiveIntensity = 0.95 + Math.sin(t * 2.6) * 0.35;
      } else if (agentState.status === 'completed') {
        ledRingRef.current.emissiveIntensity = 1.35;
      } else if (agentState.status === 'error') {
        ledRingRef.current.emissiveIntensity = 1.6 + Math.sin(t * 7) * 0.6;
      } else {
        ledRingRef.current.emissiveIntensity = theme === 'dark' ? 0.35 : 0.15;
      }
    }

    // Redraw monitor screen at ~9Hz when working, or immediately when state signature changes
    const signature = `${agentState.status}|${agentState.progress}|${agentState.outputFiles.length}|${store.designTokens.primary}|${store.theme}|${store.projectTitle}|${store.testResults.length}`;
    const interval = isWorking ? 0.11 : 1.1;
    if (signature !== lastSignatureRef.current || t - lastDrawRef.current >= interval) {
      lastSignatureRef.current = signature;
      lastDrawRef.current = t;
      const ctx = screenCanvas.getContext('2d');
      if (ctx) {
        drawMonitorCanvas(ctx, {
          meta,
          state: agentState,
          designTokens: store.designTokens,
          testResults: store.testResults,
          theme: store.theme,
          timeSec: t,
          projectTitle: store.projectTitle,
        });
        screenTexture.needsUpdate = true;
      }
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (isDraggingRef.current) return;
    onSelect(meta);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHoveredAgent(meta.id);
    if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHoveredAgent(null);
    if (typeof document !== 'undefined') document.body.style.cursor = 'grab';
  };

  const isDark = theme === 'dark';

  return (
    <group
      ref={rootRef}
      position={[posX, 0, posZ]}
      rotation={[0, meta.angle, 0]}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {/* Ergonomic desk pad inlaid on tabletop */}
      <mesh position={[0, 0.008, 0.14]} receiveShadow>
        <boxGeometry args={[1.38, 0.012, 0.88]} />
        <meshStandardMaterial
          color={isDark ? '#0f172a' : '#334155'}
          roughness={0.86}
          metalness={0.05}
        />
      </mesh>

      {/* Glowing status LED ring circling workstation footprint */}
      <mesh position={[0, 0.012, 0.06]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.74, 0.785, 48]} />
        <meshStandardMaterial
          ref={ledRingRef}
          color={STATUS_COLORS[status]}
          emissive={STATUS_COLORS[status]}
          emissiveIntensity={1}
          toneMapped={false}
        />
      </mesh>

      {/* Monitor metallic pedestal base */}
      <mesh position={[0, 0.024, -0.18]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.024, 0.24]} />
        <meshStandardMaterial color={isDark ? '#334155' : '#94a3b8'} roughness={0.28} metalness={0.82} />
      </mesh>

      {/* Monitor angled neck arm */}
      <mesh position={[0, 0.24, -0.22]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[0.09, 0.44, 0.045]} />
        <meshStandardMaterial color={isDark ? '#475569' : '#cbd5e1'} roughness={0.25} metalness={0.85} />
      </mesh>

      {/* Curved ultrawide monitor assembly */}
      <group position={MONITOR_LOCAL_POS} rotation={[-0.08, 0, 0]}>
        {/* Outer curved bezel / rear chassis facing inward */}
        <mesh geometry={backShellGeo} position={[0, 0, -0.022]} castShadow>
          <meshStandardMaterial
            color={isDark ? '#0f172a' : '#1e293b'}
            roughness={0.34}
            metalness={0.68}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Glowing rear nameplate facing inward/across the table so every system is identifiable from any side */}
        <mesh position={[0, 0, -0.05]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.98, 0.275]} />
          <meshBasicMaterial map={rearTexture} toneMapped={false} />
        </mesh>

        {/* Subtle rear top accent LED strip */}
        <mesh position={[0, 0.23, -0.045]}>
          <boxGeometry args={[0.72, 0.022, 0.014]} />
          <meshStandardMaterial
            color={meta.accentColor}
            emissive={meta.accentColor}
            emissiveIntensity={status === 'working' ? 2.2 : 0.85}
            toneMapped={false}
          />
        </mesh>

        {/* Active live curved LCD display facing outward (+Z) */}
        <mesh geometry={screenGeo} position={[0, 0, 0.002]}>
          <meshBasicMaterial map={screenTexture} toneMapped={false} />
        </mesh>

        {/* Subtle hover outline halo */}
        {hovered && (
          <mesh position={[0, 0, -0.01]}>
            <planeGeometry args={[MONITOR_WIDTH + 0.14, MONITOR_HEIGHT + 0.14]} />
            <meshBasicMaterial
              color={meta.accentColor}
              transparent
              opacity={0.18}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>

      {/* Low-profile mechanical keyboard */}
      <group position={[-0.08, 0.028, 0.34]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.62, 0.028, 0.22]} />
          <meshStandardMaterial color={isDark ? '#1e293b' : '#cbd5e1'} roughness={0.4} metalness={0.5} />
        </mesh>
        {/* Illuminated keycap grid deck */}
        <mesh position={[0, 0.016, 0]}>
          <boxGeometry args={[0.56, 0.01, 0.17]} />
          <meshStandardMaterial
            color={isDark ? '#0f172a' : '#334155'}
            emissive={meta.accentColor}
            emissiveIntensity={status === 'working' ? 0.36 : 0.08}
            roughness={0.65}
          />
        </mesh>
      </group>

      {/* Sculpted wireless mouse */}
      <mesh position={[0.42, 0.028, 0.36]} scale={[0.75, 0.42, 1.15]} castShadow>
        <sphereGeometry args={[0.068, 20, 14]} />
        <meshStandardMaterial
          color={isDark ? '#1e293b' : '#94a3b8'}
          roughness={0.32}
          metalness={0.5}
        />
      </mesh>

      {/* Tiny accent workstation puck indicator */}
      <mesh position={[-0.5, 0.032, 0.28]}>
        <cylinderGeometry args={[0.042, 0.048, 0.03, 24]} />
        <meshStandardMaterial
          color={meta.accentColor}
          emissive={meta.accentColor}
          emissiveIntensity={status === 'working' ? 1.8 : 0.65}
          toneMapped={false}
        />
      </mesh>

      {/* Real ergonomic executive swivel office chair tucked neatly at every workstation */}
      <ExecutiveChair
        accentColor={meta.accentColor}
        theme={theme}
        pivotAngle={meta.seatIndex % 2 === 0 ? 0.24 : -0.22}
      />

      {/* Stylized 3D AI employee seated naturally inside the chair (typing animation when working!) */}
      <SeatedEmployee
        seatIndex={meta.seatIndex}
        accentColor={meta.accentColor}
        status={status}
        pivotAngle={meta.seatIndex % 2 === 0 ? 0.24 : -0.22}
      />

      {/* Glowing front-edge desk nameplate tilted nicely toward the viewer */}
      <mesh position={[0, 0.048, 0.54]} rotation={[-0.68, 0, 0]}>
        <planeGeometry args={[0.76, 0.138]} />
        <meshBasicMaterial map={plateTexture} toneMapped={false} />
      </mesh>

      {/* Thin glowing tether pin connecting monitor top to floating role badge */}
      <mesh position={[0, 0.96, -0.14]}>
        <cylinderGeometry args={[0.008, 0.008, 0.2, 8]} />
        <meshBasicMaterial color={meta.accentColor} transparent opacity={0.55} />
      </mesh>

      {/* Floating role badge billboard (crisp HiDPI CanvasTexture — zero overlap, readable from every angle!) */}
      <group ref={badgeGroupRef} position={[0, 1.18, -0.14]} renderOrder={10}>
        <mesh renderOrder={10}>
          <planeGeometry args={[1.28, 0.264]} />
          <meshBasicMaterial
            map={badgeTexture}
            transparent
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
