'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Check, Copy, Download, FileCode2, Save } from 'lucide-react';
import { useStudioStore } from '@/store/useStudioStore';
import { AgentId } from '@/types/studio';
import { cn } from '@/lib/utils';
import { useConsentStore } from '@/compliance/consentStore';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#0b1120] text-xs font-mono text-slate-400">
      Initializing Monaco Editor…
    </div>
  ),
});

interface CodeEditorPaneProps {
  agentId: AgentId;
}

export function CodeEditorPane({ agentId }: CodeEditorPaneProps) {
  const files = useStudioStore((s) => s.files);
  const theme = useStudioStore((s) => s.theme);
  const upsertFile = useStudioStore((s) => s.upsertFile);

  const agentFiles = Object.values(files).filter((f) => f.agentId === agentId);
  const allFiles = Object.values(files);
  const displayFiles = agentFiles.length > 0 ? agentFiles : allFiles;

  const [selectedPath, setSelectedPath] = useState<string>(displayFiles[0]?.path ?? '');
  const [showAllFiles, setShowAllFiles] = useState(false);
  const [copied, setCopied] = useState(false);
  const [monacoFailed, setMonacoFailed] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const externalEditorCdn = useConsentStore((s) => s.prefs.externalEditorCdn);
  const openConsentSettings = useConsentStore((s) => s.openSettings);
  const useRemoteMonaco = externalEditorCdn && !monacoFailed;

  const visibleList = showAllFiles ? allFiles : agentFiles.length > 0 ? agentFiles : allFiles;

  useEffect(() => {
    if (!visibleList.some((f) => f.path === selectedPath)) {
      setSelectedPath(visibleList[0]?.path ?? '');
    }
  }, [agentId, visibleList, selectedPath]);

  const activeFile = files[selectedPath] ?? visibleList[0];

  const handleChange = (nextVal: string | undefined) => {
    if (!activeFile || nextVal === undefined) return;
    upsertFile(
      {
        path: activeFile.path,
        content: nextVal,
        agentId: activeFile.agentId,
      },
      false
    );
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 650);
  };

  const handleExplicitSave = () => {
    if (!activeFile) return;
    upsertFile(
      {
        path: activeFile.path,
        content: activeFile.content,
        agentId: activeFile.agentId,
      },
      true
    );
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 900);
  };

  const handleCopy = async () => {
    if (!activeFile) return;
    await navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  const handleDownload = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.path.split('/').pop() || 'artifact.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!activeFile) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-700/60 p-8 text-center">
        <FileCode2 className="mb-3 h-8 w-8 text-slate-500" />
        <p className="text-sm font-medium text-slate-300">No artifacts generated yet</p>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          Issue a command in the Boss Command Bar below to populate this workstation&apos;s files and
          edit them live here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid h-full min-h-[340px] grid-cols-1 overflow-hidden rounded-xl border border-slate-700/50 bg-[#080d18] md:grid-cols-[230px_1fr]">
      {/* File Explorer Sidebar */}
      <aside className="flex flex-col border-b border-slate-800 bg-[#0a101e] md:border-b-0 md:border-r">
        <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-2.5">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Artifacts ({visibleList.length})
          </span>
          {allFiles.length > agentFiles.length && (
            <button
              onClick={() => setShowAllFiles((v) => !v)}
              className="rounded px-1.5 py-0.5 font-mono text-[10px] text-cyan-400 transition hover:bg-cyan-500/10"
            >
              {showAllFiles ? 'Mine' : 'All'}
            </button>
          )}
        </div>
        <div className="flex-1 space-y-0.5 overflow-y-auto p-2">
          {visibleList.map((file) => {
            const active = file.path === activeFile.path;
            const fileName = file.path.split('/').pop() ?? file.path;
            const folder = file.path.includes('/') ? file.path.slice(0, file.path.lastIndexOf('/')) : '';
            return (
              <button
                key={file.path}
                onClick={() => setSelectedPath(file.path)}
                className={cn(
                  'flex w-full flex-col items-start rounded-lg px-2.5 py-2 text-left transition',
                  active
                    ? 'bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-500/35'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                )}
              >
                <span className="w-full truncate font-mono text-xs font-medium">{fileName}</span>
                {folder && (
                  <span className="w-full truncate font-mono text-[10px] text-slate-500">
                    {folder}/
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </aside>

      {/* Editor Surface */}
      <div className="flex min-h-0 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#0b1222] px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <FileCode2 className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
            <span className="truncate font-mono text-xs text-slate-200">{activeFile.path}</span>
            <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-400">
              {activeFile.language}
            </span>
            {savedFlash && (
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                Synced to VFS
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleExplicitSave}
              className="flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-800/70 px-2 py-1 text-[11px] font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-200"
              title="Commit edit to studio event log"
            >
              <Save className="h-3 w-3" />
              Save
            </button>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-800/70 px-2 py-1 text-[11px] font-medium text-slate-200 transition hover:border-slate-500"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-800/70 px-2 py-1 text-[11px] font-medium text-slate-200 transition hover:border-slate-500"
            >
              <Download className="h-3 w-3" />
            </button>
          </div>
        </div>

        <div className="relative min-h-[280px] flex-1">
          {useRemoteMonaco ? (
            <MonacoEditor
              height="100%"
              language={activeFile.language === 'prisma' ? 'graphql' : activeFile.language}
              value={activeFile.content}
              theme={theme === 'dark' ? 'vs-dark' : 'vs-dark'}
              onChange={handleChange}
              onMount={() => setMonacoFailed(false)}
              options={{
                minimap: { enabled: false },
                fontSize: 12.5,
                lineHeight: 20,
                fontFamily: 'JetBrains Mono, ui-monospace, monospace',
                wordWrap: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 12, bottom: 12 },
              }}
            />
          ) : (
            <textarea
              aria-label={`Code editor for ${activeFile.path}`}
              value={activeFile.content}
              onChange={(e) => handleChange(e.target.value)}
              spellCheck={false}
              className="h-full w-full resize-none bg-[#080d18] p-4 font-mono text-xs leading-5 text-slate-100 outline-none"
            />
          )}
          {/* Fallback / consent toggle for external Monaco CDN */}
          <button
            type="button"
            onClick={() => {
              if (!externalEditorCdn) {
                openConsentSettings();
              } else {
                setMonacoFailed((v) => !v);
              }
            }}
            className="absolute bottom-2 right-3 rounded bg-slate-900/90 px-2 py-0.5 font-mono text-[10px] text-slate-400 transition hover:text-slate-100"
          >
            {!externalEditorCdn
              ? 'Enable Monaco CDN'
              : monacoFailed
                ? 'Use Monaco'
                : 'Plain Editor'}
          </button>
        </div>
      </div>
    </div>
  );
}
