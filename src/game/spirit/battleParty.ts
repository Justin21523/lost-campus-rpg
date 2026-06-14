import type { BattleMember } from '../../types/encounter';
import { useSpiritTeamStore } from '../../stores/spiritTeamStore';
import { useSpiritRosterStore } from '../../stores/spiritRosterStore';
import { useProgressionStore } from '../../stores/progressionStore';
import { getSpiritDefinition } from '../../data/spiritDefinitions';
import { getSpiritModelProfile } from '../../data/spiritModelProfiles';
import { getSpiritSkill } from '../../data/spiritSkills';
import { computeStatsAtLevel } from './spiritInstanceFactory';
import { BATTLE_SKILL_TYPES } from './battleSkills';

// Phase 62 — battle-usable learned skills (field/utility skills hidden in combat).
function battleSkillIds(learnedSkillIds: string[]): string[] {
  return learnedSkillIds.filter((id) => {
    const sk = getSpiritSkill(id);
    return !!sk && BATTLE_SKILL_TYPES.has(sk.skillType);
  });
}

export const PLAYER_MEMBER_ID = '__player__';

// Pick a learned skill to use as the Soultimate (prefer an offensive/heal move).
function pickSoultimate(learnedSkillIds: string[]): string | null {
  const skills = learnedSkillIds.map((id) => getSpiritSkill(id)).filter((s): s is NonNullable<typeof s> => !!s);
  const offensive = skills.find((s) => s.skillType === 'attack' || s.skillType === 'boss');
  if (offensive) return offensive.id;
  const support = skills.find((s) => s.skillType === 'heal' || s.skillType === 'shield' || s.skillType === 'revive');
  if (support) return support.id;
  return skills[0]?.id ?? null;
}

// Phase 41 — build the battle wheel from the active party (up to 6 spirit).
// Falls back to a single "Researcher" member when the party is empty.
export function buildBattleMembers(): BattleMember[] {
  const roster = useSpiritRosterStore.getState();
  const party = useSpiritTeamStore.getState().team.activeParty;

  const members: BattleMember[] = [];
  party.forEach((id) => {
    if (!id) return;
    const inst = roster.getInstance(id);
    if (!inst) return;
    const def = getSpiritDefinition(inst.spiritId);
    if (!def) return;
    const stats = computeStatsAtLevel(def, inst.level);
    const color = getSpiritModelProfile(def.modelProfileId)?.placeholderColor ?? '#94a3b8';
    members.push({
      instanceId: inst.instanceId,
      spiritId: inst.spiritId,
      name: inst.nickname ?? def.commonEnglishName ?? inst.spiritId,
      level: inst.level,
      hp: stats.hp,
      maxHp: stats.hp,
      attack: stats.attack,
      defense: stats.defense,
      spirit: stats.spirit,
      speed: stats.speed,
      soul: 0,
      sp: 20 + Math.round(stats.spirit),
      maxSp: 20 + Math.round(stats.spirit),
      guarding: false,
      fainted: false,
      color,
      soultimateSkillId: pickSoultimate(inst.learnedSkillIds),
      learnedSkillIds: battleSkillIds(inst.learnedSkillIds),
      cooldowns: {},
      statuses: [],
      roles: def.roles,
      tribe: def.tribeByGame?.['mainline'] ?? undefined,
    });
  });

  if (members.length === 0) {
    // Fallback: fight as the lone researcher using player stats.
    const p = useProgressionStore.getState().getPlayerStats();
    members.push({
      instanceId: PLAYER_MEMBER_ID,
      spiritId: PLAYER_MEMBER_ID,
      name: 'Researcher',
      level: 1,
      hp: p.maxHp,
      maxHp: p.maxHp,
      attack: p.attack,
      defense: p.defense,
      spirit: Math.round(p.attack * 0.8),
      speed: 10,
      soul: 0,
      sp: 20 + Math.round(p.attack * 0.8),
      maxSp: 20 + Math.round(p.attack * 0.8),
      guarding: false,
      fainted: false,
      color: '#22d3ee',
      soultimateSkillId: null,
      learnedSkillIds: [],
      cooldowns: {},
      statuses: [],
      roles: [],
    });
  }

  return members;
}
