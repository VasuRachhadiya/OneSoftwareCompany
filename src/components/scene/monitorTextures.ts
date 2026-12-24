import {
  AgentState,
  AgentWorkstationMeta,
  DesignTokens,
  STATUS_COLORS,
  STATUS_LABELS,
  TestCaseResult,
  ThemeMode,
} from '@/types/studio';

export interface MonitorRenderContext {
  meta: AgentWorkstationMeta;
  state: AgentState;
  designTokens: DesignTokens;
  testResults: TestCaseResult[];
  theme: ThemeMode;
  timeSec: number;
  projectTitle: string;
}

/** Logical coordinate system for monitor screen (drawn at 2x HiDPI onto 1024x576 canvas) */
const LOGICAL_W = 512;
const LOGICAL_H = 288;

export function drawMonitorCanvas(ctx: CanvasRenderingContext2D, rc: MonitorRenderContext): void {
  const scaleX = ctx.canvas.width / LOGICAL_W;
  const scaleY = ctx.canvas.height / LOGICAL_H;

  ctx.save();
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

  const w = LOGICAL_W;
  const h = LOGICAL_H;
  const { meta, state, designTokens, testResults, timeSec, projectTitle } = rc;

  const statusColor = STATUS_COLORS[state.status];
  const accent = meta.accentColor;

  // High-contrast screen background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, '#0a1224');
  bgGrad.addColorStop(1, '#050a14');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid backdrop
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.055)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Crisp glowing top accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, w, 5);

  // Header bar
  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.fillRect(0, 5, w, 42);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 47);
  ctx.lineTo(w, 47);
  ctx.stroke();

  // Window control dots
  ['#ef4444', '#f59e0b', '#10b981'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(17 + i * 13, 26, 3.8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Status badge on top right (measure first so title NEVER collides!)
  const pctSuffix = state.progress > 0 ? ` ${state.progress}%` : '';
  const statusText = `${STATUS_LABELS[state.status].toUpperCase()}${pctSuffix}`;
  ctx.font = 'bold 11px ui-monospace, SFMono-Regular, monospace';
  const statusW = Math.ceil(ctx.measureText(statusText).width) + 22;
  const statusX = w - statusW - 12;

  ctx.fillStyle = `${statusColor}28`;
  ctx.strokeStyle = statusColor;
  ctx.lineWidth = 1.4;
  roundRect(ctx, statusX, 14, statusW, 24, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = statusColor;
  ctx.textBaseline = 'middle';
  ctx.fillText(statusText, statusX + 11, 26.5);

  // Role badge chip + crisp system name on header left (clipped cleanly before status badge)
  const chipX = 62;
  ctx.font = 'bold 10px ui-monospace, SFMono-Regular, monospace';
  const chipLabel = meta.badgeText;
  const chipW = Math.ceil(ctx.measureText(chipLabel).width) + 14;
  ctx.fillStyle = `${accent}26`;
  ctx.strokeStyle = `${accent}99`;
  ctx.lineWidth = 1;
  roundRect(ctx, chipX, 15, chipW, 22, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.fillText(chipLabel, chipX + 7, 26.5);

  const titleX = chipX + chipW + 10;
  const maxTitleW = Math.max(80, statusX - titleX - 12);
  ctx.save();
  ctx.beginPath();
  ctx.rect(titleX, 8, maxTitleW, 36);
  ctx.clip();
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
  ctx.fillText(meta.name, titleX, 26.5);
  ctx.restore();
  ctx.textBaseline = 'alphabetic';

  // Main specialized visualization body
  const padX = 18;
  const bodyTop = 62;
  const bodyH = h - bodyTop - 36;
  const scroll = state.status === 'working' ? (timeSec * 36) % 80 : 0;

  switch (meta.monitorStyle) {
    case 'blueprint':
      drawBlueprint(ctx, padX, bodyTop, w - padX * 2, bodyH, accent, state.status, timeSec, projectTitle);
      break;
    case 'design':
      drawDesignSystem(ctx, padX, bodyTop, w - padX * 2, bodyH, designTokens, state.status, timeSec);
      break;
    case 'code':
      drawCodeLines(ctx, padX, bodyTop, w - padX * 2, bodyH, accent, state.thoughtStream, scroll, state.status);
      break;
    case 'terminal':
      drawTerminal(ctx, padX, bodyTop, w - padX * 2, bodyH, accent, state.status, timeSec, projectTitle);
      break;
    case 'schema':
      drawSchema(ctx, padX, bodyTop, w - padX * 2, bodyH, accent, state.status, timeSec);
      break;
    case 'editorial':
      drawEditorial(ctx, padX, bodyTop, w - padX * 2, bodyH, accent, projectTitle, state.status, timeSec);
      break;
    case 'tests':
      drawTestRunner(ctx, padX, bodyTop, w - padX * 2, bodyH, testResults, state.status, timeSec);
      break;
    case 'pipeline':
      drawPipeline(ctx, padX, bodyTop, w - padX * 2, bodyH, accent, state.status, state.progress, timeSec);
      break;
  }

  // Footer progress bar
  ctx.fillStyle = 'rgba(11, 17, 30, 0.96)';
  ctx.fillRect(0, h - 30, w, 30);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.beginPath();
  ctx.moveTo(0, h - 30);
  ctx.lineTo(w, h - 30);
  ctx.stroke();

  const barTrackW = w - 118;
  ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
  roundRect(ctx, 16, h - 19, barTrackW, 8, 4);
  ctx.fill();

  const pct = Math.min(100, Math.max(state.status === 'working' ? 14 : 0, state.progress));
  if (pct > 0) {
    const barW = Math.max(6, (barTrackW * pct) / 100);
    ctx.fillStyle = statusColor;
    roundRect(ctx, 16, h - 19, barW, 8, 4);
    ctx.fill();
  }

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 10.5px ui-monospace, SFMono-Regular, monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`${state.outputFiles.length} ARTIFACT${state.outputFiles.length === 1 ? '' : 'S'}`, w - 14, h - 11);
  ctx.textAlign = 'left';

  // Working pulse border glow
  if (state.status === 'working') {
    const pulse = 0.35 + Math.sin(timeSec * 4.5) * 0.18;
    ctx.strokeStyle = `rgba(34, 211, 238, ${pulse})`;
    ctx.lineWidth = 5;
    ctx.strokeRect(2.5, 2.5, w - 5, h - 5);
  }

  ctx.restore();
}

function drawBlueprint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
  status: AgentState['status'],
  t: number,
  projectTitle: string
) {
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 11px ui-monospace, monospace';
  ctx.fillText(`DAG PLAN  //  ${projectTitle.slice(0, 26).toUpperCase()}`, x, y + 10);

  const cx = x + w * 0.5;
  const nodes = [
    { px: cx, py: y + 48, label: 'BOSS PROMPT' },
    { px: x + 76, py: y + 104, label: 'DESIGNER' },
    { px: cx, py: y + 104, label: 'DATABASE' },
    { px: x + w - 76, py: y + 104, label: 'COPY / SEO' },
    { px: x + 132, py: y + 160, label: 'FE + BE' },
    { px: x + w - 132, py: y + 160, label: 'QA → DEVOPS' },
  ];

  const edges = [
    [0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [3, 4], [4, 5],
  ];

  edges.forEach(([a, b], i) => {
    ctx.strokeStyle =
      status === 'working' && (Math.floor(t * 3) + i) % 3 === 0 ? accent : 'rgba(56,189,248,0.38)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(nodes[a].px, nodes[a].py);
    ctx.lineTo(nodes[b].px, nodes[b].py);
    ctx.stroke();
  });

  nodes.forEach((n, idx) => {
    const bw = idx === 0 ? 114 : 102;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = idx === 0 || status === 'completed' ? '#10b981' : accent;
    ctx.lineWidth = 1.8;
    roundRect(ctx, n.px - bw / 2, n.py - 16, bw, 32, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10.5px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(n.label, n.px, n.py + 0.5);
  });
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawDesignSystem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tokens: DesignTokens,
  status: AgentState['status'],
  t: number
) {
  const swatches = [tokens.primary, tokens.secondary, '#1e293b', '#475569', '#f8fafc'];
  const gap = 8;
  const sw = (w - gap * (swatches.length - 1)) / swatches.length;
  swatches.forEach((col, i) => {
    const sx = x + i * (sw + gap);
    ctx.fillStyle = col;
    roundRect(ctx, sx, y + 4, sw, 54, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 10px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(col.toUpperCase(), sx + sw / 2, y + 72);
  });
  ctx.textAlign = 'left';

  // Wireframe card preview
  const wireY = y + 88;
  const wireH = h - 94;
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.strokeStyle = `${tokens.primary}77`;
  ctx.lineWidth = 1.4;
  roundRect(ctx, x, wireY, w * 0.56, wireH, 12);
  ctx.fill();
  ctx.stroke();

  const barGlow = status === 'working' ? 0.55 + 0.4 * Math.sin(t * 5) : 0.9;
  ctx.fillStyle = tokens.primary;
  ctx.globalAlpha = barGlow;
  roundRect(ctx, x + 16, wireY + 18, 128, 12, 6);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(241,245,249,0.28)';
  roundRect(ctx, x + 16, wireY + 42, w * 0.42, 8, 4);
  ctx.fill();
  roundRect(ctx, x + 16, wireY + 58, w * 0.34, 8, 4);
  ctx.fill();
  roundRect(ctx, x + 16, wireY + 76, 88, 18, 9);
  ctx.fillStyle = `${tokens.secondary}aa`;
  ctx.fill();

  // Typography box
  const tx = x + w * 0.6;
  const tw = w * 0.4;
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.strokeStyle = 'rgba(148,163,184,0.22)';
  roundRect(ctx, tx, wireY, tw, wireH, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('Aa', tx + 18, wireY + 48);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 11px ui-monospace, monospace';
  ctx.fillText(tokens.fontDisplay, tx + 18, wireY + 72);
  ctx.fillStyle = '#64748b';
  ctx.font = '10px ui-monospace, monospace';
  ctx.fillText(`Body: ${tokens.fontBody} · R=${tokens.radius}`, tx + 18, wireY + 88);
}

function drawCodeLines(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
  stream: string,
  scroll: number,
  status: AgentState['status']
) {
  const sample = stream
    ? stream.split('\n').slice(-10)
    : [
        "import { motion } from 'framer-motion';",
        'export function HeroSection({ tokens }) {',
        '  const [billing, setBilling] = useState(true);',
        '  return (',
        '    <section className="mx-auto max-w-6xl">',
        '      <Badge color={tokens.primary}>LIVE</Badge>',
        '      <h1 className="text-5xl font-bold">',
        '        Build software autonomously.',
        '      </h1>',
        '      <PricingToggle active={billing} />',
      ];

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  ctx.font = '12px ui-monospace, SFMono-Regular, monospace';
  sample.forEach((line, i) => {
    const ly = y + 18 + i * 18.5 - (status === 'working' ? scroll % 18 : 0);
    ctx.fillStyle = '#475569';
    ctx.fillText(String(i + 1).padStart(2, '0'), x, ly);
    ctx.fillStyle =
      line.includes('import') || line.includes('export')
        ? '#c084fc'
        : line.includes('===FILE')
          ? '#34d399'
          : line.includes('<')
            ? accent
            : '#e2e8f0';
    ctx.fillText(line.slice(0, 50), x + 28, ly);
  });
  ctx.restore();
}

function drawTerminal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
  status: AgentState['status'],
  t: number,
  projectTitle: string
) {
  const logs = [
    { m: 'GET', p: '/api/health', s: '200 OK', ms: '11ms', c: '#34d399' },
    { m: 'POST', p: '/api/auth/session', s: '201 NEW', ms: '34ms', c: accent },
    { m: 'GET', p: '/api/records', s: '200 OK', ms: '22ms', c: '#34d399' },
    { m: 'POST', p: '/api/webhooks/sync', s: '202 ACK', ms: '19ms', c: '#38bdf8' },
    { m: 'AUTH', p: 'rbac.verify(owner)', s: 'ALLOW', ms: '4ms', c: '#facc15' },
  ];

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 11px ui-monospace, monospace';
  ctx.fillText(
    `$ osc-api --service=${projectTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 22)}`,
    x,
    y + 12
  );

  logs.forEach((log, i) => {
    const ry = y + 30 + i * 30;
    const highlight = status === 'working' && Math.floor(t * 2.5) % logs.length === i;
    ctx.fillStyle = highlight ? 'rgba(251, 146, 60, 0.2)' : 'rgba(255,255,255,0.035)';
    roundRect(ctx, x, ry, w, 24, 6);
    ctx.fill();
    ctx.textBaseline = 'middle';
    ctx.fillStyle = log.c;
    ctx.font = 'bold 11px ui-monospace, monospace';
    ctx.fillText(log.m, x + 10, ry + 12.5);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText(log.p, x + 64, ry + 12.5);
    ctx.fillStyle = '#34d399';
    ctx.textAlign = 'right';
    ctx.fillText(log.s, x + w - 54, ry + 12.5);
    ctx.fillStyle = '#64748b';
    ctx.fillText(log.ms, x + w - 10, ry + 12.5);
    ctx.textAlign = 'left';
  });
  ctx.textBaseline = 'alphabetic';
}

function drawSchema(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
  status: AgentState['status'],
  t: number
) {
  const gap = 16;
  const bw = (w - gap * 2) / 3;
  const bh = 112;
  const tables = [
    { tx: x, ty: y + 26, name: 'Workspace', fields: ['id (PK)', 'slug (UQ)', 'plan'] },
    { tx: x + bw + gap, ty: y + 42, name: 'User', fields: ['id (PK)', 'email (UQ)', 'workspaceId'] },
    { tx: x + (bw + gap) * 2, ty: y + 26, name: 'RecordItem', fields: ['id (PK)', 'category', 'valueCents'] },
  ];

  // Clean connector lines between tables
  ctx.strokeStyle = status === 'working' ? accent : 'rgba(250, 204, 21, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tables[0].tx + bw, tables[0].ty + 44);
  ctx.lineTo(tables[1].tx, tables[1].ty + 44);
  ctx.moveTo(tables[1].tx + bw, tables[1].ty + 44);
  ctx.lineTo(tables[2].tx, tables[2].ty + 44);
  ctx.stroke();

  tables.forEach((tb, idx) => {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
    ctx.strokeStyle =
      status === 'working' && Math.floor(t * 2) % 3 === idx ? accent : 'rgba(250, 204, 21, 0.5)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, tb.tx, tb.ty, bw, bh, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = `${accent}30`;
    ctx.fillRect(tb.tx + 1, tb.ty + 1, bw - 2, 26);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 11.5px ui-monospace, monospace';
    ctx.fillText(tb.name, tb.tx + 10, tb.ty + 18);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '10.5px ui-monospace, monospace';
    tb.fields.forEach((f, fi) => {
      ctx.fillText(f, tb.tx + 10, tb.ty + 48 + fi * 20);
    });
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 10px ui-monospace, monospace';
  ctx.fillText('POSTGRESQL  ·  PRISMA ORM  ·  INDEXED RELATIONS', x, y + h - 8);
}

function drawEditorial(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
  projectTitle: string,
  status: AgentState['status'],
  t: number
) {
  ctx.fillStyle = 'rgba(244, 114, 182, 0.14)';
  ctx.strokeStyle = `${accent}44`;
  roundRect(ctx, x, y + 6, w, 74, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = 'bold 10px ui-monospace, monospace';
  ctx.fillText('SERP PREVIEW  ·  CTR OPTIMIZED', x + 14, y + 25);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(projectTitle.slice(0, 28), x + 14, y + 49);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '11px sans-serif';
  ctx.fillText('Headlines, conversion CTAs & Open Graph meta tags', x + 14, y + 68);

  const kws = ['SEO READY', 'H1 / H2', 'CTA COPY', 'OG TAGS'];
  const gap = 8;
  const kwW = (w - gap * (kws.length - 1)) / kws.length;
  kws.forEach((kw, i) => {
    const cx = x + i * (kwW + gap);
    ctx.fillStyle = i === Math.floor(t) % 4 && status === 'working' ? `${accent}55` : 'rgba(255,255,255,0.06)';
    ctx.strokeStyle = `${accent}44`;
    roundRect(ctx, cx, y + 96, kwW, 28, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10.5px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(kw, cx + kwW / 2, y + 110.5);
  });
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 11px ui-monospace, monospace';
  ctx.fillText('SEO SCORE: 97/100   ·   READABILITY: A+', x, y + h - 28);
  ctx.fillStyle = 'rgba(148,163,184,0.18)';
  roundRect(ctx, x, y + h - 18, w, 9, 4.5);
  ctx.fill();
  ctx.fillStyle = accent;
  roundRect(ctx, x, y + h - 18, w * 0.94, 9, 4.5);
  ctx.fill();
}

function drawTestRunner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tests: TestCaseResult[],
  status: AgentState['status'],
  t: number
) {
  const rows =
    tests.length > 0
      ? tests.slice(0, 6)
      : [
          { id: '1', name: 'Hero responsive layout', status: status === 'completed' ? 'pass' : 'running', durationMs: 42 },
          { id: '2', name: 'WCAG AA color contrast', status: status === 'completed' ? 'pass' : 'running', durationMs: 28 },
          { id: '3', name: 'Interactive UI controls', status: status === 'completed' ? 'pass' : 'running', durationMs: 61 },
          { id: '4', name: 'API bearer auth guard', status: status === 'completed' ? 'pass' : 'running', durationMs: 37 },
          { id: '5', name: 'Prisma relational keys', status: status === 'completed' ? 'pass' : 'running', durationMs: 53 },
        ];

  rows.forEach((r, i) => {
    const ry = y + 8 + i * 31;
    const isPass = r.status === 'pass' || status === 'completed';
    ctx.fillStyle = isPass ? 'rgba(16, 185, 129, 0.14)' : 'rgba(34, 211, 238, 0.09)';
    roundRect(ctx, x, ry, w, 25, 6);
    ctx.fill();
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isPass ? '#34d399' : '#22d3ee';
    ctx.font = 'bold 11px ui-monospace, monospace';
    const spin = ['|', '/', '-', '\\'][Math.floor(t * 8) % 4];
    ctx.fillText(isPass ? 'PASS' : `RUN ${spin}`, x + 10, ry + 12.5);
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText(r.name.slice(0, 34), x + 74, ry + 12.5);
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'right';
    ctx.fillText(`${r.durationMs}ms`, x + w - 10, ry + 12.5);
    ctx.textAlign = 'left';
  });
  ctx.textBaseline = 'alphabetic';
}

function drawPipeline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
  status: AgentState['status'],
  progress: number,
  t: number
) {
  const stages = ['BUILD', 'AUDIT', 'SEC', 'BUNDLE', 'LIVE'];
  const gap = 8;
  const stepW = (w - gap * (stages.length - 1)) / stages.length;

  stages.forEach((st, i) => {
    const sx = x + i * (stepW + gap);
    const active =
      status === 'completed' ||
      (status === 'working' && (i * 20 <= progress || i === Math.floor(t * 2) % 5));
    ctx.fillStyle = active ? `${accent}34` : 'rgba(255,255,255,0.04)';
    ctx.strokeStyle = active ? accent : 'rgba(148,163,184,0.22)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, sx, y + 14, stepW, 46, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = active ? '#f8fafc' : '#64748b';
    ctx.font = 'bold 12px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st, sx + stepW / 2, y + 37.5);
  });

  const metrics = [
    { label: 'PERF', val: '98', col: '#34d399' },
    { label: 'A11Y', val: '96', col: '#38bdf8' },
    { label: 'SEC', val: '100', col: '#818cf8' },
    { label: 'SEO', val: '97', col: '#f472b6' },
  ];
  const mw = (w - gap * (metrics.length - 1)) / metrics.length;
  metrics.forEach((m, i) => {
    const mx = x + i * (mw + gap);
    ctx.fillStyle = 'rgba(15,23,42,0.88)';
    ctx.strokeStyle = `${m.col}38`;
    roundRect(ctx, mx, y + 82, mw, h - 92, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = m.col;
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(m.val, mx + mw / 2, y + 122);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 10.5px ui-monospace, monospace';
    ctx.fillText(m.label, mx + mw / 2, y + 146);
  });
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

/** High-DPI floating nameplate billboard above each 3D workstation (auto-measured, zero overlap) */
export function drawBadgeCanvas(
  ctx: CanvasRenderingContext2D,
  name: string,
  badgeText: string,
  department: string,
  accentColor: string,
  status: AgentState['status'],
  theme: ThemeMode
): void {
  const { width: w, height: h } = ctx.canvas;
  ctx.clearRect(0, 0, w, h);

  const isDark = theme === 'dark';
  const statusColor = STATUS_COLORS[status];

  // Outer sleek pill
  ctx.fillStyle = isDark ? 'rgba(9, 14, 26, 0.94)' : 'rgba(255, 255, 255, 0.96)';
  ctx.strokeStyle = status === 'working' ? statusColor : accentColor;
  ctx.lineWidth = 4;
  roundRect(ctx, 10, 10, w - 20, h - 20, 32);
  ctx.fill();
  ctx.stroke();

  // Inner top subtle accent highlight
  ctx.fillStyle = `${accentColor}1c`;
  roundRect(ctx, 12, 12, w - 24, 48, 28);
  ctx.fill();

  // Left glowing status dot
  ctx.fillStyle = statusColor;
  ctx.beginPath();
  ctx.arc(46, h / 2, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Dynamic text measurement so short tag & system name NEVER overlap
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 28px ui-monospace, SFMono-Regular, monospace';
  const tagText = badgeText;
  const tagW = Math.ceil(ctx.measureText(tagText).width) + 28;
  const tagX = 76;
  const tagY = 26;
  ctx.fillStyle = `${accentColor}26`;
  ctx.strokeStyle = `${accentColor}bb`;
  ctx.lineWidth = 2;
  roundRect(ctx, tagX, tagY, tagW, 44, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = accentColor;
  ctx.fillText(tagText, tagX + 14, tagY + 23);

  // Main system name (Frontend, Backend, Database, etc.)
  const nameX = tagX + tagW + 20;
  ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
  ctx.font = 'bold 38px system-ui, -apple-system, sans-serif';
  ctx.fillText(name, nameX, h / 2 - 12);

  // Subtitle row: department · live status
  ctx.font = 'bold 21px ui-monospace, SFMono-Regular, monospace';
  ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
  const subDept = `${department.toUpperCase()}  ·  `;
  ctx.fillText(subDept, nameX, h / 2 + 27);
  const subDeptW = ctx.measureText(subDept).width;
  ctx.fillStyle = statusColor;
  ctx.fillText(STATUS_LABELS[status].toUpperCase(), nameX + subDeptW, h / 2 + 27);
  ctx.textBaseline = 'alphabetic';
}

/** Crisp nameplate rendered on the BACK of every curved monitor so systems are readable across the table */
export function drawRearBadgeCanvas(
  ctx: CanvasRenderingContext2D,
  name: string,
  badgeText: string,
  accentColor: string,
  status: AgentState['status']
): void {
  const { width: w, height: h } = ctx.canvas;
  const statusColor = STATUS_COLORS[status];

  ctx.fillStyle = '#0b1222';
  roundRect(ctx, 4, 4, w - 8, h - 8, 22);
  ctx.fill();

  ctx.strokeStyle = `${accentColor}99`;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Accent left stripe
  ctx.fillStyle = accentColor;
  roundRect(ctx, 20, 24, 12, h - 48, 6);
  ctx.fill();

  // System role title
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accentColor;
  ctx.font = 'bold 28px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText(badgeText, 50, h / 2 - 28);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 50px system-ui, -apple-system, sans-serif';
  ctx.fillText(name.toUpperCase(), 50, h / 2 + 22);

  // Status dot on right
  ctx.fillStyle = statusColor;
  ctx.beginPath();
  ctx.arc(w - 50, h / 2, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.textBaseline = 'alphabetic';
}

/** Sleek inlaid front-edge desk nameplate facing outward on each station */
export function drawDeskPlateCanvas(
  ctx: CanvasRenderingContext2D,
  shortName: string,
  accentColor: string,
  status: AgentState['status']
): void {
  const { width: w, height: h } = ctx.canvas;
  const statusColor = STATUS_COLORS[status];

  ctx.fillStyle = '#090e1c';
  roundRect(ctx, 2, 2, w - 4, h - 4, 12);
  ctx.fill();
  ctx.strokeStyle = status === 'working' ? statusColor : `${accentColor}aa`;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = statusColor;
  ctx.beginPath();
  ctx.arc(28, h / 2, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText(shortName.toUpperCase(), w / 2 + 12, h / 2 + 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
