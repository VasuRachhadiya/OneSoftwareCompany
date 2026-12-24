'use client';

import { create } from 'zustand';
import {
  AgentId,
  AgentState,
  CollaborationEvent,
  DataPulse,
  DesignTokens,
  FileEntry,
  TemplateId,
  TestCaseResult,
  ThemeMode,
  ViewMode,
} from '@/types/studio';
import { AGENT_IDS } from '@/lib/agents';
import { buildProjectContextFromPrompt, CopyBundle, PROJECT_TEMPLATES } from '@/lib/templates';
import { detectLanguage, safeParseJson } from '@/lib/utils';

const defaultTpl = PROJECT_TEMPLATES[0];
const initialContext = buildProjectContextFromPrompt(defaultTpl.prompt, defaultTpl.id);

function createInitialAgentStates(): Record<AgentId, AgentState> {
  return AGENT_IDS.reduce((acc, id) => {
    acc[id] = {
      id,
      status: 'idle',
      progress: 0,
      currentTask: 'Standing by for Boss command',
      thoughtStream: '',
      lastError: null,
      startedAt: null,
      completedAt: null,
      outputFiles: [],
      lastCommand: null,
      metrics: {
        tokensApprox: 0,
        iterations: 0,
      },
    };
    return acc;
  }, {} as Record<AgentId, AgentState>);
}

const API_KEY_STORAGE = 'osc_gemini_api_key';
const MODEL_STORAGE = 'osc_gemini_model';
const THEME_STORAGE = 'osc_theme';

export interface StudioStore {
  // Project metadata
  projectTitle: string;
  currentPrompt: string;
  templateId: TemplateId;
  isRunning: boolean;
  hasGeneratedProject: boolean;
  activeRunId: number;

  // UI / Camera state
  theme: ThemeMode;
  viewMode: ViewMode;
  selectedAgentId: AgentId | null;
  hoveredAgentId: AgentId | null;
  previewModalOpen: boolean;
  settingsModalOpen: boolean;
  activityOpen: boolean;
  isSpeechListening: boolean;

  // AI config
  geminiApiKey: string;
  serverKeyAvailable: boolean;
  modelName: string;
  simulationMode: boolean;

  // Studio entities
  agents: Record<AgentId, AgentState>;
  files: Record<string, FileEntry>;
  designTokens: DesignTokens;
  copyBundle: CopyBundle;
  testResults: TestCaseResult[];
  events: CollaborationEvent[];
  pulses: DataPulse[];
  preferCustomPreviewHtml: boolean;

  // Actions
  hydrateFromStorage: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setProjectTitle: (title: string) => void;
  setCurrentPrompt: (prompt: string) => void;
  setTemplateId: (templateId: TemplateId) => void;
  setHoveredAgent: (agentId: AgentId | null) => void;
  focusAgent: (agentId: AgentId) => void;
  setViewMode: (mode: ViewMode) => void;
  backToTable: () => void;
  setPreviewModalOpen: (open: boolean) => void;
  setSettingsModalOpen: (open: boolean) => void;
  setActivityOpen: (open: boolean) => void;
  setSpeechListening: (listening: boolean) => void;
  setGeminiApiKey: (key: string) => void;
  setServerKeyAvailable: (available: boolean) => void;
  setModelName: (model: string) => void;
  setSimulationMode: (enabled: boolean) => void;
  setRunning: (running: boolean, runId?: number) => void;
  setHasGeneratedProject: (val: boolean) => void;
  setPreferCustomPreviewHtml: (val: boolean) => void;

  // Agent & VFS actions
  resetForNewRun: (prompt: string, title: string, templateId: TemplateId, tokens: DesignTokens, copy: CopyBundle) => void;
  updateAgent: (agentId: AgentId, patch: Partial<AgentState>) => void;
  appendAgentStream: (agentId: AgentId, chunk: string) => void;
  upsertFile: (file: { path: string; content: string; agentId: AgentId; summary?: string }, recordEvent?: boolean) => void;
  setDesignTokens: (tokens: Partial<DesignTokens>) => void;
  setCopyBundle: (copy: Partial<CopyBundle>) => void;
  setTestResults: (results: TestCaseResult[]) => void;
  addEvent: (event: Omit<CollaborationEvent, 'id' | 'timestamp'>) => void;
  emitPulse: (from: AgentId, to: AgentId, color: string, label: string, durationMs?: number) => void;
  pruneOldPulses: () => void;
}

