// Phase 35 — Yokai party / companion / team slot types.

export type TeamSlotType = 'activeParty' | 'companion' | 'support' | 'dispatch' | 'bossTeam';
export type TeamSlotGroup = 'field' | 'dispatch' | 'boss';

export const TEAM_CAPACITY: Record<TeamSlotType, number> = {
  // Phase 41: 6-slot yokai wheel — front (1-3) + reserve (4-6).
  activeParty: 6,
  companion: 1,
  support: 2,
  dispatch: 3,
  bossTeam: 5,
};

// Phase 41: how many of the active party fight on the front line at once.
export const BATTLE_FRONT_LINE = 3;

// activeParty + companion + support are mutually exclusive (a yokai can occupy at
// most one "field" slot). dispatch and boss are independent planning groups.
export function slotGroup(type: TeamSlotType): TeamSlotGroup {
  if (type === 'dispatch') return 'dispatch';
  if (type === 'bossTeam') return 'boss';
  return 'field';
}

export interface YokaiTeamSlot {
  type: TeamSlotType;
  index: number;
  instanceId: string | null;
}

export interface YokaiTeam {
  activeParty: (string | null)[];
  companion: string | null;
  support: (string | null)[];
  dispatch: (string | null)[];
  bossTeam: (string | null)[];
}

export interface YokaiPartyPreset {
  id: string;
  name: string;
  team: Pick<YokaiTeam, 'activeParty' | 'companion' | 'support'>;
}

export interface CompanionState {
  instanceId: string | null;
}

export interface TeamValidationResult {
  valid: boolean;
  errors: string[];
}

export interface SupportBonuses {
  explorationRangeBonus: number; // extra sensor half-extent units
  dropRateBonus: number;         // 0..1 (exposed; wired later)
  friendshipGainBonus: number;   // 0..1 (exposed; wired later)
}
