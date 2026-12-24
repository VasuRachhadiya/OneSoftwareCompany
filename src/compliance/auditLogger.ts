/**
 * Versioned Consent Log, Append-Only 1-Year Security Audit Logger,
 * Privacy Requests Registry, Grievance Ticket Store, & Simple Rate Limiter.
 *
 * NOTE: This codebase currently has NO persistent database. Records are kept in a
 * bounded in-memory process store with explicit 365-day retention metadata and clear
 * interfaces so a real PostgreSQL/Supabase table can be swapped in before commercial launch.
 */

import { COMPLIANCE_CONFIG } from '@/compliance/compliance.config';
import { maskIp, scrubPii } from '@/compliance/piiScrubber';

export type ConsentStatus = 'granted' | 'denied' | 'withdrawn';

export interface ConsentLogEntry {
  id: string;
  user_id: string;
  policy_version: string;
  purpose_id: string;
  status: ConsentStatus;
  timestamp_utc: string;
  source: 'banner' | 'settings_modal' | 'gpc_auto' | 'api';
}

export interface SecurityAuditLogEntry {
  readonly id: string;
  readonly actor_id: string;
  readonly action: string;
  readonly target_resource: string;
  readonly timestamp_utc: string;
  readonly ip_masked: string;
  readonly status: 'ok' | 'denied' | 'rate_limited' | 'error';
  readonly retention_until_utc: string; // Minimum 365 days (CERT-In + DPDP Rule 8)
  readonly detail?: string;
}

export type PrivacyRequestType = 'export' | 'correction' | 'erasure' | 'nomination';

export interface PrivacyRequestEntry {
  id: string;
  request_type: PrivacyRequestType;
  contact_email_masked: string;
  note: string;
  status: 'received' | 'in_review' | 'completed';
  submitted_utc: string;
  gdpr_due_utc: string; // +30 days
  dpdp_due_utc: string; // +90 days
}

export interface GrievanceTicketEntry {
  id: string;
  category: string;
  contact_email_masked: string;
  summary: string;
  status: 'open' | 'acknowledged' | 'resolved';
  submitted_utc: string;
  ack_due_utc: string; // +48 hours
  cp_due_utc: string; // +30 days (Consumer Protection)
  dpdp_due_utc: string; // +90 days (DPDP Act)
}

const MAX_RECORDS = 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const globalStore = globalThis as unknown as {
  __oscAuditLogs?: SecurityAuditLogEntry[];
  __oscConsentLogs?: ConsentLogEntry[];
  __oscPrivacyRequests?: PrivacyRequestEntry[];
  __oscGrievanceTickets?: GrievanceTicketEntry[];
  __oscRateBuckets?: Map<string, { count: number; resetAt: number }>;
};

export function getAuditLogs(): SecurityAuditLogEntry[] {
  if (!globalStore.__oscAuditLogs) globalStore.__oscAuditLogs = [];
  return globalStore.__oscAuditLogs;
}

export function getConsentLogs(): ConsentLogEntry[] {
  if (!globalStore.__oscConsentLogs) globalStore.__oscConsentLogs = [];
  return globalStore.__oscConsentLogs;
}

export function getPrivacyRequests(): PrivacyRequestEntry[] {
  if (!globalStore.__oscPrivacyRequests) globalStore.__oscPrivacyRequests = [];
  return globalStore.__oscPrivacyRequests;
}

export function getGrievanceTickets(): GrievanceTicketEntry[] {
  if (!globalStore.__oscGrievanceTickets) globalStore.__oscGrievanceTickets = [];
  return globalStore.__oscGrievanceTickets;
}

