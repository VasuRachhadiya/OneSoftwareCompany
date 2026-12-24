'use client';

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
  X,
} from 'lucide-react';
import { assembleLivePreviewHtml, exportProjectAsZip } from '@/lib/assembler';
import { useStudioStore } from '@/store/useStudioStore';
import { cn } from '@/lib/utils';
import { AiGeneratedBadge } from '@/compliance/AiDisclosure';

type Viewport = 'desktop' | 'tablet' | 'mobile';

export function LivePreviewModal() {
  const open = useStudioStore((s) => s.previewModalOpen);
  const setOpen = useStudioStore((s) => s.setPreviewModalOpen);
  const files = useStudioStore((s) => s.files);
  const templateId = useStudioStore((s) => s.templateId);
  const projectTitle = useStudioStore((s) => s.projectTitle);
  const currentPrompt = useStudioStore((s) => s.currentPrompt);
  const designTokens = useStudioStore((s) => s.designTokens);
  const copyBundle = useStudioStore((s) => s.copyBundle);
  const preferCustomPreviewHtml = useStudioStore((s) => s.preferCustomPreviewHtml);

  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [reloadNonce, setReloadNonce] = useState(0);
  const [exporting, setExporting] = useState(false);

  const previewHtml = useMemo(() => {
    if (!open) return '';
    return assembleLivePreviewHtml({
      files,
      templateId,
      projectTitle,
      designTokens,
      copyBundle,
      preferGeneratedPreview: preferCustomPreviewHtml,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, files, templateId, projectTitle, designTokens, copyBundle, preferCustomPreviewHtml, reloadNonce]);

  const fileCount = Object.keys(files).length;

  const handleExportZip = async () => {
    setExporting(true);
    try {
      await exportProjectAsZip({
        projectTitle,
        prompt: currentPrompt || `Generated ${templateId} application`,
        files,
        previewHtml,
      });
    } finally {
      setExporting(false);
    }
  };

  const frameWidth =
    viewport === 'mobile' ? '390px' : viewport === 'tablet' ? '768px' : '100%';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/82 p-3 backdrop-blur-md md:p-6"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.22 }}
            className="flex h-full max-h-[92vh] w-full max-w-[1320px] flex-col overflow-hidden rounded-2xl border border-slate-700/70 bg-[#0b1120] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Preview Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#0d1526] px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-rose-500/80" />
                  <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 truncate font-display text-sm font-bold text-white">
                    <span className="truncate">{projectTitle} — Live Preview</span>
                    <AiGeneratedBadge />
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Sandboxed iframe · {fileCount || 1} project artifact{fileCount === 1 ? '' : 's'} synchronized
                  </div>
                </div>
              </div>

              {/* Viewport toggles */}
              <div className="flex items-center gap-1 rounded-full border border-slate-700/80 bg-slate-950/80 p-1">
                {[
                  { id: 'desktop', icon: Monitor, label: 'Desktop' },
                  { id: 'tablet', icon: Tablet, label: 'Tablet' },
                  { id: 'mobile', icon: Smartphone, label: 'Mobile' },
                ].map((v) => {
                  const Icon = v.icon;
                  const active = viewport === v.id;
                  return (
                    <button
                      key={v.id}
                      onClick={() => setViewport(v.id as Viewport)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition',
                        active
                          ? 'bg-cyan-400 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{v.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setReloadNonce((n) => n + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-800/70 text-slate-300 transition hover:text-white"
                  title="Reload preview"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
                <button
                  onClick={handleExportZip}
                  disabled={exporting}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400 px-4 text-xs font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  {exporting ? 'Packaging…' : 'Download Full Project (.zip)'}
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-800/70 text-slate-300 transition hover:text-white"
                  aria-label="Close preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Iframe Stage */}
            <div className="flex flex-1 items-center justify-center overflow-auto bg-[#060911] p-3 md:p-5">
              <div
                className={cn(
                  'h-full overflow-hidden bg-[#070b14] transition-all duration-300',
                  viewport === 'desktop'
                    ? 'w-full rounded-xl border border-slate-800'
                    : 'rounded-[24px] border-[6px] border-slate-700 shadow-2xl'
                )}
                style={{ width: frameWidth, maxWidth: '100%' }}
              >
                <iframe
                  key={reloadNonce}
                  title={`${projectTitle} Live Preview`}
                  sandbox="allow-scripts allow-modals"
                  srcDoc={previewHtml}
                  className="h-full w-full border-0 bg-[#070b14]"
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
