export type AgentId =
  | 'architect'
  | 'designer'
  | 'frontend'
  | 'backend'
  | 'database'
  | 'copywriter'
  | 'qa'
  | 'devops';

export type AgentStatus = 'idle' | 'working' | 'waiting' | 'completed' | 'error';

export type ThemeMode = 'dark' | 'light';

export type ViewMode = 'table' | 'focusing' | 'monitor';

export type CameraTarget =
  | 'table'
  | 'reception'
  | 'bossCabin'
  | 'cabins'
  | 'snacks'
  | 'gameZone'
  | 'washroom';

export type TemplateId = 'saas' | 'portfolio' | 'ecommerce' | 'dashboard';

export interface FileEntry {
  path: string;
  content: string;
  language: string;
  agentId: AgentId;
  updatedAt: number;
  summary?: string;
}

export interface AgentWorkstationMeta {
  id: AgentId;
  name: string;
  shortName: string;
  role: string;
  department: string;
  seatIndex: number;
  /** Angle around table in radians (0 = +Z front facing camera) */
  angle: number;
  accentColor: string;
  badgeText: string;
  dependencies: AgentId[];
  monitorStyle:
    | 'blueprint'
    | 'design'
    | 'code'
    | 'terminal'
    | 'schema'
    | 'editorial'
    | 'tests'
    | 'pipeline';
  defaultFileHint: string;
  systemPrompt: string;
  quickCommands: string[];
}

export interface TestCaseResult {
  id: string;
  suite: string;
  name: string;
  status: 'pass' | 'fail' | 'running';
  durationMs: number;
  detail?: string;
}

export interface DesignTokens {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  fontDisplay: string;
  fontBody: string;
  radius: string;
  spacingUnit: string;
}

export interface AgentState {
  id: AgentId;
  status: AgentStatus;
  progress: number; // 0-100
  currentTask: string;
  thoughtStream: string;
  lastError: string | null;
  startedAt: number | null;
  completedAt: number | null;
  outputFiles: string[];
  lastCommand: string | null;
  metrics: {
    tokensApprox: number;
    iterations: number;
  };
}

export interface CollaborationEvent {
  id: string;
  timestamp: number;
  from: AgentId | 'boss';
  to: AgentId | 'all';
  label: string;
  type: 'command' | 'handoff' | 'artifact' | 'edit' | 'complete' | 'error';
}

export interface DataPulse {
  id: string;
  from: AgentId;
  to: AgentId;
  color: string;
  label: string;
  createdAt: number;
  durationMs: number;
}

export interface ProjectTemplate {
  id: TemplateId;
  label: string;
  shortLabel: string;
  prompt: string;
  projectTitle: string;
  tagline: string;
  primaryAccent: string;
  secondaryAccent: string;
}

export const STATUS_COLORS: Record<AgentStatus, string> = {
  idle: '#64748b',
  working: '#22d3ee',
  waiting: '#f59e0b',
  completed: '#10b981',
  error: '#ef4444',
};

export const STATUS_LABELS: Record<AgentStatus, string> = {
  idle: 'Idle',
  working: 'Working',
  waiting: 'Waiting',
  completed: 'Completed',
  error: 'Attention',
};
