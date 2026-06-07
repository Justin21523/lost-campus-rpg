// Phase 92 — an Editor-authored battle encounter: a multi-enemy team + optional boss
// phases, battle dialogue, rewards. Persisted to its own store; started via
// startEditorEncounter (linked from a Phase 91 battleTrigger). Never writes source files.
import type { BattleWinCondition } from './battle';

export interface EditorEnemySlot {
  yokaiId: string;
  level: number;
  slotId: number;
  behaviorProfileId?: string; // AI_PROFILES id (standard/aggressive/defensive/boss_p1…)
  isBoss?: boolean;
}

export interface EditorBossPhase {
  hpThreshold: number;        // phase active at/below this hp fraction (phase 1 = 1.0)
  phaseName: string;
  unlockedSkillIds: string[];
  dialogueLine?: string;      // shown on entering the phase
  statModifier?: { attackMult?: number; defenseMult?: number };
}

export interface EditorBattleDialogue {
  battleStart?: string[];
  lowHp?: string[];
  useSpecial?: string[];
  bossPhaseChange?: string[];
  victory?: string[];
  defeat?: string[];
}

export interface EditorEncounterRewards {
  itemIds?: string[];
  bonusExp?: number;
  worldFlags?: string[];
}

export type EditorEncounterType = 'normal' | 'boss' | 'ambush' | 'event';

export interface EditorEncounter {
  id: string;
  displayName: string;
  encounterType: EditorEncounterType;
  zoneId: string;
  position?: [number, number, number]; // Phase 101 — world marker, draggable with the gizmo
  triggerId?: string;          // links to a Phase 91 battleTrigger
  recommendedLevel: number;
  enemyTeam: EditorEnemySlot[];
  bossProfileId?: string;
  formationId?: string;
  rewards?: EditorEncounterRewards;
  relatedQuestIds: string[];
  battleDialogueSetId?: string;
  bossPhases?: EditorBossPhase[];
  battleDialogue?: EditorBattleDialogue;
  winCondition?: BattleWinCondition; // Phase 100 — default defeatAll
}

export function createDefaultEncounter(id: string, zoneId: string): EditorEncounter {
  return {
    id,
    displayName: 'New Encounter',
    encounterType: 'normal',
    zoneId,
    position: [0, 0, 0],
    recommendedLevel: 5,
    enemyTeam: [],
    relatedQuestIds: [],
    bossPhases: [],
    battleDialogue: {},
  };
}
