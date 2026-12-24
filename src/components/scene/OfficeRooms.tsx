'use client';

import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { GalleryPainting } from '@/components/scene/OfficeFurniture';
import { BossFigure, SeatedCabinLead } from '@/components/scene/OfficePeople';
import { createPlaqueCanvas } from '@/components/scene/officeTextures';
import { useStudioStore } from '@/store/useStudioStore';
import { ThemeMode } from '@/types/studio';

function createDashboardCanvas(
  heading: string,
  cards: Array<{ label: string; val: string; col: string }>,
  lineColor: string
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.fillStyle = '#071120';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 42);
  ctx.fillStyle = lineColor;
  ctx.font = 'bold 16px ui-monospace, monospace';
  ctx.fillText(heading, 16, 27);

  cards.forEach((k, i) => {
    const x = 18 + i * 162;
    ctx.fillStyle = '#111c33';
    ctx.fillRect(x, 60, 150, 74);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText(k.label, x + 12, 84);
    ctx.fillStyle = k.col;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(k.val, x + 12, 116);
  });

  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(24, 218);
  ctx.lineTo(110, 198);
  ctx.lineTo(190, 206);
  ctx.lineTo(280, 174);
  ctx.lineTo(380, 166);
  ctx.lineTo(486, 148);
  ctx.stroke();
  return c;
}

function createMenuCanvas(title: string, items: string[], accent: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 240);
  ctx.fillStyle = accent;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(title, 32, 54);
  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 20px ui-monospace, monospace';
  items.forEach((it, idx) => ctx.fillText(it, 34, 102 + idx * 36));
  return c;
}

function createTileCanvas(theme: ThemeMode): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const isDark = theme === 'dark';
  ctx.fillStyle = isDark ? '#334155' : '#cbd5e1';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = isDark
        ? (x + y) % 2 === 0 ? '#1e293b' : '#243246'
        : (x + y) % 2 === 0 ? '#f1f5f9' : '#e2e8f0';
      ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
    }
  }
  return c;
}

function createWallTileCanvas(theme: ThemeMode): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const isDark = theme === 'dark';
  ctx.fillStyle = isDark ? '#334155' : '#cbd5e1';
  ctx.fillRect(0, 0, 512, 512);
  const rows = 8;
  const cols = 4;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw / 2);
    for (let col = -1; col <= cols; col++) {
      ctx.fillStyle = isDark
        ? (r + col) % 2 === 0 ? '#273449' : '#2c3b52'
        : (r + col) % 2 === 0 ? '#f8fafc' : '#f1f5f9';
      ctx.fillRect(col * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
    }
  }
  return c;
}

function isOscDragging(): boolean {
  return typeof window !== 'undefined' && Boolean((window as Window & { __oscDragging?: boolean }).__oscDragging);
}

