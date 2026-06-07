import type { GuardType } from '../../types/battle';

// Phase 67 — pure battle math. No store imports so these are trivially unit-testable.

// Base damage: simple and readable for the first version.
export function computeDamage(attack: number, skillPower: number, defense: number): number {
  return Math.max(1, Math.round(attack + skillPower - defense));
}

// Guard mitigation applied to an incoming hit.
//  - defend:     take 50% damage
//  - focusGuard: take 35% damage (but earns no gauge)
export function applyGuardMitigation(damage: number, guardType: GuardType | null): number {
  if (guardType === 'defend') return Math.max(1, Math.round(damage * 0.5));
  if (guardType === 'focusGuard') return Math.max(1, Math.round(damage * 0.35));
  if (guardType === 'counter') return Math.max(1, Math.round(damage * 0.7)); // −30%
  return damage;
}

// Special-gauge economy.
export type GaugeEvent = 'basicAttack' | 'skill' | 'hit' | 'defend';

export function gaugeGainFor(event: GaugeEvent): number {
  switch (event) {
    case 'basicAttack':
      return 10;
    case 'skill':
      return 15;
    case 'hit':
      return 5;
    case 'defend':
      return 5;
    default:
      return 0;
  }
}
