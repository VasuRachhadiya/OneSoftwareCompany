import {
  AgentId,
  DesignTokens,
  ProjectTemplate,
  TemplateId,
  TestCaseResult,
} from '@/types/studio';
import { extractProjectTitle, slugify } from '@/lib/utils';

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'saas',
    label: 'SaaS Landing Page',
    shortLabel: 'SaaS',
    projectTitle: 'PulseFlow AI',
    tagline: 'Autonomous product analytics and revenue orchestration for modern teams.',
    prompt:
      'Build a sleek SaaS Landing Page called PulseFlow AI — an autonomous analytics platform with interactive monthly/annual pricing, live metrics preview, feature grid, and customer testimonials.',
    primaryAccent: '#22d3ee',
    secondaryAccent: '#818cf8',
  },
  {
    id: 'portfolio',
    label: 'Portfolio',
    shortLabel: 'Portfolio',
    projectTitle: 'Kira Sato Studio',
    tagline: 'Creative director & systems engineer crafting interactive spatial products.',
    prompt:
      'Build a minimalist creative Portfolio called Kira Sato Studio featuring a filterable case-study showcase, interactive project detail drawer, capabilities matrix, and booking CTA.',
    primaryAccent: '#c084fc',
    secondaryAccent: '#f472b6',
  },
  {
    id: 'ecommerce',
    label: 'E-Commerce Store',
    shortLabel: 'E-Commerce',
    projectTitle: 'Atelier Nord',
    tagline: 'Precision-milled desk instruments and modular studio hardware.',
    prompt:
      'Build a modern E-Commerce Store called Atelier Nord selling minimalist desk hardware with category filtering, quick-add shopping cart drawer, live subtotal calculation, and product specs.',
    primaryAccent: '#f59e0b',
    secondaryAccent: '#fb923c',
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Dashboard',
    projectTitle: 'Vortex Cloud Ops',
    tagline: 'Real-time multi-region telemetry, cost intelligence, and incident command.',
    prompt:
      'Build an executive analytics Dashboard called Vortex Cloud Ops with interactive KPI cards, timeframe switcher (7D/30D/90D), live SVG revenue & latency charts, and searchable deployment table.',
    primaryAccent: '#10b981',
    secondaryAccent: '#38bdf8',
  },
];

export interface CopyBundle {
  headline: string;
  subheadline: string;
  primaryCta: string;
  secondaryCta: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  badge: string;
  highlights: Array<{ title: string; body: string }>;
}

export function inferTemplateFromPrompt(prompt: string): TemplateId {
  const lower = prompt.toLowerCase();
  if (/(shop|store|commerce|cart|product|checkout|boutique|apparel|buy)/.test(lower)) {
    return 'ecommerce';
  }
  if (/(dashboard|analytics|admin|ops|telemetry|monitor|crm|metrics|panel)/.test(lower)) {
    return 'dashboard';
  }
  if (/(portfolio|studio|resume|personal|designer|photographer|agency|showcase)/.test(lower)) {
    return 'portfolio';
  }
  return 'saas';
}

export function buildProjectContextFromPrompt(
  prompt: string,
  explicitTemplate?: TemplateId
): {
  templateId: TemplateId;
  title: string;
  slug: string;
  tokens: DesignTokens;
  copy: CopyBundle;
} {
  const templateId = explicitTemplate ?? inferTemplateFromPrompt(prompt);
  const tpl = PROJECT_TEMPLATES.find((t) => t.id === templateId) ?? PROJECT_TEMPLATES[0];
  const isTemplateExact = prompt.trim() === tpl.prompt.trim();
  const title = isTemplateExact ? tpl.projectTitle : extractProjectTitle(prompt) || tpl.projectTitle;

  const tokens: DesignTokens = {
    primary: tpl.primaryAccent,
    secondary: tpl.secondaryAccent,
    accent: tpl.primaryAccent,
    background: '#070b14',
    surface: '#101828',
    text: '#f8fafc',
    fontDisplay: 'Space Grotesk',
    fontBody: 'Inter',
    radius: '14px',
    spacingUnit: '8px',
  };

  const copyByTemplate: Record<TemplateId, CopyBundle> = {
    saas: {
      badge: 'AI-Native Platform · v2.4 Live',
      headline: `${title}: Ship faster with zero busywork.`,
      subheadline:
        'Unify product analytics, automated experiments, and executive insights in one blazing-fast workspace built for high-velocity teams.',
      primaryCta: 'Start Free Workspace',
      secondaryCta: 'Explore Live Demo',
      metaTitle: `${title} — Autonomous Product Analytics`,
      metaDescription: `Scale faster with ${title}. Real-time product telemetry, predictive cohorts, and collaborative workflows.`,
      keywords: ['SaaS', 'analytics', 'AI automation', title.toLowerCase(), 'product ops'],
      highlights: [
        { title: 'Realtime Signal Graph', body: 'Stream events in under 40ms with automatic anomaly detection and Slack escalation.' },
        { title: 'Autonomous Playbooks', body: 'Turn activation dips into targeted experiments without waiting on sprint cycles.' },
        { title: 'Boardroom Forecasts', body: 'Model ARR expansion, churn risk, and payback windows directly from live usage.' },
      ],
    },
    portfolio: {
      badge: 'Selected Works · 2024—2026',
      headline: `${title} — Interfaces that feel inevitable.`,
      subheadline:
        'Independent design & engineering practice shaping spatial software, precision design systems, and flagship product launches.',
      primaryCta: 'Book Discovery Call',
      secondaryCta: 'Browse Case Studies',
      metaTitle: `${title} — Creative Director & Product Engineer`,
      metaDescription: `Portfolio and selected case studies by ${title}. Designing tactile software, brands, and WebGL experiences.`,
      keywords: ['portfolio', 'design systems', 'WebGL', 'creative director', title.toLowerCase()],
      highlights: [
        { title: 'Product Architecture', body: 'Zero-to-one UX flows, interactive prototypes, and high-trust engineering handoff.' },
        { title: 'Design Systems', body: 'Accessible multi-theme token libraries powering web, mobile, and spatial surfaces.' },
        { title: 'Motion & WebGL', body: 'Physics-based transitions and 60fps real-time 3D storytelling right in the browser.' },
      ],
    },
    ecommerce: {
      badge: 'New Drop · Batch 04 Now Shipping',
      headline: `${title}: Precision tools for focused desks.`,
      subheadline:
        'CNC-machined hardware, tactile acoustic mats, and warm architectural lighting engineered to outlast every trend.',
      primaryCta: 'Shop Collection',
      secondaryCta: 'Compare Specs',
      metaTitle: `${title} — Minimalist Studio Hardware`,
      metaDescription: `Discover precision-crafted desk instruments and studio essentials at ${title}. Free global express shipping.`,
      keywords: ['ecommerce', 'desk setup', 'minimalist hardware', title.toLowerCase(), 'studio gear'],
      highlights: [
        { title: 'Aerospace Aluminum', body: 'Bead-blasted 6061 alloy milled to 0.05mm tolerances and anodized in small runs.' },
        { title: '5-Year Hardware Care', body: 'Modular serviceable switches, replaceable cables, and direct atelier warranty.' },
        { title: 'Carbon-Neutral Express', body: 'Ships worldwide in molded paper pulp packaging with tracked 3-day delivery.' },
      ],
    },
    dashboard: {
      badge: 'Cluster Healthy · 99.98% Uptime',
      headline: `${title} Command`,
      subheadline:
        'Unified cloud observability, regional latency heatmaps, deployment velocity, and spend optimization in one control plane.',
      primaryCta: 'Export Snapshot',
      secondaryCta: 'Simulate Incident',
      metaTitle: `${title} — Executive Cloud Operations Dashboard`,
      metaDescription: `Monitor API latency, cloud spend, and active deployments in real time with ${title}.`,
      keywords: ['dashboard', 'cloud ops', 'observability', 'telemetry', title.toLowerCase()],
      highlights: [
        { title: 'Multi-Region Mesh', body: 'Zero-downtime routing across US-East, EU-Central, and AP-South edge nodes.' },
        { title: 'Instant Cost Guardrails', body: 'Detect runaway queries and idle compute clusters before invoices land.' },
        { title: 'Trace Correlation', body: 'Jump from p99 spike directly into commit diff and affected tenant cohort.' },
      ],
    },
  };

  return {
    templateId,
    title,
    slug: slugify(title),
    tokens,
    copy: copyByTemplate[templateId],
  };
}

