import { NextRequest, NextResponse } from 'next/server';
import {
  appendSecurityAuditLog,
  checkRateLimit,
  createPrivacyRequest,
  PrivacyRequestType,
} from '@/compliance/auditLogger';
import { COMPLIANCE_CONFIG } from '@/compliance/compliance.config';

export const runtime = 'nodejs';

const VALID_TYPES: PrivacyRequestType[] = ['export', 'correction', 'erasure', 'nomination'];

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip');
  const limit = checkRateLimit(ip, 'privacy_request', 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let body: { type?: string; email?: string; note?: string };
  try {
    body = (await req.json()) as { type?: string; email?: string; note?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const type = body.type as PrivacyRequestType;
  const email = body.email?.trim() || '';
  const note = body.note?.trim() || '';

  if (!VALID_TYPES.includes(type)) {
    return NextResponse.json({ error: 'Unsupported privacy request type.' }, { status: 400 });
  }
  if (!email.includes('@')) {
    return NextResponse.json({ error: 'Please provide a valid contact email.' }, { status: 400 });
  }

  const request = createPrivacyRequest({ type, email, note });

  appendSecurityAuditLog({
    actorId: email,
    action: `privacy_request.${type}`,
    targetResource: request.id,
    ip,
    status: 'ok',
  });

  return NextResponse.json({
    ok: true,
    request,
    deadlines: {
      gdprDays: COMPLIANCE_CONFIG.gdprResponseDays,
      dpdpDays: COMPLIANCE_CONFIG.dpdpResponseDays,
    },
  });
}
