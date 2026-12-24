import { GoogleGenAI } from '@google/genai';
import { NextRequest } from 'next/server';
import { AGENT_MAP } from '@/lib/agents';
import { AgentId } from '@/types/studio';
import { appendSecurityAuditLog, checkRateLimit } from '@/compliance/auditLogger';
import { scrubPii } from '@/compliance/piiScrubber';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface StreamRequestBody {
  agentId: AgentId;
  prompt: string;
  projectTitle: string;
  targetedInstruction?: string;
  upstreamContext?: string;
  model?: string;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip');
  const limit = checkRateLimit(ip, 'agent_stream', 40, 60_000);
  if (!limit.allowed) {
    appendSecurityAuditLog({
      actorId: 'client',
      action: 'ai.stream',
      targetResource: '/api/agent/stream',
      ip,
      status: 'rate_limited',
    });
    return new Response(
      JSON.stringify({ error: `Rate limit exceeded. Retry in ${limit.retryAfterSec}s.` }),
      { status: 429, headers: { 'Content-Type': 'application/json' } }
    );
  }

  let body: StreamRequestBody;
  try {
    body = (await req.json()) as StreamRequestBody;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const headerKey = req.headers.get('x-gemini-api-key')?.trim();
  const apiKey = headerKey || process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    appendSecurityAuditLog({
      actorId: 'client',
      action: 'ai.stream',
      targetResource: `/api/agent/stream/${body.agentId ?? 'unknown'}`,
      ip,
      status: 'denied',
      detail: 'missing_api_key',
    });
    return new Response(
      JSON.stringify({
        error: 'No Gemini API key provided. Add your key in Settings or enable Demo Mode.',
      }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const agent = AGENT_MAP[body.agentId];
  if (!agent) {
    return new Response(JSON.stringify({ error: 'Unknown agent ID.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const model = body.model?.trim() || 'gemini-2.5-flash';
  const userMessageParts = [
    `Project Title: ${body.projectTitle || 'Untitled Project'}`,
    `Boss Original Command: ${body.prompt}`,
  ];
  if (body.targetedInstruction) {
    userMessageParts.push(
      `DIRECT BOSS INSTRUCTION FOR ${agent.name.toUpperCase()}: ${body.targetedInstruction}\nPrioritize applying this directive cleanly while staying consistent with the rest of the studio outputs.`
    );
  }
  if (body.upstreamContext) {
    userMessageParts.push(`Upstream Team Artifacts (for collaboration):\n${body.upstreamContext}`);
  }
  userMessageParts.push(
    `Respond with concise studio status reasoning first, then emit your deliverables wrapped strictly in ===FILE:path=== and ===END_FILE=== markers.`
  );

  const ai = new GoogleGenAI({ apiKey });
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (payload: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
      };

      try {
        const responseStream = await ai.models.generateContentStream({
          model,
          contents: userMessageParts.join('\n\n'),
          config: {
            systemInstruction: agent.systemPrompt,
            temperature: 0.7,
          },
        });

        for await (const chunk of responseStream) {
          const text = chunk.text ?? '';
          if (text) {
            send({ chunk: text });
          }
        }
        send({ done: true, is_ai_generated: true });
        appendSecurityAuditLog({
          actorId: 'client',
          action: 'ai.stream',
          targetResource: `/api/agent/stream/${agent.id}`,
          ip,
          status: 'ok',
          detail: `model=${model}`,
        });
      } catch (err: unknown) {
        const rawMessage =
          err instanceof Error ? err.message : 'Unexpected error calling Gemini API.';
        const message = scrubPii(rawMessage);
        appendSecurityAuditLog({
          actorId: 'client',
          action: 'ai.stream',
          targetResource: `/api/agent/stream/${agent.id}`,
          ip,
          status: 'error',
          detail: message,
        });
        send({ error: message, is_ai_generated: false });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
