import type { BattleFormation, BattleFormationPreset, BattleParticipant, BattleSlot } from '../types/battle';
import { getActiveEditorEncounter } from '../stores/editorEncounterStore';

// Phase 68 — battle formations & slot placement (static data).
// Players stand on the left (−X), enemies on the right (+X). `position` is the
// ground point; renderers lift models above it. Rotations face the field centre.
// row/column/allowedRoleTags/isSupportSlot are defined now so future phases
// (front/back rows, support slots) extend without a redesign.

// GLB yokai face +X by default (toward the enemy side), so players need no yaw
// and enemies turn 180° to face −X (toward the players). Both stay upright — this
// is a left/right (Y-axis) turn, not a forward/back tilt.
const FACE_RIGHT: [number, number, number] = [0, 0, 0];        // players face the enemies (+X)
const FACE_LEFT: [number, number, number] = [0, Math.PI, 0];   // enemies face the players (−X)

function slot(
  id: string,
  side: BattleSlot['side'],
  row: number,
  column: number,
  position: [number, number, number],
  opts: Partial<Pick<BattleSlot, 'isSupportSlot' | 'isBossSlot' | 'allowedRoleTags'>> = {},
): BattleSlot {
  return {
    id,
    side,
    row,
    column,
    position,
    rotation: side === 'player' ? FACE_RIGHT : FACE_LEFT,
    allowedRoleTags: opts.allowedRoleTags ?? [],
    isSupportSlot: opts.isSupportSlot ?? false,
    isBossSlot: opts.isBossSlot ?? false,
  };
}

export const PLAYER_THREE_SLOTS: BattleFormation = {
  id: 'player_three_slots',
  name: 'Player Trio',
  side: 'player',
  slots: [
    slot('p_f0', 'player', 0, 0, [-3.0, 0, 0]),
    slot('p_f1', 'player', 0, 1, [-4.3, 0, -1.8]),
    slot('p_f2', 'player', 0, 2, [-4.3, 0, 1.8]),
  ],
};

export const PLAYER_FIVE_SLOTS: BattleFormation = {
  id: 'player_five_slots',
  name: 'Player Squad',
  side: 'player',
  slots: [
    slot('p5_f0', 'player', 0, 0, [-3.0, 0, 0]),
    slot('p5_f1', 'player', 0, 1, [-3.3, 0, -2.1]),
    slot('p5_f2', 'player', 0, 2, [-3.3, 0, 2.1]),
    slot('p5_b0', 'player', 1, 0, [-4.8, 0, -1.1], { isSupportSlot: true }),
    slot('p5_b1', 'player', 1, 1, [-4.8, 0, 1.1], { isSupportSlot: true }),
  ],
};

export const PLAYER_SIX_SLOTS: BattleFormation = {
  id: 'player_six_slots',
  name: 'Player Full Team',
  side: 'player',
  slots: [
    slot('p6_f0', 'player', 0, 0, [-2.8, 0, 0]),
    slot('p6_f1', 'player', 0, 1, [-3.1, 0, -2.2]),
    slot('p6_f2', 'player', 0, 2, [-3.1, 0, 2.2]),
    slot('p6_b0', 'player', 1, 0, [-4.7, 0, -1.5], { isSupportSlot: true }),
    slot('p6_b1', 'player', 1, 1, [-4.9, 0, 0], { isSupportSlot: true }),
    slot('p6_b2', 'player', 1, 2, [-4.7, 0, 1.5], { isSupportSlot: true }),
  ],
};

export const ENEMY_THREE_SLOTS: BattleFormation = {
  id: 'enemy_three_slots',
  name: 'Enemy Trio',
  side: 'enemy',
  slots: [
    slot('e_f0', 'enemy', 0, 0, [3.0, 0, 0]),
    slot('e_f1', 'enemy', 0, 1, [4.3, 0, -1.8]),
    slot('e_f2', 'enemy', 0, 2, [4.3, 0, 1.8]),
  ],
};

export const ENEMY_BOSS_SLOTS: BattleFormation = {
  id: 'enemy_boss_slots',
  name: 'Boss & Minions',
  side: 'enemy',
  slots: [
    slot('e_boss', 'enemy', 0, 0, [3.6, 0, 0], { isBossSlot: true }),
    slot('e_m0', 'enemy', 0, 1, [4.8, 0, -2.3]),
    slot('e_m1', 'enemy', 0, 2, [4.8, 0, 2.3]),
  ],
};

export const BATTLE_FORMATION_PRESET: BattleFormationPreset = {
  threePlayerSlots: PLAYER_THREE_SLOTS,
  fivePlayerSlots: PLAYER_FIVE_SLOTS,
  threeEnemySlots: ENEMY_THREE_SLOTS,
  bossWithMinions: ENEMY_BOSS_SLOTS,
};

// Choose the player formation for a given party size (1–6, no overlap).
export function resolvePlayerFormation(count: number): BattleFormation {
  if (count <= 3) return PLAYER_THREE_SLOTS;
  if (count <= 5) return PLAYER_FIVE_SLOTS;
  return PLAYER_SIX_SLOTS;
}

// Enemy formations selectable by an editor encounter's formationId.
const ENEMY_FORMATIONS: Record<string, BattleFormation> = {
  enemy_three_slots: ENEMY_THREE_SLOTS,
  enemy_boss_slots: ENEMY_BOSS_SLOTS,
};

// Choose the enemy formation: an active editor encounter's formationId wins; otherwise a
// boss present means the boss layout.
export function resolveEnemyFormation(participants: BattleParticipant[]): BattleFormation {
  const fid = getActiveEditorEncounter()?.formationId;
  if (fid && ENEMY_FORMATIONS[fid]) return ENEMY_FORMATIONS[fid];
  return participants.some((p) => p.isBoss) ? ENEMY_BOSS_SLOTS : ENEMY_THREE_SLOTS;
}

// Map a participant's slotId index to a concrete slot (clamped to the last slot).
export function slotForParticipant(formation: BattleFormation, slotId: number): BattleSlot {
  return formation.slots[slotId] ?? formation.slots[formation.slots.length - 1];
}
