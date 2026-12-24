'use client';

import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { FLOOR_Y } from '@/components/scene/constants';
import { ThemeMode } from '@/types/studio';

interface ExecutiveChairProps {
  accentColor: string;
  theme: ThemeMode;
  /** Subtle pivot angle (radians) so chairs look lived-in & realistic */
  pivotAngle?: number;
}

/**
 * Multi-part ergonomic executive swivel office chair rendered cleanly at every workstation.
 * Positioned neatly behind the desk edge so monitors stay 100% unobstructed from every angle.
 */
export function ExecutiveChair({ accentColor, theme, pivotAngle = 0.28 }: ExecutiveChairProps) {
  const isDark = theme === 'dark';
  const leather = isDark ? '#1e2430' : '#334155';
  const meshBack = isDark ? '#161c28' : '#273244';
  const metal = isDark ? '#94a3b8' : '#cbd5e1';

  const seatY = FLOOR_Y + 0.88; // ~-0.77, neatly tucked below TABLE_TOP_Y = 0

  return (
    <group position={[0, 0, 1.48]} rotation={[0, pivotAngle, 0]}>
      {/* 5-star brushed aluminum caster base */}
      <group position={[0, FLOOR_Y + 0.12, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.08, 0.1, 0.12, 16]} />
          <meshStandardMaterial color={metal} metalness={0.85} roughness={0.25} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, a, 0]}>
              <mesh position={[0.26, -0.02, 0]} rotation={[0, 0, -0.1]} castShadow>
                <boxGeometry args={[0.52, 0.045, 0.055]} />
                <meshStandardMaterial color={metal} metalness={0.85} roughness={0.25} />
              </mesh>
              {/* Dual wheel caster */}
              <mesh position={[0.5, -0.075, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.052, 0.052, 0.045, 12]} />
                <meshStandardMaterial color="#0f172a" roughness={0.75} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Pneumatic chrome gas-lift column */}
      <mesh position={[0, FLOOR_Y + 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.046, 0.058, 0.72, 14]} />
        <meshStandardMaterial color={metal} metalness={0.9} roughness={0.18} />
      </mesh>

      {/* Under-seat tilt mechanism block */}
      <mesh position={[0, seatY - 0.1, 0]}>
        <boxGeometry args={[0.34, 0.09, 0.34]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.5} />
      </mesh>

      {/* Sculpted seat cushion */}
      <mesh position={[0, seatY, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[0.74, 0.11, 0.68]} />
        <meshStandardMaterial color={leather} roughness={0.58} metalness={0.08} />
      </mesh>
      {/* Front waterfall seat lip */}
      <mesh position={[0, seatY - 0.005, -0.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 0.74, 12]} />
        <meshStandardMaterial color={leather} roughness={0.58} />
      </mesh>

      {/* Left & Right T-shaped armrests */}
      {[-0.42, 0.42].map((ax) => (
        <group key={ax} position={[ax, seatY + 0.16, 0.02]}>
          <mesh position={[0, -0.06, 0]}>
            <boxGeometry args={[0.055, 0.28, 0.07]} />
            <meshStandardMaterial color={metal} metalness={0.75} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.09, -0.02]} castShadow>
            <boxGeometry args={[0.1, 0.045, 0.38]} />
            <meshStandardMaterial color="#111827" roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Backrest spine connecting seat up to contoured back */}
      <mesh position={[0, seatY + 0.22, 0.38]} rotation={[0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.11, 0.56, 0.06]} />
        <meshStandardMaterial color={metal} metalness={0.82} roughness={0.28} />
      </mesh>

      {/* Contoured executive backrest (kept low enough at top y ≈ -0.06 so monitors are ALWAYS clear!) */}
      <group position={[0, seatY + 0.45, 0.36]} rotation={[0.12, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.68, 0.68, 0.085]} />
          <meshStandardMaterial color={meshBack} roughness={0.72} metalness={0.12} />
        </mesh>
        {/* Role-matched department accent piping along top & lumbar bar */}
        <mesh position={[0, 0.31, 0.048]}>
          <boxGeometry args={[0.62, 0.04, 0.018]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0.45}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[0, -0.1, 0.048]}>
          <boxGeometry args={[0.58, 0.09, 0.025]} />
          <meshStandardMaterial color={leather} roughness={0.5} />
        </mesh>
        {/* Side frame rails */}
        {[-0.34, 0.34].map((rx) => (
          <mesh key={rx} position={[rx, 0, 0]}>
            <boxGeometry args={[0.045, 0.68, 0.09]} />
            <meshStandardMaterial color={metal} metalness={0.7} roughness={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function createReceptionSignCanvas(theme: ThemeMode): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const isDark = theme === 'dark';
  ctx.fillStyle = isDark ? '#111827' : '#f8fafc';
  ctx.fillRect(0, 0, 768, 160);
  ctx.strokeStyle = isDark ? '#b49463' : '#0284c7';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 752, 144);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isDark ? '#fef3c7' : '#0f172a';
  ctx.font = 'bold 48px system-ui, sans-serif';
  ctx.fillText('RECEPTION', 384, 68);
  ctx.fillStyle = isDark ? '#38bdf8' : '#0284c7';
  ctx.font = 'bold 20px ui-monospace, monospace';
  ctx.fillText('ONE SOFTWARE COMPANY · WELCOME', 384, 116);
  return c;
}

/** Stylized welcoming 3D receptionist figure standing professionally behind the reception desk */
function ReceptionistFigure({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Tailored shoes on floor */}
      {[-0.1, 0.1].map((lx) => (
        <mesh key={lx} position={[lx, 0.04, 0.05]}>
          <boxGeometry args={[0.1, 0.08, 0.2]} />
          <meshStandardMaterial color="#1f2937" roughness={0.45} />
        </mesh>
      ))}
      {/* Lower trousers / tailored skirt */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.2, 0.78, 16]} />
        <meshStandardMaterial color="#1e293b" roughness={0.72} />
      </mesh>
      {/* Tailored navy/teal office blazer torso */}
      <mesh position={[0, 1.08, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.165, 0.62, 16]} />
        <meshStandardMaterial color="#1e3a5f" roughness={0.62} />
      </mesh>
      {/* White blouse V-collar accent */}
      <mesh position={[0, 1.24, 0.14]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[0.12, 0.22, 0.06]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      {/* Tiny gold ID badge lapel pin */}
      <mesh position={[0.1, 1.22, 0.18]}>
        <boxGeometry args={[0.045, 0.06, 0.015]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* Left & Right welcoming arms */}
      <mesh position={[-0.24, 1.02, 0.08]} rotation={[-0.45, 0, 0.22]} castShadow>
        <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
        <meshStandardMaterial color="#1e3a5f" roughness={0.62} />
      </mesh>
      <mesh position={[0.24, 1.02, 0.08]} rotation={[-0.45, 0, -0.22]} castShadow>
        <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
        <meshStandardMaterial color="#1e3a5f" roughness={0.62} />
      </mesh>
      {/* Hands */}
      <mesh position={[-0.26, 0.86, 0.25]}>
        <sphereGeometry args={[0.052, 12, 10]} />
        <meshStandardMaterial color="#e6b89c" roughness={0.68} />
      </mesh>
      <mesh position={[0.26, 0.86, 0.25]}>
        <sphereGeometry args={[0.052, 12, 10]} />
        <meshStandardMaterial color="#e6b89c" roughness={0.68} />
      </mesh>
      {/* Neck */}
      <mesh position={[0, 1.44, 0]}>
        <cylinderGeometry args={[0.062, 0.07, 0.14, 12]} />
        <meshStandardMaterial color="#e6b89c" roughness={0.68} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.62, 0.01]} castShadow>
        <sphereGeometry args={[0.17, 20, 18]} />
        <meshStandardMaterial color="#ecc0a4" roughness={0.65} />
      </mesh>
      {/* Stylized hair crown + sleek shoulder-length bob / ponytail */}
      <mesh position={[0, 1.66, -0.02]}>
        <sphereGeometry args={[0.185, 18, 16]} />
        <meshStandardMaterial color="#2c1d18" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.56, -0.14]} rotation={[0.35, 0, 0]}>
        <capsuleGeometry args={[0.09, 0.18, 6, 10]} />
        <meshStandardMaterial color="#2c1d18" roughness={0.78} />
      </mesh>
      {/* Subtle friendly eyes & smile */}
      <mesh position={[-0.055, 1.63, 0.165]}>
        <sphereGeometry args={[0.016, 8, 8]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <mesh position={[0.055, 1.63, 0.165]}>
        <sphereGeometry args={[0.016, 8, 8]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <mesh position={[0, 1.565, 0.168]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.008, 0.055, 4, 8]} />
        <meshStandardMaterial color="#be6a62" />
      </mesh>
    </group>
  );
}