/** Realistic Executive Guest Chair with 4 slim metal legs, armrests, sculpted cushion & backrest */
function GuestChair({ position, rotationY = Math.PI, color = '#334155' }: { position: [number, number, number]; rotationY?: number; color?: string }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 4 tapered chrome/steel legs */}
      {[-0.26, 0.26].map((lx) =>
        [-0.24, 0.24].map((lz) => (
          <mesh key={`${lx}-${lz}`} position={[lx, 0.26, lz]} castShadow>
            <cylinderGeometry args={[0.025, 0.018, 0.52, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.28} />
          </mesh>
        ))
      )}
      {/* Sculpted seat cushion */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.64, 0.1, 0.6]} />
        <meshStandardMaterial color={color} roughness={0.68} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.92, -0.26]} rotation={[0.08, 0, 0]} castShadow>
        <boxGeometry args={[0.62, 0.66, 0.08]} />
        <meshStandardMaterial color={color} roughness={0.72} />
      </mesh>
      {/* Armrests */}
      {[-0.31, 0.31].map((ax) => (
        <mesh key={ax} position={[ax, 0.72, -0.02]}>
          <boxGeometry args={[0.06, 0.05, 0.44]} />
          <meshStandardMaterial color="#1f2937" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

/** Shared reusable realistic drawer pedestal cabinet with 3 brushed handles */
function DrawerPedestal({ position, wood, accent = '#cbd5e1' }: { position: [number, number, number]; wood: string; accent?: string }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.62, 0.88, 1.02]} />
        <meshStandardMaterial color={wood} roughness={0.44} />
      </mesh>
      {[0.24, 0, -0.24].map((dy) => (
        <group key={dy} position={[0, dy, 0.52]}>
          <mesh>
            <boxGeometry args={[0.56, 0.21, 0.02]} />
            <meshStandardMaterial color="#0f172a" opacity={0.18} transparent />
          </mesh>
          <mesh position={[0, 0.02, 0.02]}>
            <boxGeometry args={[0.2, 0.024, 0.025]} />
            <meshStandardMaterial color={accent} metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Private Separate Executive Office Suite for Boss: Vasu Rachhadiya */
export function BossSuite({
  position,
  rotationY = 0,
  theme,
}: {
  position: [number, number, number];
  rotationY?: number;
  theme: ThemeMode;
}) {
  const isDark = theme === 'dark';
  const frame = isDark ? '#1e293b' : '#334155';
  const walnut = isDark ? '#3a261a' : '#7a5236';
  const darkTrim = '#1e2430';
  const wallBg = isDark ? '#242d3e' : '#e8edf3';
  const setCameraTarget = useStudioStore((s) => s.setCameraTarget);

  const { doorPlaque, deskPlaque, screenTex } = useMemo(() => {
    const dp = new THREE.CanvasTexture(
      createPlaqueCanvas('VASU RACHHADIYA', 'FOUNDER & CEO · PRIVATE SUITE', '#fbbf24')
    );
    dp.colorSpace = THREE.SRGBColorSpace;
    dp.anisotropy = 8;
    const dsk = new THREE.CanvasTexture(createPlaqueCanvas('VASU RACHHADIYA', 'BOSS · CEO', '#fbbf24'));
    dsk.colorSpace = THREE.SRGBColorSpace;
    dsk.anisotropy = 8;
    const sc = new THREE.CanvasTexture(
      createDashboardCanvas(
        'CEO COMMAND  ·  VASU RACHHADIYA',
        [
          { label: 'AI AGENTS', val: '8 ACTIVE', col: '#38bdf8' },
          { label: 'STUDIO STATUS', val: 'ONLINE', col: '#34d399' },
          { label: 'TEAM OUTPUT', val: '98% OK', col: '#fbbf24' },
        ],
        '#fbbf24'
      )
    );
    sc.colorSpace = THREE.SRGBColorSpace;
    sc.anisotropy = 8;
    return { doorPlaque: dp, deskPlaque: dsk, screenTex: sc };
  }, []);

  useEffect(() => () => {
    doorPlaque.dispose();
    deskPlaque.dispose();
    screenTex.dispose();
  }, [doorPlaque, deskPlaque, screenTex]);

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (isOscDragging()) return;
        setCameraTarget('bossCabin');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (typeof document !== 'undefined') document.body.style.cursor = 'grab';
      }}
    >
      {/* Executive carpet flooring */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7.6, 6.4]} />
        <meshStandardMaterial color={isDark ? '#2a221d' : '#cfd6e0'} roughness={0.95} />
      </mesh>

      {/* Solid private back accent wall + side divider wall */}
      <mesh position={[0, 2.4, -3.15]} receiveShadow>
        <boxGeometry args={[7.6, 4.8, 0.18]} />
        <meshStandardMaterial color={wallBg} roughness={0.85} />
      </mesh>
      <mesh position={[-3.72, 2.4, 0]} receiveShadow>
        <boxGeometry args={[0.18, 4.8, 6.4]} />
        <meshStandardMaterial color={wallBg} roughness={0.85} />
      </mesh>

      {/* Framed glass front & right side walls */}
      <mesh position={[-1.65, 2.35, 3.15]}>
        <planeGeometry args={[4.1, 4.7]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} roughness={0.08} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[2.45, 2.35, 3.15]}>
        <planeGeometry args={[2.5, 4.7]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} roughness={0.08} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[3.72, 2.35, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[6.3, 4.7]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} roughness={0.08} side={THREE.DoubleSide} />
      </mesh>

      {[-3.72, 0.4, 1.35, 3.72].map((mx) => (
        <mesh key={mx} position={[mx, 2.35, 3.15]}>
          <boxGeometry args={[0.12, 4.7, 0.14]} />
          <meshStandardMaterial color={frame} metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 4.72, 3.15]}>
        <boxGeometry args={[7.56, 0.16, 0.16]} />
        <meshStandardMaterial color={frame} metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[3.72, 4.72, 0]}>
        <boxGeometry args={[0.16, 0.16, 6.42]} />
        <meshStandardMaterial color={frame} metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Boss Suite Door Plaque */}
      <mesh position={[-0.6, 5.15, 3.2]}>
        <boxGeometry args={[3.4, 0.72, 0.08]} />
        <meshStandardMaterial map={doorPlaque} />
      </mesh>

      {/* === PROPER BESPOKE EXECUTIVE CEO L-DESK === */}
      <group position={[-0.4, 0, -0.35]}>
        {/* Main walnut executive desktop with crisp chamfered dark inlay edge */}
        <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.6, 0.11, 1.4]} />
          <meshStandardMaterial color={walnut} roughness={0.34} />
        </mesh>
        {/* Front modesty privacy panel with warm brass trim stripe */}
        <mesh position={[0, 0.54, 0.56]} castShadow>
          <boxGeometry args={[2.35, 0.84, 0.08]} />
          <meshStandardMaterial color={darkTrim} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.82, 0.61]}>
          <boxGeometry args={[2.3, 0.04, 0.02]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.88} roughness={0.22} />
        </mesh>
        {/* Left & Right matching drawer pedestal cabinets */}
        <DrawerPedestal position={[-1.46, 0.48, 0.02]} wood={walnut} accent="#fbbf24" />
        <DrawerPedestal position={[1.46, 0.48, 0.02]} wood={walnut} accent="#fbbf24" />

        {/* L-shaped executive return credenza wing */}
        <mesh position={[1.38, 1.0, 1.1]} castShadow receiveShadow>
          <boxGeometry args={[0.98, 0.11, 1.25]} />
          <meshStandardMaterial color={walnut} roughness={0.34} />
        </mesh>
        <mesh position={[1.38, 0.5, 1.56]} castShadow>
          <boxGeometry args={[0.92, 0.96, 0.1]} />
          <meshStandardMaterial color={darkTrim} roughness={0.5} />
        </mesh>

        {/* Leather executive desk blotter pad + keyboard + wireless mouse */}
        <mesh position={[-0.05, 1.064, -0.22]} receiveShadow>
          <boxGeometry args={[1.65, 0.014, 0.72]} />
          <meshStandardMaterial color="#111827" roughness={0.85} />
        </mesh>
        <mesh position={[-0.1, 1.08, -0.34]}>
          <boxGeometry args={[0.62, 0.025, 0.22]} />
          <meshStandardMaterial color="#334155" metalness={0.5} />
        </mesh>
        <mesh position={[0.42, 1.08, -0.34]}>
          <boxGeometry args={[0.12, 0.025, 0.18]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>

        {/* Gold-trimmed desk nameplate */}
        <mesh position={[0, 1.19, 0.5]} rotation={[-0.2, 0, 0]}>
          <boxGeometry args={[1.32, 0.28, 0.05]} />
          <meshStandardMaterial map={deskPlaque} />
        </mesh>

        {/* Dual widescreen KPI monitor on sleek chrome stand facing Vasu */}
        <group position={[-0.05, 1.48, -0.05]} rotation={[0, Math.PI, 0]}>
          <mesh position={[0, -0.34, -0.05]}>
            <cylinderGeometry args={[0.04, 0.04, 0.34, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.2} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[1.76, 0.66, 0.05]} />
            <meshStandardMaterial color="#0f172a" roughness={0.26} />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[1.66, 0.58]} />
            <meshBasicMaterial map={screenTex} toneMapped={false} />
          </mesh>
        </group>

        {/* Open CEO laptop on return wing */}
        <mesh position={[1.34, 1.08, 1.05]} rotation={[0, -0.4, 0]} castShadow>
          <boxGeometry args={[0.56, 0.03, 0.4]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[1.48, 1.24, 1.2]} rotation={[-0.25, -0.4, 0]}>
          <boxGeometry args={[0.56, 0.34, 0.025]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>

        {/* Brass executive lamp, pen cup & coffee mug */}
        <mesh position={[-1.4, 1.28, 0.1]}>
          <cylinderGeometry args={[0.045, 0.13, 0.44, 12]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[-1.4, 1.5, 0.1]}>
          <coneGeometry args={[0.2, 0.18, 16, 1, true]} />
          <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={1.1} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-1.08, 1.13, 0.25]}>
          <cylinderGeometry args={[0.06, 0.052, 0.14, 14]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[-1.25, 1.12, -0.25]}>
          <cylinderGeometry args={[0.045, 0.045, 0.14, 10]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>
      </group>

      {/* High-back leather CEO chair */}
      <group position={[-0.45, 0, -1.7]}>
        <mesh position={[0, 0.62, 0]} castShadow>
          <boxGeometry args={[0.88, 0.14, 0.8]} />
          <meshStandardMaterial color="#1c1917" roughness={0.46} />
        </mesh>
        <mesh position={[0, 1.22, -0.38]} castShadow>
          <boxGeometry args={[0.86, 1.24, 0.13]} />
          <meshStandardMaterial color="#1c1917" roughness={0.46} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.065, 0.09, 0.58, 12]} />
          <meshStandardMaterial color="#b49463" metalness={0.88} />
        </mesh>
      </group>

      {/* === BOSS: VASU RACHHADIYA ACTIVELY WORKING AT HIS DESK === */}
      <BossFigure position={[-0.45, 0, -1.72]} />

      {/* Proper sculpted executive guest chairs in front of desk */}
      <GuestChair position={[-1.28, 0, 1.48]} color="#334155" />
      <GuestChair position={[0.18, 0, 1.48]} color="#334155" />

      {/* Private painting centered cleanly on Boss Cabin back wall (no clock inside Boss office) */}
      <GalleryPainting position={[-0.45, 2.75, -3.02]} variant="d" width={2.4} height={1.95} />

      <pointLight position={[0, 4.1, 0]} intensity={10} distance={11} color="#fde68a" />
      <mesh position={[0, 4.42, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 0.08, 24]} />
        <meshStandardMaterial color="#fff7ed" emissive="#fde68a" emissiveIntensity={1.5} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Side-by-side glass Private Cabins for Project Manager and HR & Talent Lead with proper executive desks */
