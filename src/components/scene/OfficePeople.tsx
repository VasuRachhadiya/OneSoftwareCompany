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

interface EmployeeAppearance {
  skin: string;
  hair: string;
  hairStyle: 'crop' | 'bob' | 'sidepart' | 'ponytail' | 'curly' | 'bun' | 'fade' | 'waves';
  top: string;
  innerShirt?: string;
  pants: string;
  shoes: string;
  shoeStyle: 'oxford' | 'sneaker' | 'loafer' | 'boot';
  glasses?: boolean;
}

/** 8 distinct, realistic everyday tech-office employee looks (zero neon/alien proportions) */
const EMPLOYEE_LOOKS: EmployeeAppearance[] = [
  // 0: Architect — Navy blazer over white shirt, charcoal trousers, brown leather oxfords, glasses
  { skin: '#e8bc9c', hair: '#231812', hairStyle: 'sidepart', top: '#1e3a5f', innerShirt: '#f8fafc', pants: '#334155', shoes: '#5c3a21', shoeStyle: 'oxford', glasses: true },
  // 1: Designer — Cream/beige knit cardigan over muted plum top, dark jeans, white sneakers, sleek bob
  { skin: '#f0cbb1', hair: '#3b2416', hairStyle: 'bob', top: '#6d4c6b', innerShirt: '#f5f0e8', pants: '#1f2937', shoes: '#e5e7eb', shoeStyle: 'sneaker' },
  // 2: Frontend — Olive button-down overshirt, charcoal tee, khaki chinos, tan suede boots, curly hair
  { skin: '#c98e68', hair: '#191412', hairStyle: 'curly', top: '#3f5a4a', innerShirt: '#cbd5e1', pants: '#8b7355', shoes: '#785233', shoeStyle: 'boot' },
  // 3: Backend — Charcoal zip sweater, light blue collar, dark navy chinos, black loafers, short fade
  { skin: '#b97a52', hair: '#141110', hairStyle: 'fade', top: '#374151', innerShirt: '#bae6fd', pants: '#1e293b', shoes: '#111827', shoeStyle: 'loafer' },
  // 4: Database — Burgundy sweater, white shirt collar, slate trousers, dark brown loafers, neat bun, glasses
  { skin: '#e5b899', hair: '#2d1c13', hairStyle: 'bun', top: '#6b2737', innerShirt: '#f8fafc', pants: '#475569', shoes: '#452b18', shoeStyle: 'loafer', glasses: true },
  // 5: Copywriter — Terracotta blazer, ivory tee, black slacks, white minimalist sneakers, ponytail
  { skin: '#d6a07e', hair: '#4d2f1d', hairStyle: 'ponytail', top: '#9a4f38', innerShirt: '#f8fafc', pants: '#1f2937', shoes: '#f3f4f6', shoeStyle: 'sneaker' },
  // 6: QA Tester — Slate-teal polo/sweater, gray trousers, navy sneakers, textured waves, glasses
  { skin: '#efc5a8', hair: '#5a3a22', hairStyle: 'waves', top: '#2b5f66', pants: '#3f4756', shoes: '#1e3a5f', shoeStyle: 'sneaker', glasses: true },
  // 7: DevOps — Classic black structured jacket, heather gray tee, dark indigo jeans, tan boots, neat crop
  { skin: '#cf9672', hair: '#1d1a18', hairStyle: 'crop', top: '#27272a', innerShirt: '#94a3b8', pants: '#1e293b', shoes: '#6e472b', shoeStyle: 'boot' },
];

