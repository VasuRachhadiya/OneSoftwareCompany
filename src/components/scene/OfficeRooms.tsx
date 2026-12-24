'use client';

import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { GalleryPainting } from '@/components/scene/OfficeFurniture';
import { BossFigure, SeatedCabinLead } from '@/components/scene/OfficePeople';
import { createPlaqueCanvas } from '@/components/scene/officeTextures';
import { ThemeMode } from '@/types/studio';

function createBossScreenCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.fillStyle = '#071120';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 40);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 16px ui-monospace, monospace';
  ctx.fillText('CEO COMMAND  ·  VASU RACHHADIYA', 16, 26);

  // KPI cards
  const cards = [
    { label: 'AI AGENTS', val: '8 ACTIVE', col: '#38bdf8' },
    { label: 'STUDIO STATUS', val: 'ONLINE', col: '#34d399' },
    { label: 'TEAM OUTPUT', val: '98% OK', col: '#fbbf24' },
  ];
  cards.forEach((k, i) => {
    const x = 18 + i * 162;
    ctx.fillStyle = '#111c33';
    ctx.fillRect(x, 58, 150, 74);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText(k.label, x + 12, 82);
    ctx.fillStyle = k.col;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(k.val, x + 12, 114);
  });

  // Mini upward chart
  ctx.strokeStyle = '#38bdf8';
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
  const walnut = isDark ? '#342318' : '#7a5236';
  const wallBg = isDark ? '#242d3e' : '#e8edf3';

  const { doorPlaque, deskPlaque, screenTex } = useMemo(() => {
    const dp = new THREE.CanvasTexture(
      createPlaqueCanvas('VASU RACHHADIYA', 'FOUNDER & CEO · PRIVATE SUITE', '#fbbf24')
    );
    dp.colorSpace = THREE.SRGBColorSpace;
    const dsk = new THREE.CanvasTexture(createPlaqueCanvas('VASU RACHHADIYA', 'BOSS · CEO', '#fbbf24'));
    dsk.colorSpace = THREE.SRGBColorSpace;
    const sc = new THREE.CanvasTexture(createBossScreenCanvas());
    sc.colorSpace = THREE.SRGBColorSpace;
    return { doorPlaque: dp, deskPlaque: dsk, screenTex: sc };
  }, []);

  useEffect(() => () => {
    doorPlaque.dispose();
    deskPlaque.dispose();
    screenTex.dispose();
  }, [doorPlaque, deskPlaque, screenTex]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Executive carpet flooring */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7.6, 6.4]} />
        <meshStandardMaterial color={isDark ? '#2a221d' : '#cfd6e0'} roughness={0.95} />
      </mesh>

      {/* Solid private back accent wall + walnut paneling */}
      <mesh position={[0, 2.4, -3.15]} receiveShadow>
        <boxGeometry args={[7.6, 4.8, 0.18]} />
        <meshStandardMaterial color={wallBg} roughness={0.85} />
      </mesh>
      {/* Side solid divider wall (-X) */}
      <mesh position={[-3.72, 2.4, 0]} receiveShadow>
        <boxGeometry args={[0.18, 4.8, 6.4]} />
        <meshStandardMaterial color={wallBg} roughness={0.85} />
      </mesh>

      {/* Front framed glass wall (+Z) with CEO Door */}
      <mesh position={[-1.65, 2.35, 3.15]}>
        <planeGeometry args={[4.1, 4.7]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} roughness={0.08} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[2.45, 2.35, 3.15]}>
        <planeGeometry args={[2.5, 4.7]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} roughness={0.08} side={THREE.DoubleSide} />
      </mesh>
      {/* Right side glass wall (+X) */}
      <mesh position={[3.72, 2.35, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[6.3, 4.7]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} roughness={0.08} side={THREE.DoubleSide} />
      </mesh>

      {/* Aluminum framing beams */}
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

      {/* Prominent Boss Nameplate Plaque above suite front */}
      <mesh position={[-0.6, 5.15, 3.2]}>
        <boxGeometry args={[3.4, 0.72, 0.08]} />
        <meshStandardMaterial map={doorPlaque} />
      </mesh>

      {/* CEO L-shaped walnut executive desk */}
      <mesh position={[-0.4, 1.0, -0.35]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 0.12, 1.35]} />
        <meshStandardMaterial color={walnut} roughness={0.34} />
      </mesh>
      <mesh position={[1.1, 1.0, 0.65]} castShadow>
        <boxGeometry args={[1.1, 0.12, 1.4]} />
        <meshStandardMaterial color={walnut} roughness={0.34} />
      </mesh>
      <mesh position={[-2.05, 0.5, -0.35]} castShadow>
        <boxGeometry args={[0.16, 1.0, 1.2]} />
        <meshStandardMaterial color="#1e293b" metalness={0.72} />
      </mesh>
      <mesh position={[1.22, 0.5, -0.35]} castShadow>
        <boxGeometry args={[0.16, 1.0, 1.2]} />
        <meshStandardMaterial color="#1e293b" metalness={0.72} />
      </mesh>

      {/* Front brass desk nameplate reading VASU RACHHADIYA */}
      <mesh position={[-0.4, 1.19, 0.25]} rotation={[-0.2, 0, 0]}>
        <boxGeometry args={[1.28, 0.28, 0.05]} />
        <meshStandardMaterial map={deskPlaque} />
      </mesh>

      {/* Dual widescreen CEO KPI monitors facing Vasu */}
      <group position={[-0.45, 1.46, -0.58]} rotation={[0, Math.PI, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.7, 0.64, 0.05]} />
          <meshStandardMaterial color="#0f172a" roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[1.6, 0.56]} />
          <meshBasicMaterial map={screenTex} toneMapped={false} />
        </mesh>
      </group>

      {/* Open CEO laptop & brass lamp & coffee mug */}
      <mesh position={[0.92, 1.08, -0.15]} castShadow>
        <boxGeometry args={[0.56, 0.04, 0.4]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0.92, 1.25, -0.33]} rotation={[-0.25, 0, 0]}>
        <boxGeometry args={[0.56, 0.34, 0.03]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[-1.65, 1.28, -0.4]}>
        <cylinderGeometry args={[0.05, 0.14, 0.46, 12]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[-1.25, 1.13, -0.1]}>
        <cylinderGeometry args={[0.06, 0.05, 0.14, 14]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>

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

      {/* Two visitor armchairs inside CEO cabin */}
      {[-1.25, 0.2].map((cx) => (
        <group key={cx} position={[cx, 0, 1.35]} rotation={[0, Math.PI, 0]}>
          <mesh position={[0, 0.54, 0]} castShadow>
            <boxGeometry args={[0.68, 0.12, 0.64]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.9, -0.28]} castShadow>
            <boxGeometry args={[0.66, 0.64, 0.09]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Private painting centered cleanly on Boss Cabin back wall (no clock inside Boss office) */}
      <GalleryPainting position={[-0.45, 2.75, -3.02]} variant="d" width={2.4} height={1.95} />

      {/* Warm overhead executive light */}
      <pointLight position={[0, 4.1, 0]} intensity={10} distance={11} color="#fde68a" />
      <mesh position={[0, 4.42, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 0.08, 24]} />
        <meshStandardMaterial color="#fff7ed" emissive="#fde68a" emissiveIntensity={1.5} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Side-by-side glass Private Cabins for Project Manager and HR & Talent Lead */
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
  const desks = [
    { x: -2.75, label: 'MANAGER CABIN', sub: 'PROJECT OPERATIONS', accent: '#38bdf8', wood: isDark ? '#3a2b20' : '#b8946e', outfit: '#1e3a5f', skin: '#e6b89c', hair: '#231812', ponytail: false },
    { x: 2.75, label: 'HR & TALENT', sub: 'PEOPLE & CULTURE', accent: '#10b981', wood: isDark ? '#3d2f24' : '#c7a278', outfit: '#0f766e', skin: '#d8a27e', hair: '#3b2416', ponytail: true },
  ];

  const plaques = useMemo(() => {
    return desks.map((d) => {
      const t = new THREE.CanvasTexture(createPlaqueCanvas(d.label, d.sub, d.accent));
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => plaques.forEach((p) => p.dispose()), [plaques]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Shared cabin carpet runner */}
      <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[11.2, 5.2]} />
        <meshStandardMaterial color={isDark ? '#202836' : '#d5dde7'} roughness={0.95} />
      </mesh>
      {/* Back wall & middle divider glass */}
      <mesh position={[0, 2.25, -2.55]} receiveShadow>
        <boxGeometry args={[11.2, 4.5, 0.16]} />
        <meshStandardMaterial color={isDark ? '#242d3e' : '#e8edf3'} roughness={0.86} />
      </mesh>
      <mesh position={[0, 2.25, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[5.1, 4.5]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} side={THREE.DoubleSide} />
      </mesh>
      {/* Front glass wall */}
      <mesh position={[0, 2.25, 2.55]}>
        <planeGeometry args={[11.1, 4.5]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} side={THREE.DoubleSide} />
      </mesh>
      {/* Frame mullions */}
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
          {/* Desk */}
          <mesh position={[0, 0.96, -0.35]} castShadow receiveShadow>
            <boxGeometry args={[2.4, 0.09, 1.1]} />
            <meshStandardMaterial color={d.wood} roughness={0.44} />
          </mesh>
          <mesh position={[0, 1.38, -0.5]} castShadow>
            <boxGeometry args={[0.92, 0.5, 0.04]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0, 1.38, -0.47]}>
            <planeGeometry args={[0.86, 0.44]} />
            <meshBasicMaterial color={idx === 0 ? '#0284c7' : '#059669'} />
          </mesh>
          {/* Working Manager / HR Lead */}
          <SeatedCabinLead
            position={[0, 0, -1.35]}
            outfit={d.outfit}
            skin={d.skin}
            hair={d.hair}
            ponytail={d.ponytail}
          />
          {/* Guest chair */}
          <mesh position={[0, 0.52, 1.05]} castShadow>
            <boxGeometry args={[0.6, 0.1, 0.58]} />
            <meshStandardMaterial color="#475569" roughness={0.75} />
          </mesh>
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

  const menuTex = useMemo(() => {
    const t = new THREE.CanvasTexture(
      createMenuCanvas('COFFEE & SNACKS', ['• Espresso / Latte', '• Masala Chai & Tea', '• Cold Drinks & Juice', '• Cookies & Fruit Bowl'], '#f59e0b')
    );
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => menuTex.dispose(), [menuTex]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main coffee & snacks counter */}
      <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 1.12, 0.92]} />
        <meshStandardMaterial color={wood} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.14, 0]} castShadow>
        <boxGeometry args={[4.52, 0.08, 1.0]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.22} />
      </mesh>

      {/* Espresso machine */}
      <mesh position={[-1.4, 1.46, -0.05]} castShadow>
        <boxGeometry args={[0.62, 0.58, 0.5]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.24} />
      </mesh>
      {/* Stacked coffee mugs */}
      {[-0.65, -0.42, -0.19].map((mx, i) => (
        <mesh key={mx} position={[mx, 1.25, 0.12]}>
          <cylinderGeometry args={[0.065, 0.055, 0.14, 12]} />
          <meshStandardMaterial color={i === 1 ? '#f59e0b' : '#f8fafc'} roughness={0.28} />
        </mesh>
      ))}
      {/* Fruit bowl & snacks display trays */}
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
      {/* Microwave */}
      <mesh position={[1.5, 1.42, -0.08]} castShadow>
        <boxGeometry args={[0.72, 0.44, 0.48]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[1.4, 1.42, 0.17]}>
        <planeGeometry args={[0.42, 0.28]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} />
      </mesh>

      {/* Glass-front Snacks & Cold Drinks Fridge beside counter */}
      <group position={[3.05, 0, -0.05]}>
        <mesh position={[0, 1.45, 0]} castShadow>
          <boxGeometry args={[1.25, 2.9, 0.9]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.45, 0.46]}>
          <planeGeometry args={[1.05, 2.5]} />
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.32} roughness={0.1} />
        </mesh>
        {/* Colorful drink/snack rows visible inside fridge */}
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

      {/* Café Menu Board hanging above counter */}
      <mesh position={[0, 3.05, -0.4]}>
        <boxGeometry args={[2.8, 1.35, 0.06]} />
        <meshStandardMaterial map={menuTex} />
      </mesh>

      {/* Two high café bar stools in front of counter */}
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

