import type { SpecialMoveDefinition, GaugeGainConfig } from '../types/battleSpecial';

// Phase 71 — special-move catalog. Each yokai resolves to its own ultimate, with
// a default fallback so every fighter has one. Original prototype designs only;
// animationKey/cutInKey are stubs for a future presentation pipeline.

// Configurable special-gauge economy (attack/skill gains stay catalog-driven via
// each skill's `specialGaugeGain`; these cover the remaining sources).
export const SPECIAL_GAUGE_GAIN: GaugeGainConfig = {
  basicAttack: 25,
  skillUse: 30,
  takingDamage: 12,
  defending: 12,
  defeatingEnemy: 40,
  friendshipBonus: 3, // gauge per friendship level, seeded at battle start
};

// Stub battle dialogue lines spoken during the cut-in (and logged).
export const SPECIAL_DIALOGUE_LINES: Record<string, string> = {
  line_break_through: 'This ends now — breakthrough!',
  line_soul_burst: 'Lend me your strength… Soul Burst!',
  line_lantern_nova: 'Light up the night — Lantern Nova!',
  line_warm_light: 'Everyone, stay strong! Warm Light!',
  line_armor_crack: "I'll shatter your guard!",
  line_aegis: 'No one gets past me!',
  line_rally: 'We fight as one!',
  line_purge: 'Time to break that armor!',
  line_second_wind: 'Get back up — we need you!',
};

export const DEFAULT_SPECIAL_MOVE: SpecialMoveDefinition = {
  id: 'special_soul_burst',
  yokaiId: '__default__',
  name: 'Soul Burst',
  description: 'Unleash stored spirit energy on all foes.',
  gaugeCost: 100,
  targetType: 'allEnemies',
  power: 22,
  effectType: 'allEnemyDamage',
  animationKey: 'anim_soul_burst',
  cutInKey: 'cutin_soul_burst',
  dialogueLineIds: ['line_soul_burst'],
  tags: ['default'],
};

export const SPECIAL_MOVES: SpecialMoveDefinition[] = [
  DEFAULT_SPECIAL_MOVE,
  {
    id: 'special_breakthrough',
    yokaiId: '__player__',
    name: 'Focused Breakthrough',
    description: 'A decisive strike that crushes a single foe.',
    gaugeCost: 100,
    targetType: 'singleEnemy',
    power: 40,
    effectType: 'massiveDamage',
    animationKey: 'anim_breakthrough',
    cutInKey: 'cutin_breakthrough',
    dialogueLineIds: ['line_break_through'],
    tags: ['damage'],
  },
  {
    id: 'special_lantern_nova',
    yokaiId: 'yokai_jibanyan_placeholder',
    name: 'Lantern Nova',
    description: 'A radiant burst that scorches every enemy.',
    gaugeCost: 100,
    targetType: 'allEnemies',
    power: 24,
    effectType: 'allEnemyDamage',
    animationKey: 'anim_lantern_nova',
    cutInKey: 'cutin_lantern_nova',
    dialogueLineIds: ['line_lantern_nova'],
    tags: ['damage'],
  },
  {
    id: 'special_warm_light',
    yokaiId: 'yokai_komasan_placeholder',
    name: 'Warm Light',
    description: 'Soothing light that heals the whole party.',
    gaugeCost: 100,
    targetType: 'allAllies',
    power: 50,
    effectType: 'healAll',
    animationKey: 'anim_warm_light',
    cutInKey: 'cutin_warm_light',
    dialogueLineIds: ['line_warm_light'],
    tags: ['support', 'heal'],
  },
  {
    id: 'special_armor_crack',
    yokaiId: 'yokai_roughraff_placeholder',
    name: 'Armor Crack',
    description: "Weakens every enemy's defenses.",
    gaugeCost: 100,
    targetType: 'allEnemies',
    power: 0,
    effectType: 'debuffAll',
    animationKey: 'anim_armor_crack',
    cutInKey: 'cutin_armor_crack',
    dialogueLineIds: ['line_armor_crack'],
    tags: ['debuff'],
  },
  // Additional effect-type exemplars (used by any matching yokai; otherwise data).
  {
    id: 'special_aegis',
    yokaiId: 'yokai_walkappa_placeholder',
    name: 'Aegis Ward',
    description: 'Raises the defense of the whole party.',
    gaugeCost: 100,
    targetType: 'allAllies',
    power: 0,
    effectType: 'shieldAll',
    animationKey: 'anim_aegis',
    cutInKey: 'cutin_aegis',
    dialogueLineIds: ['line_aegis'],
    tags: ['support', 'shield'],
  },
  {
    id: 'special_rally',
    yokaiId: 'yokai_blossom_sprite_placeholder',
    name: 'Battle Rally',
    description: 'Raises the attack of the whole party.',
    gaugeCost: 100,
    targetType: 'allAllies',
    power: 0,
    effectType: 'buffAll',
    animationKey: 'anim_rally',
    cutInKey: 'cutin_rally',
    dialogueLineIds: ['line_rally'],
    tags: ['support', 'buff'],
  },
  {
    id: 'special_purge',
    yokaiId: 'yokai_warden_boss_placeholder',
    name: 'Guard Breaker',
    description: 'Heavy damage that shatters a boss\'s defenses.',
    gaugeCost: 100,
    targetType: 'singleEnemy',
    power: 35,
    effectType: 'bossBreak',
    animationKey: 'anim_purge',
    cutInKey: 'cutin_purge',
    dialogueLineIds: ['line_purge'],
    tags: ['damage', 'boss'],
  },
  {
    id: 'special_second_wind',
    yokaiId: 'yokai_lantern_spirit_placeholder',
    name: 'Second Wind',
    description: 'Revives a fallen ally at half health.',
    gaugeCost: 100,
    targetType: 'singleAlly',
    power: 50,
    effectType: 'revive',
    animationKey: 'anim_second_wind',
    cutInKey: 'cutin_second_wind',
    dialogueLineIds: ['line_second_wind'],
    tags: ['support', 'revive'],
  },
];

const MOVE_BY_YOKAI: Record<string, SpecialMoveDefinition> = Object.fromEntries(
  SPECIAL_MOVES.map((m) => [m.yokaiId, m]),
);

export function getSpecialMoveForYokai(yokaiId: string): SpecialMoveDefinition {
  return MOVE_BY_YOKAI[yokaiId] ?? DEFAULT_SPECIAL_MOVE;
}

// Pick a dialogue line to speak for a special (random among its lines).
export function pickSpecialLine(move: SpecialMoveDefinition): string | undefined {
  if (move.dialogueLineIds.length === 0) return undefined;
  const id = move.dialogueLineIds[Math.floor(Math.random() * move.dialogueLineIds.length)];
  return SPECIAL_DIALOGUE_LINES[id];
}
