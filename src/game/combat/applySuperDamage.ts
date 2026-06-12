import type { SuperKind } from '../../types/character';

// Decoupled super-attack damage bus. A super move (transformStore.triggerSuperMove) emits a DamageRequest; a
// combat layer registers a sink to apply it. Until a sink is registered this is a harmless no-op — so the super
// VFX/input ship and work independently. In this fork no sink is registered (no overworld combat), so super
// damage harmlessly hits nothing. Ported from POLI.
export interface DamageRequest {
  kind: SuperKind;
  x: number; y: number; z: number;  // origin (player position)
  dirX: number; dirZ: number;       // forward unit direction (facing)
  damage: number;
  radius: number;
  range: number;
  count: number;
}

type Sink = (r: DamageRequest) => void;
let sink: Sink | null = null;

export function setSuperDamageSink(fn: Sink | null): void { sink = fn; }
export function applySuperDamage(r: DamageRequest): void { sink?.(r); }
