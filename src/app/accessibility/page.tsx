'use client';

import React from 'react';
import Link from 'next/link';
import { LegalPageLayout } from '@/compliance/LegalPageLayout';
import { COMPLIANCE_CONFIG } from '@/compliance/compliance.config';

export default function AccessibilityPage() {
  return (
    <LegalPageLayout
      title="Accessibility Statement"
      subtitle={`Our commitment to WCAG 2.1 Level AA, US ADA, and EU European Accessibility Act (EAA) standards across ${COMPLIANCE_CONFIG.appName}.`}
    >
      <section>
        <h2>1. Accessibility Features</h2>
        <ul>
          <li>Semantic landmarks (<code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;footer&gt;</code>), skip-to-content link, and <code>&lt;html lang=&quot;en&quot;&gt;</code>.</li>
          <li>Visible keyboard focus outlines (<code>:focus-visible</code>), logical tab ordering, and <code>Escape</code> key support inside the full-screen Monitor OS overlay.</li>
          <li>Accessible <code>aria-label</code> tags on icon-only controls, explicit <code>&lt;label&gt;</code> associations on forms, and WCAG AA contrast targets across Dark Studio, Bright Office, and legal pages.</li>
          <li>Non-WebGL fallback: if WebGL is unavailable, all 8 AI workstations remain fully accessible via the top workstation rail and dropdown switcher.</li>
        </ul>
      </section>

      <section>
        <h2>2. Known Limitations</h2>
        <p>
          The interactive 3D circular conference table canvas uses WebGL visual representations. Screen-reader users can control every single workstation via the accessible HTML <strong>Workstation Rail</strong>, <strong>Monitor OS View</strong>, and <strong>Boss Command Bar</strong> without relying on 3D canvas gestures.
        </p>
      </section>

      <section>
        <h2>3. Report an Accessibility Barrier</h2>
        <p>
          If you encounter any barrier using {COMPLIANCE_CONFIG.appName}, email{' '}
          <strong>{COMPLIANCE_CONFIG.supportEmail}</strong> or open an &ldquo;Accessibility Barrier&rdquo; ticket on our{' '}
          <Link href="/grievance" className="text-cyan-300 underline">Grievance Redressal</Link> page.
        </p>
      </section>
    </LegalPageLayout>
  );
}