export function ManagerAndHrCabins({
  position,
  rotationY = 0,
  theme,
}: {
  position: [number, number, number];
  rotationY?: number;
  theme: ThemeMode;
}) {
  const isDark = theme === 'dark';
  const frame = isDark ? '#1e293b' : '#334155';
  const setCameraTarget = useStudioStore((s) => s.setCameraTarget);

  const desks = [
    {
      x: -2.75,
      label: 'MANAGER CABIN',
      sub: 'PROJECT OPERATIONS',
      accent: '#38bdf8',
      wood: isDark ? '#3a2b20' : '#b8946e',
      outfit: '#1e3a5f',
      skin: '#e6b89c',
      hair: '#231812',
      ponytail: false,
      guestColor: '#334155',
      screenTitle: 'PROJECT ROADMAP · MANAGER',
      cards: [
        { label: 'SPRINTS', val: 'ON TRACK', col: '#38bdf8' },
        { label: 'VELOCITY', val: '42 PTS', col: '#34d399' },
        { label: 'BLOCKERS', val: '0 OPEN', col: '#fbbf24' },
      ],
    },
    {
      x: 2.75,
      label: 'HR & TALENT',
      sub: 'PEOPLE & CULTURE',
      accent: '#10b981',
      wood: isDark ? '#4a3a2d' : '#d2b48c',
      outfit: '#0f766e',
      skin: '#d8a27e',
      hair: '#3b2416',
      ponytail: true,
      guestColor: '#0f766e',
      screenTitle: 'PEOPLE & HIRING · HR DESK',
      cards: [
        { label: 'TEAM SIZE', val: '12 STAFF', col: '#10b981' },
        { label: 'ATTENDANCE', val: '100%', col: '#38bdf8' },
        { label: 'HIRING', val: '2 OPEN', col: '#fbbf24' },
      ],
    },
  ];

  const { plaques, screens } = useMemo(() => {
    const ps = desks.map((d) => {
      const t = new THREE.CanvasTexture(createPlaqueCanvas(d.label, d.sub, d.accent));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    });
    const ss = desks.map((d) => {
      const t = new THREE.CanvasTexture(createDashboardCanvas(d.screenTitle, d.cards, d.accent));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    });
    return { plaques: ps, screens: ss };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => {
    plaques.forEach((p) => p.dispose());
    screens.forEach((s) => s.dispose());
  }, [plaques, screens]);

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (isOscDragging()) return;
        setCameraTarget('cabins');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (typeof document !== 'undefined') document.body.style.cursor = 'grab';
      }}
    >
      <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[11.2, 5.2]} />
        <meshStandardMaterial color={isDark ? '#202836' : '#d5dde7'} roughness={0.95} />
      </mesh>
      <mesh position={[0, 2.25, -2.55]} receiveShadow>
        <boxGeometry args={[11.2, 4.5, 0.16]} />
        <meshStandardMaterial color={isDark ? '#242d3e' : '#e8edf3'} roughness={0.86} />
      </mesh>
      <mesh position={[0, 2.25, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[5.1, 4.5]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 2.25, 2.55]}>
        <planeGeometry args={[11.1, 4.5]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} side={THREE.DoubleSide} />
      </mesh>
      {[-5.55, -2.75, 0, 2.75, 5.55].map((mx) => (
        <mesh key={mx} position={[mx, 2.25, 2.55]}>
          <boxGeometry args={[0.1, 4.5, 0.12]} />
          <meshStandardMaterial color={frame} metalness={0.78} />
        </mesh>
      ))}
      <mesh position={[0, 4.52, 2.55]}>
        <boxGeometry args={[11.22, 0.14, 0.14]} />
        <meshStandardMaterial color={frame} metalness={0.78} />
      </mesh>

      {desks.map((d, idx) => (
        <group key={d.label} position={[d.x, 0, 0]}>
          {/* Cabin sign plaque */}
          <mesh position={[0, 4.88, 2.6]}>
            <boxGeometry args={[2.5, 0.54, 0.06]} />
            <meshStandardMaterial map={plaques[idx]} />
          </mesh>

          {/* === Proper Detailed Office Desk === */}
          <group position={[0, 0, -0.35]}>
            {/* Desktop slab */}
            <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.75, 0.1, 1.2]} />
              <meshStandardMaterial color={d.wood} roughness={0.42} />
            </mesh>
            {/* Modesty privacy front panel with accent stripe */}
            <mesh position={[0, 0.5, 0.48]} castShadow>
              <boxGeometry args={[1.95, 0.82, 0.08]} />
              <meshStandardMaterial color="#1e2430" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.82, 0.53]}>
              <boxGeometry args={[1.88, 0.035, 0.02]} />
              <meshStandardMaterial color={d.accent} emissive={d.accent} emissiveIntensity={0.4} />
            </mesh>
            {/* Side drawer pedestal cabinet & steel leg frame */}
            <DrawerPedestal position={[1.02, 0.46, 0.02]} wood={d.wood} accent={d.accent} />
            <mesh position={[-1.24, 0.46, 0]} castShadow>
              <boxGeometry args={[0.1, 0.92, 1.06]} />
              <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.3} />
            </mesh>

            {/* Desk mat, keyboard & mouse */}
            <mesh position={[-0.12, 1.02, -0.18]} receiveShadow>
              <boxGeometry args={[1.35, 0.014, 0.62]} />
              <meshStandardMaterial color="#0f172a" roughness={0.85} />
            </mesh>
            <mesh position={[-0.18, 1.036, -0.28]}>
              <boxGeometry args={[0.52, 0.022, 0.2]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[0.26, 1.036, -0.28]}>
              <boxGeometry args={[0.1, 0.022, 0.16]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>

            {/* Monitor on aluminum stand facing seated Manager / HR Lead */}
            <group position={[-0.12, 1.4, -0.02]} rotation={[0, Math.PI, 0]}>
              <mesh position={[0, -0.28, -0.05]}>
                <cylinderGeometry args={[0.032, 0.035, 0.3, 10]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.85} />
              </mesh>
              <mesh castShadow>
                <boxGeometry args={[1.24, 0.56, 0.04]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
              <mesh position={[0, 0, 0.026]}>
                <planeGeometry args={[1.16, 0.48]} />
                <meshBasicMaterial map={screens[idx]} toneMapped={false} />
              </mesh>
            </group>

            {/* Small desk lamp & mug or succulent */}
            <mesh position={[-1.02, 1.18, 0.15]}>
              <cylinderGeometry args={[0.04, 0.1, 0.32, 10]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
            </mesh>
            <mesh position={[0.72, 1.08, 0.18]}>
              <cylinderGeometry args={[0.058, 0.05, 0.13, 12]} />
              <meshStandardMaterial color={idx === 1 ? '#34d399' : '#f8fafc'} roughness={0.35} />
            </mesh>
          </group>

          {/* Working Manager / HR Lead */}
          <SeatedCabinLead
            position={[-0.12, 0, -1.42]}
            outfit={d.outfit}
            skin={d.skin}
            hair={d.hair}
            ponytail={d.ponytail}
          />

          {/* Proper Guest Chair with legs, armrests & backrest */}
          <GuestChair position={[-0.12, 0, 1.18]} color={d.guestColor} />
        </group>
      ))}
    </group>
  );
}

