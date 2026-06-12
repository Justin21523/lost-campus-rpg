import { create } from 'zustand';
import { CORE_TEAM } from '../data/characters/coreTeam';
import { applyAbility } from '../game/player/abilityEffects';
import { applySuperDamage, type DamageRequest } from '../game/combat/applySuperDamage';
import { triggerDash } from '../game/combat/dashImpulse';
import { addPull } from '../game/combat/pullField';
import { spawnSummon } from './summonStore';
import { usePlayerStore } from './playerStore';
import type { AbilityType, SuperKind, SuperMove } from '../types/character';

// Player transform / ability / super-move engine. Ported from the POLI kit fork (playSfx dropped). Some forms
// (vehicle⇄robot, flight, super combat) are POLI-shaped and may be inert in this fork; the data + state + the Q
// ability still work. The player-controller key wiring is Phase 5c.
export const DEBUG_UNLIMITED_ABILITY = true;

export interface AbilityInput {
  color: string;
  type?: AbilityType;
  radius?: number;
  duration?: number;
  strength?: number;
  cooldownSec?: number;
}

export type PoliCharId = string;
export type PoliForm = 'vehicle' | 'robot';
export const POLI_ROSTER: PoliCharId[] = CORE_TEAM
  .filter((c) => c.modelVehiclePath && c.modelRobotPath)
  .map((c) => c.id);

interface TransformState {
  charId: PoliCharId;
  form: PoliForm;
  flying: boolean;
  pulseId: number;
  animStart: number;
  abilityPulseId: number;
  abilityColor: string;
  abilityType: AbilityType;
  abilityCooldownUntil: number;
  superFxPulseId: number;
  superFx: SuperFxPayload | null;
  celebratePulseId: number;
  toggleForm: () => void;
  cycleCharacter: () => void;
  setCharacter: (id: PoliCharId) => void;
  setFlying: (b: boolean) => void;
  toggleFlight: () => void;
  triggerAbility: (ability: AbilityInput) => boolean;
  triggerSuperMove: (move: SuperMove, origin: { x: number; y: number; z: number }, headingRad: number) => boolean;
  celebrate: () => void;
  importState: (data: { charId?: string; form?: string }) => void; // Phase 10b — restore from save
}

export interface SuperFxPayload {
  kind: SuperKind;
  color: string;
  x: number; y: number; z: number;
  dirX: number; dirZ: number;
  radius: number; range: number; duration: number; count: number;
}

const superCdUntil: Record<string, number> = {};
const DASH_SPEED = 26;

function reqFrom(p: SuperFxPayload, move: SuperMove, cx = p.x, cz = p.z): DamageRequest {
  return { kind: p.kind, x: cx, y: p.y, z: cz, dirX: p.dirX, dirZ: p.dirZ, damage: move.damage, radius: p.radius, range: p.range, count: p.count };
}

function dispatchSuperDamage(move: SuperMove, p: SuperFxPayload): void {
  switch (p.kind) {
    case 'dash':
      triggerDash(p.dirX, p.dirZ, DASH_SPEED, 0.22);
      applySuperDamage(reqFrom(p, move));
      break;
    case 'boomerang':
      applySuperDamage(reqFrom(p, move));
      window.setTimeout(() => applySuperDamage(reqFrom(p, move)), 450);
      break;
    case 'bomb': {
      const cx = p.x + p.dirX * p.range * 0.5, cz = p.z + p.dirZ * p.range * 0.5;
      window.setTimeout(() => applySuperDamage(reqFrom(p, move, cx, cz)), 700);
      break;
    }
    case 'spin': {
      const ticks = 5, dur = Math.max(0.4, p.duration);
      for (let i = 0; i < ticks; i++) window.setTimeout(() => {
        const pos = usePlayerStore.getState().position;
        if (pos) applySuperDamage(reqFrom(p, move, pos.x, pos.z));
      }, (i / ticks) * dur * 1000);
      break;
    }
    case 'blackhole': {
      const cx = p.x + p.dirX * p.range * 0.5, cz = p.z + p.dirZ * p.range * 0.5;
      addPull(cx, cz, 6, p.duration);
      const ticks = 5, dur = Math.max(0.4, p.duration);
      for (let i = 0; i < ticks; i++) window.setTimeout(() => applySuperDamage(reqFrom(p, move, cx, cz)), (i / ticks) * dur * 1000);
      break;
    }
    case 'clone':
    case 'sentry':
      spawnSummon(p.kind, p.x, p.y, p.z, move.color, move.damage, p.radius, move.duration ?? 6);
      break;
    default:
      applySuperDamage(reqFrom(p, move));
      break;
  }
}

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;

