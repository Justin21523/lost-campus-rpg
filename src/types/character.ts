import type { SourceConfidence } from './sourceConfidence';
import type { AbilityType } from './ability';

// Playable / NPC character definitions. Ported from the POLI kit fork. SourceConfidence + AbilityType are
// re-used from their own modules (this fork already has them); the rest (super-moves, anim rules, forms) is
// defined here. Several fields drive POLI's player engine (transform/flight/ability/super) — see Phase 5b/5c.
export type { SourceConfidence } from './sourceConfidence';
export { SOURCE_CONFIDENCES } from './sourceConfidence';
export type { AbilityType } from './ability';
export { ABILITY_TYPES } from './ability';

// Offensive "super moves" bound to number keys 1/2/3 (POLI yokai-hunt). May be inert in this fork.
export type SuperKind =
  | 'nova' | 'orb' | 'beam' | 'bolt' | 'meteor' | 'dash'
  | 'bomb' | 'spin' | 'blackhole' | 'chain' | 'boomerang' | 'clone' | 'sentry';
export const SUPER_KINDS: SuperKind[] = [
  'nova', 'orb', 'beam', 'bolt', 'meteor', 'dash',
  'bomb', 'spin', 'blackhole', 'chain', 'boomerang', 'clone', 'sentry',
];
export const SUPER_KIND_LABEL: Record<SuperKind, string> = {
  nova: 'Nova (shockwave AoE)', orb: 'Orb (homing)', beam: 'Beam (forward)',
  bolt: 'Bolt (forward volley)', meteor: 'Meteor (rain)', dash: 'Dash strike (lunge)',
  bomb: 'Bomb (timed explosion)', spin: 'Spin (whirlwind)', blackhole: 'Black hole (vortex)',
  chain: 'Chain lightning', boomerang: 'Boomerang (out + back)',
  clone: 'Clone (auto)', sentry: 'Sentry drone (auto-AI)',
};
export interface SuperMove {
  id: string;
  name: string;
  kind: SuperKind;
  color: string;
  damage: number;
  radius?: number;
  range?: number;
  cooldownSec: number;
  duration?: number;
  count?: number;
}

// Custom animation rules (editable per character). The player's animation system evaluates each rule and plays
// the highest-priority one whose trigger matches the current state.
export type AnimTrigger = 'always' | 'idle' | 'moving' | 'sprinting' | 'flying' | 'vehicle' | 'robot' | 'ability' | 'celebrate' | 'key';
export const ANIM_TRIGGERS: AnimTrigger[] = ['always', 'idle', 'moving', 'sprinting', 'flying', 'vehicle', 'robot', 'ability', 'celebrate', 'key'];
export interface AnimRule {
  id: string;
  name?: string;
  clip: string;
  trigger: AnimTrigger;
  speedMin?: number;
  speedMax?: number;
  key?: string;
  priority?: number;
  loop?: boolean;
  once?: boolean;
  crossfadeSec?: number;
}

export interface CharacterDefinition {
  id: string;
  name: string;
  nameZhTW: string;
  role: string;
  description: string;
  sourceConfidence: SourceConfidence;
  homeAreaId: string;
  color: string;
  dialogueTreeId: string;
  modelRobotPath?: string;
  modelVehiclePath?: string;
  canFly?: boolean;
  rotorOffset?: [number, number, number];
  rotorOffsetRobot?: [number, number, number];
  rotorScale?: number;
  abilityName?: string;
  abilityColor?: string;
  abilityType?: AbilityType;
  abilityRadius?: number;
  abilityDuration?: number;
  abilityStrength?: number;
  abilityCooldownSec?: number;
  superSpeedMult?: number;
  superDurationSec?: number;
  superFlies?: boolean;
  afterimageColor?: string;
  supers?: SuperMove[];
  animations?: AnimRule[];
  vehicleHeight?: number;
  robotHeight?: number;
  modelYOffset?: number;
  modelYawDeg?: number;
}
