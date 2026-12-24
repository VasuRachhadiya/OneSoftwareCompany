'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FLOOR_Y } from '@/components/scene/constants';
import { AgentStatus, ThemeMode } from '@/types/studio';

interface SeatedEmployeeProps {
  seatIndex: number;
  accentColor: string;
  status: AgentStatus;
  pivotAngle?: number;
}

const SKIN_TONES = ['#ecc0a4', '#d9a484', '#c68a63', '#f0cbb1', '#b67850', '#e8b99a', '#d29c78', '#f2d0ba'];
const HAIR_COLORS = ['#1f1612', '#3d2817', '#5a3a22', '#171414', '#4b3621', '#2c1d18', '#6b472b', '#1b1a20'];
const SHIRT_COLORS = ['#1e3a5f', '#3b2e5a', '#155e75', '#7c2d12', '#365314', '#831843', '#134e4a', '#312e81'];

/**
 * Natural stylized 3D employee seated neatly inside an ExecutiveChair.
 * Head stays well below monitor screen center so click-to-focus stays 100% unobstructed.
 */
export function SeatedEmployee({ seatIndex, accentColor, status, pivotAngle = 0.24 }: SeatedEmployeeProps) {
  const torsoRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  const skin = SKIN_TONES[seatIndex % SKIN_TONES.length];
  const hair = HAIR_COLORS[seatIndex % HAIR_COLORS.length];
  const outfit = SHIRT_COLORS[seatIndex % SHIRT_COLORS.length];
  const seatY = FLOOR_Y + 0.88; // matches ExecutiveChair seat cushion height exactly

  useFrame((state) => {
    const t = state.clock.elapsedTime + seatIndex * 1.1;
    const isWorking = status === 'working';
    if (torsoRef.current) {
      torsoRef.current.rotation.x = -0.06 + Math.sin(t * (isWorking ? 2.6 : 1.1)) * (isWorking ? 0.03 : 0.015);
    }
    if (leftArmRef.current && rightArmRef.current) {
      const typeBounce = isWorking ? Math.sin(t * 10) * 0.06 : Math.sin(t * 1.2) * 0.012;
      leftArmRef.current.rotation.x = -0.95 + typeBounce;
      rightArmRef.current.rotation.x = -0.95 - typeBounce;
    }
  });

  return (
    <group position={[0, 0, 1.48]} rotation={[0, pivotAngle, 0]}>
      {/* Seated hips & thighs tucked forward toward desk */}
      <mesh position={[0, seatY + 0.14, 0.06]} castShadow>
        <boxGeometry args={[0.46, 0.16, 0.48]} />
        <meshStandardMaterial color="#1e293b" roughness={0.78} />
      </mesh>
      {/* Left & Right lower legs resting naturally on floor */}
      {[-0.14, 0.14].map((lx) => (
        <group key={lx}>
          <mesh position={[lx, seatY - 0.16, -0.22]} castShadow>
            <cylinderGeometry args={[0.075, 0.065, 0.56, 10]} />
            <meshStandardMaterial color="#1e293b" roughness={0.78} />
          </mesh>
          <mesh position={[lx, FLOOR_Y + 0.06, -0.28]}>
            <boxGeometry args={[0.12, 0.08, 0.22]} />
            <meshStandardMaterial color="#0f172a" roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* Torso, shoulders, typing arms & head */}
      <group ref={torsoRef} position={[0, seatY + 0.22, 0.12]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.21, 0.18, 0.56, 14]} />
          <meshStandardMaterial color={outfit} roughness={0.68} />
        </mesh>
        {/* Subtle department lanyard/badge stripe */}
        <mesh position={[0, 0.34, -0.17]}>
          <boxGeometry args={[0.06, 0.22, 0.03]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.25} />
        </mesh>

        {/* Typing arms reaching toward desk */}
        <mesh
          ref={leftArmRef}
          position={[-0.25, 0.34, -0.1]}
          rotation={[-0.95, 0, -0.18]}
          castShadow
        >
          <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
          <meshStandardMaterial color={outfit} roughness={0.68} />
        </mesh>
        <mesh
          ref={rightArmRef}
          position={[0.25, 0.34, -0.1]}
          rotation={[-0.95, 0, 0.18]}
          castShadow
        >
          <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
          <meshStandardMaterial color={outfit} roughness={0.68} />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 0.62, -0.02]}>
          <cylinderGeometry args={[0.065, 0.075, 0.12, 10]} />
          <meshStandardMaterial color={skin} roughness={0.7} />
        </mesh>

        {/* Head facing monitor (-Z local) */}
        <mesh position={[0, 0.8, -0.03]} castShadow>
          <sphereGeometry args={[0.175, 18, 16]} />
          <meshStandardMaterial color={skin} roughness={0.68} />
        </mesh>

        {/* Styled hair crown */}
        <mesh position={[0, 0.84, 0.01]}>
          <sphereGeometry args={[0.185, 16, 14]} />
          <meshStandardMaterial color={hair} roughness={0.82} />
        </mesh>
        {seatIndex % 2 === 1 && (
          <mesh position={[0, 0.72, 0.14]} rotation={[-0.28, 0, 0]}>
            <capsuleGeometry args={[0.075, 0.16, 6, 8]} />
            <meshStandardMaterial color={hair} roughness={0.82} />
          </mesh>
        )}

        {/* Glasses on Architect, Database & QA for charming studio personality */}
        {(seatIndex === 0 || seatIndex === 4 || seatIndex === 6) && (
          <mesh position={[0, 0.8, -0.2]}>
            <boxGeometry args={[0.22, 0.05, 0.02]} />
            <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.25} />
          </mesh>
        )}
      </group>
    </group>
  );
}