/** Office Game & Chill Area — Ping-Pong Table, Foosball Table, Beanbags & Console TV */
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
  const signTex = useMemo(() => {
    const t = new THREE.CanvasTexture(createPlaqueCanvas('GAME & CHILL ZONE', 'PING-PONG · FOOSBALL · LOUNGE', '#c084fc'));
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => signTex.dispose(), [signTex]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Vibrant break-room area mat */}
      <mesh position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7.4, 6.2]} />
        <meshStandardMaterial color={isDark ? '#252136' : '#d8d4e8'} roughness={0.95} />
      </mesh>
      <mesh position={[0, 3.6, -2.95]}>
        <boxGeometry args={[3.1, 0.65, 0.07]} />
        <meshStandardMaterial map={signTex} />
      </mesh>

      {/* === Table Tennis / Ping-Pong Table === */}
      <group position={[-1.4, 0, -0.3]}>
        <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 0.08, 1.85]} />
          <meshStandardMaterial color="#1e3a5f" roughness={0.42} />
        </mesh>
        {/* White court boundary & center line */}
        <mesh position={[0, 0.965, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.1, 0.04]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
        {/* Center net */}
        <mesh position={[0, 1.12, 0]}>
          <boxGeometry args={[0.04, 0.28, 1.98]} />
          <meshStandardMaterial color="#e2e8f0" transparent opacity={0.78} />
        </mesh>
        {/* Legs */}
        {[-1.2, 1.2].map((lx) =>
          [-0.65, 0.65].map((lz) => (
            <mesh key={`${lx}-${lz}`} position={[lx, 0.45, lz]} castShadow>
              <boxGeometry args={[0.09, 0.9, 0.09]} />
              <meshStandardMaterial color="#1e293b" metalness={0.7} />
            </mesh>
          ))
        )}
        {/* Two paddles & orange ball */}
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

      {/* === Foosball Table === */}
      <group position={[2.25, 0, -0.35]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.94, 0]} castShadow>
          <boxGeometry args={[2.1, 0.34, 1.2]} />
          <meshStandardMaterial color="#785233" roughness={0.5} />
        </mesh>
        {/* Green pitch */}
        <mesh position={[0, 1.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.88, 0.98]} />
          <meshStandardMaterial color="#166534" roughness={0.7} />
        </mesh>
        {/* Chrome player rods */}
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

      {/* Two cozy beanbag lounge puffs */}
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