function HairMesh({ style, color }: { style: EmployeeAppearance['hairStyle']; color: string }) {
  switch (style) {
    case 'bob':
      return (
        <group>
          <mesh position={[0, 0.865, 0.03]}>
            <sphereGeometry args={[0.178, 16, 14]} />
            <meshStandardMaterial color={color} roughness={0.82} />
          </mesh>
          {[-0.145, 0.145].map((hx) => (
            <mesh key={hx} position={[hx, 0.74, 0.06]}>
              <boxGeometry args={[0.07, 0.19, 0.14]} />
              <meshStandardMaterial color={color} roughness={0.84} />
            </mesh>
          ))}
        </group>
      );
    case 'ponytail':
      return (
        <group>
          <mesh position={[0, 0.865, 0.025]}>
            <sphereGeometry args={[0.176, 16, 14]} />
            <meshStandardMaterial color={color} roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.78, 0.19]} rotation={[0.55, 0, 0]}>
            <capsuleGeometry args={[0.06, 0.22, 6, 8]} />
            <meshStandardMaterial color={color} roughness={0.84} />
          </mesh>
        </group>
      );
    case 'bun':
      return (
        <group>
          <mesh position={[0, 0.865, 0.025]}>
            <sphereGeometry args={[0.176, 16, 14]} />
            <meshStandardMaterial color={color} roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.96, 0.13]}>
            <sphereGeometry args={[0.088, 12, 10]} />
            <meshStandardMaterial color={color} roughness={0.85} />
          </mesh>
        </group>
      );
    case 'curly':
      return (
        <group>
          {[
            [0, 0.9, 0.03, 0.13],
            [-0.11, 0.88, 0.05, 0.09],
            [0.11, 0.88, 0.05, 0.09],
            [0, 0.87, 0.13, 0.095],
            [-0.08, 0.94, -0.01, 0.08],
            [0.08, 0.94, -0.01, 0.08],
          ].map(([cx, cy, cz, r], i) => (
            <mesh key={i} position={[cx, cy, cz]}>
              <sphereGeometry args={[r, 10, 8]} />
              <meshStandardMaterial color={color} roughness={0.9} />
            </mesh>
          ))}
        </group>
      );
    case 'sidepart':
      return (
        <group>
          <mesh position={[0, 0.87, 0.025]} scale={[1.0, 0.88, 1.02]}>
            <sphereGeometry args={[0.176, 16, 14]} />
            <meshStandardMaterial color={color} roughness={0.78} />
          </mesh>
          <mesh position={[0.04, 0.955, -0.01]} rotation={[0.08, 0.2, -0.08]}>
            <boxGeometry args={[0.2, 0.05, 0.12]} />
            <meshStandardMaterial color={color} roughness={0.76} />
          </mesh>
        </group>
      );
    case 'waves':
      return (
        <group>
          <mesh position={[0, 0.865, 0.028]}>
            <sphereGeometry args={[0.178, 16, 14]} />
            <meshStandardMaterial color={color} roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.72, 0.135]} rotation={[-0.22, 0, 0]}>
            <boxGeometry args={[0.26, 0.22, 0.11]} />
            <meshStandardMaterial color={color} roughness={0.85} />
          </mesh>
        </group>
      );
    case 'fade':
      return (
        <mesh position={[0, 0.895, 0.015]} scale={[0.96, 0.68, 0.98]}>
          <sphereGeometry args={[0.176, 14, 12]} />
          <meshStandardMaterial color={color} roughness={0.85} />
        </mesh>
      );
    case 'crop':
    default:
      return (
        <mesh position={[0, 0.88, 0.025]} scale={[0.99, 0.82, 0.99]}>
          <sphereGeometry args={[0.176, 14, 12]} />
          <meshStandardMaterial color={color} roughness={0.84} />
        </mesh>
      );
  }
}

