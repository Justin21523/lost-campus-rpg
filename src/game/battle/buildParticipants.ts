import type { BattleParticipant } from '../../types/battle';
import { SPECIAL_GAUGE_MAX } from '../../types/battle';
import { useYokaiTeamStore } from '../../stores/yokaiTeamStore';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';
import { useProgressionStore } from '../../stores/progressionStore';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { getYokaiModelProfile } from '../../data/yokaiModelProfiles';
import { DEFAULT_PLAYER_SKILL_IDS, DEFAULT_ENEMY_SKILL_IDS } from '../../data/battleSkills';
import { computeStatsAtLevel } from '../yokai/yokaiInstanceFactory';
import { getEnemyStats, getEnemyLevel } from '../yokai/enemyStats';
import { getBossProfileByEnemyId } from '../../data/bossProfiles';
import { useFriendshipStore } from '../../stores/friendshipStore';
import { SPECIAL_GAUGE_GAIN } from '../../data/battleSpecialMoves';
import { roleThreatBonus } from '../../data/battleAI';

// Phase 67 — translate the live game state into battle participants for the new
// battle core. Player side comes from the real active party; enemy side from
// encounter enemy ids. Stat derivation mirrors `buildBattleMembers`.

const PLAYER_MEMBER_ID = '__player__';

function baseParticipant(overrides: Partial<BattleParticipant> & Pick<BattleParticipant,
  'battleId' | 'yokaiDefinitionId' | 'side' | 'slotId' | 'displayName' | 'level' |
  'maxHp' | 'stats' | 'color'>): BattleParticipant {
  return {
    yokaiInstanceId: undefined,
    currentHp: overrides.maxHp,
    currentGuard: 1,
    maxGuard: 1,
    specialGauge: 0,
    maxSpecialGauge: SPECIAL_GAUGE_MAX,
    skillIds: [],
    passiveIds: [],
    cooldowns: {},
    statusEffects: [],
    isDefending: false,
    guardType: null,
    counterStance: false,
    protectedByBattleId: null,
    threat: 0,
    roles: [],
    isAlive: true,
    portraitProfileId: undefined,
    modelProfileId: undefined,
    tribe: undefined,
    ...overrides,
  };
}

// Build one player participant from a roster instance (Phase 70 — used by switch).
export function buildParticipantFromInstance(
  instanceId: string,
  slotId: number,
  battleId: string,
): BattleParticipant | null {
  const inst = useYokaiRosterStore.getState().getInstance(instanceId);
  if (!inst) return null;
  const def = getYokaiDefinition(inst.yokaiId);
  if (!def) return null;
  const stats = computeStatsAtLevel(def, inst.level);
  const color = getYokaiModelProfile(def.modelProfileId)?.placeholderColor ?? '#38bdf8';
  // Phase 71 — friendship seeds a starting special gauge (high friendship can
  // start near-full, so well-bonded yokai can open with their ultimate).
  const friendshipGauge = Math.min(100, useFriendshipStore.getState().getLevel(inst.yokaiId) * SPECIAL_GAUGE_GAIN.friendshipBonus * 3);
  return baseParticipant({
    battleId,
    yokaiInstanceId: inst.instanceId,
    yokaiDefinitionId: inst.yokaiId,
    side: 'player',
    slotId,
    displayName: inst.nickname ?? def.commonEnglishName ?? inst.yokaiId,
    level: inst.level,
    maxHp: stats.hp,
    specialGauge: Math.round(friendshipGauge),
    stats: { attack: stats.attack, defense: stats.defense, spirit: stats.spirit, speed: stats.speed },
    skillIds: [...DEFAULT_PLAYER_SKILL_IDS],
    roles: def.roles,
    threat: roleThreatBonus(def.roles),
    modelProfileId: def.modelProfileId,
    color,
    tribe: def.tribeByGame?.['mainline'] ?? undefined,
    element: def.element,
  });
}

// Build the player side from the active party (falls back to the lone Researcher).
export function buildPlayerParticipants(): BattleParticipant[] {
  const party = useYokaiTeamStore.getState().team.activeParty;
  const out: BattleParticipant[] = [];

  party.forEach((id) => {
    if (!id) return;
    const built = buildParticipantFromInstance(id, out.length, `p${out.length}`);
    if (built) out.push(built);
  });

  if (out.length === 0) {
    const p = useProgressionStore.getState().getPlayerStats();
    out.push(
      baseParticipant({
        battleId: 'p0',
        yokaiInstanceId: PLAYER_MEMBER_ID,
        yokaiDefinitionId: PLAYER_MEMBER_ID,
        side: 'player',
        slotId: 0,
        displayName: 'Researcher',
        level: 1,
        maxHp: p.maxHp,
        stats: { attack: p.attack, defense: p.defense, spirit: Math.round(p.attack * 0.8), speed: 10 },
        skillIds: [...DEFAULT_PLAYER_SKILL_IDS],
        color: '#22d3ee',
      }),
    );
  }

  return out;
}

// Build the enemy side from a list of enemy ids (usually one for a real encounter).
// Phase C: `opts.level` overrides the encounter level (Edit-Mode placed yokai);
// `opts.forceBoss` makes an arbitrary yokai fight as a boss (large slot / phases).
export function buildEnemyParticipants(
  enemyIds: string[],
  opts?: { level?: number; forceBoss?: boolean },
): BattleParticipant[] {
  const out: BattleParticipant[] = [];
  enemyIds.forEach((enemyId) => {
    const stats = getEnemyStats(enemyId, opts?.level);
    if (!stats) return;
    const level = opts?.level ?? getEnemyLevel(enemyId);
    const def = getYokaiDefinition(enemyId);
    const computed = def ? computeStatsAtLevel(def, level) : null;
    const color = def ? getYokaiModelProfile(def.modelProfileId)?.placeholderColor ?? '#f87171' : '#f87171';
    const isBoss = !!opts?.forceBoss || !!getBossProfileByEnemyId(enemyId);
    // Phase: enemies now use skills + ultimates. Bosses get a self-buff and start
    // with a fuller gauge so their special fires during the fight.
    const enemySkillIds = isBoss
      ? [...DEFAULT_ENEMY_SKILL_IDS, 'skill_spirit_spark', 'skill_attack_cheer']
      : [...DEFAULT_ENEMY_SKILL_IDS, 'skill_spirit_spark'];
    out.push(
      baseParticipant({
        battleId: `e${out.length}`,
        yokaiDefinitionId: enemyId,
        side: 'enemy',
        slotId: out.length,
        displayName: stats.displayName,
        level,
        maxHp: stats.maxHp,
        specialGauge: isBoss ? 45 : 20,
        stats: {
          attack: stats.attack,
          defense: stats.defense,
          spirit: computed?.spirit ?? Math.round(stats.attack * 0.8),
          speed: computed?.speed ?? 8,
        },
        skillIds: enemySkillIds,
        isBoss,
        bossPhase: isBoss ? 1 : undefined,
        roles: def?.roles ?? [],
        modelProfileId: def?.modelProfileId,
        color,
        tribe: stats.tribe ?? def?.tribeByGame?.['mainline'] ?? undefined,
        element: def?.element,
      }),
    );
  });
  return out;
}
