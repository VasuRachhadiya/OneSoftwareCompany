import { AgentId } from '@/types/studio';
import { AGENT_MAP } from '@/lib/agents';

export const TABLE_RADIUS = 3.9;
export const WORKSTATION_RADIUS = 2.65;
export const TABLE_TOP_Y = 0;
export const FLOOR_Y = -1.65;

export const MONITOR_LOCAL_POS: [number, number, number] = [0, 0.52, -0.14];
export const MONITOR_WIDTH = 1.18;
export const MONITOR_HEIGHT = 0.66;
export const MONITOR_CURVE = 0.14;

export function getWorkstationPosition(agentId: AgentId): [number, number, number] {
  const angle = AGENT_MAP[agentId].angle;
  return [
    Math.sin(angle) * WORKSTATION_RADIUS,
    TABLE_TOP_Y,
    Math.cos(angle) * WORKSTATION_RADIUS,
  ];
}

export function getWorkstationHubPosition(agentId: AgentId): [number, number, number] {
  const angle = AGENT_MAP[agentId].angle;
  const r = WORKSTATION_RADIUS - 0.58;
  return [Math.sin(angle) * r, TABLE_TOP_Y + 0.18, Math.cos(angle) * r];
}
