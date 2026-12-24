import { ThemeMode } from '@/types/studio';

/** Procedural staggered 1024x1024 hardwood plank floor texture (oak in light, walnut in dark) */
export function createWoodFloorCanvas(theme: ThemeMode): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.scale(2, 2);

  const isDark = theme === 'dark';
  const basePalette = isDark
    ? ['#2d221b', '#33271f', '#281f18', '#382a21', '#2f241c']
    : ['#d8be9e', '#cfb391', '#dfc8aa', '#c9ab87', '#d5ba98'];

  ctx.fillStyle = isDark ? '#1e1611' : '#b79772';
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 32;
  const plankW = 128;
  for (let row = 0; row < 512 / plankH; row++) {
    const offset = (row % 2) * (plankW / 2) + ((row * 37) % 48);
    for (let col = -1; col < 512 / plankW + 2; col++) {
      const px = col * plankW + offset;
      const py = row * plankH;
      const tone = basePalette[(row * 7 + col * 3 + 10) % basePalette.length];
      ctx.fillStyle = tone;
      ctx.fillRect(px + 1, py + 1, plankW - 2, plankH - 2);

      ctx.strokeStyle = isDark ? 'rgba(0,0,0,0.16)' : 'rgba(120,82,42,0.11)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 4; g++) {
        const gy = py + 5 + g * 7 + ((row + col + g) % 3);
        ctx.beginPath();
        ctx.moveTo(px + 2, gy);
        ctx.lineTo(px + plankW - 3, gy + ((g % 2) - 0.5) * 1.4);
        ctx.stroke();
      }
    }
  }
  return canvas;
}

/** Procedural woven circular conference rug texture */
export function createRugCanvas(theme: ThemeMode): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const isDark = theme === 'dark';
  ctx.fillStyle = isDark ? '#242c3c' : '#c9ced6';
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.035)' : 'rgba(30,41,59,0.045)';
  for (let y = 0; y < 512; y += 6) {
    ctx.fillRect(0, y, 512, 2);
  }
  for (let x = 0; x < 512; x += 6) {
    ctx.fillRect(x, 0, 2, 512);
  }

  ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.22)' : 'rgba(71,85,105,0.22)';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(256, 256, 232, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = isDark ? 'rgba(56,189,248,0.16)' : 'rgba(15,23,42,0.12)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 256, 212, 0, Math.PI * 2);
  ctx.stroke();

  return canvas;
}

/** Procedural high-res 1536x768 city skyline vista seen through floor-to-ceiling office windows */
export function createSkylineCanvas(theme: ThemeMode): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.scale(1.5, 1.5);

  const isDark = theme === 'dark';

  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  if (isDark) {
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(0.55, '#1e293b');
    sky.addColorStop(0.84, '#3b2f4a');
    sky.addColorStop(1, '#5b4358');
  } else {
    sky.addColorStop(0, '#6ba8e5');
    sky.addColorStop(0.55, '#a8d1f2');
    sky.addColorStop(0.86, '#dcebf7');
    sky.addColorStop(1, '#f3f7fb');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 512);

  if (isDark) {
    const glow = ctx.createRadialGradient(780, 120, 8, 780, 120, 160);
    glow.addColorStop(0, 'rgba(254, 243, 199, 0.9)');
    glow.addColorStop(0.25, 'rgba(254, 243, 199, 0.28)');
    glow.addColorStop(1, 'rgba(254, 243, 199, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1024, 512);

    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let s = 0; s < 48; s++) {
      ctx.beginPath();
      ctx.arc((s * 173) % 1024, (s * 61) % 200, (s % 2) + 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    const clouds = [
      [160, 120, 68], [210, 114, 50], [115, 130, 42],
      [620, 96, 74], [680, 104, 52], [565, 110, 46],
      [880, 145, 58], [930, 142, 42],
    ];
    clouds.forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const farColor = isDark ? '#1e2638' : '#b7cbe0';
  ctx.fillStyle = farColor;
  let bx = 0;
  for (let i = 0; i < 20; i++) {
    const bw = 42 + ((i * 23) % 44);
    const bh = 110 + ((i * 67) % 180);
    ctx.fillRect(bx, 512 - bh, bw - 3, bh);
    bx += bw;
  }

  const nearColor = isDark ? '#121826' : '#8fa9c4';
  const winLit = isDark ? '#fde68a' : '#eaf4fc';
  const winDim = isDark ? '#1e293b' : '#718dab';
  bx = -10;
  for (let i = 0; i < 16; i++) {
    const bw = 54 + ((i * 31) % 52);
    const bh = 135 + ((i * 89) % 210);
    const topY = 512 - bh;
    ctx.fillStyle = nearColor;
    ctx.fillRect(bx, topY, bw - 6, bh);

    if (!isDark) {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(bx, topY, 6, bh);
    }

    const cols = Math.floor((bw - 18) / 10);
    const rows = Math.floor((bh - 18) / 14);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lit = isDark ? ((i * 13 + r * 7 + c * 17) % 5 === 0) : ((r + c + i) % 3 !== 0);
        ctx.fillStyle = lit ? winLit : winDim;
        ctx.fillRect(bx + 8 + c * 10, topY + 12 + r * 14, 6, 8);
      }
    }
    bx += bw;
  }

  return canvas;
}

