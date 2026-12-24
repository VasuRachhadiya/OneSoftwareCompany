'use client';

import React, { useMemo } from 'react';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { FLOOR_Y } from '@/components/scene/constants';
import { ThemeMode } from '@/types/studio';

interface StudioEnvironmentProps {
  theme: ThemeMode;
}

export function StudioEnvironment({ theme }: StudioEnvironmentProps) {
  const isDark = theme === 'dark';

  const slats = useMemo(() => {
    const count = 36;
    const radius = 12.6;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      return {
        x: Math.sin(angle) * radius,
        z: Math.cos(angle) * radius,
        angle,
      };
    });
  }, []);

  return (
    <group>
      <color attach="background" args={[isDark ? '#070b14' : '#e4ebf5']} />
      <fog attach="fog" args={[isDark ? '#070b14' : '#e4ebf5', 14, 30]} />

      {/* Crisp lighting rig tuned per studio theme */}
      <ambientLight intensity={isDark ? 0.42 : 0.78} color={isDark ? '#cbd5e1' : '#ffffff'} />
      <hemisphereLight
        intensity={isDark ? 0.55 : 0.85}
        color={isDark ? '#bae6fd' : '#f8fafc'}
        groundColor={isDark ? '#0f172a' : '#cbd5e1'}
      />

      <directionalLight
        position={[7, 11, 8]}
        intensity={isDark ? 1.45 : 1.95}
        color={isDark ? '#e0f2fe' : '#fff8ed'}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0004}
      />

      <pointLight
        position={[0, 1.5, 0]}
        intensity={isDark ? 5.2 : 1.6}
        distance={8}
        decay={2}
        color={isDark ? '#22d3ee' : '#38bdf8'}
      />

      <pointLight
        position={[-8, 5, -7]}
        intensity={isDark ? 3.5 : 1.5}
        distance={22}
        color={isDark ? '#818cf8' : '#e0f2fe'}
      />

      {/* Procedural environment map (no external HDR network fetches!) */}
      <Environment key={theme} resolution={256} frames={1} environmentIntensity={isDark ? 0.42 : 0.65}>
        <Lightformer
          form="ring"
          intensity={isDark ? 2 : 3}
          color={isDark ? '#bae6fd' : '#ffffff'}
          scale={12}
          position={[0, 8, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isDark ? 1.6 : 2}
          color={isDark ? '#818cf8' : '#fff7ed'}
          scale={[10, 4, 1]}
          position={[-9, 3, 2]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isDark ? 1.4 : 2}
          color={isDark ? '#22d3ee' : '#e0f2fe'}
          scale={[10, 4, 1]}
          position={[9, 3, -2]}
          rotation={[0, -Math.PI / 2, 0]}
        />
      </Environment>

      {/* Studio floor */}
      <mesh position={[0, FLOOR_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[20, 72]} />
        <meshStandardMaterial
          color={isDark ? '#0b101d' : '#d8e1ec'}
          roughness={isDark ? 0.58 : 0.72}
          metalness={isDark ? 0.25 : 0.05}
        />
      </mesh>

      {/* Subtle architectural concentric floor rings */}
      {[5.2, 7.6, 10.2].map((r) => (
        <mesh key={r} position={[0, FLOOR_Y + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r, r + 0.025, 96]} />
          <meshBasicMaterial
            color={isDark ? '#38bdf8' : '#64748b'}
            transparent
            opacity={isDark ? 0.14 : 0.16}
          />
        </mesh>
      ))}

      {/* Contact shadow under circular conference table */}
      <ContactShadows
        position={[0, FLOOR_Y + 0.01, 0]}
        opacity={isDark ? 0.55 : 0.35}
        scale={16}
        blur={2.4}
        far={5}
        resolution={512}
        color={isDark ? '#020617' : '#334155'}
      />

      {/* Rotunda acoustic slats around studio perimeter */}
      <group>
        {slats.map((s, idx) => (
          <mesh
            key={idx}
            position={[s.x, 1.8, s.z]}
            rotation={[0, s.angle, 0]}
          >
            <boxGeometry args={[0.24, 7.2, 0.16]} />
            <meshStandardMaterial
              color={isDark ? '#111827' : '#c6b197'}
              roughness={isDark ? 0.72 : 0.65}
              metalness={isDark ? 0.2 : 0.05}
            />
          </mesh>
        ))}
      </group>

      {/* Suspended circular architectural halo light fixture above table */}
      <group position={[0, 4.75, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.4, 0.09, 16, 84]} />
          <meshStandardMaterial
            color={isDark ? '#1e293b' : '#f8fafc'}
            roughness={0.35}
            metalness={0.6}
          />
        </mesh>
        <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.35, 0.04, 12, 84]} />
          <meshStandardMaterial
            color={isDark ? '#bae6fd' : '#ffffff'}
            emissive={isDark ? '#38bdf8' : '#fffdf5'}
            emissiveIntensity={isDark ? 1.55 : 1.2}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