export function buildBrandSvg(title: string, primary: string, secondary: string): string {
  const monogram = (title.match(/[A-Za-z0-9]/g) || ['O']).slice(0, 2).join('').toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" fill="none">
  <defs>
    <linearGradient id="oscGrad" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${primary}" />
      <stop offset="100%" stop-color="${secondary}" />
    </linearGradient>
    <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="6" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
  <rect x="10" y="10" width="100" height="100" rx="28" fill="#0b1120" stroke="url(#oscGrad)" stroke-width="3" />
  <circle cx="60" cy="60" r="34" stroke="url(#oscGrad)" stroke-width="2" stroke-dasharray="10 6" opacity="0.7" />
  <path d="M36 74 L60 28 L84 74" stroke="url(#oscGrad)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)" opacity="0.35" />
  <text x="60" y="69" text-anchor="middle" fill="#f8fafc" font-family="Space Grotesk, Inter, sans-serif" font-size="30" font-weight="700" letter-spacing="-1">${monogram}</text>
</svg>`;
}

export function buildStylesCss(tokens: DesignTokens): string {
  return `/* Generated by UI/UX & Graphic Designer — OneSoftwareCompany */
:root {
  --brand-primary: ${tokens.primary};
  --brand-secondary: ${tokens.secondary};
  --brand-accent: ${tokens.accent};
  --surface-bg: ${tokens.background};
  --surface-card: ${tokens.surface};
  --text-main: ${tokens.text};
  --text-muted: #94a3b8;
  --font-display: '${tokens.fontDisplay}', system-ui, sans-serif;
  --font-body: '${tokens.fontBody}', system-ui, sans-serif;
  --radius-lg: ${tokens.radius};
  --space-unit: ${tokens.spacingUnit};
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }
body {
  background: radial-gradient(circle at 18% 12%, color-mix(in srgb, var(--brand-primary) 16%, transparent), transparent 42%),
              radial-gradient(circle at 82% 8%, color-mix(in srgb, var(--brand-secondary) 14%, transparent), transparent 40%),
              var(--surface-bg);
  color: var(--text-main);
  font-family: var(--font-body);
  line-height: 1.6;
  min-height: 100vh;
}
.container { width: min(1160px, 92%); margin: 0 auto; }
.btn-primary {
  background: linear-gradient(135deg, var(--brand-primary), var(--brand-secondary));
  color: #050811;
  font-weight: 700;
  border: none;
  border-radius: 999px;
  padding: 12px 24px;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.2s ease;
}
.btn-primary:hover { transform: translateY(-1px); box-shadow: 0 10px 28px color-mix(in srgb, var(--brand-primary) 35%, transparent); }
.btn-ghost {
  background: rgba(255,255,255,0.05);
  color: var(--text-main);
  border: 1px solid rgba(148,163,184,0.24);
  border-radius: 999px;
  padding: 12px 22px;
  cursor: pointer;
}
.card {
  background: color-mix(in srgb, var(--surface-card) 86%, transparent);
  border: 1px solid rgba(148,163,184,0.16);
  border-radius: var(--radius-lg);
  backdrop-filter: blur(12px);
}
`;
}

export function buildPreviewHtml(params: {
  templateId: TemplateId;
  title: string;
  tokens: DesignTokens;
  copy: CopyBundle;
  brandSvg?: string;
  extraScript?: string;
}): string {
  const { templateId, title, tokens, copy } = params;
  const svg = params.brandSvg || buildBrandSvg(title, tokens.primary, tokens.secondary);
  const inlineSvg = svg.replace(/width="120" height="120"/, 'width="32" height="32"');
  const cssVars = buildStylesCss(tokens);

  const safeTitle = title.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeHeadline = copy.headline.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeSub = copy.subheadline.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeBadge = copy.badge.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeMetaDesc = copy.metaDescription.replace(/"/g, '&quot;');

  const bodyContent =
    templateId === 'ecommerce'
      ? buildEcommerceBody(safeTitle, safeBadge, safeHeadline, safeSub, copy, tokens)
      : templateId === 'dashboard'
        ? buildDashboardBody(safeTitle, safeBadge, safeHeadline, safeSub, copy, tokens)
        : templateId === 'portfolio'
          ? buildPortfolioBody(safeTitle, safeBadge, safeHeadline, safeSub, copy, tokens)
          : buildSaasBody(safeTitle, safeBadge, safeHeadline, safeSub, copy, tokens);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${copy.metaTitle.replace(/</g, '&lt;')}</title>
  <meta name="description" content="${safeMetaDesc}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet" />
  <style>
${cssVars}
.nav {
  position: sticky; top: 0; z-index: 40;
  background: rgba(7, 11, 20, 0.78);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(148,163,184,0.14);
}
.nav-inner { display: flex; align-items: center; justify-content: space-between; height: 68px; gap: 16px; }
.brand { display: flex; align-items: center; gap: 10px; font-family: var(--font-display); font-weight: 700; font-size: 18px; text-decoration: none; color: var(--text-main); }
.nav-links { display: flex; align-items: center; gap: 22px; font-size: 14px; color: var(--text-muted); }
.nav-links a { color: inherit; text-decoration: none; transition: color 0.15s; }
.nav-links a:hover { color: var(--text-main); }
.pill-badge {
  display: inline-flex; align-items: center; gap: 8px;
  font-size: 12px; font-weight: 600; letter-spacing: 0.02em;
  color: var(--brand-primary);
  background: color-mix(in srgb, var(--brand-primary) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--brand-primary) 34%, transparent);
  padding: 6px 14px; border-radius: 999px;
}
.hero { padding: 68px 0 46px; }
h1 { font-family: var(--font-display); font-size: clamp(34px, 5vw, 58px); line-height: 1.06; letter-spacing: -0.03em; margin: 18px 0 18px; }
h2 { font-family: var(--font-display); font-size: clamp(24px, 3vw, 34px); letter-spacing: -0.02em; }
.muted { color: var(--text-muted); }
.grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 18px; }
.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 18px; }
.section { padding: 38px 0; }
.chip {
  padding: 6px 14px; border-radius: 999px; font-size: 13px; cursor: pointer;
  border: 1px solid rgba(148,163,184,0.22); background: rgba(255,255,255,0.03); color: var(--text-muted);
  transition: all 0.16s ease;
}
.chip.active, .chip:hover {
  color: #050811; background: var(--brand-primary); border-color: var(--brand-primary); font-weight: 600;
}
.footer { border-top: 1px solid rgba(148,163,184,0.14); padding: 28px 0 40px; margin-top: 44px; font-size: 13px; color: var(--text-muted); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; }
@media (max-width: 720px) { .nav-links { display: none; } .hero { padding-top: 42px; } }
  </style>
</head>
<body>
  <header class="nav">
    <div class="container nav-inner">
      <a class="brand" href="#top">${inlineSvg}<span>${safeTitle}</span></a>
      <nav class="nav-links">
        <a href="#features">Overview</a>
        <a href="#interactive">Interactive</a>
        <a href="#details">Highlights</a>
      </nav>
      <div style="display:flex;align-items:center;gap:10px;">
        ${templateId === 'ecommerce'
          ? `<button id="cartToggleBtn" class="btn-primary" style="padding:9px 18px;font-size:13px;">Cart (<span id="cartCount">0</span>)</button>`
          : `<button class="btn-primary" style="padding:9px 18px;font-size:13px;" onclick="document.getElementById('toast').classList.add('show');setTimeout(()=>document.getElementById('toast').classList.remove('show'),2600)">${copy.primaryCta}</button>`}
      </div>
    </div>
  </header>

  <main id="top" class="container">
    ${bodyContent}
  </main>

  <footer class="container footer">
    <span>© 2026 ${safeTitle}. Assembled by OneSoftwareCompany AI Studio.</span>
    <span>Built with 8 Autonomous Agents · Gemini Orchestration</span>
  </footer>

  <div id="toast" style="position:fixed;bottom:22px;right:22px;padding:12px 18px;border-radius:12px;background:#0f172a;border:1px solid var(--brand-primary);color:#f8fafc;font-size:13px;opacity:0;pointer-events:none;transition:opacity 0.25s;z-index:80;box-shadow:0 12px 32px rgba(0,0,0,0.45);">
    ✨ Workspace action triggered for <strong>${safeTitle}</strong>!
  </div>
  <style>#toast.show { opacity: 1 !important; }</style>
  ${params.extraScript ? `<script>${params.extraScript}</script>` : ''}
</body>
</html>`;
}