/** Stylized uniformed Security Watchman / Doorman standing at the main office glass entrance */
export function WatchmanFigure({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  const headRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.25;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Boots */}
      {[-0.12, 0.12].map((lx) => (
        <mesh key={lx} position={[lx, 0.05, 0.04]} castShadow>
          <boxGeometry args={[0.12, 0.1, 0.24]} />
          <meshStandardMaterial color="#0b0f17" roughness={0.35} />
        </mesh>
      ))}
      {/* Navy uniform trousers */}
      {[-0.12, 0.12].map((lx) => (
        <mesh key={lx} position={[lx, 0.48, 0]} castShadow>
          <cylinderGeometry args={[0.095, 0.085, 0.78, 12]} />
          <meshStandardMaterial color="#172554" roughness={0.72} />
        </mesh>
      ))}
      {/* Belt with brass buckle */}
      <mesh position={[0, 0.88, 0]}>
        <cylinderGeometry args={[0.215, 0.215, 0.07, 16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.88, 0.21]}>
        <boxGeometry args={[0.08, 0.06, 0.03]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Crisp security uniform shirt & shoulders */}
      <mesh position={[0, 1.24, 0]} castShadow>
        <cylinderGeometry args={[0.23, 0.2, 0.68, 16]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.65} />
      </mesh>
      {/* Badge & epaulets */}
      <mesh position={[0.1, 1.36, 0.2]}>
        <boxGeometry args={[0.06, 0.075, 0.02]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.2} />
      </mesh>
      {[-0.22, 0.22].map((sx) => (
        <mesh key={sx} position={[sx, 1.56, 0]}>
          <boxGeometry args={[0.11, 0.03, 0.08]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.3} />
        </mesh>
      ))}
      {/* Arms */}
      <mesh position={[-0.28, 1.15, 0.04]} rotation={[0, 0, 0.14]} castShadow>
        <capsuleGeometry args={[0.065, 0.42, 6, 10]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.65} />
      </mesh>
      <mesh position={[0.28, 1.15, 0.04]} rotation={[0, 0, -0.14]} castShadow>
        <capsuleGeometry args={[0.065, 0.42, 6, 10]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.65} />
      </mesh>
      {/* Head + Peaked Security Cap */}
      <mesh ref={headRef} position={[0, 1.78, 0.01]} castShadow>
        <sphereGeometry args={[0.18, 18, 16]} />
        <meshStandardMaterial color="#d29c78" roughness={0.66} />
        {/* Cap crown & visor */}
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.195, 0.18, 0.11, 18]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.095, 0.18]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[0.26, 0.025, 0.16]} />
          <meshStandardMaterial color="#0b0f17" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.15, 0.188]}>
          <boxGeometry args={[0.05, 0.05, 0.015]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.85} />
        </mesh>
      </mesh>
    </group>
  );
}

