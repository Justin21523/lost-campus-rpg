import type { BattleMember, StatusEffect } from '../../types/encounter';
import type { SpiritSkillDefinition } from '../../types/spiritSkill';
import type { SpiritTribe } from '../../types/spirit';
import { getTribeMultiplier } from '../../data/tribeAffinity';

// Phase 62 — pure skill resolution + status-effect helpers (no store imports), so
// the battle engine stays testable. Damage/heal magnitudes mirror encounterStore's
// hand-tuned feel (spirit-scaled, defense-halved, small variance).

export const SP_REGEN_PER_TURN = 6;

const BUFF_MAGNITUDE = 0.3;   // attackUp/defenseDown default (+/-30%)
const CHARGE_MAGNITUDE = 0.5; // self attackUp from `charge`
const BUFF_TURNS = 3;
const DOT_TURNS = 3;

function variance(): number {
  return Math.floor(Math.random() * 5) - 2; // -2..+2
}

/** Sum of a buff kind's magnitudes on a member (e.g. attackUp → 0.3). */
function statusSum(member: BattleMember, kind: StatusEffect['kind']): number {
  return member.statuses.reduce((acc, s) => (s.kind === kind ? acc + s.magnitude : acc), 0);
}

/** Member attack after attackUp buffs. */
export function effectiveAttack(member: BattleMember): number {
  return member.attack * (1 + statusSum(member, 'attackUp'));
}

/** Member defense after defenseUp buffs. */
export function effectiveDefense(member: BattleMember): number {
  return member.defense * (1 + statusSum(member, 'defenseUp'));
}

/** Enemy defense after defenseDown debuffs (floored at 0). */
export function enemyEffectiveDefense(baseDefense: number, enemyStatuses: StatusEffect[]): number {
  const down = enemyStatuses.reduce((acc, s) => (s.kind === 'defenseDown' ? acc + s.magnitude : acc), 0);
  return Math.max(0, baseDefense * (1 - down));
}

/** Flat damage a member's shield absorbs from one incoming hit. */
export function shieldAbsorb(member: BattleMember): number {
  return member.statuses.reduce((acc, s) => (s.kind === 'shield' ? acc + s.magnitude : acc), 0);
}

/** Remove one shield charge after it soaks a hit. */
export function consumeShield(member: BattleMember): BattleMember {
  const idx = member.statuses.findIndex((s) => s.kind === 'shield');
  if (idx < 0) return member;
  return { ...member, statuses: member.statuses.filter((_, i) => i !== idx) };
}

/** End-of-round tick for a party member: regen heals, buff/shield turns count down. */
export function tickMemberStatuses(member: BattleMember): { member: BattleMember; healed: number } {
  if (member.fainted) {
    return { member: { ...member, statuses: [] }, healed: 0 };
  }
  let hp = member.hp;
  let healed = 0;
  const statuses: StatusEffect[] = [];
  for (const s of member.statuses) {
    if (s.kind === 'regen') {
      const h = Math.min(member.maxHp - hp, s.magnitude);
      hp += h;
      healed += h;
    }
    const turns = s.turns - 1;
    if (turns > 0) statuses.push({ ...s, turns });
  }
  return { member: { ...member, hp, statuses }, healed };
}

/** Start-of-enemy-turn tick: burn/poison deal damage, stun is detected, turns decay. */
export function tickEnemyStatuses(enemyStatuses: StatusEffect[]): {
  statuses: StatusEffect[];
  dotDamage: number;
  stunned: boolean;
} {
  let dotDamage = 0;
  let stunned = false;
  const statuses: StatusEffect[] = [];
  for (const s of enemyStatuses) {
    if (s.kind === 'burn' || s.kind === 'poison') dotDamage += s.magnitude;
    if (s.kind === 'stun') stunned = true;
    const turns = s.turns - 1;
    if (turns > 0) statuses.push({ ...s, turns });
  }
  return { statuses, dotDamage, stunned };
}

export interface SkillResult {
  members: BattleMember[];               // updated party (HP/statuses changed)
  enemyHpDelta: number;                  // <= 0 (damage to enemy)
  enemyStatusesToAdd: StatusEffect[];
  damageDealt: number;                   // for the floating damage number (0 for support)
  logLine: string;
}

export interface ResolveSkillParams {
  skill: SpiritSkillDefinition;
  casterId: string;
  members: BattleMember[];
  frontIds: Set<string>;
  enemyDefense: number;
  enemyTribe?: SpiritTribe;
  enemyStatuses: StatusEffect[];
  damageBonusPct: number;     // boss-prep player damage bonus
  defenseReductionPct: number; // boss-prep enemy defense reduction
}