/** Cinematic lobby Reception Area tucked cleanly in the back-left corner */
export function ReceptionArea({
  position,
  rotationY,
  theme,
}: {
  position: [number, number, number];
  rotationY: number;
  theme: ThemeMode;
}) {
  const isDark = theme === 'dark';
  const signTex = useMemo(() => {
    const tex = new THREE.CanvasTexture(createReceptionSignCanvas(theme));
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [theme]);

  useEffect(() => () => signTex.dispose(), [signTex]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Warm reception area marble runner base */}
      <mesh position={[0, 0.01, 0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.4, 3.6]} />
        <meshStandardMaterial color={isDark ? '#1d2432' : '#e2e8f0'} roughness={0.28} metalness={0.18} />
      </mesh>

      {/* Main slatted oak & white marble reception counter */}
      <mesh position={[0, 0.56, 0.55]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 1.12, 0.92]} />
        <meshStandardMaterial color={isDark ? '#3a2b20' : '#c7a278'} roughness={0.55} />
      </mesh>
      {/* Front white/dark marble top slab */}
      <mesh position={[0, 1.14, 0.62]} castShadow>
        <boxGeometry args={[3.56, 0.09, 1.04]} />
        <meshStandardMaterial color={isDark ? '#e2e8f0' : '#f8fafc'} roughness={0.22} metalness={0.1} />
      </mesh>
      {/* Glowing champagne/cyan kickplate strip beneath desk */}
      <mesh position={[0, 0.08, 1.02]}>
        <boxGeometry args={[3.2, 0.05, 0.03]} />
        <meshStandardMaterial
          color={isDark ? '#fde68a' : '#38bdf8'}
          emissive={isDark ? '#fde68a' : '#38bdf8'}
          emissiveIntensity={1.2}
          toneMapped={false}
        />
      </mesh>

      {/* Reception desk monitor facing the receptionist */}
      <group position={[-0.7, 1.44, 0.58]} rotation={[0, Math.PI, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.72, 0.44, 0.04]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[0.66, 0.38]} />
          <meshBasicMaterial color="#1e3a5f" />
        </mesh>
      </group>

      {/* Minimalist brass desk lamp & ceramic flower vase on reception counter */}
      <group position={[1.18, 1.19, 0.68]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.07, 0.28, 14]} />
          <meshStandardMaterial color="#f5f5f4" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.34, 0]}>
          <dodecahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial color="#34d399" roughness={0.7} />
        </mesh>
        <mesh position={[0.08, 0.38, 0.05]}>
          <sphereGeometry args={[0.06, 10, 10]} />
          <meshStandardMaterial color="#f472b6" roughness={0.5} />
        </mesh>
      </group>

      {/* Welcoming Receptionist standing right behind the desk */}
      <ReceptionistFigure position={[0.1, 0, -0.35]} />

      {/* Backlit welcome panel behind reception */}
      <mesh position={[0, 2.35, -1.15]}>
        <boxGeometry args={[3.4, 0.72, 0.08]} />
        <meshStandardMaterial map={signTex} roughness={0.35} />
      </mesh>
      {/* Subtle hanging pendant globes above reception */}
      {[-1.0, 1.0].map((px) => (
        <group key={px} position={[px, 3.8, 0.55]}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 1.6, 6]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.18, 16, 14]} />
            <meshStandardMaterial
              color="#fff7ed"
              emissive="#fde68a"
              emissiveIntensity={isDark ? 1.5 : 0.9}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Plush modern executive lounge sofa bay with armchairs, coffee table, rug & brass floor lamp */
