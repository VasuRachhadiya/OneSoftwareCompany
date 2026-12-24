'use client';

import React from 'react';
import {
  CheckCircle2,
  Clock,
  Database,
  ExternalLink,
  FolderTree,
  Globe,
  Lock,
  Palette,
  Play,
  ShieldCheck,
  Sparkles,
  Terminal,
  XCircle,
} from 'lucide-react';
import { AGENTS, AGENT_MAP } from '@/lib/agents';
import { runTargetedAgentCommand } from '@/lib/orchestrator';
import { useStudioStore } from '@/store/useStudioStore';
import { AgentId, STATUS_COLORS, STATUS_LABELS } from '@/types/studio';

interface SpecializedViewsProps {
  agentId: AgentId;
}

export function SpecializedViews({ agentId }: SpecializedViewsProps) {
  const agents = useStudioStore((s) => s.agents);
  const files = useStudioStore((s) => s.files);
  const designTokens = useStudioStore((s) => s.designTokens);
  const copyBundle = useStudioStore((s) => s.copyBundle);
  const testResults = useStudioStore((s) => s.testResults);
  const projectTitle = useStudioStore((s) => s.projectTitle);
  const setDesignTokens = useStudioStore((s) => s.setDesignTokens);
  const setCopyBundle = useStudioStore((s) => s.setCopyBundle);
  const upsertFile = useStudioStore((s) => s.upsertFile);
  const setPreviewModalOpen = useStudioStore((s) => s.setPreviewModalOpen);
  const focusAgent = useStudioStore((s) => s.focusAgent);

  if (agentId === 'architect') {
    const specFile = files['docs/PRODUCT_SPEC.md']?.content;
    const treeFile = files['docs/PROJECT_TREE.txt']?.content;
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-700/50 bg-slate-900/65 p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-400">
            <Sparkles className="h-3.5 w-3.5" />
            Delegation Status Board
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {AGENTS.filter((a) => a.id !== 'architect').map((a) => {
              const st = agents[a.id];
              return (
                <button
                  key={a.id}
                  onClick={() => focusAgent(a.id)}
                  className="flex items-center justify-between rounded-lg border border-slate-700/50 bg-slate-950/60 p-2.5 text-left transition hover:border-sky-500/40"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-slate-100">{a.shortName}</div>
                    <div className="truncate text-[10px] text-slate-400">{st.outputFiles.length} files</div>
                  </div>
                  <span
                    className="rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold"
                    style={{
                      color: STATUS_COLORS[st.status],
                      background: `${STATUS_COLORS[st.status]}22`,
                    }}
                  >
                    {STATUS_LABELS[st.status]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-700/50 bg-slate-900/65 p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-400">
            <FolderTree className="h-3.5 w-3.5" />
            Generated Project Topology
          </div>
          <pre className="max-h-[260px] overflow-auto rounded-lg bg-[#070b14] p-3 font-mono text-xs leading-5 text-slate-300">
            {treeFile || 'Issue a command to generate the project folder topology.'}
          </pre>
        </div>

        {specFile && (
          <div className="rounded-xl border border-slate-700/50 bg-slate-900/65 p-4 lg:col-span-2">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Executive Architecture Brief
            </div>
            <pre className="max-h-[220px] overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-300">
              {specFile}
            </pre>
          </div>
        )}
      </div>
    );
  }

  if (agentId === 'designer') {
    const svgCode = files['design/brand-mark.svg']?.content;
    const updateToken = (key: keyof typeof designTokens, value: string) => {
      const next = { ...designTokens, [key]: value };
      setDesignTokens({ [key]: value });
      upsertFile(
        {
          path: 'design/design-tokens.json',
          content: JSON.stringify(next, null, 2),
          agentId: 'designer',
        },
        true
      );
    };

    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-700/50 bg-slate-900/65 p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-400">
            <Palette className="h-3.5 w-3.5" />
            Live Design Tokens (Instant Preview Sync)
          </div>
          <div className="grid grid-cols-2 gap-3">
            {(['primary', 'secondary', 'accent', 'background'] as const).map((key) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-700/60 bg-slate-950/70 p-2.5"
              >
                <input
                  type="color"
                  value={designTokens[key]}
                  onChange={(e) => updateToken(key, e.target.value)}
                  className="h-8 w-8 cursor-pointer rounded border-0 bg-transparent"
                />
                <div className="min-w-0">
                  <div className="text-[11px] font-medium capitalize text-slate-300">{key}</div>
                  <div className="font-mono text-[10px] text-slate-500">{designTokens[key]}</div>
                </div>
              </label>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { name: 'Emerald', p: '#10b981', s: '#06b6d4' },
              { name: 'Cyan', p: '#22d3ee', s: '#818cf8' },
              { name: 'Violet', p: '#8b5cf6', s: '#f472b6' },
              { name: 'Amber', p: '#f59e0b', s: '#fb923c' },
              { name: 'Rose', p: '#f43f5e', s: '#a855f7' },
            ].map((preset) => (
              <button
                key={preset.name}
                onClick={() => {
                  const next = {
                    ...designTokens,
                    primary: preset.p,
                    secondary: preset.s,
                    accent: preset.p,
                  };
                  setDesignTokens(next);
                  upsertFile(
                    {
                      path: 'design/design-tokens.json',
                      content: JSON.stringify(next, null, 2),
                      agentId: 'designer',
                    },
                    true
                  );
                }}
                className="flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-200 transition hover:border-purple-400"
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: preset.p }} />
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-700/50 bg-slate-900/65 p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-purple-400">
            Brand Mark & Typography
          </div>
          <div className="flex items-center gap-4">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-slate-700 bg-[#080d18] p-2">
              {svgCode ? (
                <img
                  src={`data:image/svg+xml;utf8,${encodeURIComponent(svgCode)}`}
                  alt="Generated Brand Mark"
                  className="h-20 w-20 object-contain"
                />
              ) : (
                <span
                  className="font-display text-3xl font-bold"
                  style={{ color: designTokens.primary }}
                >
                  {projectTitle.slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-white">Aa Bb Cc</div>
              <div className="mt-1 text-xs text-slate-400">
                Display: <span className="text-slate-200">{designTokens.fontDisplay}</span>
              </div>
              <div className="text-xs text-slate-400">
                Body: <span className="text-slate-200">{designTokens.fontBody}</span> · Radius:{' '}
                <span className="font-mono text-slate-200">{designTokens.radius}</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setPreviewModalOpen(true)}
            className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-purple-500/40 bg-purple-500/15 px-3 py-2 text-xs font-medium text-purple-200 transition hover:bg-purple-500/25"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Inspect Updated Design in Live Preview
          </button>
        </div>
      </div>
    );
  }

  if (agentId === 'copywriter') {
    const commitCopy = (patch: Partial<typeof copyBundle>) => {
      const next = { ...copyBundle, ...patch };
      setCopyBundle(patch);
      upsertFile(
        {
          path: 'content/copy.json',
          content: JSON.stringify(next, null, 2),
          agentId: 'copywriter',
        },
        false
      );
    };

    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-700/50 bg-slate-900/65 p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pink-400">
            <Globe className="h-3.5 w-3.5" />
            Google SERP Preview
          </div>
          <div className="rounded-xl border border-slate-700/60 bg-slate-950/90 p-4">
            <div className="text-[11px] text-emerald-400">
              https://{projectTitle.toLowerCase().replace(/[^a-z0-9]+/g, '')}.app
            </div>
            <div className="mt-1 text-base font-semibold text-sky-400">{copyBundle.metaTitle}</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {copyBundle.metaDescription}
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {copyBundle.keywords.map((kw) => (
              <span
                key={kw}
                className="rounded-full bg-pink-500/15 px-2.5 py-0.5 text-[11px] text-pink-300"
              >
                #{kw}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-700/50 bg-slate-900/65 p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-pink-400">
            Live Copy Editor (Instant Sync)
          </div>
          <label className="block">
            <span className="text-[11px] text-slate-400">Hero Headline</span>
            <input
              value={copyBundle.headline}
              onChange={(e) => commitCopy({ headline: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 outline-none focus:border-pink-400"
            />
          </label>
          <label className="block">
            <span className="text-[11px] text-slate-400">Primary CTA</span>
            <input
              value={copyBundle.primaryCta}
              onChange={(e) => commitCopy({ primaryCta: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 outline-none focus:border-pink-400"
            />
          </label>
        </div>
      </div>
    );
  }

  if (agentId === 'database') {
    const tables = [
      {
        name: 'Workspace',
        cols: ['id String PK', 'name String', 'slug String UNIQUE', 'plan String', 'createdAt DateTime'],
      },
      {
        name: 'User',
        cols: ['id String PK', 'email String UNIQUE', 'fullName String', 'role String', 'workspaceId FK'],
      },
      {
        name: 'RecordItem',
        cols: ['id String PK', 'workspaceId FK', 'title String', 'category String', 'valueCents Int'],
      },
    ];
    return (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {tables.map((t) => (
          <div
            key={t.name}
            className="overflow-hidden rounded-xl border border-yellow-500/30 bg-slate-900/75"
          >
            <div className="flex items-center gap-2 border-b border-yellow-500/20 bg-yellow-500/10 px-3 py-2">
              <Database className="h-3.5 w-3.5 text-yellow-400" />
              <span className="font-mono text-xs font-semibold text-yellow-200">{t.name}</span>
            </div>
            <ul className="divide-y divide-slate-800/80 p-2 font-mono text-[11px] text-slate-300">
              {t.cols.map((c) => (
                <li key={c} className="px-2 py-1.5">
                  {c}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  if (agentId === 'backend') {
    const routes = [
      { method: 'GET', path: '/api/health', auth: 'Public', desc: 'Service liveness & version check' },
      { method: 'GET', path: '/api/records', auth: 'Bearer JWT', desc: 'Workspace-scoped records listing' },
      { method: 'POST', path: '/api/action', auth: 'Validated JSON', desc: 'Mutate domain record with audit trail' },
    ];
    return (
      <div className="space-y-3 rounded-xl border border-slate-700/50 bg-slate-900/65 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-400">
          <Terminal className="h-3.5 w-3.5" />
          API Surface & Security Middleware
        </div>
        <div className="space-y-2">
          {routes.map((r) => (
            <div
              key={r.path}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/75 px-3 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={
                    r.method === 'GET'
                      ? 'rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300'
                      : 'rounded bg-orange-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-orange-300'
                  }
                >
                  {r.method}
                </span>
                <code className="font-mono text-xs text-slate-100">{r.path}</code>
                <span className="text-xs text-slate-400">{r.desc}</span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-2 py-0.5 text-[10px] text-slate-300">
                <Lock className="h-2.5 w-2.5 text-amber-400" />
                {r.auth}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (agentId === 'qa') {
    const passed = testResults.filter((t) => t.status === 'pass').length;
    const total = testResults.length;
    const pct = total > 0 ? Math.round((passed / total) * 100) : 0;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Automated Test Runner
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-white">
              {total > 0 ? `${passed} / ${total} Passing (${pct}%)` : 'Ready to run test suite'}
            </div>
          </div>
          <button
            onClick={() => runTargetedAgentCommand('qa', 'Re-run full automated QA suite and verify edge cases')}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-300"
          >
            <Play className="h-3.5 w-3.5" />
            Re-run Suite
          </button>
        </div>

        <div className="space-y-2">
          {testResults.map((t) => (
            <div
              key={t.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/75 p-3"
            >
              <div className="flex items-start gap-2.5">
                {t.status === 'pass' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : t.status === 'fail' ? (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                ) : (
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                )}
                <div>
                  <div className="text-xs font-semibold text-slate-100">{t.name}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {t.suite} {t.detail ? `· ${t.detail}` : ''}
                  </div>
                </div>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-slate-500">{t.durationMs}ms</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (agentId === 'devops') {
    const scores = [
      { label: 'Performance', value: 98, color: '#34d399' },
      { label: 'Accessibility', value: 96, color: '#38bdf8' },
      { label: 'Security', value: 100, color: '#818cf8' },
      { label: 'SEO Readiness', value: 97, color: '#f472b6' },
    ];
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {scores.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-slate-700/50 bg-slate-900/70 p-4 text-center"
            >
              <div className="font-display text-3xl font-bold" style={{ color: s.color }}>
                {s.value}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-500/35 bg-indigo-500/10 p-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-indigo-300" />
            <div>
              <div className="text-sm font-semibold text-white">Unified Release Bundle Assembled</div>
              <div className="text-xs text-indigo-200/80">
                {Object.keys(files).length} files ready across all 8 workstations.
              </div>
            </div>
          </div>
          <button
            onClick={() => setPreviewModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-400 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-indigo-300"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open Live Preview & Export
          </button>
        </div>
      </div>
    );
  }

  // Frontend default view
  const meta = AGENT_MAP[agentId];
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="rounded-xl border border-slate-700/50 bg-slate-900/70 p-4">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: meta.accentColor }}>
          Active Theme & Synced Brand Layer
        </div>
        <p className="text-xs text-slate-300">
          Rendering responsive layout wired directly to{' '}
          <code className="rounded bg-slate-800 px-1.5 py-0.5 text-cyan-300">
            {designTokens.primary}
          </code>{' '}
          and headline{' '}
          <span className="font-medium text-white">&ldquo;{copyBundle.headline}&rdquo;</span>.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => setPreviewModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live App
          </button>
        </div>
      </div>
      <div className="rounded-xl border border-slate-700/50 bg-slate-900/70 p-4">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Generated Component Artifacts
        </div>
        <ul className="space-y-1.5 font-mono text-xs text-slate-300">
          {agents.frontend.outputFiles.length > 0 ? (
            agents.frontend.outputFiles.map((f) => (
              <li key={f} className="rounded bg-slate-950/70 px-2.5 py-1.5">
                {f}
              </li>
            ))
          ) : (
            <li className="text-slate-500">Waiting for Frontend Engineer generation…</li>
          )}
        </ul>
      </div>
    </div>
  );
}
