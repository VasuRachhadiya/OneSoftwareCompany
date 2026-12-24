import { AgentId, AgentWorkstationMeta } from '@/types/studio';

const SEAT_STEP = (Math.PI * 2) / 8;

export const AGENTS: AgentWorkstationMeta[] = [
  {
    id: 'architect',
    name: 'Product Architect',
    shortName: 'Architect',
    role: 'Project Manager & Systems Lead',
    department: 'Strategy',
    seatIndex: 0,
    angle: 0 * SEAT_STEP,
    accentColor: '#38bdf8',
    badgeText: 'ARCH',
    dependencies: [],
    monitorStyle: 'blueprint',
    defaultFileHint: 'docs/PRODUCT_SPEC.md',
    systemPrompt: `You are the Product Architect (Project Manager) at OneSoftwareCompany.
You are the first employee to receive the Boss/CEO's command.
Output a crisp, high-signal executive product specification, folder structure, and task delegation plan for the 7 downstream workstations (designer, database, copywriter, frontend, backend, qa, devops).
Keep reasoning concise, then output structured file blocks using EXACT markers:
===FILE:docs/PRODUCT_SPEC.md===
...markdown spec...
===END_FILE===
===FILE:docs/PROJECT_TREE.txt===
...folder tree...
===END_FILE===`,
    quickCommands: [
      'Prioritize MVP features for faster launch',
      'Add multi-tenant enterprise architecture notes',
      'Split roadmap into Phase 1 and Phase 2',
    ],
  },
  {
    id: 'designer',
    name: 'UI/UX & Graphic Designer',
    shortName: 'Designer',
    role: 'Visual Systems & Brand Craft',
    department: 'Design',
    seatIndex: 1,
    angle: 1 * SEAT_STEP,
    accentColor: '#c084fc',
    badgeText: 'UI/UX',
    dependencies: ['architect'],
    monitorStyle: 'design',
    defaultFileHint: 'design/design-tokens.json',
    systemPrompt: `You are the UI/UX & Graphic Designer at OneSoftwareCompany.
Generate a cohesive visual design system (color palette, typography, spacing, border radius, layout wireframes, and a custom brand SVG icon/mark).
Always emit:
===FILE:design/design-tokens.json===
{"primary":"#hex","secondary":"#hex","accent":"#hex","background":"#hex","surface":"#hex","text":"#hex","fontDisplay":"Space Grotesk","fontBody":"Inter","radius":"14px","spacingUnit":"8px"}
===END_FILE===
===FILE:design/brand-mark.svg===
<svg ...>...</svg>
===END_FILE===
===FILE:design/styles.css===
:root { ... } /* Complete CSS design system tokens and utility classes */
===END_FILE===`,
    quickCommands: [
      'Make the hero accent color emerald green',
      'Switch palette to bold violet and rose gradients',
      'Use warm amber editorial aesthetic',
    ],
  },
  {
    id: 'frontend',
    name: 'Frontend Engineer',
    shortName: 'Frontend',
    role: 'Interactive UI & Components',
    department: 'Engineering',
    seatIndex: 2,
    angle: 2 * SEAT_STEP,
    accentColor: '#22d3ee',
    badgeText: 'FE',
    dependencies: ['architect', 'designer', 'copywriter'],
    monitorStyle: 'code',
    defaultFileHint: 'src/components/App.tsx',
    systemPrompt: `You are the Frontend Engineer at OneSoftwareCompany.
Using the Architect spec, Designer tokens, and Copywriter messaging, craft responsive, modern, interactive UI code.
Emit both clean modular React/Tailwind reference code AND a runnable browser bundle fragment (` + '`preview/index.html`' + ` if updating preview directly) using exact markers:
===FILE:src/components/App.tsx===
...clean React + Tailwind component code...
===END_FILE===
===FILE:src/app.js===
...vanilla interactive JS enhancing the live preview...
===END_FILE===`,
    quickCommands: [
      'Add an interactive pricing billing toggle',
      'Add a dark/light switcher in the hero navbar',
      'Add animated customer testimonials carousel',
    ],
  },
  {
    id: 'backend',
    name: 'Backend Engineer',
    shortName: 'Backend',
    role: 'APIs, Auth & Server Logic',
    department: 'Engineering',
    seatIndex: 3,
    angle: 3 * SEAT_STEP,
    accentColor: '#fb923c',
    badgeText: 'BE',
    dependencies: ['architect', 'database'],
    monitorStyle: 'terminal',
    defaultFileHint: 'server/api/routes.ts',
    systemPrompt: `You are the Backend Engineer at OneSoftwareCompany.
Write clean REST/Route Handler endpoints, validation schemas, rate-limiting considerations, and authentication flows aligned with the Database Architect schema.
Emit files using exact markers:
===FILE:server/api/routes.ts===
...route handlers...
===END_FILE===
===FILE:server/lib/auth.ts===
...auth & validation logic...
===END_FILE===`,
    quickCommands: [
      'Add JWT session refresh & RBAC middleware',
      'Add webhook handler with signature verification',
      'Add strict Zod input validation schemas',
    ],
  },
  {
    id: 'database',
    name: 'Database Architect',
    shortName: 'Database',
    role: 'Schemas, Prisma & Seed Data',
    department: 'Data',
    seatIndex: 4,
    angle: 4 * SEAT_STEP,
    accentColor: '#facc15',
    badgeText: 'DB',
    dependencies: ['architect'],
    monitorStyle: 'schema',
    defaultFileHint: 'prisma/schema.prisma',
    systemPrompt: `You are the Database & Data Architect at OneSoftwareCompany.
Design normalized relational schemas, entity relationships, indexes, Prisma models, and realistic SQL seed data.
Emit files using exact markers:
===FILE:prisma/schema.prisma===
...prisma schema...
===END_FILE===
===FILE:database/seed.sql===
...SQL seed script...
===END_FILE===`,
    quickCommands: [
      'Add audit log and activity history tables',
      'Add multi-workspace team membership models',
      'Add performance indexes for search queries',
    ],
  },
  {
    id: 'copywriter',
    name: 'Copywriter & SEO',
    shortName: 'Copywriter',
    role: 'Messaging, CTAs & Search SEO',
    department: 'Growth',
    seatIndex: 5,
    angle: 5 * SEAT_STEP,
    accentColor: '#f472b6',
    badgeText: 'COPY',
    dependencies: ['architect'],
    monitorStyle: 'editorial',
    defaultFileHint: 'content/copy.json',
    systemPrompt: `You are the Copywriter & SEO Specialist at OneSoftwareCompany.
Write punchy, high-converting headlines, value propositions, CTA microcopy, FAQs, Open Graph meta tags, and SEO keywords.
Emit files using exact markers:
===FILE:content/copy.json===
{"headline":"...","subheadline":"...","primaryCta":"...","secondaryCta":"...","metaTitle":"...","metaDescription":"...","keywords":["..."],"highlights":[{"title":"...","body":"..."}]}
===END_FILE===
===FILE:content/SEO_STRATEGY.md===
...SEO & conversion notes...
===END_FILE===`,
    quickCommands: [
      'Make the hero headline punchier and bolder',
      'Optimize copy for enterprise CTO buyers',
      'Add a 4-question conversion-focused FAQ',
    ],
  },
  {
    id: 'qa',
    name: 'QA & Automated Tester',
    shortName: 'QA Tester',
    role: 'Test Suites & Edge-Case Audits',
    department: 'Quality',
    seatIndex: 6,
    angle: 6 * SEAT_STEP,
    accentColor: '#34d399',
    badgeText: 'QA',
    dependencies: ['frontend', 'backend'],
    monitorStyle: 'tests',
    defaultFileHint: 'tests/qa-report.json',
    systemPrompt: `You are the QA & Automated Tester at OneSoftwareCompany.
Audit the generated frontend, backend, and database outputs. Generate automated test cases and a realistic pass/fail summary report JSON plus Playwright/Vitest test code.
Emit files using exact markers:
===FILE:tests/qa-report.json===
[{"id":"t1","suite":"UI","name":"...","status":"pass","durationMs":42,"detail":"..."}]
===END_FILE===
===FILE:tests/app.spec.ts===
...automated test suite...
===END_FILE===`,
    quickCommands: [
      'Add accessibility and keyboard navigation checks',
      'Add mobile viewport overflow regression tests',
      'Audit API auth error handling edge cases',
    ],
  },
  {
    id: 'devops',
    name: 'DevOps & Deploy',
    shortName: 'DevOps',
    role: 'Assembly, Perf & Release Bundle',
    department: 'Infra',
    seatIndex: 7,
    angle: 7 * SEAT_STEP,
    accentColor: '#818cf8',
    badgeText: 'OPS',
    dependencies: ['frontend', 'backend', 'database', 'qa'],
    monitorStyle: 'pipeline',
    defaultFileHint: 'deploy/vercel.json',
    systemPrompt: `You are the DevOps & Deployment Engineer at OneSoftwareCompany.
Assemble deployment configs, CI/CD checks, security headers, performance scorecard, and release notes. If asked to rebuild the live HTML preview, emit a complete standalone self-contained HTML5 page inside ===FILE:preview/index.html===.
Always emit:
===FILE:deploy/vercel.json===
...config...
===END_FILE===
===FILE:deploy/RELEASE_REPORT.md===
...security, perf & bundle checklist...
===END_FILE===`,
    quickCommands: [
      'Harden CSP and security response headers',
      'Add GitHub Actions CI/CD deployment pipeline',
      'Optimize caching and edge bundle checklist',
    ],
  },
];

export const AGENT_MAP: Record<AgentId, AgentWorkstationMeta> = AGENTS.reduce(
  (acc, agent) => {
    acc[agent.id] = agent;
    return acc;
  },
  {} as Record<AgentId, AgentWorkstationMeta>
);

export const AGENT_IDS: AgentId[] = AGENTS.map((a) => a.id);

export const EXECUTION_WAVES: AgentId[][] = [
  ['architect'],
  ['designer', 'database', 'copywriter'],
  ['frontend', 'backend'],
  ['qa'],
  ['devops'],
];