export function ExecutiveLounge({
  position,
  rotationY,
  theme,
}: {
  position: [number, number, number];
  rotationY: number;
  theme: ThemeMode;
}) {
  const isDark = theme === 'dark';
  const sofaColor = isDark ? '#3a4559' : '#d6d3d1';
  const cushionAccent = '#0ea5e9';
  const cushionWarm = '#d97706';
  const wood = isDark ? '#3a2b20' : '#b8946e';

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Rectangular lounge area rug */}
      <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.4, 4.0]} />
        <meshStandardMaterial color={isDark ? '#293040' : '#cbd5e1'} roughness={0.95} />
      </mesh>

      {/* Main 3-seater modern tufted sofa */}
      <group position={[0, 0, -1.05]}>
        {/* Wooden sofa plinth & legs */}
        <mesh position={[0, 0.14, 0]} castShadow>
          <boxGeometry args={[3.35, 0.12, 1.15]} />
          <meshStandardMaterial color={wood} roughness={0.55} />
        </mesh>
        {/* Seat cushions */}
        {[-1.06, 0, 1.06].map((cx) => (
          <mesh key={cx} position={[cx, 0.42, 0.04]} castShadow receiveShadow>
            <boxGeometry args={[1.02, 0.28, 1.04]} />
            <meshStandardMaterial color={sofaColor} roughness={0.85} />
          </mesh>
        ))}
        {/* Backrest */}
        <mesh position={[0, 0.78, -0.42]} castShadow receiveShadow>
          <boxGeometry args={[3.36, 0.76, 0.28]} />
          <meshStandardMaterial color={sofaColor} roughness={0.88} />
        </mesh>
        {/* Armrests */}
        {[-1.56, 1.56].map((ax) => (
          <mesh key={ax} position={[ax, 0.62, 0]} castShadow>
            <boxGeometry args={[0.26, 0.56, 1.15]} />
            <meshStandardMaterial color={sofaColor} roughness={0.85} />
          </mesh>
        ))}
        {/* Accent throw pillows */}
        <mesh position={[-1.12, 0.72, -0.18]} rotation={[0.2, 0.3, -0.15]} castShadow>
          <boxGeometry args={[0.46, 0.42, 0.14]} />
          <meshStandardMaterial color={cushionWarm} roughness={0.8} />
        </mesh>
        <mesh position={[1.1, 0.72, -0.18]} rotation={[0.2, -0.25, 0.18]} castShadow>
          <boxGeometry args={[0.46, 0.42, 0.14]} />
          <meshStandardMaterial color={cushionAccent} roughness={0.8} />
        </mesh>
      </group>

      {/* Low walnut & smoked-glass coffee table */}
      <group position={[0, 0, 0.42]}>
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.9, 0.07, 0.98]} />
          <meshStandardMaterial color={wood} roughness={0.4} />
        </mesh>
        {[-0.78, 0.78].map((lx) => (
          <mesh key={lx} position={[lx, 0.22, 0]} castShadow>
            <boxGeometry args={[0.08, 0.44, 0.72]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.35} />
          </mesh>
        ))}
        {/* Coffee books & ceramic mug */}
        <mesh position={[-0.36, 0.51, 0.08]} rotation={[0, 0.15, 0]}>
          <boxGeometry args={[0.42, 0.07, 0.32]} />
          <meshStandardMaterial color="#0284c7" roughness={0.6} />
        </mesh>
        <mesh position={[0.42, 0.53, -0.05]}>
          <cylinderGeometry args={[0.07, 0.06, 0.12, 14]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
      </group>

      {/* Warm brass arched floor lamp beside sofa */}
      <group position={[2.05, 0, -0.9]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.3, 0.34, 0.08, 20]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 1.35, 0]}>
          <cylinderGeometry args={[0.025, 0.032, 2.6, 10]} />
          <meshStandardMaterial color="#b49463" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[-0.18, 2.55, 0.18]}>
          <coneGeometry args={[0.28, 0.32, 18, 1, true]} />
          <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={isDark ? 1.2 : 0.4} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Two side lounge armchairs */}
      {[
        { pos: [-1.92, 0, 0.35] as [number, number, number], rot: Math.PI / 2 - 0.35 },
        { pos: [1.92, 0, 0.55] as [number, number, number], rot: -Math.PI / 2 + 0.35 },
      ].map((c, idx) => (
        <group key={idx} position={c.pos} rotation={[0, c.rot, 0]}>
          <mesh position={[0, 0.38, 0]} castShadow>
            <boxGeometry args={[0.92, 0.24, 0.9]} />
            <meshStandardMaterial color={isDark ? '#4b5563' : '#94a3b8'} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.72, -0.34]} castShadow>
            <boxGeometry args={[0.92, 0.58, 0.22]} />
            <meshStandardMaterial color={isDark ? '#4b5563' : '#94a3b8'} roughness={0.85} />
          </mesh>
          {[-0.4, 0.4].map((ax) => (
            <mesh key={ax} position={[ax, 0.56, 0]}>
              <boxGeometry args={[0.14, 0.44, 0.88]} />
              <meshStandardMaterial color={wood} roughness={0.5} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/** Studio Espresso & Coffee Bar Counter */
export function CoffeeBar({
  position,
  rotationY,
  theme,
}: {
  position: [number, number, number];
  rotationY: number;
  theme: ThemeMode;
}) {
  const isDark = theme === 'dark';
  const wood = isDark ? '#3a2b20' : '#b8946e';

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 1.1, 0.78]} />
        <meshStandardMaterial color={wood} roughness={0.52} />
      </mesh>
      <mesh position={[0, 1.12, 0]} castShadow>
        <boxGeometry args={[2.72, 0.08, 0.86]} />
        <meshStandardMaterial color={isDark ? '#e2e8f0' : '#f8fafc'} roughness={0.22} />
      </mesh>
      {/* Espresso machine */}
      <mesh position={[-0.52, 1.44, 0]} castShadow>
        <boxGeometry args={[0.54, 0.56, 0.48]} />
        <meshStandardMaterial color="#1e293b" metalness={0.82} roughness={0.24} />
      </mesh>
      <mesh position={[-0.52, 1.56, 0.245]}>
        <boxGeometry args={[0.38, 0.14, 0.02]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.18} />
      </mesh>
      {/* Stacked coffee mugs & water carafe */}
      {[0.25, 0.46, 0.67].map((mx, i) => (
        <mesh key={mx} position={[mx, 1.24, 0.08]} castShadow>
          <cylinderGeometry args={[0.065, 0.055, 0.14, 12]} />
          <meshStandardMaterial color={i === 1 ? '#0ea5e9' : '#f8fafc'} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0.98, 1.34, -0.05]}>
        <cylinderGeometry args={[0.09, 0.11, 0.36, 14]} />
        <meshStandardMaterial color="#bae6fd" transparent opacity={0.68} roughness={0.12} />
      </mesh>
    </group>
  );
}
