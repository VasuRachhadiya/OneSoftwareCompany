# Security Incident & Data Breach Runbook — OneSoftwareCompany

Reference deadlines: **6 hours** (India CERT-In Directions, April 2022) · **72 hours** (India DPDP Act 2023 / Rules 2025 & EU GDPR Art. 33).

> Replace `TODO_*` placeholders in [src/compliance/compliance.config.ts](file:///c:/Projects/OneSoftwareCompany/src/compliance/compliance.config.ts) before commercial launch.

---

## Phase 1: Immediate Triage & Containment (0–2 Hours)

1. **Assign Incident Commander** and preserve evidence (do **NOT** clear or overwrite security logs).
2. **Identify Scope:**
   - Was server `GEMINI_API_KEY` exposed or abused? → **Revoke & rotate immediately** in Google AI Studio / Cloud Console.
   - Were grievance/privacy form submissions or server memory/DB records accessed?
   - Was malicious code injected into builds, CSP, or third-party CDN dependencies (`@monaco-editor/react`, npm supply chain)?
3. **Contain:**
   - Temporarily disable `/api/agent/stream` or lower rate limit if quota abuse/exfiltration is ongoing.
   - Rotate all affected API keys, secrets, and hosting tokens.
   - Capture timestamped snapshot of `getAuditLogs()` (365-day retained records with masked IPs).

## Phase 2: India CERT-In Reporting (**Within 6 Hours**)

For qualifying cybersecurity incidents (unauthorized access, API key compromise, data leak, malware, DDoS, supply-chain tampering):

- Report to **CERT-In** (`incident@cert-in.org.in` / https://www.cert-in.org.in) within **6 hours of noticing or being brought to notice**.
- Include:
  1. Incident date/time (UTC & IST) and detection source.
  2. Systems affected (`OneSoftwareCompany` web/API routes, hosting region).
  3. Technical description, indicators of compromise (IoCs), masked IP ranges.
  4. Containment & remediation steps taken so far.
  5. Contact details of Incident Commander / Grievance Officer.

## Phase 3: DPDP Board & EU GDPR Notification (**Within 72 Hours**)

If personal data (e.g., emails submitted on `/grievance`, `/privacy-rights`, `/delete-account`, or user prompts containing personal data) was compromised:

- **India Data Protection Board:** Notify without delay and file detailed breach report within **72 hours** (per DPDP Rules) including nature, extent, timing, likely impact, and mitigation.
- **EU/EEA Supervisory Authority (GDPR Art. 33):** Submit notification within **72 hours** if EU residents' personal data is affected and risk exists.
- **Affected Individuals:** Notify promptly in plain language if high risk applies (template below).

## Phase 4: User Notification Email Template

```text
Subject: Security Notice regarding OneSoftwareCompany

Hello,

We are writing to inform you of a security incident affecting [DESCRIBE COMPONENT] on [DATE/TIME UTC].

What happened:
[Brief, plain-language summary of what occurred and how we discovered it.]

What data may have been involved:
[List ONLY confirmed data types, e.g., contact email submitted via /grievance. Explicitly note what was NOT affected.]

What we have done:
- Contained the issue and rotated affected API keys/credentials on [DATE/TIME].
- Hardened controls and reviewed audit logs.
- Notified relevant authorities where required by law.

What you should do:
- If you entered a personal Google Gemini API key in Settings, please revoke and regenerate it in Google AI Studio immediately and click "Clear Key" in OneSoftwareCompany Settings.

Contact our Grievance Officer with any questions:
[GRIEVANCE_OFFICER_NAME] — [GRIEVANCE_OFFICER_EMAIL]
Ticket portal: [PUBLIC_BASE_URL]/grievance

Sincerely,
[LEGAL_ENTITY_NAME]
```

## Phase 5: Post-Incident Review (Within 7 Days)

- Document root cause, timeline, control gaps, and permanent fixes.
- Update `policyVersion` in `compliance.config.ts` if material privacy changes result.
- Verify audit logs remain preserved for at least **365 days**.
