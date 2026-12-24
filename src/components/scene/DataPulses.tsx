'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getWorkstationHubPosition } from '@/components/scene/constants';
import { useStudioStore } from '@/store/useStudioStore';
import { DataPulse } from '@/types/studio';

function PulseArc({ pulse }: { pulse: DataPulse }) {
  const orb0Ref = useRef<THREE.Mesh>(null);
  const orb1Ref = useRef<THREE.Mesh>(null);
  const orb2Ref = useRef<THREE.Mesh>(null);
  const lineMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const { curve, tubeGeo } = useMemo(() => {
    const start = new THREE.Vector3(...getWorkstationHubPosition(pulse.from));
    const end = new THREE.Vector3(...getWorkstationHubPosition(pulse.to));
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const dist = start.distanceTo(end);
    mid.y = Math.max(1.25, 0.95 + dist * 0.24);
    const c = new THREE.QuadraticBezierCurve3(start, mid, end);
    const geo = new THREE.TubeGeometry(c, 32, 0.014, 8, false);
    return { curve: c, tubeGeo: geo };
  }, [pulse.from, pulse.to]);

  React.useEffect(() => {
    return () => {
      tubeGeo.dispose();
    };
  }, [tubeGeo]);

  useFrame(() => {
    const elapsed = Date.now() - pulse.createdAt;
    const progress = elapsed / pulse.durationMs;

    if (progress >= 1) {
      if (orb0Ref.current) orb0Ref.current.visible = false;
      if (orb1Ref.current) orb1Ref.current.visible = false;
      if (orb2Ref.current) orb2Ref.current.visible = false;
      if (lineMatRef.current) lineMatRef.current.opacity = 0;
      return;
    }

    const fade = Math.sin(Math.min(1, progress) * Math.PI);
    if (lineMatRef.current) {
      lineMatRef.current.opacity = 0.55 * fade;
    }

    [
      { ref: orb0Ref, lag: 0, s: 1.0 },
      { ref: orb1Ref, lag: 0.06, s: 0.72 },
      { ref: orb2Ref, lag: 0.12, s: 0.45 },
    ].forEach(({ ref, lag, s }) => {
      if (!ref.current) return;
      const t = Math.max(0, Math.min(1, progress - lag));
      if (t <= 0 || progress - lag >= 1) {
        ref.current.visible = false;
      } else {
        ref.current.visible = true;
        curve.getPointAt(t, ref.current.position);
        ref.current.scale.setScalar(s);
      }
    });
  });

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshBasicMaterial
          ref={lineMatRef}
          color={pulse.color}
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      {[orb0Ref, orb1Ref, orb2Ref].map((r, i) => (
        <mesh key={i} ref={r}>
          <sphereGeometry args={[0.075, 14, 14]} />
          <meshBasicMaterial
            color={i === 0 ? '#ffffff' : pulse.color}
            transparent
            opacity={i === 0 ? 0.95 : 0.75}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export function DataPulses() {
  const pulses = useStudioStore((s) => s.pulses);
  const pruneOldPulses = useStudioStore((s) => s.pruneOldPulses);
  const lastPruneRef = useRef(0);

  useFrame((state) => {
    if (pulses.length > 0 && state.clock.elapsedTime - lastPruneRef.current > 0.6) {
      lastPruneRef.current = state.clock.elapsedTime;
      pruneOldPulses();
    }
  });

  return (
    <group>
      {pulses.map((p) => (
        <PulseArc key={p.id} pulse={p} />
      ))}
    </group>
  );
}