export const useTransformStore = create<TransformState>((set, get) => {
  const pulse = (patch: Partial<TransformState>) => { set({ ...patch, pulseId: get().pulseId + 1, animStart: now() }); };

  return {
    charId: CORE_TEAM[0]?.id ?? 'hero',
    form: 'vehicle',
    flying: false,
    pulseId: 0,
    animStart: 0,
    abilityPulseId: 0,
    abilityColor: '#3b82f6',
    abilityType: 'scan_pulse',
    abilityCooldownUntil: 0,
    superFxPulseId: 0,
    superFx: null,
    celebratePulseId: 0,
    toggleForm: () => pulse({ form: get().form === 'vehicle' ? 'robot' : 'vehicle' }),
    cycleCharacter: () => {
      if (POLI_ROSTER.length === 0) return;
      const i = POLI_ROSTER.indexOf(get().charId);
      pulse({ charId: POLI_ROSTER[(i + 1) % POLI_ROSTER.length], flying: false });
    },
    setCharacter: (id) => {
      if (!POLI_ROSTER.includes(id)) return;
      pulse({ charId: id, form: 'vehicle', flying: false });
    },
    setFlying: (b) => set({ flying: b }),
    toggleFlight: () => set({ flying: !get().flying }),
    triggerAbility: (ability) => {
      if (!DEBUG_UNLIMITED_ABILITY && now() < get().abilityCooldownUntil) return false;
      const type = ability.type ?? 'speed_boost';
      set({
        abilityColor: ability.color,
        abilityType: type,
        abilityPulseId: get().abilityPulseId + 1,
        abilityCooldownUntil: DEBUG_UNLIMITED_ABILITY ? 0 : now() + (ability.cooldownSec ?? 5),
      });
      applyAbility({ type, radius: ability.radius ?? 8, duration: ability.duration ?? 3, strength: ability.strength ?? 1.8 });
      return true;
    },
    triggerSuperMove: (move, origin, headingRad) => {
      if (!DEBUG_UNLIMITED_ABILITY && now() < (superCdUntil[move.id] ?? 0)) return false;
      superCdUntil[move.id] = DEBUG_UNLIMITED_ABILITY ? 0 : now() + (move.cooldownSec || 4);
      const dirX = Math.sin(headingRad), dirZ = Math.cos(headingRad);
      const payload: SuperFxPayload = {
        kind: move.kind, color: move.color,
        x: origin.x, y: origin.y, z: origin.z, dirX, dirZ,
        radius: move.radius ?? 8, range: move.range ?? 14,
        duration: move.duration ?? 0.8, count: move.count ?? 4,
      };
      set({ superFx: payload, superFxPulseId: get().superFxPulseId + 1 });
      dispatchSuperDamage(move, payload);
      return true;
    },
    celebrate: () => set({ celebratePulseId: get().celebratePulseId + 1 }),
    importState: (data) => set({
      charId: typeof data.charId === 'string' ? data.charId : get().charId,
      form: data.form === 'vehicle' || data.form === 'robot' ? data.form : get().form,
      flying: false,
    }),
  };
});
