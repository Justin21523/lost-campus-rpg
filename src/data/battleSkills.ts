import type { BattleSkill } from '../types/battle';

// Phase 67 — Core battle skill CATALOG (static data).
//
// NOTE: this is the *catalog* of selectable battle skills, distinct from the
// legacy combat *engine* at `src/game/yokai/battleSkills.ts`. All skills here are
// original prototype designs (no official names/assets). animationKey/effectKey
// are stubs for a future animation/VFX pipeline.

export const CORE_BATTLE_SKILLS: BattleSkill[] = [
  {
    id: 'skill_basic_strike',
    name: 'Basic Strike',
    description: 'A reliable physical hit on one foe.',
    skillType: 'physicalAttack',
    targetType: 'singleEnemy',
    power: 6,
    cost: 0,
    specialGaugeGain: 25,
    cooldown: 0,
    animationKey: 'anim_strike',
    effectKey: 'fx_impact',
    tags: ['basic', 'physical'],
  },
  {
    id: 'skill_quick_claw',
    name: 'Quick Claw',
    description: 'A swift swipe that builds focus quickly.',
    skillType: 'physicalAttack',
    targetType: 'singleEnemy',
    power: 9,
    cost: 0,
    specialGaugeGain: 28,
    cooldown: 0,
    animationKey: 'anim_quick',
    effectKey: 'fx_slash',
    tags: ['physical', 'fast'],
    inflicts: { kind: 'confuse', chance: 0.3, turns: 2 },
  },
  {
    id: 'skill_spirit_spark',
    name: 'Spirit Spark',
    description: 'A burst of spirit energy that ignores some armor.',
    skillType: 'spiritAttack',
    targetType: 'singleEnemy',
    power: 12,
    cost: 0,
    specialGaugeGain: 30,
    cooldown: 1,
    animationKey: 'anim_spark',
    effectKey: 'fx_spirit',
    tags: ['spirit'],
    inflicts: { kind: 'freeze', chance: 0.35, turns: 1 },
  },
  {
    id: 'skill_guard',
    name: 'Guard',
    description: 'Brace to halve damage taken until your next turn.',
    skillType: 'support',
    targetType: 'self',
    power: 0,
    cost: 0,
    specialGaugeGain: 5,
    cooldown: 0,
    animationKey: 'anim_guard',
    effectKey: 'fx_guard',
    tags: ['guard'],
  },
  {
    id: 'skill_focus_guard',
    name: 'Focus Guard',
    description: 'A deeper brace (65% mitigation) that builds no focus.',
    skillType: 'support',
    targetType: 'self',
    power: 0,
    cost: 0,
    specialGaugeGain: 0,
    cooldown: 0,
    animationKey: 'anim_focus_guard',
    effectKey: 'fx_guard_strong',
    tags: ['focusGuard'],
  },
  {
    id: 'skill_heal_pulse',
    name: 'Heal Pulse',
    description: 'Restore HP to a wounded ally.',
    skillType: 'heal',
    targetType: 'singleAlly',
    power: 14,
    cost: 0,
    specialGaugeGain: 15,
    cooldown: 1,
    animationKey: 'anim_heal',
    effectKey: 'fx_heal',
    tags: ['support', 'heal'],
  },
  {
    id: 'skill_attack_cheer',
    name: 'Attack Cheer',
    description: 'Rally all allies, raising their attack for a few turns.',
    skillType: 'buff',
    targetType: 'allAllies',
    power: 0,
    cost: 0,
    specialGaugeGain: 15,
    cooldown: 2,
    animationKey: 'anim_cheer',
    effectKey: 'fx_buff',
    tags: ['support', 'buff', 'attackUp'],
  },
  {
    id: 'skill_defense_break',
    name: 'Defense Break',
    description: "Weaken one foe's defenses for a few turns.",
    skillType: 'debuff',
    targetType: 'singleEnemy',
    power: 0,
    cost: 0,
    specialGaugeGain: 15,
    cooldown: 2,
    animationKey: 'anim_break',
    effectKey: 'fx_debuff',
    tags: ['debuff', 'defenseDown'],
  },
  {
    id: 'skill_protect_ally',
    name: 'Protect Ally',
    description: 'Guard a chosen ally — the next enemy hit on them is redirected to you.',
    skillType: 'support',
    targetType: 'singleAlly',
    power: 0,
    cost: 0,
    specialGaugeGain: 5,
    cooldown: 1,
    animationKey: 'anim_protect',
    effectKey: 'fx_protect',
    tags: ['protect'],
  },
  {
    id: 'skill_counter_stance',
    name: 'Counter Stance',
    description: 'Brace (−30% damage) and strike back when hit by a melee attack.',
    skillType: 'support',
    targetType: 'self',
    power: 0,
    cost: 0,
    specialGaugeGain: 5,
    cooldown: 1,
    animationKey: 'anim_counter',
    effectKey: 'fx_counter',
    tags: ['counter'],
  },
  {
    id: 'skill_special_burst',
    name: 'Special Burst',
    description: 'Unleash stored energy on all foes. Requires a full gauge.',
    skillType: 'special',
    targetType: 'allEnemies',
    power: 20,
    cost: 100,
    specialGaugeGain: 0,
    cooldown: 0,
    animationKey: 'anim_special',
    effectKey: 'fx_special',
    tags: ['special'],
  },
];

const SKILL_BY_ID: Record<string, BattleSkill> = Object.fromEntries(
  CORE_BATTLE_SKILLS.map((s) => [s.id, s]),
);

export function getBattleSkill(id: string): BattleSkill | undefined {
  return SKILL_BY_ID[id];
}

// Skill ids surfaced by the in-battle "Skill" picker (guards/basic/special are
// driven by their own buttons, so they are excluded here).
export const SELECTABLE_SKILL_IDS: string[] = [
  'skill_quick_claw',
  'skill_spirit_spark',
  'skill_heal_pulse',
  'skill_attack_cheer',
  'skill_defense_break',
];

// Action-button skill anchors.
export const BASIC_ATTACK_SKILL_ID = 'skill_basic_strike';
export const SPECIAL_SKILL_ID = 'skill_special_burst';
// Phase 70 — defensive pseudo-skills (live in the Defend submenu, not the Skills list).
export const PROTECT_ALLY_SKILL_ID = 'skill_protect_ally';
export const COUNTER_STANCE_SKILL_ID = 'skill_counter_stance';

// Default loadout granted to a player participant this phase (per-yokai skill
// mapping is a later phase).
export const DEFAULT_PLAYER_SKILL_IDS: string[] = [
  BASIC_ATTACK_SKILL_ID,
  ...SELECTABLE_SKILL_IDS,
  SPECIAL_SKILL_ID,
];

// Default loadout for an enemy participant.
export const DEFAULT_ENEMY_SKILL_IDS: string[] = [BASIC_ATTACK_SKILL_ID];
