# Google Play Data Safety & App Content Template — OneSoftwareCompany

> **Platform Audit Status:** `isAndroidOrPlayStore = false`. This repository is currently a **pure Next.js web application** with no `android/` folder, `AndroidManifest.xml`, Capacitor, React Native, or Flutter project.
> Use this ready template only if you later package the app for Google Play (e.g., via TWA / Capacitor / WebView).

---

## 1. Required Play Console URLs (fill production HTTPS domain first)

- **Privacy Policy URL:** `<NEXT_PUBLIC_BASE_URL>/privacy-policy`
- **Account / Data Deletion URL:** `<NEXT_PUBLIC_BASE_URL>/delete-account`
- **Support / Grievance URL:** `<NEXT_PUBLIC_BASE_URL>/grievance`

## 2. Data Safety Form Answers (Based Strictly on Current Codebase)

| Play Console Question | Recommended Answer | Reason (From Code Audit) |
| :--- | :--- | :--- |
| Does your app collect or share any of the required user data types? | **Yes (optional, user-triggered)** | Only if user enables Live Gemini Mode (prompts sent to Google Gemini API) or submits Grievance / Privacy Request forms (email + message). Zero data collected in Demo Mode. |
| Are all collected user data encrypted in transit? | **Yes** (enforce HTTPS in production) | Production hosting must serve all routes & API calls over TLS/HTTPS. |
| Do you provide a way for users to request data deletion? | **Yes** | Public `/delete-account` route wipes local storage immediately and logs a formal erasure receipt. |
| App activity / User prompts / Messages | **Collected (Ephemeral/Optional), Not Shared for Ads** | Prompts sent to `/api/agent/stream` → Google Gemini API solely to fulfill user requests. |
| Personal info (Email address) | **Collected (Optional, only on support/grievance/privacy forms)** | Masked in server logs via `scrubPii()`. |
| Financial info / Location / Contacts / Photos / Device IDs / Ad ID | **No** | Not used anywhere in the current codebase. |
| Audio / Voice input | **Optional (processed by browser/OS speech service)** | Only when user taps the Microphone icon (`Web Speech API`). If wrapped in Android, show Prominent Disclosure before requesting `RECORD_AUDIO`. |

## 3. Android Permissions Audit (If Wrapped Later)

- **Required:** `android.permission.INTERNET`
- **Optional (only if voice command button enabled):** `android.permission.RECORD_AUDIO` — MUST show a **Prominent Disclosure Modal** ("Continue" / "Not Now") before requesting runtime permission.
- **Not Needed (Do NOT add):** Camera, Location, Contacts, Phone, SMS, External Storage, Advertising ID.

## 4. App Content Declarations

- **Ads:** No (`hasAnalyticsOrAds = false`)
- **In-App Purchases / Subscriptions:** No (`hasPaymentsOrSubscriptions = false`)
- **Target Audience:** 18+ (developer/productivity software; not directed at children)
- **AI-Generated Content:** Disclose AI interaction notice & `AI-Generated` output tagging (`AiDisclosure.tsx`).
