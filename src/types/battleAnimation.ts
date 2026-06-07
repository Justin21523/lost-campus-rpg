// Phase 72 — battle animation event pipeline. Actions become a queue of timed
// events; the one tagged `timing: 'apply'` is when the gameplay result lands.
// Every event carries replaceable `animationKey`/`effectKey` so a stub can later
// become a GLTF clip / particle effect / sound / camera move without touching the
// queue or the resolution engine.

export type BattleAnimationType =
  | 'moveToTarget'
  | 'returnToSlot'
  | 'playAttack'
  | 'playSkill'
  | 'playDefend'
  | 'playSpecial'
  | 'showDamageNumber'
  | 'showHealNumber'
  | 'showStatusText'
  | 'cameraShake'
  | 'flashTarget'
  | 'spawnEffect'
  | 'playCutIn'
  | 'wait';

// When in the action an event occurs. The `apply` event triggers the gameplay
// resolution callback registered with the queue.
export type BattleAnimationTiming = 'windup' | 'apply' | 'recover';

export interface BattleAnimationEvent {
  id: string;
  type: BattleAnimationType;
  actorBattleId?: string;
  targetBattleIds: string[];
  animationKey?: string;   // → future GLTF clip
  effectKey?: string;      // → future particle / VFX
  durationMs: number;      // how long this beat holds before the next
  timing: BattleAnimationTiming;
  metadata?: Record<string, unknown>;
}