export const useStudioStore = create<StudioStore>((set, get) => ({
  projectTitle: initialContext.title,
  currentPrompt: '',
  templateId: defaultTpl.id,
  isRunning: false,
  hasGeneratedProject: false,
  activeRunId: 0,

  theme: 'dark',
  viewMode: 'table',
  selectedAgentId: null,
  hoveredAgentId: null,
  previewModalOpen: false,
  settingsModalOpen: false,
  activityOpen: false,
  isSpeechListening: false,

  geminiApiKey: '',
  serverKeyAvailable: false,
  modelName: 'gemini-2.5-flash',
  simulationMode: true,

  agents: createInitialAgentStates(),
  files: {},
  designTokens: initialContext.tokens,
  copyBundle: initialContext.copy,
  testResults: [],
  events: [
    {
      id: 'init-1',
      timestamp: Date.now(),
      from: 'boss',
      to: 'all',
      label: 'OneSoftwareCompany studio online. Issue a prompt or pick a quick-start template.',
      type: 'command',
    },
  ],
  pulses: [],
  preferCustomPreviewHtml: false,

  hydrateFromStorage: () => {
    if (typeof window === 'undefined') return;
    const savedKey = localStorage.getItem(API_KEY_STORAGE) ?? '';
    const savedModel = localStorage.getItem(MODEL_STORAGE) ?? 'gemini-2.5-flash';
    const savedTheme = localStorage.getItem(THEME_STORAGE);
    const theme: ThemeMode = savedTheme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    set({
      geminiApiKey: savedKey,
      modelName: savedModel,
      theme,
      simulationMode: !savedKey,
    });
  },

  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(THEME_STORAGE, theme);
      document.documentElement.dataset.theme = theme;
    }
    set({ theme });
  },

  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },

  setProjectTitle: (projectTitle) => set({ projectTitle }),
  setCurrentPrompt: (currentPrompt) => set({ currentPrompt }),
  setTemplateId: (templateId) => set({ templateId }),
  setHoveredAgent: (hoveredAgentId) => set({ hoveredAgentId }),

  focusAgent: (agentId) => {
    const currentMode = get().viewMode;
    set({
      selectedAgentId: agentId,
      viewMode: currentMode === 'monitor' ? 'monitor' : 'focusing',
    });
  },

  setViewMode: (viewMode) => set({ viewMode }),

  backToTable: () => {
    set({
      viewMode: 'table',
      selectedAgentId: null,
    });
  },

  setPreviewModalOpen: (previewModalOpen) => set({ previewModalOpen }),
  setSettingsModalOpen: (settingsModalOpen) => set({ settingsModalOpen }),
  setActivityOpen: (activityOpen) => set({ activityOpen }),
  setSpeechListening: (isSpeechListening) => set({ isSpeechListening }),

  setGeminiApiKey: (geminiApiKey) => {
    if (typeof window !== 'undefined') {
      if (geminiApiKey.trim()) {
        localStorage.setItem(API_KEY_STORAGE, geminiApiKey.trim());
      } else {
        localStorage.removeItem(API_KEY_STORAGE);
      }
    }
    set({
      geminiApiKey: geminiApiKey.trim(),
      simulationMode: !geminiApiKey.trim() && !get().serverKeyAvailable,
    });
  },

  setServerKeyAvailable: (serverKeyAvailable) => {
    set((state) => ({
      serverKeyAvailable,
      simulationMode: !state.geminiApiKey && !serverKeyAvailable ? true : state.simulationMode,
    }));
  },

  setModelName: (modelName) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(MODEL_STORAGE, modelName);
    }
    set({ modelName });
  },

  setSimulationMode: (simulationMode) => set({ simulationMode }),

  setRunning: (isRunning, runId) =>
    set((state) => ({
      isRunning,
      activeRunId: runId !== undefined ? runId : state.activeRunId,
    })),

  setHasGeneratedProject: (hasGeneratedProject) => set({ hasGeneratedProject }),
  setPreferCustomPreviewHtml: (preferCustomPreviewHtml) => set({ preferCustomPreviewHtml }),

  resetForNewRun: (prompt, title, templateId, tokens, copy) => {
    const freshAgents = createInitialAgentStates();
    set({
      currentPrompt: prompt,
      projectTitle: title,
      templateId,
      designTokens: tokens,
      copyBundle: copy,
      testResults: [],
      files: {},
      agents: freshAgents,
      hasGeneratedProject: false,
      preferCustomPreviewHtml: false,
    });
  },

  updateAgent: (agentId, patch) => {
    set((state) => ({
      agents: {
        ...state.agents,
        [agentId]: {
          ...state.agents[agentId],
          ...patch,
        },
      },
    }));
  },

  appendAgentStream: (agentId, chunk) => {
    set((state) => {
      const prev = state.agents[agentId];
      const nextText = prev.thoughtStream + chunk;
      return {
        agents: {
          ...state.agents,
          [agentId]: {
            ...prev,
            thoughtStream: nextText,
            metrics: {
              ...prev.metrics,
              tokensApprox: Math.max(1, Math.round(nextText.length / 4)),
            },
          },
        },
      };
    });
  },

  upsertFile: (file, recordEvent = false) => {
    const now = Date.now();
    const language = detectLanguage(file.path);
    set((state) => {
      const agent = state.agents[file.agentId];
      const outputFiles = agent.outputFiles.includes(file.path)
        ? agent.outputFiles
        : [...agent.outputFiles, file.path];

      let nextTokens = state.designTokens;
      let nextCopy = state.copyBundle;
      let nextTests = state.testResults;
      let nextCustomPreview = state.preferCustomPreviewHtml;

      if (file.path === 'design/design-tokens.json') {
        nextTokens = { ...nextTokens, ...safeParseJson<Partial<DesignTokens>>(file.content, {}) };
      } else if (file.path === 'content/copy.json') {
        nextCopy = { ...nextCopy, ...safeParseJson<Partial<CopyBundle>>(file.content, {}) };
      } else if (file.path === 'tests/qa-report.json') {
        const parsed = safeParseJson<TestCaseResult[]>(file.content, []);
        if (Array.isArray(parsed) && parsed.length > 0) nextTests = parsed;
      } else if (file.path === 'preview/index.html' && file.content.includes('</html>')) {
        // Keep token/copy-reactive builder preferred unless non-demo custom preview explicitly generated
        if (recordEvent) nextCustomPreview = true;
      }

      return {
        files: {
          ...state.files,
          [file.path]: {
            path: file.path,
            content: file.content,
            language,
            agentId: file.agentId,
            updatedAt: now,
            summary: file.summary,
          },
        },
        designTokens: nextTokens,
        copyBundle: nextCopy,
        testResults: nextTests,
        preferCustomPreviewHtml: nextCustomPreview,
        agents: {
          ...state.agents,
          [file.agentId]: {
            ...agent,
            outputFiles,
          },
        },
      };
    });

    if (recordEvent) {
      get().addEvent({
        from: 'boss',
        to: file.agentId,
        label: `Edited ${file.path}`,
        type: 'edit',
      });
    }
  },

  setDesignTokens: (tokens) =>
    set((state) => ({ designTokens: { ...state.designTokens, ...tokens } })),

  setCopyBundle: (copy) =>
    set((state) => ({ copyBundle: { ...state.copyBundle, ...copy } })),

  setTestResults: (testResults) => set({ testResults }),

  addEvent: (event) => {
    set((state) => ({
      events: [
        {
          ...event,
          id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: Date.now(),
        },
        ...state.events,
      ].slice(0, 80),
    }));
  },

  emitPulse: (from, to, color, label, durationMs = 1500) => {
    const pulse: DataPulse = {
      id: `pulse-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      from,
      to,
      color,
      label,
      createdAt: Date.now(),
      durationMs,
    };
    set((state) => ({
      pulses: [...state.pulses.filter((p) => Date.now() - p.createdAt < p.durationMs + 200), pulse].slice(-24),
    }));
  },

  pruneOldPulses: () => {
    const now = Date.now();
    set((state) => ({
      pulses: state.pulses.filter((p) => now - p.createdAt < p.durationMs + 100),
    }));
  },
}));