/** Resolve one cast skill into a patch the store applies. Pure — no global state. */
export function resolveSkill(p: ResolveSkillParams): SkillResult {
  const members = p.members.map((m) => ({ ...m, statuses: [...m.statuses] }));
  const caster = members.find((m) => m.instanceId === p.casterId) ?? members[0];
  const frontLiving = members.filter((m) => p.frontIds.has(m.instanceId) && !m.fainted);
  const add: StatusEffect[] = [];
  let enemyHpDelta = 0;
  let damageDealt = 0;
  let logLine = `${caster.name} uses ${p.skill.name}.`;
  const power = p.skill.power;
  const sn = p.skill.name;

  switch (p.skill.skillType) {
    case 'attack':
    case 'boss': {
      const atkMult = 1 + statusSum(caster, 'attackUp');
      const raw = (caster.spirit * 1.2 + power) * atkMult * (1 + p.damageBonusPct);
      const def = enemyEffectiveDefense(p.enemyDefense, p.enemyStatuses) * (1 - p.defenseReductionPct);
      const { multiplier: tribeMult, label } = getTribeMultiplier(caster.tribe, p.enemyTribe);
      const dmg = Math.max(1, Math.round((raw - def / 2 + variance()) * tribeMult));
      enemyHpDelta = -dmg;
      damageDealt = dmg;
      logLine = `${caster.name}'s ${sn} blasts for ${dmg} damage!${label ? ` ${label}` : ''}`;
      if (p.skill.tags.includes('fire')) {
        add.push({ kind: 'burn', turns: DOT_TURNS, magnitude: Math.max(3, Math.round(power * 0.18)), sourceName: sn });
        logLine += ' Burning!';
      } else if (p.skill.tags.includes('poison') || p.skill.tags.includes('toxic')) {
        add.push({ kind: 'poison', turns: DOT_TURNS, magnitude: Math.max(3, Math.round(power * 0.15)), sourceName: sn });
        logLine += ' Poisoned!';
      }
      break;
    }
    case 'heal': {
      const amount = power > 0 ? power : 30;
      if (p.skill.targetType === 'allAllies') {
        frontLiving.forEach((m) => { m.hp = Math.min(m.maxHp, m.hp + amount); });
        logLine = `${caster.name}'s ${sn} mends the team (+${amount} HP).`;
      } else {
        const target = [...frontLiving].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (target) {
          const before = target.hp;
          target.hp = Math.min(target.maxHp, target.hp + amount);
          logLine = `${caster.name}'s ${sn} restores ${target.hp - before} HP to ${target.name}.`;
        }
      }
      break;
    }
    case 'revive': {
      const fallen = members.filter((m) => m.fainted).sort((a, b) => a.maxHp - b.maxHp)[0];
      if (fallen) {
        fallen.fainted = false;
        fallen.hp = Math.max(1, Math.round(fallen.maxHp * (power > 0 ? power / 100 : 0.5)));
        logLine = `${caster.name}'s ${sn} brings ${fallen.name} back to the fight!`;
      } else {
        logLine = `${caster.name}'s ${sn} finds no fallen ally to revive.`;
      }
      break;
    }
    case 'shield': {
      frontLiving.forEach((m) => m.statuses.push({ kind: 'shield', turns: 2, magnitude: power > 0 ? power : 30, sourceName: sn }));
      logLine = `${caster.name}'s ${sn} shields the team from the next hit.`;
      break;
    }
    case 'buff': {
      const kind = p.skill.tags.includes('defenseUp') ? 'defenseUp' : 'attackUp';
      const mag = power > 0 ? power / 100 : BUFF_MAGNITUDE;
      frontLiving.forEach((m) => m.statuses.push({ kind, turns: BUFF_TURNS, magnitude: mag, sourceName: sn }));
      logLine = `${caster.name}'s ${sn} raises the team's ${kind === 'defenseUp' ? 'defense' : 'attack'}.`;
      break;
    }
    case 'debuff': {
      add.push({ kind: 'defenseDown', turns: BUFF_TURNS, magnitude: BUFF_MAGNITUDE, sourceName: sn });
      logLine = `${caster.name}'s ${sn} weakens the enemy's defense.`;
      break;
    }
    case 'charge': {
      caster.statuses.push({ kind: 'attackUp', turns: 2, magnitude: CHARGE_MAGNITUDE, sourceName: sn });
      logLine = `${caster.name} channels ${sn} — attack surges!`;
      break;
    }
    default:
      break;
  }

  return { members, enemyHpDelta, enemyStatusesToAdd: add, damageDealt, logLine };
}

// Battle-usable skill types (the rest are field/utility skills, hidden in combat).
export const BATTLE_SKILL_TYPES: ReadonlySet<string> = new Set([
  'attack', 'heal', 'revive', 'shield', 'buff', 'debuff', 'charge', 'boss',
]);
