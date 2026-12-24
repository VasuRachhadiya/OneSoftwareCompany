'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FLOOR_Y, TABLE_RADIUS, TABLE_TOP_Y } from '@/components/scene/constants';
import { AGENTS } from '@/lib/agents';
import { ThemeMode } from '@/types/studio';

interface CircularTableProps {
  theme: ThemeMode;
  isRunning: boolean;
}

export function CircularTable({ theme, isRunning }: CircularTableProps) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const isDark = theme === 'dark';
  const topColor = isDark ? '#1b2434' : '#d8c1a2';
  const rimColor = isDark ? '#3b475c' : '#b89b78';
  const metalColor = isDark ? '#475569' : '#cbd5e1';
  const pedestalColor = isDark ? '#1e2736' : '#e7ecf2';
  const glowColor = isDark ? '#38bdf8' : '#0284c7';
  const spokeAngles = useMemo(() => AGENTS.map((a) => a.angle), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const speedMult = isRunning ? 2.4 : 0.7;
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.45 * speedMult;
      ring1Ref.current.rotation.x = Math.PI / 2 + Math.sin(state.clock.elapsedTime * 0.9) * 0.14;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * 0.35 * speedMult;
      ring2Ref.current.rotation.y = Math.cos(state.clock.elapsedTime * 0.7) * 0.18;
    }
    if (coreRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * (isRunning ? 4.2 : 1.8)) * 0.07;
      coreRef.current.scale.setScalar(pulse);
    }
  });

  const pedestalHeight = TABLE_TOP_Y - FLOOR_Y - 0.16;

  return (
    <group>
      {/* Main tabletop slab */}
      <mesh position={[0, TABLE_TOP_Y - 0.08, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[TABLE_RADIUS, TABLE_RADIUS - 0.06, 0.16, 72]} />
        <meshStandardMaterial
          color={topColor}
          roughness={isDark ? 0.34 : 0.56}
          metalness={isDark ? 0.42 : 0.08}
        />
      </mesh>

      {/* Beveled outer brushed trim */}
      <mesh position={[0, TABLE_TOP_Y - 0.08, 0]}>
        <cylinderGeometry args={[TABLE_RADIUS + 0.05, TABLE_RADIUS + 0.03, 0.09, 72, 1, true]} />
        <meshStandardMaterial color={rimColor} roughness={0.3} metalness={0.75} />
      </mesh>

      {/* Glowing outer edge halo strip */}
      <mesh position={[0, TABLE_TOP_Y - 0.125, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[TABLE_RADIUS + 0.015, 0.014, 12, 96]} />
        <meshStandardMaterial
          color={glowColor}
          emissive={glowColor}
          emissiveIntensity={isRunning ? 2.2 : isDark ? 1.1 : 0.45}
          toneMapped={false}
        />
      </mesh>

      {/* Recessed inner inlay ring separating desk zones from AI core */}
      <mesh position={[0, TABLE_TOP_Y + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.45, 1.54, 64]} />
        <meshStandardMaterial color={metalColor} roughness={0.28} metalness={0.85} />
      </mesh>

      <mesh position={[0, TABLE_TOP_Y + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.54, 1.565, 64]} />
        <meshStandardMaterial
          color={glowColor}
          emissive={glowColor}
          emissiveIntensity={isRunning ? 1.9 : isDark ? 0.8 : 0.35}
          toneMapped={false}
        />
      </mesh>

      {/* Radial collaboration cable/light channels to each workstation */}
      {spokeAngles.map((angle, i) => (
        <mesh
          key={i}
          position={[Math.sin(angle) * 1.48, TABLE_TOP_Y + 0.006, Math.cos(angle) * 1.48]}
          rotation={[0, angle, 0]}
        >
          <boxGeometry args={[0.028, 0.004, 1.5]} />
          <meshStandardMaterial
            color={AGENTS[i].accentColor}
            emissive={AGENTS[i].accentColor}
            emissiveIntensity={isRunning ? 1.25 : 0.45}
            transparent
            opacity={0.75}
          />
        </mesh>
      ))}

      {/* Central recessed AI Hub Core */}
      <group position={[0, TABLE_TOP_Y + 0.02, 0]}>
        {/* Dark core dish */}
        <mesh position={[0, -0.005, 0]} receiveShadow>
          <cylinderGeometry args={[1.42, 1.2, 0.04, 48]} />
          <meshStandardMaterial
            color={isDark ? '#050912' : '#0f172a'}
            roughness={0.18}
            metalness={0.88}
          />
        </mesh>

        {/* Central glass plinth */}
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.56, 0.72, 0.16, 40]} />
          <meshStandardMaterial
            color={isDark ? '#0f172a' : '#e2e8f0'}
            roughness={0.22}
            metalness={0.78}
          />
        </mesh>

        {/* Glowing crystalline AI nucleus */}
        <mesh ref={coreRef} position={[0, 0.46, 0]}>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial
            color={glowColor}
            emissive={glowColor}
            emissiveIntensity={isRunning ? 2.6 : 1.3}
            roughness={0.12}
            metalness={0.25}
            toneMapped={false}
          />
        </mesh>

        {/* Rotating holographic rings */}
        <mesh ref={ring1Ref} position={[0, 0.46, 0]}>
          <torusGeometry args={[0.46, 0.012, 16, 64]} />
          <meshStandardMaterial
            color={glowColor}
            emissive={glowColor}
            emissiveIntensity={isRunning ? 1.8 : 0.9}
            toneMapped={false}
          />
        </mesh>

        <mesh ref={ring2Ref} position={[0, 0.46, 0]} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[0.62, 0.009, 12, 64]} />
          <meshStandardMaterial
            color="#818cf8"
            emissive="#818cf8"
            emissiveIntensity={isRunning ? 1.6 : 0.7}
            toneMapped={false}
          />
        </mesh>

        {/* Soft luminous center disk */}
        <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.73, 0.86, 48]} />
          <meshStandardMaterial
            color={glowColor}
            emissive={glowColor}
            emissiveIntensity={isRunning ? 1.7 : 0.75}
            transparent
            opacity={0.7}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Sculptural fluted central pedestal */}
      <mesh position={[0, FLOOR_Y + pedestalHeight / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.55, pedestalHeight, 48]} />
        <meshStandardMaterial
          color={pedestalColor}
          roughness={isDark ? 0.36 : 0.42}
          metalness={isDark ? 0.65 : 0.2}
        />
      </mesh>

      {/* Brushed base ring resting on floor */}
      <mesh position={[0, FLOOR_Y + 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[1.95, 2.08, 0.12, 48]} />
        <meshStandardMaterial color={metalColor} roughness={0.3} metalness={0.75} />
      </mesh>

      {/* Ambient underglow under pedestal */}
      <mesh position={[0, FLOOR_Y + 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.06, 2.24, 64]} />
        <meshStandardMaterial
          color={glowColor}
          emissive={glowColor}
          emissiveIntensity={isDark ? 0.8 : 0.2}
          transparent
          opacity={isDark ? 0.5 : 0.18}
        />
      </mesh>
    </group>
  );
}
