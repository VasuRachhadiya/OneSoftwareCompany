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

/** Creates an octagonal beveled architectural command tabletop shape */
function createOctagonShape(radius: number, innerHoleRadius?: number): THREE.Shape {
  const sides = 8;
  const shape = new THREE.Shape();
  // Rotate by PI/8 so each of the 8 FLAT edges sits dead-center under each workstation!
  const offset = Math.PI / 8;
  for (let i = 0; i < sides; i++) {
    const a = i * ((Math.PI * 2) / sides) + offset;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  if (innerHoleRadius && innerHoleRadius > 0) {
    const hole = new THREE.Path();
    for (let i = 0; i < sides; i++) {
      const a = i * ((Math.PI * 2) / sides) + offset;
      const x = Math.cos(a) * innerHoleRadius;
      const y = Math.sin(a) * innerHoleRadius;
      if (i === 0) hole.moveTo(x, y);
      else hole.lineTo(x, y);
    }
    hole.closePath();
    shape.holes.push(hole);
  }
  return shape;
}

export function CircularTable({ theme, isRunning }: CircularTableProps) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const isDark = theme === 'dark';
  const topColor = isDark ? '#2a221d' : '#d8be9e'; // Rich espresso walnut vs warm honey oak
  const rimColor = isDark ? '#475569' : '#94a3b8';
  const glassColor = isDark ? '#0f172a' : '#dbeafe';
  const baseColor = isDark ? '#1e2430' : '#334155';
  const accentMetal = isDark ? '#b49463' : '#b8946e'; // Warm brass/champagne architectural accents
  const glowColor = isDark ? '#38bdf8' : '#0284c7';

  const spokeAngles = useMemo(() => AGENTS.map((a) => a.angle), []);

  // Build beveled octagonal wing slab + center glass deck geometries once
  const { slabGeo, rimGeo, glassGeo } = useMemo(() => {
    const slab = new THREE.ExtrudeGeometry(createOctagonShape(TABLE_RADIUS + 0.16, 1.56), {
      depth: 0.13,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    slab.rotateX(-Math.PI / 2);

    const rim = new THREE.ExtrudeGeometry(createOctagonShape(TABLE_RADIUS + 0.24, TABLE_RADIUS + 0.12), {
      depth: 0.09,
      bevelEnabled: false,
    });
    rim.rotateX(-Math.PI / 2);

    const glass = new THREE.ExtrudeGeometry(createOctagonShape(1.56), {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.02,
      bevelSegments: 1,
    });
    glass.rotateX(-Math.PI / 2);

    return { slabGeo: slab, rimGeo: rim, glassGeo: glass };
  }, []);

  React.useEffect(() => {
    return () => {
      slabGeo.dispose();
      rimGeo.dispose();
      glassGeo.dispose();
    };
  }, [slabGeo, rimGeo, glassGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const speedMult = isRunning ? 2.4 : 0.7;
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.45 * speedMult;
      ring1Ref.current.rotation.x = Math.PI / 2 + Math.sin(state.clock.elapsedTime * 0.9) * 0.12;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * 0.35 * speedMult;
      ring2Ref.current.rotation.y = Math.cos(state.clock.elapsedTime * 0.7) * 0.15;
    }
    if (coreRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * (isRunning ? 4.2 : 1.8)) * 0.06;
      coreRef.current.scale.setScalar(pulse);
    }
  });

  const pedestalHeight = TABLE_TOP_Y - FLOOR_Y - 0.15;

  return (
    <group>
      {/* Main beveled octagonal executive wood tabletop slab */}
      <mesh geometry={slabGeo} position={[0, TABLE_TOP_Y - 0.155, 0]} receiveShadow castShadow>
        <meshStandardMaterial
          color={topColor}
          roughness={isDark ? 0.38 : 0.48}
          metalness={isDark ? 0.12 : 0.06}
        />
      </mesh>

      {/* Outer brushed champagne/gunmetal octagonal bumper trim */}
      <mesh geometry={rimGeo} position={[0, TABLE_TOP_Y - 0.135, 0]}>
        <meshStandardMaterial color={rimColor} roughness={0.28} metalness={0.82} />
      </mesh>

      {/* Subtle glowing architectural under-edge light strip (8-sided) */}
      <mesh position={[0, TABLE_TOP_Y - 0.165, 0]} rotation={[0, Math.PI / 8, 0]}>
        <cylinderGeometry args={[TABLE_RADIUS + 0.16, TABLE_RADIUS + 0.12, 0.02, 8, 1, true]} />
        <meshStandardMaterial
          color={glowColor}
          emissive={glowColor}
          emissiveIntensity={isRunning ? 1.8 : isDark ? 0.65 : 0.3}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Recessed octagonal smoked-glass center collaboration deck */}
      <mesh geometry={glassGeo} position={[0, TABLE_TOP_Y - 0.12, 0]} receiveShadow>
        <meshStandardMaterial
          color={glassColor}
          roughness={0.14}
          metalness={0.62}
          transparent
          opacity={isDark ? 0.88 : 0.65}
        />
      </mesh>

      {/* Brushed brass octagonal collar separating wood deck from glass center */}
      <mesh position={[0, TABLE_TOP_Y + 0.002, 0]} rotation={[0, Math.PI / 8, 0]}>
        <cylinderGeometry args={[1.59, 1.59, 0.015, 8, 1, true]} />
        <meshStandardMaterial color={accentMetal} roughness={0.28} metalness={0.85} side={THREE.DoubleSide} />
      </mesh>

      {/* Cable & glowing brass data channels radiating straight to all 8 facets */}
      {spokeAngles.map((angle, i) => (
        <mesh
          key={i}
          position={[Math.sin(angle) * 1.56, TABLE_TOP_Y + 0.004, Math.cos(angle) * 1.56]}
          rotation={[0, angle, 0]}
        >
          <boxGeometry args={[0.032, 0.006, 1.5]} />
          <meshStandardMaterial
            color={AGENTS[i].accentColor}
            emissive={AGENTS[i].accentColor}
            emissiveIntensity={isRunning ? 1.3 : 0.42}
            transparent
            opacity={0.78}
          />
        </mesh>
      ))}

      {/* Central recessed AI Hub Core */}
      <group position={[0, TABLE_TOP_Y - 0.02, 0]}>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.52, 0.68, 0.16, 8]} />
          <meshStandardMaterial color={baseColor} roughness={0.26} metalness={0.78} />
        </mesh>

        {/* Glowing crystalline AI nucleus */}
        <mesh ref={coreRef} position={[0, 0.42, 0]}>
          <octahedronGeometry args={[0.21, 0]} />
          <meshStandardMaterial
            color={glowColor}
            emissive={glowColor}
            emissiveIntensity={isRunning ? 2.4 : 1.1}
            roughness={0.14}
            metalness={0.3}
            toneMapped={false}
          />
        </mesh>

        {/* Rotating holographic rings */}
        <mesh ref={ring1Ref} position={[0, 0.42, 0]}>
          <torusGeometry args={[0.42, 0.011, 16, 64]} />
          <meshStandardMaterial
            color={glowColor}
            emissive={glowColor}
            emissiveIntensity={isRunning ? 1.65 : 0.75}
            toneMapped={false}
          />
        </mesh>

        <mesh ref={ring2Ref} position={[0, 0.42, 0]} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[0.58, 0.009, 12, 64]} />
          <meshStandardMaterial
            color="#818cf8"
            emissive="#818cf8"
            emissiveIntensity={isRunning ? 1.45 : 0.6}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Sculptural angled architectural leg fins (4 bold paired V-struts resting solidly on rug) */}
      {[0, 1, 2, 3].map((i) => {
        const a = i * (Math.PI / 2) + Math.PI / 4;
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh
              position={[1.72, FLOOR_Y + pedestalHeight / 2, 0]}
              rotation={[0, 0, -0.22]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.22, pedestalHeight + 0.06, 0.62]} />
              <meshStandardMaterial color={baseColor} roughness={0.36} metalness={0.72} />
            </mesh>
            {/* Brass accent spine on each architectural leg */}
            <mesh position={[1.84, FLOOR_Y + pedestalHeight / 2, 0]} rotation={[0, 0, -0.22]}>
              <boxGeometry args={[0.04, pedestalHeight, 0.14]} />
              <meshStandardMaterial color={accentMetal} roughness={0.28} metalness={0.86} />
            </mesh>
          </group>
        );
      })}

      {/* Solid octagonal lower cross-brace base anchoring the table */}
      <mesh position={[0, FLOOR_Y + 0.09, 0]} rotation={[0, Math.PI / 8, 0]} receiveShadow>
        <cylinderGeometry args={[2.15, 2.28, 0.16, 8]} />
        <meshStandardMaterial color={baseColor} roughness={0.4} metalness={0.68} />
      </mesh>
      <mesh position={[0, FLOOR_Y + 0.18, 0]} rotation={[0, Math.PI / 8, 0]}>
        <cylinderGeometry args={[0.92, 1.15, pedestalHeight - 0.1, 8]} />
        <meshStandardMaterial color={isDark ? '#141923' : '#475569'} roughness={0.45} metalness={0.55} />
      </mesh>
    </group>
  );
}
