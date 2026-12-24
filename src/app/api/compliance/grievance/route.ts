import { NextRequest, NextResponse } from 'next/server';
import {
  appendSecurityAuditLog,
  checkRateLimit,
  createGrievanceTicket,
} from '@/compliance/auditLogger';
import { COMPLIANCE_CONFIG } from '@/compliance/compliance.config';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip');
  const limit = checkRateLimit(ip, 'grievance', 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let body: { category?: string; email?: string; summary?: string };
  try {
    body = (await req.json()) as { category?: string; email?: string; summary?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const email = body.email?.trim() || '';
  const summary = body.summary?.trim() || '';
  const category = body.category?.trim() || 'Privacy / Data Protection';

  if (!email.includes('@') || summary.length < 10) {
    return NextResponse.json(
      { error: 'Please provide a valid email address and at least 10 characters describing the issue.' },
      { status: 400 }
    );
  }

  const ticket = createGrievanceTicket({ category, email, summary });

  appendSecurityAuditLog({
    actorId: email,
    action: 'grievance.submitted',
    targetResource: ticket.id,
    ip,
    status: 'ok',
    detail: `category=${category}`,
  });

  return NextResponse.json({
    ok: true,
    ticket,
    sla: {
      acknowledgmentHours: COMPLIANCE_CONFIG.grievanceAckHours,
      consumerProtectionDays: COMPLIANCE_CONFIG.consumerProtectionResponseDays,
      dpdpDays: COMPLIANCE_CONFIG.dpdpResponseDays,
    },
    grievanceOfficer: {
      name: COMPLIANCE_CONFIG.grievanceOfficerName,
      email: COMPLIANCE_CONFIG.grievanceOfficerEmail,
    },
  });
}
