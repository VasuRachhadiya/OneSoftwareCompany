'use client';

import { AGENT_IDS, AGENT_MAP, EXECUTION_WAVES } from '@/lib/agents';
import {
  buildProjectContextFromPrompt,
  CopyBundle,
  generateDemoAgentOutput,
  PROJECT_TEMPLATES,
} from '@/lib/templates';
import {
  detectColorIntent,
  parseArtifactBlocks,
  safeParseJson,
} from '@/lib/utils';
import { useStudioStore } from '@/store/useStudioStore';
import { AgentId, DesignTokens, TemplateId, TestCaseResult } from '@/types/studio';

let currentRunSeq = 0;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isCancelled(runId: number): boolean {
  return useStudioStore.getState().activeRunId !== runId || !useStudioStore.getState().isRunning;
}

function buildUpstreamContext(agentId: AgentId): string {
  const { files } = useStudioStore.getState();
  const deps = AGENT_MAP[agentId].dependencies;
  const snippets: string[] = [];

  for (const dep of deps) {
    const depFiles = Object.values(files).filter((f) => f.agentId === dep);
    for (const file of depFiles.slice(0, 2)) {
      const clipped = file.content.slice(0, 1400);
      snippets.push(`--- ${file.path} (from ${AGENT_MAP[dep].name}) ---\n${clipped}`);
    }
  }
  return snippets.join('\n\n').slice(0, 5200);
}

async function streamTextGradually(
  agentId: AgentId,
  fullText: string,
  runId: number,
  chunkSize = 18,
  delayMs = 20,
  startProgress = 12,
  endProgress = 88
): Promise<boolean> {
  const store = useStudioStore.getState();
  const total = fullText.length || 1;
  let pos = 0;

  while (pos < total) {
    if (isCancelled(runId)) return false;
    const next = Math.min(total, pos + chunkSize);
    store.appendAgentStream(agentId, fullText.slice(pos, next));
    const ratio = next / total;
    store.updateAgent(agentId, {
      progress: Math.round(startProgress + ratio * (endProgress - startProgress)),
    });
    pos = next;
    await sleep(delayMs);
  }
  return true;
}

async function executeGeminiAgent(params: {
  agentId: AgentId;
  prompt: string;
  targetedInstruction?: string;
  runId: number;
}): Promise<{ ok: boolean; error?: string }> {
  const store = useStudioStore.getState();
  const { agentId, prompt, targetedInstruction, runId } = params;
  const meta = AGENT_MAP[agentId];

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (store.geminiApiKey) {
    headers['x-gemini-api-key'] = store.geminiApiKey;
  }

  let response: Response;
  try {
    response = await fetch('/api/agent/stream', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        agentId,
        prompt,
        projectTitle: store.projectTitle,
        targetedInstruction,
        upstreamContext: buildUpstreamContext(agentId),
        model: store.modelName,
      }),
    });
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network request failed.' };
  }

  if (!response.ok || !response.body) {
    let errText = `HTTP ${response.status}`;
    try {
      const json = (await response.json()) as { error?: string };
      if (json.error) errText = json.error;
    } catch {
      // ignore parse failure
    }
    return { ok: false, error: errText };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let accumulated = '';
  let approxPct = 15;

  try {
    while (true) {
      if (isCancelled(runId)) {
        await reader.cancel();
        return { ok: false, error: 'Cancelled' };
      }
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n\n');
      buffer = lines.pop() ?? '';

      for (const block of lines) {
        const line = block.trim();
        if (!line.startsWith('data:')) continue;
        const payloadStr = line.slice(5).trim();
        if (!payloadStr) continue;
        const payload = safeParseJson<{ chunk?: string; done?: boolean; error?: string }>(
          payloadStr,
          {}
        );

        if (payload.error) {
          return { ok: false, error: payload.error };
        }
        if (payload.chunk) {
          accumulated += payload.chunk;
          store.appendAgentStream(agentId, payload.chunk);
          approxPct = Math.min(92, 15 + Math.round((accumulated.length / 2400) * 77));
          store.updateAgent(agentId, { progress: approxPct });
        }
      }
    }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Stream interrupted.' };
  }

  // Extract structured files emitted by Gemini
  const parsedFiles = parseArtifactBlocks(accumulated);
  if (parsedFiles.length > 0) {
    for (const file of parsedFiles) {
      store.upsertFile({
        path: file.path,
        content: file.content,
        agentId,
      });
      if (file.path === 'preview/index.html' && file.content.includes('</html>')) {
        store.setPreferCustomPreviewHtml(true);
      }
    }
  } else if (accumulated.trim().length > 0) {
    // Fallback save raw output into agent's default hint path so user can inspect & edit
    store.upsertFile({
      path: meta.defaultFileHint,
      content: accumulated.trim(),
      agentId,
    });
  }

  // Ensure QA populates testResults even if Gemini returned slightly different JSON
  if (agentId === 'qa') {
    const qaFile = useStudioStore.getState().files['tests/qa-report.json'];
    if (qaFile) {
      const parsedTests = safeParseJson<TestCaseResult[]>(qaFile.content, []);
      if (Array.isArray(parsedTests) && parsedTests.length > 0) {
        store.setTestResults(parsedTests);
      }
    }
  }

  return { ok: true };
}

