/**
 * PII & Secret Scrubber (DPDP Rule 6, India IT Act, CERT-In logging hygiene).
 * Masks emails, phone numbers, Bearer tokens, Google Gemini keys, and IP addresses
 * before anything is written to console/server logs or returned in error messages.
 */

const EMAIL_RE = /([a-zA-Z0-9._%+-]{1,2})[a-zA-Z0-9._%+-]*@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
const PHONE_RE = /(\+?\d[\d\s-]{6,}\d)/g;
const GEMINI_KEY_RE = /AIza[0-9A-Za-z_-]{20,}/g;
const BEARER_RE = /(Bearer\s+)[A-Za-z0-9._-]+/gi;
const SECRET_KV_RE = /((?:api[_-]?key|token|password|secret|authorization)["']?\s*[:=]\s*["']?)([^\s"',}]+)/gi;

export function scrubPii(input: string): string {
  return input
    .replace(GEMINI_KEY_RE, '[REDACTED_GEMINI_KEY]')
    .replace(BEARER_RE, '$1[REDACTED_TOKEN]')
    .replace(SECRET_KV_RE, '$1[REDACTED]')
    .replace(EMAIL_RE, '$1***@$2')
    .replace(PHONE_RE, (m) => (m.replace(/\D/g, '').length >= 9 ? '[REDACTED_PHONE]' : m));
}

export function maskIp(ip: string | null | undefined): string {
  if (!ip) return 'unknown';
  const clean = ip.split(',')[0]?.trim() || 'unknown';
  if (clean === '::1' || clean === '127.0.0.1') return 'local';
  if (clean.includes('.')) {
    const parts = clean.split('.');
    if (parts.length === 4) return `${parts[0]}.${parts[1]}.${parts[2]}.0`;
  }
  if (clean.includes(':')) {
    const parts = clean.split(':');
    return `${parts.slice(0, 3).join(':')}::`;
  }
  return 'masked';
}

export function safeLogError(scope: string, err: unknown): void {
  const message = err instanceof Error ? err.message : String(err);
  // eslint-disable-next-line no-console
  console.error(`[${scope}] ${scrubPii(message)}`);
}