/** Clean, warm, natural facial features (eyes, catchlights, brows, subtle nose & smile) centered on a head sphere facing +Z */
export function CharacterFace({
  headRadius = 0.175,
  skinColor = '#e8bc9c',
  browColor = '#2d1c13',
  rotationY = 0,
  position = [0, 0, 0],
}: {
  headRadius?: number;
  skinColor?: string;
  browColor?: string;
  rotationY?: number;
  position?: [number, number, number];
}) {
  const s = headRadius / 0.175;
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={s}>
      {/* Soft expressive eyes + tiny light catchlights */}
      {[-0.056, 0.056].map((ex) => (
        <group key={ex}>
          <mesh position={[ex, 0.016, 0.165]}>
            <sphereGeometry args={[0.017, 10, 8]} />
            <meshStandardMaterial color="#231914" roughness={0.35} />
          </mesh>
          <mesh position={[ex + 0.005, 0.022, 0.179]}>
            <sphereGeometry args={[0.005, 6, 6]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          {/* Gentle natural eyebrows */}
          <mesh position={[ex, 0.052, 0.162]} rotation={[0, 0, ex < 0 ? 0.1 : -0.1]}>
            <boxGeometry args={[0.05, 0.011, 0.012]} />
            <meshStandardMaterial color={browColor} roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* Subtle sculpted nose */}
      <mesh position={[0, -0.014, 0.176]} scale={[0.9, 1.05, 0.8]}>
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshStandardMaterial color={skinColor} roughness={0.72} />
      </mesh>
      {/* Subtle warm smile curve */}
      <mesh position={[0, -0.044, 0.163]} rotation={[0, 0, Math.PI * 1.15]}>
        <torusGeometry args={[0.036, 0.006, 6, 14, Math.PI * 0.7]} />
        <meshStandardMaterial color="#a8554d" roughness={0.65} />
      </mesh>
    </group>
  );
}

/**
 * Realistic, naturally proportioned stylized 3D employee seated neatly inside an ExecutiveChair.
 * Every employee has distinct real-world hair, outfit, pants & shoes — head stays below monitor center.
 */
export function SeatedEmployee({ seatIndex, accentColor, status, pivotAngle = 0.24 }: SeatedEmployeeProps) {
  const torsoRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  const look = EMPLOYEE_LOOKS[seatIndex % EMPLOYEE_LOOKS.length];
  const seatY = FLOOR_Y + 0.88;

  useFrame((state) => {
    const t = state.clock.elapsedTime + seatIndex * 1.1;
    const isWorking = status === 'working';
    if (torsoRef.current) {
      torsoRef.current.rotation.x =
        -0.06 + Math.sin(t * (isWorking ? 2.6 : 1.1)) * (isWorking ? 0.028 : 0.012);
    }
    if (leftArmRef.current && rightArmRef.current) {
      const typeBounce = isWorking ? Math.sin(t * 10) * 0.055 : Math.sin(t * 1.2) * 0.01;
      leftArmRef.current.rotation.x = -0.95 + typeBounce;
      rightArmRef.current.rotation.x = -0.95 - typeBounce;
    }
  });

  const shoeHeight = look.shoeStyle === 'boot' ? 0.14 : look.shoeStyle === 'sneaker' ? 0.095 : 0.075;

  return (
    <group position={[0, 0, 1.48]} rotation={[0, pivotAngle, 0]}>
      {/* Hips & seated thighs */}
      <mesh position={[0, seatY + 0.14, 0.06]} castShadow>
        <boxGeometry args={[0.46, 0.16, 0.48]} />
        <meshStandardMaterial color={look.pants} roughness={0.8} />
      </mesh>
      {/* Lower legs & distinct realistic shoes */}
      {[-0.14, 0.14].map((lx) => (
        <group key={lx}>
          <mesh position={[lx, seatY - 0.16, -0.22]} castShadow>
            <cylinderGeometry args={[0.075, 0.065, 0.56, 10]} />
            <meshStandardMaterial color={look.pants} roughness={0.8} />
          </mesh>
          <mesh position={[lx, FLOOR_Y + shoeHeight / 2 + 0.02, -0.28]} castShadow>
            <boxGeometry args={[0.125, shoeHeight, look.shoeStyle === 'oxford' ? 0.25 : 0.22]} />
            <meshStandardMaterial color={look.shoes} roughness={look.shoeStyle === 'oxford' ? 0.3 : 0.65} />
          </mesh>
          {look.shoeStyle === 'sneaker' && (
            <mesh position={[lx, FLOOR_Y + 0.028, -0.28]}>
              <boxGeometry args={[0.132, 0.025, 0.23]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </mesh>
          )}
        </group>
      ))}

      {/* Torso, layered collar/jacket, typing arms & head */}
      <group ref={torsoRef} position={[0, seatY + 0.22, 0.12]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.21, 0.18, 0.56, 14]} />
          <meshStandardMaterial color={look.top} roughness={0.72} />
        </mesh>
        {look.innerShirt && (
          <mesh position={[0, 0.42, -0.145]} rotation={[-0.12, 0, 0]}>
            <boxGeometry args={[0.14, 0.24, 0.06]} />
            <meshStandardMaterial color={look.innerShirt} roughness={0.6} />
          </mesh>
        )}
        {/* Subtle department ID lanyard clip */}
        <mesh position={[0.09, 0.35, -0.18]}>
          <boxGeometry args={[0.045, 0.08, 0.015]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.2} />
        </mesh>

        {/* Typing arms */}
        <mesh
          ref={leftArmRef}
          position={[-0.25, 0.34, -0.1]}
          rotation={[-0.95, 0, -0.18]}
          castShadow
        >
          <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
          <meshStandardMaterial color={look.top} roughness={0.72} />
        </mesh>
        <mesh
          ref={rightArmRef}
          position={[0.25, 0.34, -0.1]}
          rotation={[-0.95, 0, 0.18]}
          castShadow
        >
          <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
          <meshStandardMaterial color={look.top} roughness={0.72} />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 0.62, -0.02]}>
          <cylinderGeometry args={[0.065, 0.075, 0.12, 10]} />
          <meshStandardMaterial color={look.skin} roughness={0.7} />
        </mesh>

        {/* Head facing monitor (-Z local) — clean face, zero black bar marks */}
        <mesh position={[0, 0.8, -0.03]}>
          <sphereGeometry args={[0.175, 20, 18]} />
          <meshStandardMaterial color={look.skin} roughness={0.68} />
        </mesh>

        {/* Distinct real-world hairstyle cleanly positioned off the forehead */}
        <HairMesh style={look.hairStyle} color={look.hair} />

        {/* Complete warm natural face (eyes, brows, nose & smile) facing monitor (-Z) */}
        <CharacterFace
          position={[0, 0.8, -0.03]}
          headRadius={0.175}
          skinColor={look.skin}
          browColor={look.hair}
          rotationY={Math.PI}
        />

        {/* Delicate slim wireframe glasses instead of solid black rectangle */}
        {look.glasses && (
          <group position={[0, 0.81, -0.204]}>
            {[-0.056, 0.056].map((gx) => (
              <mesh key={gx} position={[gx, 0, 0]}>
                <torusGeometry args={[0.036, 0.006, 8, 20]} />
                <meshStandardMaterial color="#64748b" metalness={0.82} roughness={0.25} />
              </mesh>
            ))}
            <mesh position={[0, 0.005, 0]}>
              <boxGeometry args={[0.04, 0.008, 0.008]} />
              <meshStandardMaterial color="#64748b" metalness={0.82} roughness={0.25} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

/** Boss / CEO Figure — Vasu Rachhadiya actively working inside his private office suite */
export function BossFigure({ position }: { position: [number, number, number] }) {
  const headRef = useRef<THREE.Mesh>(null);
  const armLRef = useRef<THREE.Mesh>(null);
  const armRRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (headRef.current) {
      // Gently scans between left/right KPI screens and glances out over the studio
      headRef.current.rotation.y = Math.sin(t * 0.55) * 0.28;
    }
    if (armLRef.current && armRRef.current) {
      armLRef.current.rotation.x = -0.9 + Math.sin(t * 6.5) * 0.05;
      armRRef.current.rotation.x = -0.9 - Math.sin(t * 6.5) * 0.05;
    }
  });

  return (
    <group position={position}>
      {/* Tailored slacks & polished brown leather executive shoes */}
      <mesh position={[0, 0.72, 0.08]} castShadow>
        <boxGeometry args={[0.5, 0.16, 0.52]} />
        <meshStandardMaterial color="#111827" roughness={0.7} />
      </mesh>
      {[-0.15, 0.15].map((lx) => (
        <group key={lx}>
          <mesh position={[lx, 0.36, 0.34]} castShadow>
            <cylinderGeometry args={[0.08, 0.07, 0.62, 12]} />
            <meshStandardMaterial color="#111827" roughness={0.7} />
          </mesh>
          <mesh position={[lx, 0.045, 0.42]}>
            <boxGeometry args={[0.13, 0.09, 0.25]} />
            <meshStandardMaterial color="#4a2e1a" roughness={0.28} />
          </mesh>
        </group>
      ))}
      {/* Tailored charcoal CEO blazer, crisp white shirt, gold watch & tie */}
      <mesh position={[0, 1.12, -0.02]} castShadow>
        <cylinderGeometry args={[0.24, 0.2, 0.64, 16]} />
        <meshStandardMaterial color="#1f2937" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.24, 0.16]}>
        <boxGeometry args={[0.14, 0.28, 0.07]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.45} />
      </mesh>
      <mesh position={[0, 1.16, 0.195]}>
        <boxGeometry args={[0.045, 0.28, 0.02]} />
        <meshStandardMaterial color="#0284c7" roughness={0.4} />
      </mesh>
      {/* Arms typing on CEO laptop/keyboard */}
      <mesh ref={armLRef} position={[-0.28, 1.14, 0.16]} rotation={[-0.9, 0, 0.16]} castShadow>
        <capsuleGeometry args={[0.06, 0.38, 6, 10]} />
        <meshStandardMaterial color="#1f2937" roughness={0.55} />
      </mesh>
      <mesh ref={armRRef} position={[0.28, 1.14, 0.16]} rotation={[-0.9, 0, -0.16]} castShadow>
        <capsuleGeometry args={[0.06, 0.38, 6, 10]} />
        <meshStandardMaterial color="#1f2937" roughness={0.55} />
      </mesh>
      {/* Watch glint on left wrist */}
      <mesh position={[-0.26, 0.99, 0.37]}>
        <boxGeometry args={[0.06, 0.03, 0.06]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Neck & Head */}
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.07, 0.078, 0.14, 12]} />
        <meshStandardMaterial color="#d8a27e" roughness={0.62} />
      </mesh>
      <mesh ref={headRef} position={[0, 1.69, 0.02]} castShadow>
        <sphereGeometry args={[0.185, 20, 18]} />
        <meshStandardMaterial color="#d8a27e" roughness={0.62} />
        {/* Sharp swept modern hair */}
        <mesh position={[0, 0.08, -0.02]} scale={[1.02, 0.86, 1.05]}>
          <sphereGeometry args={[0.19, 16, 14]} />
          <meshStandardMaterial color="#1a1412" roughness={0.78} />
        </mesh>
        {/* Warm natural Boss face (Vasu Rachhadiya) */}
        <CharacterFace headRadius={0.185} skinColor="#d8a27e" browColor="#1a1412" />
      </mesh>
    </group>
  );
}