/** Procedural glass office whiteboard with sprint roadmap & sticky notes */
export function createWhiteboardCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 768, 384);

  ctx.fillStyle = '#cbd5e1';
  for (let y = 24; y < 384; y += 24) {
    for (let x = 24; x < 768; x += 24) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Q1 PRODUCT ROADMAP  ·  SPRINT BOARD', 32, 48);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(32, 62);
  ctx.lineTo(736, 62);
  ctx.stroke();

  const cols = ['BACKLOG', 'IN PROGRESS', 'SHIPPED'];
  cols.forEach((label, i) => {
    const cx = 36 + i * 240;
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 14px ui-monospace, monospace';
    ctx.fillText(label, cx, 92);
    if (i > 0) {
      ctx.strokeStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(cx - 18, 76);
      ctx.lineTo(cx - 18, 352);
      ctx.stroke();
    }
  });

  const stickies = [
    { x: 38, y: 112, c: '#fef08a', t: 'Auth Flow' },
    { x: 128, y: 120, c: '#fbcfe8', t: 'Brand Kit' },
    { x: 46, y: 204, c: '#bae6fd', t: 'API Spec' },
    { x: 278, y: 114, c: '#bbf7d0', t: '3D Office' },
    { x: 368, y: 124, c: '#fed7aa', t: 'UI System' },
    { x: 288, y: 208, c: '#ddd6fe', t: 'QA Suite' },
    { x: 518, y: 112, c: '#bbf7d0', t: 'Live Site' },
    { x: 608, y: 122, c: '#bae6fd', t: 'Deploy OK' },
    { x: 526, y: 206, c: '#fef08a', t: 'ZIP Pack' },
  ];
  stickies.forEach((s) => {
    ctx.fillStyle = 'rgba(15,23,42,0.08)';
    ctx.fillRect(s.x + 3, s.y + 4, 78, 72);
    ctx.fillStyle = s.c;
    ctx.fillRect(s.x, s.y, 78, 72);
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(s.t, s.x + 10, s.y + 38);
  });

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(42, 326);
  ctx.quadraticCurveTo(360, 290, 680, 322);
  ctx.stroke();
  ctx.fillStyle = '#0284c7';
  ctx.font = 'bold 13px ui-monospace, monospace';
  ctx.fillText('8 AI AGENTS -> SHIP TOGETHER -> v1.0', 220, 356);

  return canvas;
}

