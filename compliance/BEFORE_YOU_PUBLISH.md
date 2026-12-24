# Before You Publish — OneSoftwareCompany

Auto-generated from codebase audit on `2026-12-24`.
This repository is currently **Web-only (Next.js App Router)** with **AI features enabled (`@google/genai`)**, **no user accounts**, **no persistent database**, **no analytics/ads SDKs**, and **no payments/subscriptions**.

---

## 1. Replace All `TODO_*` Fields in Central Config

Edit [src/compliance/compliance.config.ts](file:///c:/Projects/OneSoftwareCompany/src/compliance/compliance.config.ts) **or** set the matching environment variables in your production host (Vercel / Docker / Node):

| Config Field | Environment Variable | Current Placeholder | Required Action |
| :--- | :--- | :--- | :--- |
| `legalEntityName` | `NEXT_PUBLIC_LEGAL_ENTITY_NAME` | `TODO_LEGAL_NAME` | Legal company, LLP, or individual proprietor name |
| `registeredLocation` | `NEXT_PUBLIC_REGISTERED_LOCATION` | `TODO_CITY_STATE_INDIA` | Registered city, state, country |
| `supportEmail` | `NEXT_PUBLIC_SUPPORT_EMAIL` | `TODO_SUPPORT_EMAIL@example.com` | Monitored support mailbox |
| `grievanceOfficerName` | `NEXT_PUBLIC_GRIEVANCE_OFFICER_NAME` | `TODO_GRIEVANCE_OFFICER_NAME` | Designated Indian DPDP / IT Rules Grievance Officer |
| `grievanceOfficerEmail` | `NEXT_PUBLIC_GRIEVANCE_EMAIL` | `TODO_GRIEVANCE_EMAIL@example.com` | Monitored grievance mailbox (48h acknowledgment SLA) |
| `publicBaseUrl` | `NEXT_PUBLIC_BASE_URL` | Falls back to `window.location.origin` | Final HTTPS production URL (e.g., `https://yourdomain.com`) |

---

## 2. Swap In-Memory Compliance Store for Persistent Storage (Before Commercial Launch)

Because this app currently has **no database**, [src/compliance/auditLogger.ts](file:///c:/Projects/OneSoftwareCompany/src/compliance/auditLogger.ts) stores `security_audit_logs`, `consent_logs`, `privacy_requests`, and `grievance_tickets` in a bounded process-local store (`globalThis`). Before commercial traffic:

- Wire `appendSecurityAuditLog`, `createGrievanceTicket`, and `createPrivacyRequest` to a durable database (e.g., PostgreSQL / Supabase / Neon) enforcing **>= 365-day retention** for CERT-In & DPDP Rule 8.
- Schedule `pruneExpiredData()` from [src/compliance/retention.ts](file:///c:/Projects/OneSoftwareCompany/src/compliance/retention.ts) with an email notifier for the 48-hour pre-erasure notice hook.

---

## 3. Manual Legal, Security & Hosting Checklist

- [ ] Host app on **HTTPS** with valid TLS certificate so HSTS & Web Speech API work in production.
- [ ] Verify all 8 public legal routes load over HTTPS without login: `/privacy-policy`, `/terms`, `/cookies`, `/grievance`, `/privacy-rights`, `/delete-account`, `/accessibility`, `/licenses`.
- [ ] Review generated policies with qualified legal counsel (India DPDP Act 2023 / Rules 2025, EU GDPR, US CCPA/CPRA, EU AI Act Art. 50).
- [ ] Execute **Data Processing Addendum (DPA)** / verify Google Gemini API paid-tier data-usage terms (free-tier vs paid-tier prompt retention rules differ).
- [ ] Set `GEMINI_API_KEY` as a server-side secret only if providing hosted Live Gemini Mode; consider replacing in-memory rate limiting in `/api/agent/stream` with Redis/Upstash if running multiple serverless instances.
- [ ] Restrict CSP `'unsafe-inline'` / `'unsafe-eval'` further using nonces once Monaco/Next.js bundling is finalized.
- [ ] If you later add payments/subscriptions (Razorpay/Stripe/Play Billing), add GST invoicing, hosted PCI-compliant checkout, and a Cancel Subscription flow.
- [ ] If you later add user accounts, implement authentication, RBAC, neutral under-18 age gate, and real cascade DB deletion on `/delete-account`.
