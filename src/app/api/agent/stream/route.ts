import { GoogleGenAI } from '@google/genai';
import { NextRequest } from 'next/server';
import { AGENT_MAP } from '@/lib/agents';
import { AgentId } from '@/types/studio';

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
        send({ done: true });
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Unexpected error calling Gemini API.';
        send({ error: message });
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