/** Proper Fully Enclosed Modern Executive Washroom Room */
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
  const fullHeight = 7.45; // Matches office ceiling (CEILING_Y 5.8 - FLOOR_Y -1.65) flush!
  const midY = fullHeight / 2;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Porcelain ceramic tiled floor */}
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.4, 5.4]} />
        <meshStandardMaterial map={floorTileTex} roughness={0.25} metalness={0.08} />
      </mesh>

      {/* Solid Back Wall (-Z, flush against South office wall) tiled inside up to ceiling */}
      <mesh position={[0, midY, -2.65]} receiveShadow>
        <boxGeometry args={[6.4, fullHeight, 0.18]} />
        <meshStandardMaterial map={wallTileTex} roughness={0.36} />
      </mesh>

      {/* Solid Left Wall (-X, flush against East office wall) up to ceiling */}
      <mesh position={[-3.12, midY, 0]} receiveShadow>
        <boxGeometry args={[0.18, fullHeight, 5.4]} />
        <meshStandardMaterial map={wallTileTex} roughness={0.36} />
      </mesh>

      {/* Solid Right Wall (+X, clean interior corridor wall up to ceiling) */}
      <mesh position={[3.12, midY, 0]} receiveShadow>
        <boxGeometry args={[0.18, fullHeight, 5.4]} />
        <meshStandardMaterial color={outerWall} roughness={0.78} />
      </mesh>
      <mesh position={[3.01, midY, 0]}>
        <boxGeometry args={[0.04, fullHeight, 5.36]} />
        <meshStandardMaterial map={wallTileTex} roughness={0.36} />
      </mesh>

      {/* Front Wall (+Z) sealed cleanly to ceiling with architectural doorway opening */}
      <mesh position={[-2.15, midY, 2.65]} castShadow receiveShadow>
        <boxGeometry args={[2.1, fullHeight, 0.22]} />
        <meshStandardMaterial color={outerWall} roughness={0.78} />
      </mesh>
      <mesh position={[1.55, midY, 2.65]} castShadow receiveShadow>
        <boxGeometry args={[3.3, fullHeight, 0.22]} />
        <meshStandardMaterial color={outerWall} roughness={0.78} />
      </mesh>
      {/* Door header soffit sealed flush up to ceiling */}
      <mesh position={[-0.6, 3.7 + (fullHeight - 3.7) / 2, 2.65]} castShadow>
        <boxGeometry args={[1.6, fullHeight - 3.7, 0.24]} />
        <meshStandardMaterial color={outerWall} roughness={0.78} />
      </mesh>
      {/* Perimeter architectural baseboard along exterior washroom walls */}
      <mesh position={[3.22, 0.09, 0]}>
        <boxGeometry args={[0.06, 0.18, 5.45]} />
        <meshStandardMaterial color={trim} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.09, 2.77]}>
        <boxGeometry args={[6.44, 0.18, 0.06]} />
        <meshStandardMaterial color={trim} roughness={0.6} />
      </mesh>
      {/* Walnut door frame jambs */}
      {[-1.15, -0.05].map((dx) => (
        <mesh key={dx} position={[dx, 1.85, 2.65]}>
          <boxGeometry args={[0.12, 3.7, 0.28]} />
          <meshStandardMaterial color={trim} metalness={0.5} roughness={0.35} />
        </mesh>
      ))}
      {/* Open-ajar sleek walnut restroom door angled inward so interior is clearly visible */}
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

      {/* Recessed warm LED ceiling downlights right below actual office ceiling */}
      {[-1.4, 1.4].map((lx) => (
        <mesh key={lx} position={[lx, fullHeight - 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.26, 20]} />
          <meshBasicMaterial color="#fffbeb" />
        </mesh>
      ))}
      <pointLight position={[0, 4.4, 0]} intensity={12} distance={10} color="#fff7ed" />

      {/* Backlit WASHROOM plaque mounted cleanly above door */}
      <mesh position={[-0.55, 4.35, 2.82]}>
        <boxGeometry args={[2.35, 0.54, 0.06]} />
        <meshStandardMaterial map={signTex} />
      </mesh>

      {/* Floating Marble Vanity Counter with walnut cabinet drawers & 2 vessel sinks */}
      <mesh position={[-1.55, 0.62, -2.02]} castShadow>
        <boxGeometry args={[2.65, 0.52, 0.94]} />
        <meshStandardMaterial color={walnut} roughness={0.48} />
      </mesh>
      <mesh position={[-1.55, 0.92, -2.0]} castShadow>
        <boxGeometry args={[2.72, 0.1, 1.0]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.2} />
      </mesh>
      {/* Backlit LED Vanity Mirror */}
      <mesh position={[-1.55, 2.2, -2.52]}>
        <boxGeometry args={[2.56, 1.5, 0.05]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.45} metalness={0.88} roughness={0.08} />
      </mesh>
      {/* Vessel sinks, chrome faucets & soap pumps */}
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

      {/* Wall-mounted automatic hand dryer & stainless bin */}
      <mesh position={[-2.94, 1.55, -0.65]} castShadow>
        <boxGeometry args={[0.18, 0.44, 0.36]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.25} />
      </mesh>
      <mesh position={[-2.75, 0.34, -0.65]} castShadow>
        <cylinderGeometry args={[0.2, 0.18, 0.64, 16]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.28} />
      </mesh>

      {/* Two complete enclosed privacy toilet stalls with partitions & doors */}
      <mesh position={[0.35, 1.65, -1.25]}>
        <boxGeometry args={[0.1, 3.2, 2.5]} />
        <meshStandardMaterial color={isDark ? '#334155' : '#94a3b8'} roughness={0.45} />
      </mesh>
      <mesh position={[1.7, 1.65, -1.25]}>
        <boxGeometry args={[0.1, 3.2, 2.5]} />
        <meshStandardMaterial color={isDark ? '#334155' : '#94a3b8'} roughness={0.45} />
      </mesh>
      {[1.02, 2.38].map((sx, idx) => (
        <group key={sx} position={[sx, 0, 0]}>
          {/* Stall door with lock indicator */}
          <mesh position={[0, 1.62, -0.02]}>
            <boxGeometry args={[1.22, 3.05, 0.08]} />
            <meshStandardMaterial color={isDark ? '#475569' : '#cbd5e1'} roughness={0.42} />
          </mesh>
          <mesh position={[-0.44, 1.48, 0.05]}>
            <boxGeometry args={[0.09, 0.09, 0.04]} />
            <meshStandardMaterial color={idx === 0 ? '#10b981' : '#10b981'} emissive="#10b981" emissiveIntensity={1.2} />
          </mesh>
          {/* Minimalist closed ceramic fixture inside stall */}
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
