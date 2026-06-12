import type { SourceConfidence } from './sourceConfidence';

// Tools + skill tree. Ported from the POLI kit fork.
export type ToolId = string;

export interface ToolBonus {
  incidentId: string;
  actionBonus?: number;
  timeBonus?: number;
  radiusBonus?: number;
}

export type ToolCategory = 'water' | 'rescue' | 'signal' | 'medical' | 'utility';
export const TOOL_CATEGORIES: ToolCategory[] = ['water', 'rescue', 'signal', 'medical', 'utility'];

export interface ToolDefinition {
  id: ToolId;
  name: string;
  nameZhTW?: string;
  description: string;
  icon: string;
  unlockTrustWithJin: number; // 0 = no trust gate
  unlockLevel: number;
  incidentBonus?: ToolBonus;
  prerequisites?: string[];  // tool ids that must be unlocked first (skill-tree edges)
  maxUpgrade?: number;
  upgradeBonusPerLevel?: number;
  category?: ToolCategory;
  cooldownSec?: number;
  useDurationSec?: number;
  vfxColor?: string;
  stageAffinity?: 'action' | 'waypoints' | 'any';
  synergyToolIds?: string[];
  sourceConfidence: SourceConfidence;
}