/** Dual support-staff office desks with seated working ambient employees */
export function StaffPod({
  position,
  rotationY = 0,
  theme,
}: {
  position: [number, number, number];
  rotationY?: number;
  theme: ThemeMode;
}) {
  const isDark = theme === 'dark';
  const deskWood = isDark ? '#3a2b20' : '#c7a278';
  const metal = isDark ? '#1e293b' : '#475569';

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Twin collaborative desk surface */}
      <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.08, 1.5]} />
        <meshStandardMaterial color={deskWood} roughness={0.5} />
      </mesh>
      {/* Privacy divider pane */}
      <mesh position={[0, 1.24, 0]}>
        <boxGeometry args={[3.2, 0.48, 0.05]} />
        <meshStandardMaterial color={isDark ? '#334155' : '#94a3b8'} roughness={0.6} />
      </mesh>
      {/* Steel legs */}
      {[-1.55, 1.55].map((lx) =>
        [-0.6, 0.6].map((lz) => (
          <mesh key={`${lx}-${lz}`} position={[lx, 0.48, lz]} castShadow>
            <boxGeometry args={[0.07, 0.96, 0.07]} />
            <meshStandardMaterial color={metal} metalness={0.75} roughness={0.3} />
          </mesh>
        ))
      )}

      {/* 2 Staff Monitors + seated colleagues */}
      {[-0.86, 0.86].map((sx, idx) => (
        <group key={sx} position={[sx, 0, 0]}>
          {/* Monitor facing +Z colleague */}
          <mesh position={[0, 1.32, 0.16]} castShadow>
            <boxGeometry args={[0.78, 0.46, 0.04]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.32, 0.185]}>
            <planeGeometry args={[0.72, 0.4]} />
            <meshBasicMaterial color={idx === 0 ? '#0ea5e9' : '#10b981'} />
          </mesh>
          {/* Office stool/chair + colleague */}
          <group position={[0, 0, 0.95]}>
            <mesh position={[0, 0.56, 0]} castShadow>
              <boxGeometry args={[0.58, 0.1, 0.56]} />
              <meshStandardMaterial color="#334155" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.28, 0]}>
              <cylinderGeometry args={[0.045, 0.055, 0.54, 10]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.98, 0.05]} castShadow>
              <cylinderGeometry args={[0.2, 0.17, 0.62, 12]} />
              <meshStandardMaterial color={idx === 0 ? '#475569' : '#0f766e'} roughness={0.72} />
            </mesh>
            <mesh position={[0, 1.48, 0.02]} castShadow>
              <sphereGeometry args={[0.165, 14, 12]} />
              <meshStandardMaterial color={idx === 0 ? '#ecc0a4' : '#c68a63'} roughness={0.68} />
            </mesh>
            <mesh position={[0, 1.53, 0.05]}>
              <sphereGeometry args={[0.175, 12, 10]} />
              <meshStandardMaterial color={idx === 0 ? '#2c1d18' : '#111827'} roughness={0.8} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

/** Ambient staff member holding a coffee mug near the coffee bar */
export function CoffeeColleague({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-0.1, 0.1].map((lx) => (
        <mesh key={lx} position={[lx, 0.44, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.075, 0.88, 10]} />
          <meshStandardMaterial color="#334155" roughness={0.78} />
        </mesh>
      ))}
      <mesh position={[0, 1.18, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.175, 0.64, 12]} />
        <meshStandardMaterial color="#0f766e" roughness={0.68} />
      </mesh>
      {/* Arm holding coffee mug */}
      <mesh position={[0.24, 1.14, 0.16]} rotation={[-0.75, 0, -0.2]} castShadow>
        <capsuleGeometry args={[0.055, 0.34, 6, 8]} />
        <meshStandardMaterial color="#0f766e" roughness={0.68} />
      </mesh>
      <mesh position={[0.22, 1.18, 0.34]}>
        <cylinderGeometry args={[0.055, 0.048, 0.12, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.7, 0]} castShadow>
        <sphereGeometry args={[0.17, 16, 14]} />
        <meshStandardMaterial color="#e8b99a" roughness={0.65} />
      </mesh>
      <mesh position={[0, 1.75, -0.02]}>
        <sphereGeometry args={[0.18, 14, 12]} />
        <meshStandardMaterial color="#3d2817" roughness={0.8} />
      </mesh>
    </group>
  );
}
