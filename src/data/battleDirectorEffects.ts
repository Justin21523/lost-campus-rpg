import type { AllowedSuggestionType } from '../types/battleDirector';

// Phase 76 — system-owned effects for validated director events. The LLM only
// SELECTS a whitelisted tag (already validated client-side); every magnitude
// here is a fixed constant applied by the engine, gated by a cooldown and the
// user's `allowEvents` setting. The LLM never supplies numbers.

export type DirectorEffectKind = 'bossCharge' | 'enemyDefenseUp' | 'allyAttackUp';

export interface DirectorEventEffect {
  kind: DirectorEffectKind;
  magnitude: number; // gauge points (bossCharge) or status fraction (buffs)
  turns: number;     // status duration; ignored by bossCharge
  /** Status-log line shown when applied (zh-TW). */
  logText: string;
}

// Minimum rounds between any two applied director events, so taunts/intents
// cannot snowball into a stack of buffs.
export const DIRECTOR_EVENT_COOLDOWN_ROUNDS = 3;

export const DIRECTOR_EVENT_EFFECTS: Record<AllowedSuggestionType, DirectorEventEffect> = {
  bossPreparesSpecial: {
    kind: 'bossCharge',
    magnitude: 30,
    turns: 0,
    logText: '(System) The boss gathers power — special energy rises!',
  },
  enemyBecomesCautious: {
    kind: 'enemyDefenseUp',
    magnitude: 0.3,
    turns: 2,
    logText: '(System) The enemy turns cautious — defense up.',
  },
  allyEncouragesPlayer: {
    kind: 'allyAttackUp',
    magnitude: 0.25,
    turns: 2,
    logText: "(System) An ally s cheer raises your attack!",
  },
};