function buildSaasBody(
  title: string,
  badge: string,
  headline: string,
  sub: string,
  copy: CopyBundle,
  tokens: DesignTokens
): string {
  return `
    <section class="hero" style="text-align:center;max-width:860px;margin:0 auto;">
      <span class="pill-badge">${badge}</span>
      <h1>${headline}</h1>
      <p class="muted" style="font-size:18px;max-width:650px;margin:0 auto 28px;">${sub}</p>
      <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
        <button class="btn-primary" onclick="document.getElementById('toast').classList.add('show');setTimeout(()=>document.getElementById('toast').classList.remove('show'),2400)">${copy.primaryCta}</button>
        <a href="#interactive" class="btn-ghost" style="text-decoration:none;">${copy.secondaryCta}</a>
      </div>
      <div class="card" style="margin-top:40px;padding:24px;text-align:left;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;flex-wrap:wrap;gap:10px;">
          <strong style="font-family:var(--font-display);">${title} Live Workspace Snapshot</strong>
          <span style="font-size:12px;color:${tokens.primary};">● Streaming 14.2k events/min</span>
        </div>
        <div class="grid-3">
          <div style="padding:16px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(148,163,184,0.12);">
            <div class="muted" style="font-size:12px;">Activation Rate</div>
            <div style="font-size:28px;font-weight:700;font-family:var(--font-display);color:${tokens.primary};margin-top:4px;">68.4%</div>
            <div style="font-size:12px;color:#34d399;">+11.2% vs last 30 days</div>
          </div>
          <div style="padding:16px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(148,163,184,0.12);">
            <div class="muted" style="font-size:12px;">Net Revenue Retention</div>
            <div style="font-size:28px;font-weight:700;font-family:var(--font-display);margin-top:4px;">132%</div>
            <div style="font-size:12px;color:#34d399;">Top quartile cohort</div>
          </div>
          <div style="padding:16px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(148,163,184,0.12);">
            <div class="muted" style="font-size:12px;">Mean Insight Latency</div>
            <div style="font-size:28px;font-weight:700;font-family:var(--font-display);color:${tokens.secondary};margin-top:4px;">38ms</div>
            <div style="font-size:12px;color:var(--text-muted);">Global edge cache hit</div>
          </div>
        </div>
      </div>
    </section>

    <section id="features" class="section">
      <div class="grid-3">
        ${copy.highlights
          .map(
            (h, idx) => `<div class="card" style="padding:24px;">
          <div style="width:36px;height:36px;border-radius:10px;background:color-mix(in srgb, var(--brand-primary) 16%, transparent);color:var(--brand-primary);display:flex;align-items:center;justify-content:center;font-weight:700;margin-bottom:14px;">0${idx + 1}</div>
          <h3 style="font-family:var(--font-display);font-size:19px;margin-bottom:8px;">${h.title}</h3>
          <p class="muted" style="font-size:14px;">${h.body}</p>
        </div>`
          )
          .join('')}
      </div>
    </section>

    <section id="interactive" class="section">
      <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:14px;margin-bottom:22px;">
        <div>
          <h2>Simple, transparent pricing</h2>
          <p class="muted">Toggle billing cycle to calculate your annual savings.</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <button id="billMonthly" class="chip active" onclick="setBilling('monthly')">Monthly</button>
          <button id="billAnnual" class="chip" onclick="setBilling('annual')">Annual (Save 20%)</button>
        </div>
      </div>
      <div class="grid-3">
        <div class="card" style="padding:24px;">
          <div class="muted" style="font-size:13px;font-weight:600;">Starter</div>
          <div style="font-size:36px;font-weight:700;font-family:var(--font-display);margin:10px 0;">$<span data-price="starter">29</span><span class="muted" style="font-size:14px;font-weight:400;">/mo</span></div>
          <p class="muted" style="font-size:13px;margin-bottom:18px;">Up to 5 team seats & 100k monthly events.</p>
          <button class="btn-ghost" style="width:100%;">Select Starter</button>
        </div>
        <div class="card" style="padding:24px;border-color:var(--brand-primary);box-shadow:0 0 0 1px color-mix(in srgb,var(--brand-primary) 40%,transparent);">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:13px;font-weight:700;color:var(--brand-primary);">Growth</span>
            <span class="pill-badge" style="padding:3px 10px;font-size:11px;">Most Popular</span>
          </div>
          <div style="font-size:36px;font-weight:700;font-family:var(--font-display);margin:10px 0;">$<span data-price="growth">99</span><span class="muted" style="font-size:14px;font-weight:400;">/mo</span></div>
          <p class="muted" style="font-size:13px;margin-bottom:18px;">Unlimited playbooks, Slack alerts & 5M events.</p>
          <button class="btn-primary" style="width:100%;">Start Growth Trial</button>
        </div>
        <div class="card" style="padding:24px;">
          <div class="muted" style="font-size:13px;font-weight:600;">Enterprise</div>
          <div style="font-size:36px;font-weight:700;font-family:var(--font-display);margin:10px 0;">$<span data-price="enterprise">349</span><span class="muted" style="font-size:14px;font-weight:400;">/mo</span></div>
          <p class="muted" style="font-size:13px;margin-bottom:18px;">Dedicated VPC, SSO/SAML, custom SLAs.</p>
          <button class="btn-ghost" style="width:100%;">Contact Sales</button>
        </div>
      </div>
    </section>

    <section id="details" class="section">
      <div class="card" style="padding:28px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:18px;">
        <div>
          <h3 style="font-family:var(--font-display);font-size:22px;margin-bottom:6px;">“${title} cut our weekly metrics review from 4 hours to 12 minutes.”</h3>
          <p class="muted" style="font-size:14px;">Maya Chen, VP Product at Northstar Labs</p>
        </div>
        <button class="btn-primary">${copy.primaryCta}</button>
      </div>
    </section>

    <script>
      function setBilling(mode) {
        const prices = mode === 'annual'
          ? { starter: 23, growth: 79, enterprise: 279 }
          : { starter: 29, growth: 99, enterprise: 349 };
        Object.entries(prices).forEach(([k, v]) => {
          const el = document.querySelector('[data-price="' + k + '"]');
          if (el) el.textContent = v;
        });
        document.getElementById('billMonthly').classList.toggle('active', mode === 'monthly');
        document.getElementById('billAnnual').classList.toggle('active', mode === 'annual');
      }
    </script>`;
}