/** Coffee Point + Snacks Bar with espresso machine, menu board, vending fridge & café stools */
export function SnacksAndCoffeePoint({
  position,
  rotationY = 0,
  theme,
}: {
  position: [number, number, number];
  rotationY?: number;
  theme: ThemeMode;
}) {
  const isDark = theme === 'dark';
  const wood = isDark ? '#3a2b20' : '#b8946e';
  const setCameraTarget = useStudioStore((s) => s.setCameraTarget);

  const menuTex = useMemo(() => {
    const t = new THREE.CanvasTexture(
      createMenuCanvas('COFFEE & SNACKS', ['• Espresso / Latte', '• Masala Chai & Tea', '• Cold Drinks & Juice', '• Cookies & Fruit Bowl'], '#f59e0b')
    );
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);
  useEffect(() => () => menuTex.dispose(), [menuTex]);

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (isOscDragging()) return;
        setCameraTarget('snacks');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (typeof document !== 'undefined') document.body.style.cursor = 'grab';
      }}
    >
      <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 1.12, 0.92]} />
        <meshStandardMaterial color={wood} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.14, 0]} castShadow>
        <boxGeometry args={[4.52, 0.08, 1.0]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.22} />
      </mesh>

      <mesh position={[-1.4, 1.46, -0.05]} castShadow>
        <boxGeometry args={[0.62, 0.58, 0.5]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.24} />
      </mesh>
      {[-0.65, -0.42, -0.19].map((mx, i) => (
        <mesh key={mx} position={[mx, 1.25, 0.12]}>
          <cylinderGeometry args={[0.065, 0.055, 0.14, 12]} />
          <meshStandardMaterial color={i === 1 ? '#f59e0b' : '#f8fafc'} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0.55, 1.26, 0.08]}>
        <cylinderGeometry args={[0.26, 0.16, 0.16, 18]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
      </mesh>
      {[
        [0.48, 1.38, 0.06, '#ef4444'],
        [0.62, 1.38, 0.1, '#22c55e'],
        [0.54, 1.42, 0.02, '#f97316'],
      ].map(([fx, fy, fz, col], idx) => (
        <mesh key={idx} position={[fx as number, fy as number, fz as number]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color={col as string} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[1.5, 1.42, -0.08]} castShadow>
        <boxGeometry args={[0.72, 0.44, 0.48]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[1.4, 1.42, 0.17]}>
        <planeGeometry args={[0.42, 0.28]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} />
      </mesh>

      <group position={[3.05, 0, -0.05]}>
        <mesh position={[0, 1.45, 0]} castShadow>
          <boxGeometry args={[1.25, 2.9, 0.9]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.45, 0.46]}>
          <planeGeometry args={[1.05, 2.5]} />
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.32} roughness={0.1} />
        </mesh>
        {[0.7, 1.25, 1.8, 2.3].map((ry, rIdx) => (
          <group key={ry}>
            {[-0.3, 0, 0.3].map((bx, bIdx) => (
              <mesh key={bx} position={[bx, ry, 0.42]}>
                <boxGeometry args={[0.18, 0.28, 0.08]} />
                <meshStandardMaterial
                  color={['#ef4444', '#38bdf8', '#fbbf24', '#10b981'][(rIdx + bIdx) % 4]}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      <mesh position={[0, 3.05, -0.4]}>
        <boxGeometry args={[2.8, 1.35, 0.06]} />
        <meshStandardMaterial map={menuTex} />
      </mesh>

      {[-1.0, 0.8].map((sx) => (
        <group key={sx} position={[sx, 0, 1.05]}>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 0.84, 10]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.86, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.26, 0.09, 16]} />
            <meshStandardMaterial color="#d97706" roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Office Game & Chill Area — Ping-Pong Table, Foosball Table, Beanbags */
export function GameZone({
  position,
  rotationY = 0,
  theme,
}: {
  position: [number, number, number];
  rotationY?: number;
  theme: ThemeMode;
}) {
  const isDark = theme === 'dark';
  const setCameraTarget = useStudioStore((s) => s.setCameraTarget);
  const signTex = useMemo(() => {
    const t = new THREE.CanvasTexture(createPlaqueCanvas('GAME & CHILL ZONE', 'PING-PONG · FOOSBALL · LOUNGE', '#c084fc'));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);
  useEffect(() => () => signTex.dispose(), [signTex]);

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (isOscDragging()) return;
        setCameraTarget('gameZone');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (typeof document !== 'undefined') document.body.style.cursor = 'grab';
      }}
    >
      <mesh position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7.4, 6.2]} />
        <meshStandardMaterial color={isDark ? '#252136' : '#d8d4e8'} roughness={0.95} />
      </mesh>
      <mesh position={[0, 3.6, -2.95]}>
        <boxGeometry args={[3.1, 0.65, 0.07]} />
        <meshStandardMaterial map={signTex} />
      </mesh>

      <group position={[-1.4, 0, -0.3]}>
        <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 0.08, 1.85]} />
          <meshStandardMaterial color="#1e3a5f" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.965, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.1, 0.04]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[0, 1.12, 0]}>
          <boxGeometry args={[0.04, 0.28, 1.98]} />
          <meshStandardMaterial color="#e2e8f0" transparent opacity={0.78} />
        </mesh>
        {[-1.2, 1.2].map((lx) =>
          [-0.65, 0.65].map((lz) => (
            <mesh key={`${lx}-${lz}`} position={[lx, 0.45, lz]} castShadow>
              <boxGeometry args={[0.09, 0.9, 0.09]} />
              <meshStandardMaterial color="#1e293b" metalness={0.7} />
            </mesh>
          ))
        )}
        <mesh position={[-1.0, 0.99, 0.5]} rotation={[-Math.PI / 2, 0, 0.3]}>
          <cylinderGeometry args={[0.14, 0.14, 0.03, 14]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <mesh position={[1.05, 0.99, -0.45]} rotation={[-Math.PI / 2, 0, -0.5]}>
          <cylinderGeometry args={[0.14, 0.14, 0.03, 14]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
        <mesh position={[0.35, 1.0, 0.2]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial color="#f97316" />
        </mesh>
      </group>

      <group position={[2.25, 0, -0.35]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.94, 0]} castShadow>
          <boxGeometry args={[2.1, 0.34, 1.2]} />
          <meshStandardMaterial color="#785233" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.88, 0.98]} />
          <meshStandardMaterial color="#166534" roughness={0.7} />
        </mesh>
        {[-0.65, -0.22, 0.22, 0.65].map((rx) => (
          <mesh key={rx} position={[rx, 1.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1.65, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
          </mesh>
        ))}
        {[-0.85, 0.85].map((lx) =>
          [-0.45, 0.45].map((lz) => (
            <mesh key={`${lx}-${lz}`} position={[lx, 0.42, lz]}>
              <boxGeometry args={[0.1, 0.84, 0.1]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          ))
        )}
      </group>

      <mesh position={[-1.4, 0.36, 1.85]} scale={[1.15, 0.68, 1.15]} castShadow>
        <sphereGeometry args={[0.62, 16, 14]} />
        <meshStandardMaterial color="#8b5cf6" roughness={0.9} />
      </mesh>
      <mesh position={[0.45, 0.36, 1.95]} scale={[1.15, 0.68, 1.15]} castShadow>
        <sphereGeometry args={[0.62, 16, 14]} />
        <meshStandardMaterial color="#0ea5e9" roughness={0.9} />
      </mesh>
    </group>
  );
}

/** Proper Fully Enclosed Modern Executive Washroom Room (built flush to office walls & ceiling) */
export function WashroomSuite({
  position,
  rotationY = 0,
  theme,
}: {
  position: [number, number, number];
  rotationY?: number;
  theme: ThemeMode;
}) {
  const isDark = theme === 'dark';
  const setCameraTarget = useStudioStore((s) => s.setCameraTarget);

  const { floorTileTex, wallTileTex, signTex } = useMemo(() => {
    const ft = new THREE.CanvasTexture(createTileCanvas(theme));
    ft.colorSpace = THREE.SRGBColorSpace;
    ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
    ft.repeat.set(4, 4);
    ft.anisotropy = 8;

    const wt = new THREE.CanvasTexture(createWallTileCanvas(theme));
    wt.colorSpace = THREE.SRGBColorSpace;
    wt.wrapS = wt.wrapT = THREE.RepeatWrapping;
    wt.repeat.set(3, 2);
    wt.anisotropy = 8;

    const st = new THREE.CanvasTexture(
      createPlaqueCanvas('WASHROOM · WC', 'MEN / WOMEN · RESTROOM', '#38bdf8')
    );
    st.colorSpace = THREE.SRGBColorSpace;
    st.anisotropy = 8;
    return { floorTileTex: ft, wallTileTex: wt, signTex: st };
  }, [theme]);

  useEffect(() => () => {
    floorTileTex.dispose();
    wallTileTex.dispose();
    signTex.dispose();
  }, [floorTileTex, wallTileTex, signTex]);

  const trim = isDark ? '#1e293b' : '#475569';
  const walnut = isDark ? '#4a3525' : '#8c6244';
  const outerWall = isDark ? '#252f42' : '#eef1f5';
  const fullHeight = 7.45;
  const midY = fullHeight / 2;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (isOscDragging()) return;
        setCameraTarget('washroom');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (typeof document !== 'undefined') document.body.style.cursor = 'grab';
      }}
    >
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.4, 5.4]} />
        <meshStandardMaterial map={floorTileTex} roughness={0.25} metalness={0.08} />
      </mesh>
      <mesh position={[0, midY, -2.65]} receiveShadow>
        <boxGeometry args={[6.4, fullHeight, 0.18]} />
        <meshStandardMaterial map={wallTileTex} roughness={0.36} />
      </mesh>
      <mesh position={[-3.12, midY, 0]} receiveShadow>
        <boxGeometry args={[0.18, fullHeight, 5.4]} />
        <meshStandardMaterial map={wallTileTex} roughness={0.36} />
      </mesh>
      <mesh position={[3.12, midY, 0]} receiveShadow>
        <boxGeometry args={[0.18, fullHeight, 5.4]} />
        <meshStandardMaterial color={outerWall} roughness={0.78} />
      </mesh>
      <mesh position={[3.01, midY, 0]}>
        <boxGeometry args={[0.04, fullHeight, 5.36]} />
        <meshStandardMaterial map={wallTileTex} roughness={0.36} />
      </mesh>
      <mesh position={[-2.15, midY, 2.65]} castShadow receiveShadow>
        <boxGeometry args={[2.1, fullHeight, 0.22]} />
        <meshStandardMaterial color={outerWall} roughness={0.78} />
      </mesh>
      <mesh position={[1.55, midY, 2.65]} castShadow receiveShadow>
        <boxGeometry args={[3.3, fullHeight, 0.22]} />
        <meshStandardMaterial color={outerWall} roughness={0.78} />
      </mesh>
      <mesh position={[-0.6, 3.7 + (fullHeight - 3.7) / 2, 2.65]} castShadow>
        <boxGeometry args={[1.6, fullHeight - 3.7, 0.24]} />
        <meshStandardMaterial color={outerWall} roughness={0.78} />
      </mesh>
      <mesh position={[3.22, 0.09, 0]}>
        <boxGeometry args={[0.06, 0.18, 5.45]} />
        <meshStandardMaterial color={trim} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.09, 2.77]}>
        <boxGeometry args={[6.44, 0.18, 0.06]} />
        <meshStandardMaterial color={trim} roughness={0.6} />
      </mesh>
      {[-1.15, -0.05].map((dx) => (
        <mesh key={dx} position={[dx, 1.85, 2.65]}>
          <boxGeometry args={[0.12, 3.7, 0.28]} />
          <meshStandardMaterial color={trim} metalness={0.5} roughness={0.35} />
        </mesh>
      ))}
      <group position={[-0.1, 1.82, 2.62]} rotation={[0, -0.95, 0]}>
        <mesh position={[-0.5, 0, 0]} castShadow>
          <boxGeometry args={[1.0, 3.6, 0.08]} />
          <meshStandardMaterial color={walnut} roughness={0.46} />
        </mesh>
        <mesh position={[-0.86, -0.05, 0.08]}>
          <boxGeometry args={[0.16, 0.04, 0.08]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>
      {[-1.4, 1.4].map((lx) => (
        <mesh key={lx} position={[lx, fullHeight - 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.26, 20]} />
          <meshBasicMaterial color="#fffbeb" />
        </mesh>
      ))}
      <pointLight position={[0, 4.4, 0]} intensity={12} distance={10} color="#fff7ed" />
      <mesh position={[-0.55, 4.35, 2.82]}>
        <boxGeometry args={[2.35, 0.54, 0.06]} />
        <meshStandardMaterial map={signTex} />
      </mesh>
      <mesh position={[-1.55, 0.62, -2.02]} castShadow>
        <boxGeometry args={[2.65, 0.52, 0.94]} />
        <meshStandardMaterial color={walnut} roughness={0.48} />
      </mesh>
      <mesh position={[-1.55, 0.92, -2.0]} castShadow>
        <boxGeometry args={[2.72, 0.1, 1.0]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.2} />
      </mesh>
      <mesh position={[-1.55, 2.2, -2.52]}>
        <boxGeometry args={[2.56, 1.5, 0.05]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.45} metalness={0.88} roughness={0.08} />
      </mesh>
      {[-2.18, -0.92].map((vx) => (
        <group key={vx} position={[vx, 0.98, -2.0]}>
          <mesh position={[0, 0.08, 0.06]}>
            <cylinderGeometry args={[0.26, 0.18, 0.18, 20]} />
            <meshStandardMaterial color="#ffffff" roughness={0.14} />
          </mesh>
          <mesh position={[0, 0.24, -0.22]}>
            <cylinderGeometry args={[0.025, 0.028, 0.34, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0.38, -0.11]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.22, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0.3, 0.1, -0.16]}>
            <cylinderGeometry args={[0.045, 0.045, 0.16, 10]} />
            <meshStandardMaterial color="#334155" roughness={0.35} />
          </mesh>
        </group>
      ))}
      <mesh position={[-2.94, 1.55, -0.65]} castShadow>
        <boxGeometry args={[0.18, 0.44, 0.36]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.25} />
      </mesh>
      <mesh position={[-2.75, 0.34, -0.65]} castShadow>
        <cylinderGeometry args={[0.2, 0.18, 0.64, 16]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.28} />
      </mesh>
      <mesh position={[0.35, 1.65, -1.25]}>
        <boxGeometry args={[0.1, 3.2, 2.5]} />
        <meshStandardMaterial color={isDark ? '#334155' : '#94a3b8'} roughness={0.45} />
      </mesh>
      <mesh position={[1.7, 1.65, -1.25]}>
        <boxGeometry args={[0.1, 3.2, 2.5]} />
        <meshStandardMaterial color={isDark ? '#334155' : '#94a3b8'} roughness={0.45} />
      </mesh>
      {[1.02, 2.38].map((sx) => (
        <group key={sx} position={[sx, 0, 0]}>
          <mesh position={[0, 1.62, -0.02]}>
            <boxGeometry args={[1.22, 3.05, 0.08]} />
            <meshStandardMaterial color={isDark ? '#475569' : '#cbd5e1'} roughness={0.42} />
          </mesh>
          <mesh position={[-0.44, 1.48, 0.05]}>
            <boxGeometry args={[0.09, 0.09, 0.04]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.2} />
          </mesh>
          <mesh position={[0, 0.34, -1.9]}>
            <cylinderGeometry args={[0.22, 0.18, 0.62, 14]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.85, -2.32]}>
            <boxGeometry args={[0.42, 0.56, 0.24]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.18} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