async function runSingleAgentDemo(params: {
  agentId: AgentId;
  prompt: string;
  targetedInstruction?: string;
  runId: number;
}): Promise<boolean> {
  const { agentId, prompt, targetedInstruction, runId } = params;
  const store = useStudioStore.getState();

  let tokens: DesignTokens = { ...store.designTokens };
  let copy: CopyBundle = { ...store.copyBundle };

  // Smart targeted command handling in Demo Mode!
  if (targetedInstruction) {
    const lower = targetedInstruction.toLowerCase();
    const colorHit = detectColorIntent(targetedInstruction);
    if (colorHit && (agentId === 'designer' || agentId === 'frontend')) {
      tokens = {
        ...tokens,
        primary: colorHit.primary,
        secondary: colorHit.secondary,
        accent: colorHit.primary,
      };
    }
    if (agentId === 'copywriter') {
      if (lower.includes('bold') || lower.includes('punch') || lower.includes('shorter')) {
        copy = {
          ...copy,
          headline: `${store.projectTitle}: Built to Outrun Everyone.`,
          primaryCta: 'Launch Now →',
        };
      } else if (lower.includes('enterprise') || lower.includes('cto')) {
        copy = {
          ...copy,
          badge: 'SOC2 Type II · Enterprise Ready',
          headline: `${store.projectTitle} for Mission-Critical Teams`,
          primaryCta: 'Request Architecture Review',
        };
      } else {
        const cleanDirective = targetedInstruction.replace(/^change\s+(the\s+)?headline\s+to\s+/i, '').replace(/["']/g, '').trim();
        if (cleanDirective.length >= 6 && cleanDirective.length <= 90) {
          copy = { ...copy, headline: cleanDirective };
        }
      }
    }
    if (agentId === 'designer' && lower.includes('radius') && lower.includes('sharp')) {
      tokens = { ...tokens, radius: '4px' };
    } else if (agentId === 'designer' && (lower.includes('rounded') || lower.includes('pill'))) {
      tokens = { ...tokens, radius: '22px' };
    }
  }

  const output = generateDemoAgentOutput({
    agentId,
    prompt,
    templateId: store.templateId,
    title: store.projectTitle,
    tokens,
    copy,
    targetedInstruction,
  });

  // Stream narrative text first
  const ok1 = await streamTextGradually(
    agentId,
    output.narrative + '\n\n',
    runId,
    22,
    22,
    8,
    54
  );
  if (!ok1) return false;

  // Then stream artifact file blocks and persist them to VFS
  for (let i = 0; i < output.files.length; i++) {
    const file = output.files[i];
    if (isCancelled(runId)) return false;

    const previewHeader = `===FILE:${file.path}===\n`;
    store.appendAgentStream(agentId, previewHeader);
    const sliceLen = Math.min(file.content.length, 620);
    const excerpt =
      file.content.slice(0, sliceLen) +
      (file.content.length > sliceLen ? '\n... (saved full artifact to VFS)\n' : '\n');
    const stepStart = 55 + Math.round((i / output.files.length) * 35);
    const stepEnd = 55 + Math.round(((i + 1) / output.files.length) * 35);

    const okFile = await streamTextGradually(
      agentId,
      excerpt + '===END_FILE===\n\n',
      runId,
      36,
      16,
      stepStart,
      stepEnd
    );
    if (!okFile) return false;

    store.upsertFile({
      path: file.path,
      content: file.content,
      agentId,
    });
  }

  if (output.updatedTokens) {
    store.setDesignTokens(output.updatedTokens);
  }
  if (output.updatedCopy) {
    store.setCopyBundle(output.updatedCopy);
  }
  if (output.testResults) {
    store.setTestResults(output.testResults);
  }
  if (agentId === 'devops') {
    store.setPreferCustomPreviewHtml(false);
  }

  return true;
}

export async function runFullTeamProject(
  prompt: string,
  explicitTemplate?: TemplateId
): Promise<void> {
  const trimmed = prompt.trim();
  if (!trimmed) return;

  const store = useStudioStore.getState();
  const runId = ++currentRunSeq;

  const ctx = buildProjectContextFromPrompt(trimmed, explicitTemplate);
  const useLiveGemini =
    !store.simulationMode && (Boolean(store.geminiApiKey) || store.serverKeyAvailable);

  store.resetForNewRun(trimmed, ctx.title, ctx.templateId, ctx.tokens, ctx.copy);
  store.setRunning(true, runId);

  store.addEvent({
    from: 'boss',
    to: 'all',
    label: `New command (${useLiveGemini ? 'Gemini Live' : 'Demo Mode'}): "${trimmed.slice(0, 72)}${trimmed.length > 72 ? '…' : ''}"`,
    type: 'command',
  });

  // Mark downstream agents as Waiting on Dependency right away
  for (const id of AGENT_IDS) {
    if (id === 'architect') {
      store.updateAgent(id, {
        status: 'working',
        progress: 6,
        startedAt: Date.now(),
        currentTask: 'Analyzing Boss command & planning architecture DAG',
        lastCommand: trimmed,
      });
    } else {
      const depNames = AGENT_MAP[id].dependencies.map((d) => AGENT_MAP[d].shortName).join(', ');
      store.updateAgent(id, {
        status: 'waiting',
        progress: 0,
        currentTask: `Waiting on ${depNames}`,
      });
    }
  }

  for (let waveIdx = 0; waveIdx < EXECUTION_WAVES.length; waveIdx++) {
    const wave = EXECUTION_WAVES[waveIdx];
    if (isCancelled(runId)) return;

    // Emit glowing data pulses from dependencies into each agent in this wave
    for (const targetId of wave) {
      const meta = AGENT_MAP[targetId];
      for (const depId of meta.dependencies) {
        if (waveIdx === 1 || depId === meta.dependencies[0] || depId === 'architect') {
          store.emitPulse(
            depId,
            targetId,
            AGENT_MAP[depId].accentColor,
            `${AGENT_MAP[depId].shortName} → ${meta.shortName}`,
            1500
          );
        }
      }
      if (waveIdx > 0) {
        store.addEvent({
          from: meta.dependencies[0] ?? 'architect',
          to: targetId,
          label: `Handed off specs & artifacts to ${meta.name}`,
          type: 'handoff',
        });
      }
      store.updateAgent(targetId, {
        status: 'working',
        progress: 8,
        startedAt: Date.now(),
        lastError: null,
        currentTask: getTaskLabel(targetId, ctx.title),
        lastCommand: trimmed,
      });
    }

    // Run agents inside the wave concurrently!
    const results = await Promise.all(
      wave.map(async (agentId) => {
        const meta = AGENT_MAP[agentId];
        if (useLiveGemini) {
          const liveRes = await executeGeminiAgent({ agentId, prompt: trimmed, runId });
          if (!liveRes.ok) {
            if (isCancelled(runId)) return false;
            store.updateAgent(agentId, {
              status: 'error',
              lastError: liveRes.error ?? 'Gemini API error',
              currentTask: 'API error — check Settings or switch to Demo Mode',
            });
            store.addEvent({
              from: agentId,
              to: 'all',
              label: `${meta.name} failed: ${liveRes.error ?? 'Unknown error'}`,
              type: 'error',
            });
            return false;
          }
        } else {
          const ok = await runSingleAgentDemo({ agentId, prompt: trimmed, runId });
          if (!ok) return false;
        }

        if (isCancelled(runId)) return false;
        store.updateAgent(agentId, {
          status: 'completed',
          progress: 100,
          completedAt: Date.now(),
          currentTask: `Delivered ${useStudioStore.getState().agents[agentId].outputFiles.length} artifact(s)`,
          metrics: {
            ...useStudioStore.getState().agents[agentId].metrics,
            iterations: useStudioStore.getState().agents[agentId].metrics.iterations + 1,
          },
        });
        store.addEvent({
          from: agentId,
          to: 'all',
          label: `${meta.name} completed deliverables`,
          type: 'complete',
        });
        return true;
      })
    );

    if (isCancelled(runId)) return;

    // Emit pulses fanning out from Architect after wave 0
    if (waveIdx === 0 && results[0]) {
      for (const nextId of EXECUTION_WAVES[1]) {
        store.emitPulse('architect', nextId, '#38bdf8', 'Delegation blueprint', 1300);
      }
    }

    if (useLiveGemini && results.every((r) => !r)) {
      store.setRunning(false);
      return;
    }

    await sleep(180);
  }

  if (!isCancelled(runId)) {
    store.setRunning(false);
    store.setHasGeneratedProject(true);
    store.addEvent({
      from: 'devops',
      to: 'all',
      label: `${ctx.title} assembled and ready for Live Preview & ZIP export!`,
      type: 'complete',
    });
  }
}

export async function runTargetedAgentCommand(
  agentId: AgentId,
  instruction: string
): Promise<void> {
  const trimmed = instruction.trim();
  if (!trimmed) return;

  const store = useStudioStore.getState();
  const meta = AGENT_MAP[agentId];
  const runId = ++currentRunSeq;
  const basePrompt =
    store.currentPrompt || PROJECT_TEMPLATES.find((t) => t.id === store.templateId)?.prompt || trimmed;
  const useLiveGemini =
    !store.simulationMode && (Boolean(store.geminiApiKey) || store.serverKeyAvailable);

  store.setRunning(true, runId);
  store.updateAgent(agentId, {
    status: 'working',
    progress: 10,
    startedAt: Date.now(),
    lastError: null,
    thoughtStream: `> Targeted Boss command: "${trimmed}"\n\n`,
    currentTask: `Updating per Boss instruction…`,
    lastCommand: trimmed,
  });

  store.addEvent({
    from: 'boss',
    to: agentId,
    label: `Targeted command → ${meta.shortName}: "${trimmed.slice(0, 60)}"`,
    type: 'command',
  });

  // Also emit visual pulse from Architect hub into this agent
  if (agentId !== 'architect') {
    store.emitPulse('architect', agentId, meta.accentColor, 'Boss override', 1200);
  }

  let success = true;
  if (useLiveGemini) {
    const res = await executeGeminiAgent({
      agentId,
      prompt: basePrompt,
      targetedInstruction: trimmed,
      runId,
    });
    success = res.ok;
    if (!res.ok && !isCancelled(runId)) {
      store.updateAgent(agentId, {
        status: 'error',
        lastError: res.error ?? 'Gemini request failed',
        currentTask: 'API error — inspect Settings',
      });
    }
  } else {
    success = await runSingleAgentDemo({
      agentId,
      prompt: basePrompt,
      targetedInstruction: trimmed,
      runId,
    });
  }

  if (isCancelled(runId)) return;

  if (success) {
    const updatedFiles = useStudioStore.getState().agents[agentId].outputFiles;
    store.updateAgent(agentId, {
      status: 'completed',
      progress: 100,
      completedAt: Date.now(),
      currentTask: `Updated (${updatedFiles.length} artifact${updatedFiles.length === 1 ? '' : 's'})`,
      metrics: {
        ...useStudioStore.getState().agents[agentId].metrics,
        iterations: useStudioStore.getState().agents[agentId].metrics.iterations + 1,
      },
    });
    store.setHasGeneratedProject(true);
    // Notify downstream visually
    if (agentId === 'designer' || agentId === 'copywriter') {
      store.emitPulse(agentId, 'frontend', meta.accentColor, 'Live token sync', 1200);
    }
    store.addEvent({
      from: agentId,
      to: 'all',
      label: `${meta.name} updated deliverables & synced preview`,
      type: 'complete',
    });
  }

  store.setRunning(false);
}

export function stopActiveRun(): void {
  const store = useStudioStore.getState();
  store.setRunning(false, ++currentRunSeq);
  for (const id of AGENT_IDS) {
    const agent = store.agents[id];
    if (agent.status === 'working' || agent.status === 'waiting') {
      store.updateAgent(id, {
        status: agent.outputFiles.length > 0 ? 'completed' : 'idle',
        currentTask: 'Paused by Boss',
      });
    }
  }
  store.addEvent({
    from: 'boss',
    to: 'all',
    label: 'Execution paused by Boss.',
    type: 'command',
  });
}

function getTaskLabel(agentId: AgentId, title: string): string {
  switch (agentId) {
    case 'architect':
      return `Drafting spec & DAG for ${title}`;
    case 'designer':
      return 'Generating tokens, SVG mark & CSS system';
    case 'database':
      return 'Designing Prisma schema & SQL seeds';
    case 'copywriter':
      return 'Crafting headlines, CTAs & SEO metadata';
    case 'frontend':
      return 'Building React UI & interactive runtime';
    case 'backend':
      return 'Authoring API endpoints & auth guard';
    case 'qa':
      return 'Running automated test suite & audits';
    case 'devops':
      return 'Assembling live bundle & security check';
  }
}