function buildPortfolioBody(
  title: string,
  badge: string,
  headline: string,
  sub: string,
  copy: CopyBundle,
  tokens: DesignTokens
): string {
  return `
    <section class="hero" style="max-width:820px;">
      <span class="pill-badge">${badge}</span>
      <h1>${headline}</h1>
      <p class="muted" style="font-size:18px;max-width:620px;margin-bottom:26px;">${sub}</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;">
        <button class="btn-primary" onclick="document.getElementById('toast').classList.add('show');setTimeout(()=>document.getElementById('toast').classList.remove('show'),2400)">${copy.primaryCta}</button>
        <a href="#interactive" class="btn-ghost" style="text-decoration:none;">${copy.secondaryCta}</a>
      </div>
    </section>

    <section id="interactive" class="section">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;margin-bottom:20px;">
        <h2>Selected Case Studies</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="chip active" onclick="filterWork('all', this)">All</button>
          <button class="chip" onclick="filterWork('product', this)">Product</button>
          <button class="chip" onclick="filterWork('3d', this)">3D / WebGL</button>
          <button class="chip" onclick="filterWork('brand', this)">Brand</button>
        </div>
      </div>
      <div class="grid-2" id="workGrid">
        ${[
          { cat: '3d', name: 'Aether Audio Spatial OS', year: '2026', metric: '+340% engagement', grad: `linear-gradient(135deg, ${tokens.primary}33, ${tokens.secondary}22)` },
          { cat: 'product', name: 'Mercury Treasury Workspace', year: '2025', metric: '$4.2B volume handled', grad: `linear-gradient(135deg, ${tokens.secondary}33, #0ea5e922)` },
          { cat: 'brand', name: 'Solstice Climate Identity', year: '2025', metric: 'Global rebrand in 6 wks', grad: `linear-gradient(135deg, #f59e0b2e, ${tokens.primary}22)` },
          { cat: 'product', name: 'Linearity Design Compiler', year: '2026', metric: '92k active designers', grad: `linear-gradient(135deg, #10b9812e, ${tokens.secondary}22)` },
        ]
          .map(
            (w) => `<article class="card work-item" data-cat="${w.cat}" style="overflow:hidden;cursor:pointer;" onclick="openStudy('${w.name}','${w.metric}','${w.year}')">
          <div style="height:150px;background:${w.grad};border-bottom:1px solid rgba(148,163,184,0.12);padding:18px;display:flex;align-items:flex-end;justify-content:space-between;">
            <span class="pill-badge" style="font-size:11px;">${w.cat.toUpperCase()}</span>
            <span class="muted" style="font-size:12px;">${w.year}</span>
          </div>
          <div style="padding:20px;">
            <h3 style="font-family:var(--font-display);font-size:20px;margin-bottom:6px;">${w.name}</h3>
            <p class="muted" style="font-size:13px;">Outcome: <strong style="color:var(--text-main);">${w.metric}</strong> · Click to inspect case study</p>
          </div>
        </article>`
          )
          .join('')}
      </div>
    </section>

    <section id="features" class="section">
      <div class="grid-3">
        ${copy.highlights
          .map(
            (h) => `<div class="card" style="padding:22px;">
          <h3 style="font-family:var(--font-display);font-size:18px;margin-bottom:8px;color:var(--brand-primary);">${h.title}</h3>
          <p class="muted" style="font-size:14px;">${h.body}</p>
        </div>`
          )
          .join('')}
      </div>
    </section>

    <div id="studyModal" style="display:none;position:fixed;inset:0;background:rgba(2,6,23,0.78);backdrop-filter:blur(8px);z-index:70;align-items:center;justify-content:center;padding:20px;" onclick="this.style.display='none'">
      <div class="card" style="max-width:480px;width:100%;padding:28px;" onclick="event.stopPropagation()">
        <div class="pill-badge" id="modalYear">2026</div>
        <h3 id="modalTitle" style="font-family:var(--font-display);font-size:24px;margin:14px 0 8px;">Case Study</h3>
        <p class="muted" id="modalMetric" style="font-size:14px;margin-bottom:18px;"></p>
        <p class="muted" style="font-size:14px;margin-bottom:22px;">Led end-to-end discovery, visual architecture, interactive prototyping, and production React/WebGL implementation.</p>
        <button class="btn-primary" onclick="document.getElementById('studyModal').style.display='none'">Close Preview</button>
      </div>
    </div>

    <script>
      function filterWork(cat, btn) {
        document.querySelectorAll('#interactive .chip').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.work-item').forEach(el => {
          el.style.display = (cat === 'all' || el.dataset.cat === cat) ? 'block' : 'none';
        });
      }
      function openStudy(name, metric, year) {
        document.getElementById('modalTitle').textContent = name;
        document.getElementById('modalMetric').textContent = 'Measured Impact: ' + metric;
        document.getElementById('modalYear').textContent = year + ' · ${title}';
        document.getElementById('studyModal').style.display = 'flex';
      }
    </script>`;
}

function buildEcommerceBody(
  title: string,
  badge: string,
  headline: string,
  sub: string,
  copy: CopyBundle,
  tokens: DesignTokens
): string {
  const products = [
    { id: 'p1', name: 'Monolith Mechanical Pad', cat: 'input', price: 189, spec: 'CNC 6061 · Hot-swap tactile' },
    { id: 'p2', name: 'Halo Desk Light Bar', cat: 'lighting', price: 129, spec: 'CRI 98 · Wireless dial' },
    { id: 'p3', name: 'Acoustic Felt Studio Mat', cat: 'surface', price: 68, spec: 'Merino blend · 900×400mm' },
    { id: 'p4', name: 'Dial One Rotary Controller', cat: 'input', price: 149, spec: 'Magnetic detent · USB-C' },
  ];
  return `
    <section class="hero" style="max-width:860px;">
      <span class="pill-badge">${badge}</span>
      <h1>${headline}</h1>
      <p class="muted" style="font-size:17px;max-width:620px;margin-bottom:24px;">${sub}</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;">
        <a href="#interactive" class="btn-primary" style="text-decoration:none;">${copy.primaryCta}</a>
        <a href="#features" class="btn-ghost" style="text-decoration:none;">${copy.secondaryCta}</a>
      </div>
    </section>

    <section id="interactive" class="section">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
        <h2>Featured Hardware</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="chip active" onclick="filterProd('all', this)">All</button>
          <button class="chip" onclick="filterProd('input', this)">Input</button>
          <button class="chip" onclick="filterProd('lighting', this)">Lighting</button>
          <button class="chip" onclick="filterProd('surface', this)">Surface</button>
        </div>
      </div>
      <div class="grid-2">
        ${products
          .map(
            (p, idx) => `<div class="card prod-card" data-cat="${p.cat}" style="padding:20px;display:flex;flex-direction:column;justify-content:space-between;gap:16px;">
          <div style="height:126px;border-radius:10px;background:linear-gradient(135deg, ${idx % 2 === 0 ? tokens.primary : tokens.secondary}26, rgba(15,23,42,0.85));display:flex;align-items:center;justify-content:center;font-family:var(--font-display);font-weight:700;font-size:20px;letter-spacing:0.06em;color:rgba(255,255,255,0.75);">
            ${p.cat.toUpperCase()} · 0${idx + 1}
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;align-items:baseline;">
              <h3 style="font-family:var(--font-display);font-size:18px;">${p.name}</h3>
              <strong style="color:var(--brand-primary);font-size:17px;">$${p.price}</strong>
            </div>
            <p class="muted" style="font-size:13px;margin:4px 0 14px;">${p.spec}</p>
            <button class="btn-primary" style="width:100%;padding:10px;" onclick="addToCart('${p.id}','${p.name}',${p.price})">Add to Cart</button>
          </div>
        </div>`
          )
          .join('')}
      </div>
    </section>

    <section id="features" class="section">
      <div class="grid-3">
        ${copy.highlights
          .map(
            (h) => `<div class="card" style="padding:22px;">
          <h3 style="font-family:var(--font-display);font-size:18px;margin-bottom:6px;">${h.title}</h3>
          <p class="muted" style="font-size:14px;">${h.body}</p>
        </div>`
          )
          .join('')}
      </div>
    </section>

    <aside id="cartDrawer" style="display:none;position:fixed;top:0;right:0;bottom:0;width:min(360px,92vw);background:#0b1120;border-left:1px solid rgba(148,163,184,0.2);padding:24px;z-index:80;flex-direction:column;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
        <h3 style="font-family:var(--font-display);">Your Bag (${title})</h3>
        <button class="chip" onclick="document.getElementById('cartDrawer').style.display='none'">Close</button>
      </div>
      <div id="cartItems" style="flex:1;overflow:auto;display:flex;flex-direction:column;gap:10px;">
        <p class="muted" style="font-size:13px;">Your bag is empty. Add studio hardware to calculate total.</p>
      </div>
      <div style="border-top:1px solid rgba(148,163,184,0.16);padding-top:16px;margin-top:14px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:14px;font-weight:700;">
          <span>Subtotal</span><span>$<span id="cartTotal">0</span></span>
        </div>
        <button class="btn-primary" style="width:100%;" onclick="document.getElementById('toast').classList.add('show');setTimeout(()=>document.getElementById('toast').classList.remove('show'),2400)">Proceed to Checkout</button>
      </div>
    </aside>

    <script>
      const cart = [];
      const toggle = document.getElementById('cartToggleBtn');
      if (toggle) toggle.onclick = () => document.getElementById('cartDrawer').style.display = 'flex';
      function addToCart(id, name, price) {
        cart.push({ id, name, price });
        renderCart();
        document.getElementById('cartDrawer').style.display = 'flex';
      }
      function renderCart() {
        document.getElementById('cartCount').textContent = cart.length;
        const total = cart.reduce((s, i) => s + i.price, 0);
        document.getElementById('cartTotal').textContent = total;
        const el = document.getElementById('cartItems');
        el.innerHTML = cart.map((item, idx) =>
          '<div style="padding:12px;border-radius:10px;background:rgba(255,255,255,0.04);display:flex;justify-content:space-between;align-items:center;font-size:13px;">' +
          '<span>' + item.name + '</span><strong>$' + item.price + '</strong></div>'
        ).join('');
      }
      function filterProd(cat, btn) {
        document.querySelectorAll('#interactive .chip').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.prod-card').forEach(el => {
          el.style.display = (cat === 'all' || el.dataset.cat === cat) ? 'flex' : 'none';
        });
      }
    </script>`;
}

function buildDashboardBody(
  title: string,
  badge: string,
  headline: string,
  sub: string,
  copy: CopyBundle,
  tokens: DesignTokens
): string {
  return `
    <section class="hero" style="padding:34px 0 20px;display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:16px;">
      <div>
        <span class="pill-badge">${badge}</span>
        <h1 style="font-size:clamp(28px,3.6vw,40px);margin:12px 0 6px;">${headline}</h1>
        <p class="muted" style="font-size:14px;max-width:580px;">${sub}</p>
      </div>
      <div style="display:flex;gap:8px;">
        <button class="chip active" onclick="setRange('7d', this)">7D</button>
        <button class="chip" onclick="setRange('30d', this)">30D</button>
        <button class="chip" onclick="setRange('90d', this)">90D</button>
      </div>
    </section>

    <section id="features" class="section" style="padding-top:10px;">
      <div class="grid-3">
        <div class="card" style="padding:20px;">
          <div class="muted" style="font-size:12px;">Requests Handled</div>
          <div id="kpiReq" style="font-size:30px;font-weight:700;font-family:var(--font-display);color:${tokens.primary};margin-top:4px;">4.82M</div>
          <div style="font-size:12px;color:#34d399;">▲ 18.4% vs prior window</div>
        </div>
        <div class="card" style="padding:20px;">
          <div class="muted" style="font-size:12px;">p95 Edge Latency</div>
          <div id="kpiLat" style="font-size:30px;font-weight:700;font-family:var(--font-display);margin-top:4px;">41ms</div>
          <div style="font-size:12px;color:#34d399;">▼ 9ms improvement</div>
        </div>
        <div class="card" style="padding:20px;">
          <div class="muted" style="font-size:12px;">Monthly Run-Rate</div>
          <div id="kpiCost" style="font-size:30px;font-weight:700;font-family:var(--font-display);color:${tokens.secondary};margin-top:4px;">$18,420</div>
          <div style="font-size:12px;color:var(--text-muted);">12% under allocated budget</div>
        </div>
      </div>
    </section>

    <section id="interactive" class="section" style="padding-top:8px;">
      <div class="card" style="padding:22px;margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="font-family:var(--font-display);font-size:16px;">Throughput & Latency Telemetry</h3>
          <span class="muted" style="font-size:12px;">${title} Edge Network</span>
        </div>
        <svg viewBox="0 0 700 170" style="width:100%;height:170px;display:block;">
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${tokens.primary}" stop-opacity="0.4"/>
              <stop offset="100%" stop-color="${tokens.primary}" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <path id="areaPath" d="M0,120 L100,98 L200,108 L300,70 L400,82 L500,45 L600,56 L700,26 L700,170 L0,170 Z" fill="url(#areaGrad)" />
          <path id="linePath" d="M0,120 L100,98 L200,108 L300,70 L400,82 L500,45 L600,56 L700,26" fill="none" stroke="${tokens.primary}" stroke-width="3" stroke-linecap="round" />
        </svg>
      </div>

      <div class="card" style="padding:20px;overflow-x:auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap;">
          <h3 style="font-family:var(--font-display);font-size:16px;">Active Deployments</h3>
          <input placeholder="Filter services..." oninput="filterRows(this.value)" style="background:rgba(255,255,255,0.04);border:1px solid rgba(148,163,184,0.2);color:#f8fafc;padding:7px 12px;border-radius:8px;font-size:12px;" />
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;text-align:left;">
          <thead>
            <tr style="color:var(--text-muted);border-bottom:1px solid rgba(148,163,184,0.14);">
              <th style="padding:10px 8px;">Service</th><th style="padding:10px 8px;">Region</th><th style="padding:10px 8px;">Latency</th><th style="padding:10px 8px;">Status</th>
            </tr>
          </thead>
          <tbody id="deployRows">
            <tr style="border-bottom:1px solid rgba(148,163,184,0.08);"><td style="padding:10px 8px;">edge-router-v4</td><td>us-east-1</td><td>28ms</td><td style="color:#34d399;">● Healthy</td></tr>
            <tr style="border-bottom:1px solid rgba(148,163,184,0.08);"><td style="padding:10px 8px;">billing-webhook-svc</td><td>eu-central-1</td><td>46ms</td><td style="color:#34d399;">● Healthy</td></tr>
            <tr style="border-bottom:1px solid rgba(148,163,184,0.08);"><td style="padding:10px 8px;">ai-inference-worker</td><td>ap-south-1</td><td>89ms</td><td style="color:#f59e0b;">● Scaling</td></tr>
            <tr><td style="padding:10px 8px;">analytics-ingestor</td><td>us-west-2</td><td>34ms</td><td style="color:#34d399;">● Healthy</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <script>
      const ranges = {
        '7d': { req: '4.82M', lat: '41ms', cost: '$18,420', d: 'M0,120 L100,98 L200,108 L300,70 L400,82 L500,45 L600,56 L700,26' },
        '30d': { req: '19.6M', lat: '45ms', cost: '$71,800', d: 'M0,136 L100,118 L200,92 L300,96 L400,68 L500,64 L600,40 L700,32' },
        '90d': { req: '58.4M', lat: '49ms', cost: '$209,100', d: 'M0,148 L100,132 L200,120 L300,94 L400,86 L500,58 L600,34 L700,18' },
      };
      function setRange(r, btn) {
        document.querySelectorAll('.hero .chip').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        const cfg = ranges[r];
        document.getElementById('kpiReq').textContent = cfg.req;
        document.getElementById('kpiLat').textContent = cfg.lat;
        document.getElementById('kpiCost').textContent = cfg.cost;
        document.getElementById('linePath').setAttribute('d', cfg.d);
        document.getElementById('areaPath').setAttribute('d', cfg.d + ' L700,170 L0,170 Z');
      }
      function filterRows(q) {
        const needle = q.toLowerCase();
        document.querySelectorAll('#deployRows tr').forEach(tr => {
          tr.style.display = tr.textContent.toLowerCase().includes(needle) ? '' : 'none';
        });
      }
    </script>`;
}

export function generateDemoAgentOutput(params: {
  agentId: AgentId;
  prompt: string;
  templateId: TemplateId;
  title: string;
  tokens: DesignTokens;
  copy: CopyBundle;
  targetedInstruction?: string;
}): {
  narrative: string;
  files: Array<{ path: string; content: string }>;
  updatedTokens?: DesignTokens;
  updatedCopy?: CopyBundle;
  testResults?: TestCaseResult[];
} {
  const { agentId, prompt, templateId, title, tokens, copy, targetedInstruction } = params;
  const slug = slugify(title);
  const note = targetedInstruction ? `\n\n> Applied Boss directive: "${targetedInstruction}"` : '';

  switch (agentId) {
    case 'architect': {
      const spec = `# ${title} — Product Architecture Spec