/** Seated Manager or HR Lead inside their private glass cabin */
export function SeatedCabinLead({
  position,
  rotationY = 0,
  outfit,
  skin,
  hair,
  ponytail = false,
}: {
  position: [number, number, number];
  rotationY?: number;
  outfit: string;
  skin: string;
  hair: string;
  ponytail?: boolean;
}) {
  const armRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (armRef.current) {
      armRef.current.rotation.x = -0.88 + Math.sin(state.clock.elapsedTime * 5) * 0.045;
    }
  });
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Chair */}
      <mesh position={[0, 0.56, 0]} castShadow>
        <boxGeometry args={[0.62, 0.11, 0.58]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.96, -0.28]} castShadow>
        <boxGeometry args={[0.58, 0.72, 0.09]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.045, 0.055, 0.54, 10]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} />
      </mesh>
      {/* Person */}
      <mesh position={[0, 1.0, 0.02]} castShadow>
        <cylinderGeometry args={[0.2, 0.17, 0.62, 12]} />
        <meshStandardMaterial color={outfit} roughness={0.68} />
      </mesh>
      <mesh ref={armRef} position={[0.24, 1.04, 0.18]} rotation={[-0.88, 0, -0.15]} castShadow>
        <capsuleGeometry args={[0.05, 0.32, 6, 8]} />
        <meshStandardMaterial color={outfit} roughness={0.68} />
      </mesh>
      <mesh position={[-0.24, 1.04, 0.18]} rotation={[-0.88, 0, 0.15]} castShadow>
        <capsuleGeometry args={[0.05, 0.32, 6, 8]} />
        <meshStandardMaterial color={outfit} roughness={0.68} />
      </mesh>
      <mesh position={[0, 1.5, 0.02]} castShadow>
        <sphereGeometry args={[0.17, 16, 14]} />
        <meshStandardMaterial color={skin} roughness={0.68} />
      </mesh>
      <mesh position={[0, 1.55, 0.0]}>
        <sphereGeometry args={[0.18, 14, 12]} />
        <meshStandardMaterial color={hair} roughness={0.82} />
      </mesh>
      {/* Natural friendly face on Manager, HR Lead & Support Staff */}
      <CharacterFace position={[0, 1.5, 0.02]} headRadius={0.17} skinColor={skin} browColor={hair} />
      {ponytail && (
        <mesh position={[0, 1.44, -0.16]} rotation={[-0.4, 0, 0]}>
          <capsuleGeometry args={[0.06, 0.18, 6, 8]} />
          <meshStandardMaterial color={hair} roughness={0.82} />
        </mesh>
      )}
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
      {[-0.12, 0.12].map((lx) => (
        <mesh key={lx} position={[lx, 0.05, 0.04]} castShadow>
          <boxGeometry args={[0.12, 0.1, 0.24]} />
          <meshStandardMaterial color="#0b0f17" roughness={0.35} />
        </mesh>
      ))}
      {[-0.12, 0.12].map((lx) => (
        <mesh key={lx} position={[lx, 0.48, 0]} castShadow>
          <cylinderGeometry args={[0.095, 0.085, 0.78, 12]} />
          <meshStandardMaterial color="#172554" roughness={0.72} />
        </mesh>
      ))}
      <mesh position={[0, 0.88, 0]}>
        <cylinderGeometry args={[0.215, 0.215, 0.07, 16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.88, 0.21]}>
        <boxGeometry args={[0.08, 0.06, 0.03]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, 1.24, 0]} castShadow>
        <cylinderGeometry args={[0.23, 0.2, 0.68, 16]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.65} />
      </mesh>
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
      <mesh position={[-0.28, 1.15, 0.04]} rotation={[0, 0, 0.14]} castShadow>
        <capsuleGeometry args={[0.065, 0.42, 6, 10]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.65} />
      </mesh>
      <mesh position={[0.28, 1.15, 0.04]} rotation={[0, 0, -0.14]} castShadow>
        <capsuleGeometry args={[0.065, 0.42, 6, 10]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.65} />
      </mesh>
      <mesh ref={headRef} position={[0, 1.78, 0.01]} castShadow>
        <sphereGeometry args={[0.18, 18, 16]} />
        <meshStandardMaterial color="#d29c78" roughness={0.66} />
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
        {/* Watchman friendly face + neat dark mustache */}
        <CharacterFace headRadius={0.18} skinColor="#d29c78" browColor="#1f1612" />
        <mesh position={[0, -0.028, 0.173]}>
          <boxGeometry args={[0.075, 0.018, 0.014]} />
          <meshStandardMaterial color="#231812" roughness={0.8} />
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
      <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.08, 1.5]} />
        <meshStandardMaterial color={deskWood} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.24, 0]}>
        <boxGeometry args={[3.2, 0.48, 0.05]} />
        <meshStandardMaterial color={isDark ? '#334155' : '#94a3b8'} roughness={0.6} />
      </mesh>
      {[-1.55, 1.55].map((lx) =>
        [-0.6, 0.6].map((lz) => (
          <mesh key={`${lx}-${lz}`} position={[lx, 0.48, lz]} castShadow>
            <boxGeometry args={[0.07, 0.96, 0.07]} />
            <meshStandardMaterial color={metal} metalness={0.75} roughness={0.3} />
          </mesh>
        ))
      )}

      {[-0.86, 0.86].map((sx, idx) => (
        <group key={sx} position={[sx, 0, 0]}>
          <mesh position={[0, 1.32, 0.16]} castShadow>
            <boxGeometry args={[0.78, 0.46, 0.04]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.32, 0.185]}>
            <planeGeometry args={[0.72, 0.4]} />
            <meshBasicMaterial color={idx === 0 ? '#0ea5e9' : '#10b981'} />
          </mesh>
          <SeatedCabinLead
            position={[0, 0, 0.96]}
            rotationY={Math.PI}
            outfit={idx === 0 ? '#475569' : '#0f766e'}
            skin={idx === 0 ? '#ecc0a4' : '#c68a63'}
            hair={idx === 0 ? '#2c1d18' : '#111827'}
            ponytail={idx === 1}
          />
        </group>
      ))}
    </group>
  );
}

/** Ambient staff member holding a coffee mug near the coffee point */
export function CoffeeColleague({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-0.1, 0.1].map((lx) => (
        <group key={lx}>
          <mesh position={[lx, 0.46, 0]} castShadow>
            <cylinderGeometry args={[0.085, 0.075, 0.84, 10]} />
            <meshStandardMaterial color="#334155" roughness={0.78} />
          </mesh>
          <mesh position={[lx, 0.04, 0.04]}>
            <boxGeometry args={[0.12, 0.08, 0.22]} />
            <meshStandardMaterial color="#e5e7eb" roughness={0.5} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.18, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.175, 0.64, 12]} />
        <meshStandardMaterial color="#0f766e" roughness={0.68} />
      </mesh>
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
      {/* Natural friendly face on Coffee Colleague */}
      <CharacterFace position={[0, 1.7, 0]} headRadius={0.17} skinColor="#e8b99a" browColor="#3d2817" />
    </group>
  );
}