/** Framed gallery paintings for walls & Boss cabin */
export function createWallArtCanvas(variant: 'a' | 'b' | 'c' | 'd'): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 500;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  if (variant === 'a') {
    ctx.fillStyle = '#f5f0e8';
    ctx.fillRect(0, 0, 400, 500);
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(200, 210, 108, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(72, 266, 256, 14);
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('BUILD WITH', 72, 356);
    ctx.fillText('CLARITY.', 72, 388);
    ctx.fillStyle = '#64748b';
    ctx.font = '14px ui-monospace, monospace';
    ctx.fillText('STUDIO EDITION · 2026', 72, 434);
  } else if (variant === 'b') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 400, 500);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(62, 74, 126, 224);
    ctx.fillStyle = '#8b5cf6';
    ctx.beginPath();
    ctx.arc(256, 250, 82, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('SHIP FAST.', 62, 388);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px ui-monospace, monospace';
    ctx.fillText('ONE SOFTWARE COMPANY', 62, 424);
  } else if (variant === 'c') {
    // Minimalist abstract sunset mountain canvas painting
    const grad = ctx.createLinearGradient(0, 0, 0, 500);
    grad.addColorStop(0, '#1e3a5f');
    grad.addColorStop(0.55, '#c2410c');
    grad.addColorStop(1, '#fbbf24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 400, 500);
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(240, 175, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(0, 390);
    ctx.lineTo(130, 230);
    ctx.lineTo(255, 345);
    ctx.lineTo(340, 260);
    ctx.lineTo(400, 340);
    ctx.lineTo(400, 500);
    ctx.lineTo(0, 500);
    ctx.closePath();
    ctx.fill();
  } else {
    // Modern abstract emerald/gold canvas painting for CEO Cabin
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, 400, 500);
    ctx.fillStyle = '#065f46';
    ctx.fillRect(36, 48, 328, 190);
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.moveTo(36, 238);
    ctx.lineTo(220, 96);
    ctx.lineTo(364, 238);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(200, 320, 88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 20px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VISION · 2026', 200, 456);
    ctx.textAlign = 'left';
  }
  return canvas;
}

/** Razor-sharp 1024x1024 analog wall clock face texture with bold numerals & high-contrast ticks */
export function createClockFaceCanvas(theme: ThemeMode): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const isDark = theme === 'dark';
  ctx.fillStyle = isDark ? '#0f172a' : '#ffffff';
  ctx.beginPath();
  ctx.arc(512, 512, 504, 0, Math.PI * 2);
  ctx.fill();

  // Subtle inner bezel ring for depth
  ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.35)' : 'rgba(15, 23, 42, 0.14)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(512, 512, 476, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp minute & hour tick marks
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = i % 5 === 0;
    const rOuter = 458;
    const rInner = isHour ? 400 : 430;
    ctx.strokeStyle = isHour ? (isDark ? '#f8fafc' : '#0f172a') : '#64748b';
    ctx.lineWidth = isHour ? 16 : 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(512 + Math.cos(a) * rInner, 512 + Math.sin(a) * rInner);
    ctx.lineTo(512 + Math.cos(a) * rOuter, 512 + Math.sin(a) * rOuter);
    ctx.stroke();
  }

  // Bold high-contrast hour numerals
  ctx.fillStyle = isDark ? '#ffffff' : '#0f172a';
  ctx.font = 'bold 92px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let h = 1; h <= 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(h), 512 + Math.cos(a) * 324, 512 + Math.sin(a) * 324 + 4);
  }

  ctx.fillStyle = isDark ? '#38bdf8' : '#0284c7';
  ctx.font = 'bold 34px ui-monospace, monospace';
  ctx.fillText('OSC · HQ', 512, 668);
  return canvas;
}

/** Architectural brushed wall sign plaque */
export function createCompanySignCanvas(theme: ThemeMode): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 200;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const isDark = theme === 'dark';
  ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(248, 250, 252, 0.95)';
  ctx.fillRect(0, 0, 1024, 200);
  ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.55)' : 'rgba(15, 23, 42, 0.18)';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 1004, 180);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
  ctx.font = 'bold 58px system-ui, -apple-system, sans-serif';
  ctx.fillText('ONE SOFTWARE COMPANY', 512, 86);

  ctx.fillStyle = isDark ? '#38bdf8' : '#0284c7';
  ctx.font = 'bold 24px ui-monospace, monospace';
  ctx.fillText('AUTONOMOUS AI ENGINEERING STUDIO  ·  FLOOR 14', 512, 144);

  return canvas;
}

export function createPlaqueCanvas(title: string, subtitle: string, accent = '#fbbf24'): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 140;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 640, 140);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 624, 124);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(title, 320, 56);
  ctx.fillStyle = accent;
  ctx.font = 'bold 20px ui-monospace, monospace';
  ctx.fillText(subtitle, 320, 102);
  return canvas;
}
