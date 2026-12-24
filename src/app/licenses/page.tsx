'use client';

import React from 'react';
import { LegalPageLayout } from '@/compliance/LegalPageLayout';
import { COMPLIANCE_CONFIG } from '@/compliance/compliance.config';
import { OPEN_SOURCE_LICENSES } from '@/compliance/licenses';

export default function LicensesPage() {
  return (
    <LegalPageLayout
      title="Open-Source Licenses"
      subtitle={`Third-party open-source packages actually installed in ${COMPLIANCE_CONFIG.appName} (package.json).`}
    >
      <section>
        <div className="overflow-x-auto rounded-xl border border-slate-700/70">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-200">
              <tr>
                <th className="px-3 py-2.5">Package</th>
                <th className="px-3 py-2.5">Version</th>
                <th className="px-3 py-2.5">License</th>
                <th className="px-3 py-2.5">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {OPEN_SOURCE_LICENSES.map((pkg) => (
                <tr key={pkg.name}>
                  <td className="px-3 py-2.5 font-mono text-cyan-300">
                    <a
                      href={pkg.repository}
                      target="_blank"
                      rel="noreferrer"
                      className="underline hover:text-cyan-200"
                    >
                      {pkg.name}
                    </a>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-slate-300">{pkg.version}</td>
                  <td className="px-3 py-2.5 font-semibold text-white">{pkg.license}</td>
                  <td className="px-3 py-2.5 text-slate-300">{pkg.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </LegalPageLayout>
  );
}
