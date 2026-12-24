'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Eye, EyeOff, KeyRound, ShieldCheck, Sparkles, Trash2, X } from 'lucide-react';
import { useStudioStore } from '@/store/useStudioStore';
import { useConsentStore } from '@/compliance/consentStore';
import { COMPLIANCE_CONFIG } from '@/compliance/compliance.config';

export function SettingsModal() {
  const open = useStudioStore((s) => s.settingsModalOpen);
  const setOpen = useStudioStore((s) => s.setSettingsModalOpen);
  const geminiApiKey = useStudioStore((s) => s.geminiApiKey);
  const setGeminiApiKey = useStudioStore((s) => s.setGeminiApiKey);
  const serverKeyAvailable = useStudioStore((s) => s.serverKeyAvailable);
  const modelName = useStudioStore((s) => s.modelName);
  const setModelName = useStudioStore((s) => s.setModelName);
  const simulationMode = useStudioStore((s) => s.simulationMode);
  const setSimulationMode = useStudioStore((s) => s.setSimulationMode);
  const openPrivacySettings = useConsentStore((s) => s.openSettings);

  const [draftKey, setDraftKey] = useState(geminiApiKey);
  const [showKey, setShowKey] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  React.useEffect(() => {
    if (open) setDraftKey(geminiApiKey);
  }, [open, geminiApiKey]);

  const handleSave = () => {
    setGeminiApiKey(draftKey);
    if (draftKey.trim() || serverKeyAvailable) {
      setSimulationMode(false);
    }
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1800);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="w-full max-w-lg rounded-2xl border border-slate-700/70 bg-[#0d1424] p-6 text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-white">Studio AI Settings</h2>
                  <p className="text-xs text-slate-400">
                    Configure Google Gemini API orchestration or run offline Demo Mode.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close settings modal"
                className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {/* Demo Mode Switch */}
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <div>
                    <div className="text-xs font-semibold text-white">Demo / Simulation Mode</div>
                    <div className="text-[11px] text-slate-400">
                      Instant realistic streaming across all 8 agents without needing a key.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Toggle Demo Simulation Mode"
                  aria-pressed={simulationMode}
                  onClick={() => setSimulationMode(!simulationMode)}
                  className={`relative h-6 w-11 rounded-full transition ${
                    simulationMode ? 'bg-amber-400' : 'bg-emerald-500'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-slate-950 transition ${
                      simulationMode ? 'left-0.5' : 'left-5.5'
                    }`}
                  />
                </button>
              </div>

              {serverKeyAvailable && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Server-side <code className="font-mono">GEMINI_API_KEY</code> detected in environment!
                </div>
              )}

              {/* API Key Input */}
              <label className="block">
                <span className="text-xs font-medium text-slate-300">
                  Google Gemini API Key <span className="text-slate-500">(saved in localStorage)</span>
                </span>
                <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={draftKey}
                    onChange={(e) => setDraftKey(e.target.value)}
                    placeholder="AIzaSy…"
                    className="min-w-0 flex-1 bg-transparent font-mono text-xs text-slate-100 outline-none placeholder:text-slate-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((v) => !v)}
                    className="text-slate-400 hover:text-white"
                    aria-label="Toggle API key visibility"
                  >
                    {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Sent directly to this app&apos;s <code className="font-mono">/api/agent/stream</code> route using{' '}
                  <code className="font-mono">@google/genai</code>.
                </p>
              </label>

              {/* Model selector */}
              <label className="block">
                <span className="text-xs font-medium text-slate-300">Gemini Model</span>
                <select
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-slate-100 outline-none focus:border-cyan-400"
                >
                  <option value="gemini-2.5-flash">gemini-2.5-flash (Fast, Recommended)</option>
                  <option value="gemini-2.5-pro">gemini-2.5-pro (Highest Reasoning Quality)</option>
                  <option value="gemini-2.0-flash">gemini-2.0-flash (Legacy Fast)</option>
                </select>
              </label>

              {/* Privacy, Consent & Legal Links */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white">
                    <ShieldCheck className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                    Privacy &amp; Compliance
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      openPrivacySettings();
                    }}
                    className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/20"
                  >
                    Privacy Choices
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-300">
                  {COMPLIANCE_CONFIG.routes.map((r) => (
                    <Link
                      key={r.path}
                      href={r.path}
                      onClick={() => setOpen(false)}
                      className="underline hover:text-cyan-300"
                    >
                      {r.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraftKey('');
                  setGeminiApiKey('');
                  setSimulationMode(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 px-3 py-2 text-xs text-slate-300 transition hover:border-rose-500/50 hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear Key
              </button>

              <div className="flex items-center gap-2">
                {savedToast && (
                  <span className="text-xs font-medium text-emerald-400">Saved!</span>
                )}
                <button
                  type="button"
                  onClick={handleSave}
                  className="rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400 px-5 py-2 text-xs font-semibold text-slate-950 transition hover:brightness-110"
                >
                  Save Settings
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
