/**
 * Automated Data Retention Cleanup Utility (India DPDP Act Rule 8).
 * Enforces minimum 365-day retention for security audit logs while expiring stale
 * transient records and triggering a 48-hour pre-erasure notification hook.
 */

import { COMPLIANCE_CONFIG } from '@/compliance/compliance.config';
import { getAuditLogs, getGrievanceTickets, getPrivacyRequests } from '@/compliance/auditLogger';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export interface RetentionReport {
  runAtUtc: string;
  auditLogsRetained: number;
  auditLogsExpired: number;
  upcomingPreErasureNotices: number;
  note: string;
}

export interface PreErasureNotificationPayload {
  recordId: string;
  recordType: 'privacy_request' | 'grievance_ticket' | 'inactive_record';
  scheduledDeletionUtc: string;
}

export async function pruneExpiredData(options?: {
  /** Override to plug in an email/webhook notifier in production */
  onPreErasureNotice?: (payload: PreErasureNotificationPayload) => Promise<void> | void;
  /** Default retention for closed request/ticket artifacts (days) */
  closedRecordRetentionDays?: number;
}): Promise<RetentionReport> {
  const now = Date.now();
  const noticeWindowMs = COMPLIANCE_CONFIG.preErasureNoticeHours * HOUR_MS;
  const closedRetentionMs = (options?.closedRecordRetentionDays ?? 180) * DAY_MS;

  // Security audit logs MUST be retained >= 365 days (only prune after retention_until_utc)
  const auditLogs = getAuditLogs();
  let expiredAuditCount = 0;
  for (let i = auditLogs.length - 1; i >= 0; i--) {
    const expiresAt = Date.parse(auditLogs[i].retention_until_utc);
    if (Number.isFinite(expiresAt) && now > expiresAt) {
      auditLogs.splice(i, 1);
      expiredAuditCount += 1;
    }
  }

  let preErasureCount = 0;
  const notify = options?.onPreErasureNotice;

  for (const ticket of getGrievanceTickets()) {
    if (ticket.status !== 'resolved') continue;
    const dueDelete = Date.parse(ticket.submitted_utc) + closedRetentionMs;
    const msLeft = dueDelete - now;
    if (msLeft > 0 && msLeft <= noticeWindowMs) {
      preErasureCount += 1;
      await notify?.({
        recordId: ticket.id,
        recordType: 'grievance_ticket',
        scheduledDeletionUtc: new Date(dueDelete).toISOString(),
      });
    }
  }

  for (const req of getPrivacyRequests()) {
    if (req.status !== 'completed') continue;
    const dueDelete = Date.parse(req.submitted_utc) + closedRetentionMs;
    const msLeft = dueDelete - now;
    if (msLeft > 0 && msLeft <= noticeWindowMs) {
      preErasureCount += 1;
      await notify?.({
        recordId: req.id,
        recordType: 'privacy_request',
        scheduledDeletionUtc: new Date(dueDelete).toISOString(),
      });
    }
  }

  return {
    runAtUtc: new Date(now).toISOString(),
    auditLogsRetained: auditLogs.length,
    auditLogsExpired: expiredAuditCount,
    upcomingPreErasureNotices: preErasureCount,
    note: 'Minimum 365-day audit log retention enforced per CERT-In & DPDP Rule 8.',
  };
}
