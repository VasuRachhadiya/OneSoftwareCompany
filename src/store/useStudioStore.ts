'use client';

import { create } from 'zustand';
import {
  AgentId,
  AgentState,
  CameraTarget,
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
  cameraTarget: CameraTarget;
  selectedAgentId: AgentId | null;
  hoveredAgentId: AgentId | null;
  previewModalOpen: boolean;
  settingsModalOpen: boolean;
  activityOpen: boolean;
  receptionOpen: boolean;
  receptionMessage: string;
  receptionStatus: string;
  receptionLastOrder: string | null;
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
  setCameraTarget: (target: CameraTarget) => void;
  setViewMode: (mode: ViewMode) => void;
  backToTable: () => void;
  setPreviewModalOpen: (open: boolean) => void;
  setSettingsModalOpen: (open: boolean) => void;
  setActivityOpen: (open: boolean) => void;
  setReceptionOpen: (open: boolean) => void;
  commandReceptionist: (instruction: string) => void;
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
  cameraTarget: 'table',
  selectedAgentId: null,
  hoveredAgentId: null,
  previewModalOpen: false,
  settingsModalOpen: false,
  activityOpen: false,
  receptionOpen: false,
  receptionMessage: 'Welcome back, Boss! How can I assist the office today?',
  receptionStatus: 'Standing by at Reception',
  receptionLastOrder: null,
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
      cameraTarget: 'table',
      receptionOpen: false,
      viewMode: currentMode === 'monitor' ? 'monitor' : 'focusing',
    });
  },

  setCameraTarget: (cameraTarget) =>
    set({
      cameraTarget,
      viewMode: 'table',
      selectedAgentId: null,
    }),

  setViewMode: (viewMode) => set({ viewMode }),

  backToTable: () => {
    set({
      viewMode: 'table',
      cameraTarget: 'table',
      selectedAgentId: null,
    });
  },

  setPreviewModalOpen: (previewModalOpen) => set({ previewModalOpen }),
  setSettingsModalOpen: (settingsModalOpen) => set({ settingsModalOpen }),
  setActivityOpen: (activityOpen) => set({ activityOpen }),
  setReceptionOpen: (receptionOpen) => set({ receptionOpen }),

  commandReceptionist: (instruction) => {
    const clean = instruction.trim();
    if (!clean) return;
    const lower = clean.toLowerCase();
    let reply = `On it, Boss! "${clean}" — I've noted it on the front desk log and notified the office staff.`;
    let status = 'Handling Boss request';

    if (/(light|bright|day|morning|sun)/.test(lower)) {
      get().setTheme('light');
      reply = 'Opening the blinds and switching the office to Bright Daylight Mode, Boss!';
      status = 'Switched office lights to Daylight';
    } else if (/(dark|night|evening|dim)/.test(lower)) {
      get().setTheme('dark');
      reply = 'Dimming the studio lights for Evening Executive Mode, Boss!';
      status = 'Switched office lights to Evening';
    } else if (/(boss cabin|ceo|vasu|my office|my cabin|cabin)/.test(lower)) {
      get().setCameraTarget('bossCabin');
      reply = 'Right this way, Vasu — showing you your private CEO Suite!';
      status = 'Escorting Boss to CEO Suite';
    } else if (/(manager|hr|talent)/.test(lower)) {
      get().setCameraTarget('cabins');
      reply = 'Directing your view to the Manager & HR private cabins!';
      status = 'Showing Manager & HR cabins';
    } else if (/(game|ping pong|foosball|play|break|relax)/.test(lower)) {
      get().setCameraTarget('gameZone');
      reply = 'Heading over to the Game & Chill Zone — ping-pong table is ready!';
      status = 'Showing Game Zone';
    } else if (/(washroom|restroom|toilet|wc|bathroom)/.test(lower)) {
      get().setCameraTarget('washroom');
      reply = 'The Washroom is right in the south-east bay, freshly serviced!';
      status = 'Showing Washroom location';
    } else if (/(coffee|tea|espresso|drink|water|snack|pantry|food)/.test(lower)) {
      get().setCameraTarget('snacks');
      reply = 'Fresh espresso, cold drinks, and snacks are stocked at the Coffee Point & Snacks Area!';
      status = 'Coffee & snacks area ready';
    } else if (/(greet|welcome|visitor|guest|client)/.test(lower)) {
      reply = 'Visitors greeted warmly at the front desk with lobby passes and escorted to the sofa lounge!';
      status = 'Greeting visitors at lobby';
    } else if (/(meeting|standup|announce|team|all hands)/.test(lower)) {
      reply = 'Broadcasted your standup announcement across all 8 engineering workstations!';
      status = 'Announced team standup';
    } else if (/(table|back|overview|center)/.test(lower)) {
      get().backToTable();
      reply = 'Returning your view to the main octagonal engineering table, Boss!';
      status = 'Standing by at Reception';
    } else if (/(ac|air|temp|cold|cool|warm)/.test(lower)) {
      reply = 'Adjusted both studio split Inverter AC units to a crisp 22°C for the team!';
      status = 'Office AC set to 22°C';
    }

    set({
      receptionMessage: reply,
      receptionStatus: status,
      receptionLastOrder: clean,
    });
    get().addEvent({
      from: 'boss',
      to: 'all',
      label: `Receptionist order: "${clean}" → ${status}`,
      type: 'command',
    });
  },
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