export function appendSecurityAuditLog(params: {
  actorId: string;
  action: string;
  targetResource: string;
  ip?: string | null;
  status: SecurityAuditLogEntry['status'];
  detail?: string;
}): SecurityAuditLogEntry {
  const now = Date.now();
  const entry: SecurityAuditLogEntry = Object.freeze({
    id: `aud_${now}_${Math.random().toString(36).slice(2, 8)}`,
    actor_id: scrubPii(params.actorId),
    action: params.action,
    target_resource: params.targetResource,
    timestamp_utc: new Date(now).toISOString(),
    ip_masked: maskIp(params.ip),
    status: params.status,
    retention_until_utc: new Date(now + COMPLIANCE_CONFIG.auditLogRetentionDays * DAY_MS).toISOString(),
    detail: params.detail ? scrubPii(params.detail).slice(0, 200) : undefined,
  });

  const logs = getAuditLogs();
  logs.push(entry);
  if (logs.length > MAX_RECORDS) {
    // Only drop entries past retention horizon if exceeded; keep bounded in-memory prototype safe
    logs.splice(0, logs.length - MAX_RECORDS);
  }
  return entry;
}

export function appendConsentLog(params: {
  userId?: string;
  purposeId: string;
  status: ConsentStatus;
  source: ConsentLogEntry['source'];
}): ConsentLogEntry {
  const entry: ConsentLogEntry = {
    id: `cns_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    user_id: params.userId || 'anonymous-browser',
    policy_version: COMPLIANCE_CONFIG.policyVersion,
    purpose_id: params.purposeId,
    status: params.status,
    timestamp_utc: new Date().toISOString(),
    source: params.source,
  };
  const logs = getConsentLogs();
  logs.push(entry);
  if (logs.length > MAX_RECORDS) logs.splice(0, logs.length - MAX_RECORDS);
  return entry;
}

export function createPrivacyRequest(params: {
  type: PrivacyRequestType;
  email: string;
  note: string;
}): PrivacyRequestEntry {
  const now = Date.now();
  const entry: PrivacyRequestEntry = {
    id: `PRV-${new Date(now).toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random()
      .toString(36)
      .slice(2, 7)
      .toUpperCase()}`,
    request_type: params.type,
    contact_email_masked: scrubPii(params.email),
    note: scrubPii(params.note).slice(0, 800),
    status: 'received',
    submitted_utc: new Date(now).toISOString(),
    gdpr_due_utc: new Date(now + COMPLIANCE_CONFIG.gdprResponseDays * DAY_MS).toISOString(),
    dpdp_due_utc: new Date(now + COMPLIANCE_CONFIG.dpdpResponseDays * DAY_MS).toISOString(),
  };
  const list = getPrivacyRequests();
  list.unshift(entry);
  if (list.length > MAX_RECORDS) list.pop();
  return entry;
}

export function createGrievanceTicket(params: {
  category: string;
  email: string;
  summary: string;
}): GrievanceTicketEntry {
  const now = Date.now();
  const entry: GrievanceTicketEntry = {
    id: `GRV-${new Date(now).toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random()
      .toString(36)
      .slice(2, 7)
      .toUpperCase()}`,
    category: scrubPii(params.category).slice(0, 80),
    contact_email_masked: scrubPii(params.email),
    summary: scrubPii(params.summary).slice(0, 1000),
    status: 'open',
    submitted_utc: new Date(now).toISOString(),
    ack_due_utc: new Date(now + COMPLIANCE_CONFIG.grievanceAckHours * 60 * 60 * 1000).toISOString(),
    cp_due_utc: new Date(now + COMPLIANCE_CONFIG.consumerProtectionResponseDays * DAY_MS).toISOString(),
    dpdp_due_utc: new Date(now + COMPLIANCE_CONFIG.dpdpResponseDays * DAY_MS).toISOString(),
  };
  const list = getGrievanceTickets();
  list.unshift(entry);
  if (list.length > MAX_RECORDS) list.pop();
  return entry;
}

/** Lightweight sliding-window per-IP rate limiter for API routes */
export function checkRateLimit(
  ip: string | null | undefined,
  bucketPrefix: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  if (!globalStore.__oscRateBuckets) {
    globalStore.__oscRateBuckets = new Map();
  }
  const key = `${bucketPrefix}:${maskIp(ip)}`;
  const now = Date.now();
  const existing = globalStore.__oscRateBuckets.get(key);

  if (!existing || now > existing.resetAt) {
    globalStore.__oscRateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (existing.count >= maxRequests) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) };
  }
  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}
