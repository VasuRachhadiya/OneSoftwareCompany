import { NextRequest, NextResponse } from 'next/server';
import {
  appendSecurityAuditLog,
  checkRateLimit,
  createPrivacyRequest,
} from '@/compliance/auditLogger';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip');
  const limit = checkRateLimit(ip, 'delete_data', 6, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let body: { email?: string; reason?: string };
  try {
    body = (await req.json()) as { email?: string; reason?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const email = body.email?.trim() || '';
  if (!email.includes('@')) {
    return NextResponse.json(
      { error: 'Please enter a valid email address so we can send a deletion receipt.' },
      { status: 400 }
    );
  }

  const request = createPrivacyRequest({
    type: 'erasure',
    email,
    note: body.reason?.trim() || 'Public web data erasure request',
  });

  appendSecurityAuditLog({
    actorId: email,
    action: 'data_erasure.requested',
    targetResource: request.id,
    ip,
    status: 'ok',
  });

  return NextResponse.json({
    ok: true,
    receiptId: request.id,
    submittedUtc: request.submitted_utc,
    gdprDueUtc: request.gdpr_due_utc,
    dpdpDueUtc: request.dpdp_due_utc,
    note: 'No user accounts or persistent databases exist in this app; local browser data can also be wiped immediately on /delete-account.',
  });
}
