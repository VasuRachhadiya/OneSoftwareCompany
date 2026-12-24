'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Sparkles,
  Square,
  Target,
  Users,
} from 'lucide-react';
import { AGENT_MAP } from '@/lib/agents';
import {
  runFullTeamProject,
  runTargetedAgentCommand,
  stopActiveRun,
} from '@/lib/orchestrator';
import { PROJECT_TEMPLATES } from '@/lib/templates';
import { useStudioStore } from '@/store/useStudioStore';
import { TemplateId } from '@/types/studio';
import { cn } from '@/lib/utils';
import { AiInteractionNotice } from '@/compliance/AiDisclosure';

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function BossCommandBar() {
  const viewMode = useStudioStore((s) => s.viewMode);
  const selectedAgentId = useStudioStore((s) => s.selectedAgentId);
  const isRunning = useStudioStore((s) => s.isRunning);
  const isSpeechListening = useStudioStore((s) => s.isSpeechListening);
  const setSpeechListening = useStudioStore((s) => s.setSpeechListening);
  const simulationMode = useStudioStore((s) => s.simulationMode);
  const geminiApiKey = useStudioStore((s) => s.geminiApiKey);
  const serverKeyAvailable = useStudioStore((s) => s.serverKeyAvailable);
  const theme = useStudioStore((s) => s.theme);

  const [input, setInput] = useState('');
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const isTargeted = viewMode === 'monitor' && selectedAgentId !== null;
  const targetMeta = isTargeted && selectedAgentId ? AGENT_MAP[selectedAgentId] : null;
  const isLive = !simulationMode && (Boolean(geminiApiKey) || serverKeyAvailable);
  const isDark = theme === 'dark';

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const prompt = input.trim();
    if (!prompt || isRunning) return;
    setInput('');
    if (isTargeted && selectedAgentId) {
      void runTargetedAgentCommand(selectedAgentId, prompt);
    } else {
      void runFullTeamProject(prompt);
    }
  };

  const handleTemplateClick = (templateId: TemplateId, prompt: string) => {
    if (isRunning) return;
    void runFullTeamProject(prompt, templateId);
  };

  const handleToggleVoice = () => {
    if (typeof window === 'undefined') return;

    if (isSpeechListening) {
      recognitionRef.current?.stop();
      setSpeechListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechCtor) {
      setVoiceNote('Voice input requires Chrome/Edge Web Speech API.');
      window.setTimeout(() => setVoiceNote(null), 3200);
      return;
    }

    try {
      const rec = new SpeechCtor();
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = 'en-US';
      rec.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInput(transcript.trim());
      };
      rec.onerror = () => {
        setSpeechListening(false);
        setVoiceNote('Microphone permission denied or unavailable.');
        window.setTimeout(() => setVoiceNote(null), 3000);
      };
      rec.onend = () => {
        setSpeechListening(false);
      };
      recognitionRef.current = rec;
      rec.start();
      setSpeechListening(true);
    } catch {
      setSpeechListening(false);
      setVoiceNote('Unable to start microphone capture.');
      window.setTimeout(() => setVoiceNote(null), 3000);
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center px-3 pb-7 md:px-6 md:pb-8">
      {/* Unavoidable EU AI Act Art. 50 notice before first interaction */}
      <AiInteractionNotice />

      {/* Quick-start templates (table view) OR targeted quick commands (monitor view) */}
      <div className="pointer-events-auto mb-2 flex max-w-4xl flex-wrap items-center justify-center gap-1.5">
        {isTargeted && targetMeta
          ? targetMeta.quickCommands.map((cmd) => (
              <button
                key={cmd}
                disabled={isRunning}
                onClick={() => void runTargetedAgentCommand(targetMeta.id, cmd)}
                className="studio-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition hover:border-cyan-400/50 disabled:opacity-45"
              >
                <Sparkles className="h-3 w-3" style={{ color: targetMeta.accentColor }} />
                {cmd}
              </button>
            ))
          : PROJECT_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                disabled={isRunning}
                onClick={() => handleTemplateClick(tpl.id, tpl.prompt)}
                className="studio-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition hover:border-cyan-400/50 disabled:opacity-45"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: tpl.primaryAccent }}
                />
                {tpl.label}
              </button>
            ))}
      </div>

      {/* Main Command Input Dock */}
      <form
        onSubmit={handleSubmit}
        className="pointer-events-auto studio-glass flex w-full max-w-4xl items-center gap-2 rounded-2xl p-2 pl-3 md:gap-2.5 md:rounded-full md:py-2 md:pl-3.5 md:pr-2"
      >
        {/* Mode badge: Global Team vs Targeted Employee */}
        <div
          className={cn(
            'hidden shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold sm:flex',
            isTargeted
              ? 'bg-purple-500/20 text-purple-200 ring-1 ring-purple-400/35'
              : isDark
                ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/25'
                : 'bg-sky-600/12 text-sky-700 ring-1 ring-sky-600/25'
          )}
          style={
            isTargeted && targetMeta
              ? {
                  backgroundColor: `${targetMeta.accentColor}22`,
                  color: targetMeta.accentColor,
                  boxShadow: `inset 0 0 0 1px ${targetMeta.accentColor}50`,
                }
              : undefined
          }
        >
          {isTargeted && targetMeta ? (
            <>
              <Target className="h-3.5 w-3.5" />
              {targetMeta.shortName}
            </>
          ) : (
            <>
              <Users className="h-3.5 w-3.5" />
              All 8 Agents
            </>
          )}
        </div>

        {/* Prompt Input */}
        <input
          aria-label={isTargeted && targetMeta ? `Command for ${targetMeta.name}` : 'Command for OneSoftwareCompany AI team'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            isTargeted && targetMeta
              ? `Direct ${targetMeta.name}… e.g. "${targetMeta.quickCommands[0]}"`
              : 'Command OneSoftwareCompany… e.g. "Build an AI SaaS landing page called Orbit"'
          }
          className="min-w-0 flex-1 bg-transparent px-1 text-xs outline-none placeholder:opacity-55 md:text-sm"
        />

        {/* Engine tag */}
        <span
          className={cn(
            'hidden shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide md:inline-block',
            isLive
              ? 'bg-emerald-500/15 text-emerald-400'
              : 'bg-amber-500/15 text-amber-400'
          )}
        >
          {isLive ? 'Gemini' : 'Demo'}
        </span>

        {/* Voice Command Mic Button */}
        <button
          type="button"
          onClick={handleToggleVoice}
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition',
            isSpeechListening
              ? 'animate-pulse border-rose-400 bg-rose-500/20 text-rose-300'
              : isDark
                ? 'border-slate-700 bg-slate-800/70 text-slate-300 hover:border-cyan-400/50 hover:text-white'
                : 'border-slate-300 bg-white/80 text-slate-700 hover:border-sky-500'
          )}
          aria-label={isSpeechListening ? 'Stop voice recording' : 'Start voice command'}
          title={isSpeechListening ? 'Stop listening' : 'Speak Boss command (Web Speech API)'}
        >
          {isSpeechListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>

        {/* Submit or Stop button */}
        {isRunning ? (
          <button
            type="button"
            onClick={stopActiveRun}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-rose-500 px-4 text-xs font-semibold text-white transition hover:bg-rose-400"
          >
            <Square className="h-3 w-3 fill-current" />
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400 px-4 text-xs font-semibold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Send className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isTargeted ? 'Update' : 'Launch'}</span>
          </button>
        )}
      </form>

      {voiceNote && (
        <div className="pointer-events-auto mt-1.5 rounded-full bg-slate-900/90 px-3 py-1 text-[11px] text-amber-300 ring-1 ring-amber-400/30">
          {voiceNote}
        </div>
      )}
    </div>
  );
}
