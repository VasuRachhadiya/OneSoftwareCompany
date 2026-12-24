export function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(' ');
}

export function detectLanguage(filePath: string): string {
  const lower = filePath.toLowerCase();
  if (lower.endsWith('.tsx') || lower.endsWith('.ts')) return 'typescript';
  if (lower.endsWith('.jsx') || lower.endsWith('.js') || lower.endsWith('.mjs')) return 'javascript';
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html';
  if (lower.endsWith('.css')) return 'css';
  if (lower.endsWith('.json')) return 'json';
  if (lower.endsWith('.sql')) return 'sql';
  if (lower.endsWith('.prisma')) return 'prisma';
  if (lower.endsWith('.svg') || lower.endsWith('.xml')) return 'xml';
  if (lower.endsWith('.md')) return 'markdown';
  if (lower.endsWith('.yml') || lower.endsWith('.yaml')) return 'yaml';
  if (lower.endsWith('.sh') || lower.endsWith('.env')) return 'shell';
  return 'plaintext';
}

export function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'onesoftware-project'
  );
}

export function extractProjectTitle(prompt: string): string {
  const trimmed = prompt.trim();
  if (!trimmed) return 'Untitled Venture';
  const quoted = trimmed.match(/(?:called|named)\s+["']?([A-Za-z0-9][A-Za-z0-9\s.&-]{1,28})["']?/i);
  if (quoted?.[1]) return quoted[1].trim();
  const cleaned = trimmed
    .replace(/^(build|create|design|make|generate|launch|develop)\s+(me\s+)?(a|an|the)\s+/i, '')
    .split(/[.,;:\n]/)[0]
    .trim();
  const words = cleaned.split(/\s+/).slice(0, 4).join(' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function detectColorIntent(instruction: string): { name: string; primary: string; secondary: string } | null {
  const lower = instruction.toLowerCase();
  const palette: Array<{ match: string[]; name: string; primary: string; secondary: string }> = [
    { match: ['emerald', 'mint', 'forest green', 'green'], name: 'Emerald', primary: '#10b981', secondary: '#06b6d4' },
    { match: ['purple', 'violet', 'lavender', 'plum'], name: 'Violet', primary: '#8b5cf6', secondary: '#ec4899' },
    { match: ['amber', 'gold', 'yellow', 'sunshine'], name: 'Amber', primary: '#f59e0b', secondary: '#f97316' },
    { match: ['rose', 'pink', 'coral', 'magenta'], name: 'Rose', primary: '#f43f5e', secondary: '#a855f7' },
    { match: ['orange', 'sunset', 'terracotta'], name: 'Sunset', primary: '#f97316', secondary: '#ef4444' },
    { match: ['indigo', 'royal'], name: 'Indigo', primary: '#6366f1', secondary: '#22d3ee' },
    { match: ['blue', 'sky', 'ocean', 'azure', 'cobalt'], name: 'Azure', primary: '#3b82f6', secondary: '#06b6d4' },
    { match: ['cyan', 'teal', 'aqua', 'turquoise'], name: 'Cyan', primary: '#06b6d4', secondary: '#10b981' },
    { match: ['red', 'crimson', 'scarlet', 'ruby'], name: 'Crimson', primary: '#ef4444', secondary: '#f97316' },
    { match: ['monochrome', 'black', 'minimal white', 'slate'], name: 'Slate', primary: '#94a3b8', secondary: '#38bdf8' },
  ];
  for (const entry of palette) {
    if (entry.match.some((m) => lower.includes(m))) {
      return { name: entry.name, primary: entry.primary, secondary: entry.secondary };
    }
  }
  return null;
}

export function safeParseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    const match = raw.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (match) {
      try {
        return JSON.parse(match[0]) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

export function parseArtifactBlocks(text: string): Array<{ path: string; content: string }> {
  const results: Array<{ path: string; content: string }> = [];
  const regex = /===FILE:([^\r\n=]+)===\r?\n([\s\S]*?)===END_FILE===/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const path = match[1].trim().replace(/^\/+/, '');
    const content = match[2].replace(/\r\n/g, '\n').trimEnd();
    if (path && content) {
      results.push({ path, content });
    }
  }
  return results;
}