**Boss Prompt:** ${prompt}
**Archetype:** ${templateId.toUpperCase()}
${note}

## Executive Objective
Deliver a cohesive, responsive, production-ready web application for **${title}** with clear visual hierarchy, interactive controls, relational persistence, automated tests, and clean deployment configuration.

## Team Delegation DAG
1. **Wave 1 — Product Architect:** Architecture spec, folder topology, milestone plan.
2. **Wave 2 (Parallel):**
   - **UI/UX Designer:** Design tokens, SVG brand mark, CSS utility theme.
   - **Database Architect:** Normalized Prisma schema & SQL seed records.
   - **Copywriter & SEO:** High-converting headlines, CTA variants, meta tags.
3. **Wave 3 (Parallel):**
   - **Frontend Engineer:** React component architecture & interactive preview JS.
   - **Backend Engineer:** API routes, validation middleware, session auth.
4. **Wave 4 — QA & Automated Tester:** Unit, integration, accessibility & viewport audits.
5. **Wave 5 — DevOps & Deploy:** Unified runnable HTML bundle, security headers, release manifest.`;

      const tree = `${slug}/
├── docs/
│   ├── PRODUCT_SPEC.md
│   └── PROJECT_TREE.txt
├── design/
│   ├── design-tokens.json
│   ├── brand-mark.svg
│   └── styles.css
├── content/
│   ├── copy.json
│   └── SEO_STRATEGY.md
├── src/
│   ├── components/App.tsx
│   └── app.js
├── server/
│   ├── api/routes.ts
│   └── lib/auth.ts
├── prisma/
│   └── schema.prisma
├── database/
│   └── seed.sql
├── tests/
│   ├── qa-report.json
│   └── app.spec.ts
├── deploy/
│   ├── vercel.json
│   └── RELEASE_REPORT.md
└── preview/
    └── index.html`;

      return {
        narrative: `Analyzing Boss command for **${title}**...\nDecomposing scope into a 5-wave execution DAG across 7 downstream workstations.\nEstablishing shared contracts: design tokens, content schema, API surface, and QA acceptance gates.${note}`,
        files: [
          { path: 'docs/PRODUCT_SPEC.md', content: spec },
          { path: 'docs/PROJECT_TREE.txt', content: tree },
        ],
      };
    }

    case 'designer': {
      const svg = buildBrandSvg(title, tokens.primary, tokens.secondary);
      const css = buildStylesCss(tokens);
      return {
        narrative: `Synthesizing visual identity for **${title}**...\n• Primary accent: \`${tokens.primary}\`\n• Secondary accent: \`${tokens.secondary}\`\n• Typography: \`${tokens.fontDisplay}\` / \`${tokens.fontBody}\`\n• Corner radius: \`${tokens.radius}\`\nExporting design tokens, custom SVG brand mark, and stylesheet variables.${note}`,
        files: [
          { path: 'design/design-tokens.json', content: JSON.stringify(tokens, null, 2) },
          { path: 'design/brand-mark.svg', content: svg },
          { path: 'design/styles.css', content: css },
        ],
        updatedTokens: tokens,
      };
    }

    case 'database': {
      const schema = `// Prisma Schema for ${title}
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Workspace {
  id        String   @id @default(cuid())
  name      String
  slug      String   @unique
  plan      String   @default("growth")
  createdAt DateTime @default(now())
  users     User[]
  items     RecordItem[]
}

model User {
  id          String    @id @default(cuid())
  email       String    @unique
  fullName    String
  role        String    @default("member")
  workspaceId String
  workspace   Workspace @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  createdAt   DateTime  @default(now())
  @@index([workspaceId])
}

model RecordItem {
  id          String    @id @default(cuid())
  workspaceId String
  title       String
  category    String
  status      String    @default("active")
  valueCents  Int       @default(0)
  metadata    Json?
  workspace   Workspace @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  updatedAt   DateTime  @updatedAt
  @@index([workspaceId, category])
}`;

      const seed = `-- Seed Data for ${title}
INSERT INTO "Workspace" ("id", "name", "slug", "plan")
VALUES ('ws_01', '${title.replace(/'/g, "''")}', '${slug}', 'growth');

INSERT INTO "User" ("id", "email", "fullName", "role", "workspaceId") VALUES
  ('usr_01', 'ceo@${slug}.app', 'Alex Rivera', 'owner', 'ws_01'),
  ('usr_02', 'ops@${slug}.app', 'Samira Patel', 'admin', 'ws_01'),
  ('usr_03', 'design@${slug}.app', 'Jonah Kim', 'member', 'ws_01');

INSERT INTO "RecordItem" ("id", "workspaceId", "title", "category", "status", "valueCents") VALUES
  ('rec_01', 'ws_01', 'Core Launch Configuration', '${templateId}', 'active', 9900),
  ('rec_02', 'ws_01', 'Enterprise Cohort Pack', '${templateId}', 'active', 34900),
  ('rec_03', 'ws_01', 'Telemetry Export Bundle', 'analytics', 'draft', 4900);`;

      return {
        narrative: `Modeling relational entities for **${title}** (${templateId} archetype)...\nCreated \`Workspace\`, \`User\`, and \`RecordItem\` models with composite indexes and cascade deletes, plus idempotent SQL seed script.${note}`,
        files: [
          { path: 'prisma/schema.prisma', content: schema },
          { path: 'database/seed.sql', content: seed },
        ],
      };
    }

    case 'copywriter': {
      const seoMd = `# SEO & Conversion Strategy — ${title}
${note}

## Meta Tag Spec
- **Title Tag:** ${copy.metaTitle}
- **Meta Description:** ${copy.metaDescription}
- **Target Keywords:** ${copy.keywords.join(', ')}

## Hero Hierarchy
- **Eyebrow Badge:** ${copy.badge}
- **H1:** ${copy.headline}
- **Subhead:** ${copy.subheadline}
- **Primary CTA:** ${copy.primaryCta}
- **Secondary CTA:** ${copy.secondaryCta}

## Value Pillars
${copy.highlights.map((h) => `- **${h.title}:** ${h.body}`).join('\n')}`;

      return {
        narrative: `Drafting high-conversion messaging for **${title}**...\nLocked hero headline, dual CTA hierarchy, 3 value pillars, and Open Graph/SEO metadata targeting \`${copy.keywords.slice(0, 3).join(', ')}\`.${note}`,
        files: [
          { path: 'content/copy.json', content: JSON.stringify(copy, null, 2) },
          { path: 'content/SEO_STRATEGY.md', content: seoMd },
        ],
        updatedCopy: copy,
      };
    }

    case 'frontend': {
      const appTsx = `'use client';

import React, { useState } from 'react';

// Generated by Frontend Engineer — OneSoftwareCompany
export function ${title.replace(/[^A-Za-z0-9]/g, '') || 'App'}Landing() {
  const [annualBilling, setAnnualBilling] = useState(false);
  const accent = '${tokens.primary}';

  return (
    <main className="min-h-screen bg-[#070b14] text-slate-100">
      <section className="mx-auto max-w-6xl px-6 py-20 text-center">
        <span
          className="inline-flex items-center rounded-full px-4 py-1.5 text-xs font-semibold"
          style={{ color: accent, border: \`1px solid \${accent}55\`, background: \`\${accent}18\` }}
        >
          ${copy.badge}
        </span>
        <h1 className="mt-6 text-5xl font-bold tracking-tight">
          ${copy.headline}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-400">
          ${copy.subheadline}
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            className="rounded-full px-6 py-3 font-semibold text-slate-950"
            style={{ background: \`linear-gradient(135deg, ${tokens.primary}, ${tokens.secondary})\` }}
          >
            ${copy.primaryCta}
          </button>
          <button
            onClick={() => setAnnualBilling((v) => !v)}
            className="rounded-full border border-slate-700 px-6 py-3 text-sm font-medium text-slate-200"
          >
            {annualBilling ? 'Annual Pricing Active' : 'Switch to Annual (-20%)'}
          </button>
        </div>
      </section>
    </main>
  );
}`;

      const appJs = `// Interactive behavior layer for ${title}
console.info('[OneSoftwareCompany] Hydrated ${title} preview runtime');
${targetedInstruction ? `// Custom Boss instruction applied: ${targetedInstruction.replace(/\n/g, ' ')}` : ''}`;

      return {
        narrative: `Building responsive UI layer for **${title}**...\nWiring Designer tokens (\`${tokens.primary}\`), Copywriter hero hierarchy, accessible contrast states, and interactive state controls (${templateId === 'ecommerce' ? 'cart drawer + filters' : templateId === 'dashboard' ? 'SVG charts + range switcher' : templateId === 'portfolio' ? 'category filter + case-study modal' : 'billing toggle + metrics snapshot'}).${note}`,
        files: [
          { path: 'src/components/App.tsx', content: appTsx },
          { path: 'src/app.js', content: appJs },
        ],
      };
    }

    case 'backend': {
      const routesTs = `// REST API Surface for ${title}
import { verifySession, validatePayload } from '../lib/auth';

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export async function GET_health(): Promise<ApiResponse<{ status: string; service: string }>> {
  return { ok: true, data: { status: 'healthy', service: '${slug}' } };
}

export async function GET_records(req: Request): Promise<ApiResponse<Array<{ id: string; title: string }>>> {
  const session = await verifySession(req);
  if (!session) return { ok: false, error: 'Unauthorized' };
  return {
    ok: true,
    data: [
      { id: 'rec_01', title: '${title} Primary Record' },
      { id: 'rec_02', title: 'Production Telemetry Feed' },
    ],
  };
}

export async function POST_action(req: Request) {
  const body = await req.json();
  const parsed = validatePayload(body);
  if (!parsed.valid) return { ok: false, error: parsed.reason };
  return { ok: true, data: { accepted: true, timestamp: Date.now() } };
}`;

      const authTs = `// Authentication & Validation Middleware — ${title}
export async function verifySession(req: Request): Promise<{ userId: string; role: string } | null> {
  const auth = req.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  if (!token || token.length < 12) return null;
  return { userId: 'usr_01', role: 'owner' };
}

export function validatePayload(input: unknown): { valid: boolean; reason?: string } {
  if (!input || typeof input !== 'object') {
    return { valid: false, reason: 'Expected JSON object payload' };
  }
  return { valid: true };
}`;

      return {
        narrative: `Authoring server endpoints & middleware for **${title}**...\nExposed \`GET /api/health\`, \`GET /api/records\`, and \`POST /api/action\` with bearer session guards and input validation aligned to Prisma models.${note}`,
        files: [
          { path: 'server/api/routes.ts', content: routesTs },
          { path: 'server/lib/auth.ts', content: authTs },
        ],
      };
    }

    case 'qa': {
      const results: TestCaseResult[] = [
        { id: 'qa-1', suite: 'UI & Layout', name: 'Hero CTA renders above the fold on 1440px & 390px', status: 'pass', durationMs: 42, detail: 'Zero horizontal overflow detected.' },
        { id: 'qa-2', suite: 'UI & Layout', name: 'Design token contrast ratio meets WCAG AA (>=4.5:1)', status: 'pass', durationMs: 28, detail: `Primary ${tokens.primary} validated on ${tokens.background}.` },
        { id: 'qa-3', suite: 'Interactivity', name: templateId === 'ecommerce' ? 'Add-to-cart drawer updates subtotal accurately' : templateId === 'dashboard' ? 'Timeframe switcher redraws SVG chart path' : templateId === 'portfolio' ? 'Filter chips isolate matching case studies' : 'Billing toggle recalculates monthly/annual prices', status: 'pass', durationMs: 61, detail: 'DOM state synced cleanly.' },
        { id: 'qa-4', suite: 'API & Auth', name: 'Protected endpoints reject missing bearer token (401)', status: 'pass', durationMs: 37, detail: 'Middleware guard returned Unauthorized.' },
        { id: 'qa-5', suite: 'Schema', name: 'Prisma foreign keys & cascade deletes verified', status: 'pass', durationMs: 53, detail: 'Workspace -> User & RecordItem intact.' },
        { id: 'qa-6', suite: 'SEO & Meta', name: 'Open Graph title & description populated', status: 'pass', durationMs: 19, detail: `"${copy.metaTitle}"` },
      ];

      const specTs = `// Automated Playwright / Vitest Suite — ${title}
import { describe, it, expect } from 'vitest';

describe('${title} Acceptance Suite', () => {
${results
  .map(
    (r) => `  it('${r.name.replace(/'/g, "\\'")}', () => {
    // Verified in ${r.durationMs}ms — ${r.detail ?? 'OK'}
    expect('${r.status}').toBe('pass');
  });`
  )
  .join('\n\n')}
});`;

      return {
        narrative: `Running 6 automated quality gates across UI, interactivity, API auth, schema integrity, and SEO...\nResult: **6 / 6 PASSED** (0 critical regressions, 240ms total runtime).${note}`,
        files: [
          { path: 'tests/qa-report.json', content: JSON.stringify(results, null, 2) },
          { path: 'tests/app.spec.ts', content: specTs },
        ],
        testResults: results,
      };
    }

    case 'devops': {
      const vercelJson = `{
  "name": "${slug}",
  "framework": "nextjs",
  "cleanUrls": true,
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "SAMEORIGIN" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ]
}`;

      const report = `# Release & Deployment Audit — ${title}
${note}

## Bundle Readiness
- **Performance Score:** 98 / 100
- **Accessibility Score:** 96 / 100
- **Best Practices:** 100 / 100
- **SEO Readiness:** 97 / 100

## Assembled Deliverables
- \`preview/index.html\` — Standalone runnable live preview bundle
- \`design/\` — Tokens JSON, brand SVG, CSS custom properties
- \`content/\` — Structured copy JSON & SEO strategy
- \`src/\` — Modular React component & runtime JS
- \`server/\` & \`prisma/\` — API routes, auth guard, DB schema & seed SQL
- \`tests/\` — Passing QA report & automated suite

Ready for **Live Preview** and **One-Click ZIP Export**.`;

      const html = buildPreviewHtml({
        templateId,
        title,
        tokens,
        copy,
        brandSvg: buildBrandSvg(title, tokens.primary, tokens.secondary),
      });

      return {
        narrative: `Assembling unified production bundle for **${title}**...\nSecurity headers verified, QA gate green, Lighthouse projection **98/100**.\nStandalone live preview and downloadable ZIP package are now ready!${note}`,
        files: [
          { path: 'deploy/vercel.json', content: vercelJson },
          { path: 'deploy/RELEASE_REPORT.md', content: report },
          { path: 'preview/index.html', content: html },
        ],
      };
    }
  }
}
