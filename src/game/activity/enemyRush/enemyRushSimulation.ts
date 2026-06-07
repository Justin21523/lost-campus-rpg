import type { Vec3, ActivityParticipant, ActivityArenaConfig } from '../../../types/activity';
import type {
  EnemyRushConfig,
  EnemyRushState,
  RushParticipantState,
  ActiveEnemy,
  RushInput,
} from '../../../types/activityEnemyRush';
import { getEnemyStats } from '../../../game/yokai/enemyStats';
import { getYokaiDefinition } from '../../../data/yokaiDefinitions';
import { getYokaiModelProfile } from '../../../data/yokaiModelProfiles';
import { getProfile, pickEnemyTarget } from '../ai/activityAI';

// Phase 79 — pure enemy-rush simulation. No Date.now / Math.random in here: time
// is the caller-supplied dt accumulated into elapsedMs, randomness comes from an
// injected rng. Deterministic and headless-testable.

const dist = (a: Vec3, b: Vec3): number => Math.hypot(a.x - b.x, a.z - b.z);

function moveToward(from: Vec3, to: Vec3, step: number): Vec3 {
  const d = dist(from, to);
  if (d <= step || d === 0) return { x: to.x, y: 0, z: to.z };
  const t = step / d;
  return { x: from.x + (to.x - from.x) * t, y: 0, z: from.z + (to.z - from.z) * t };
}

function enemyColor(definitionId: string, isElite: boolean): string {
  if (isElite) return '#a855f7';
  const def = getYokaiDefinition(definitionId);
  return (def && getYokaiModelProfile(def.modelProfileId)?.placeholderColor) || '#ef4444';
}

export function createEnemyRushState(
  config: EnemyRushConfig,
  arena: ActivityArenaConfig,
  participants: ActivityParticipant[],
): EnemyRushState {
  const byParticipant: Record<string, RushParticipantState> = {};
  participants.forEach((p, idx) => {
    const start = arena.startPositions[idx] ?? { x: 0, y: 0, z: 6 };
    byParticipant[p.participantId] = {
      hp: p.stats.hp,
      maxHp: p.stats.hp,
      position: { x: start.x, y: 0, z: start.z },
      alive: true,
      attackCooldownMs: 0,
      kills: 0,
      score: 0,
      combo: 0,
      maxCombo: 0,
      lastKillAt: -Infinity,
      attackDamage: Math.max(4, Math.round(p.stats.attack * config.friendlyDamageScale)),
    };
  });
  return {
    configId: config.id,
    byParticipant,
    enemies: [],
    spawnTimerMs: 0,
    nextEnemySeq: 0,
    elapsedMs: 0,
    totalKills: 0,
    result: null,
  };
}

function spawnEnemy(state: EnemyRushState, config: EnemyRushConfig, rng: () => number): void {
  const isElite = rng() < config.eliteChance && config.eliteEnemyPoolIds.length > 0;
  const pool = isElite ? config.eliteEnemyPoolIds : config.enemyPoolIds;
  const defId = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
  const stats = getEnemyStats(defId);
  const spawn = config.enemySpawnPoints[Math.min(config.enemySpawnPoints.length - 1, Math.floor(rng() * config.enemySpawnPoints.length))];
  const maxHp = Math.max(8, Math.round((stats?.maxHp ?? 30) * config.enemyHpScale * (isElite ? 1.8 : 1)));
  const enemy: ActiveEnemy = {
    id: `enemy_${state.nextEnemySeq}`,
    definitionId: defId,
    isElite,
    hp: maxHp,
    maxHp,
    position: { x: spawn.x, y: 0, z: spawn.z },
    alive: true,
    attackCooldownMs: 0,
    color: enemyColor(defId, isElite),
    displayName: stats?.displayName ?? defId,
    scoreValue: isElite ? config.scoreRules.elite : config.scoreRules.normal,
    attack: stats?.attack ?? 6,
  };
  state.nextEnemySeq += 1;
  state.enemies.push(enemy);
}

function nearestAliveFriendly(state: EnemyRushState, participants: ActivityParticipant[], from: Vec3): string | null {
  let best: string | null = null;
  let bestD = Infinity;
  for (const p of participants) {
    const rp = state.byParticipant[p.participantId];
    if (!rp || !rp.alive) continue;
    const d = dist(from, rp.position);
    if (d < bestD) { bestD = d; best = p.participantId; }
  }
  return best;
}

/** Award a kill to a friendly, updating combo within the configured window. */
function awardKill(state: EnemyRushState, config: EnemyRushConfig, rp: RushParticipantState, enemy: ActiveEnemy): void {
  const inWindow = state.elapsedMs - rp.lastKillAt <= config.comboRules.windowMs;
  rp.combo = inWindow ? rp.combo + 1 : 1;
  rp.maxCombo = Math.max(rp.maxCombo, rp.combo);
  rp.lastKillAt = state.elapsedMs;
  rp.kills += 1;
  rp.score += enemy.scoreValue + Math.max(0, rp.combo - 1) * config.scoreRules.comboStep;
  state.totalKills += 1;
}

export interface RushStepResult {
  state: EnemyRushState;
  participants: ActivityParticipant[];
  logs: string[];
}

export function stepEnemyRush(
  state: EnemyRushState,
  participants: ActivityParticipant[],
  config: EnemyRushConfig,
  dtMs: number,
  input: RushInput,
  rng: () => number,
): RushStepResult {
  const dt = dtMs / 1000;
  state.elapsedMs += dtMs;
  const logs: string[] = [];
  const step = config.moveSpeed * dt;

  // Spawning.
  state.spawnTimerMs += dtMs;
  if (state.spawnTimerMs >= config.spawnIntervalSeconds * 1000) {
    state.spawnTimerMs = 0;
    if (state.enemies.filter((e) => e.alive).length < config.maxActiveEnemies) {
      spawnEnemy(state, config, rng);
    }
  }

  const playerEntry = participants.find((p) => p.isControlledByPlayer);
  const playerPos = playerEntry ? state.byParticipant[playerEntry.participantId]?.position : undefined;

  // Friendlies: pick a target by AI profile and attack on cooldown.
  for (const p of participants) {
    const rp = state.byParticipant[p.participantId];
    if (!rp || !rp.alive) continue;
    rp.attackCooldownMs = Math.max(0, rp.attackCooldownMs - dtMs);
    // Phase 82 — profile-driven target (scout→elite, support→guard player, else→nearest).
    const target = pickEnemyTarget(getProfile(p), rp.position, state.enemies, { allyPos: playerPos });
    if (!target) continue;
    const d = dist(rp.position, target.position);
    if (d > config.friendlyAttackRange) {
      rp.position = moveToward(rp.position, target.position, step);
    } else if (rp.attackCooldownMs <= 0) {
      // Player focus-attack (input) hits harder; otherwise normal auto-attack.
      const burst = p.isControlledByPlayer && input.attack ? 1.6 : 1;
      target.hp -= rp.attackDamage * burst;
      rp.attackCooldownMs = config.friendlyAttackCooldownMs;
      if (target.hp <= 0 && target.alive) {
        target.alive = false;
        awardKill(state, config, rp, target);
        logs.push(`${p.displayName} defeated ${target.displayName}${target.isElite ? ' (Elite!)' : ''}  [${rp.combo}x]`);
      }
    }
  }

  // Enemies: move to nearest friendly and deal contact damage.
  for (const e of state.enemies) {
    if (!e.alive) continue;
    e.attackCooldownMs = Math.max(0, e.attackCooldownMs - dtMs);
    const targetId = nearestAliveFriendly(state, participants, e.position);
    if (!targetId) continue;
    const rp = state.byParticipant[targetId];
    const d = dist(e.position, rp.position);
    if (d > config.enemyAttackRange) {
      e.position = moveToward(e.position, rp.position, step);
    } else if (e.attackCooldownMs <= 0) {
      rp.hp -= e.attack;
      e.attackCooldownMs = config.enemyAttackCooldownMs;
      if (rp.hp <= 0 && rp.alive) {
        rp.alive = false;
        rp.score = Math.max(0, rp.score - 10); // ally defeated penalty
        const name = participants.find((pp) => pp.participantId === targetId)?.displayName ?? 'An ally';
        logs.push(`${name} was knocked out!`);
      }
    }
  }

  // Cull dead enemies occasionally to bound the array.
  if (state.enemies.length > 40) state.enemies = state.enemies.filter((e) => e.alive);

  // Write positions + score back onto participants.
  const updated = participants.map((p) => {
    const rp = state.byParticipant[p.participantId];
    if (!rp) return p;
    return {
      ...p,
      currentPosition: { x: rp.position.x, y: 0, z: rp.position.z },
      score: rp.score,
      activityState: (rp.alive ? 'active' : 'eliminated') as ActivityParticipant['activityState'],
    };
  });

  return { state, participants: updated, logs };
}

/** Final ranking: by score desc (kills as a tiebreak). */
export function deriveRanking(state: EnemyRushState, participants: ActivityParticipant[]): string[] {
  return participants
    .slice()
    .sort((a, b) => {
      const ra = state.byParticipant[a.participantId];
      const rb = state.byParticipant[b.participantId];
      const sd = (rb?.score ?? 0) - (ra?.score ?? 0);
      if (sd !== 0) return sd;
      return (rb?.kills ?? 0) - (ra?.kills ?? 0);
    })
    .map((p) => p.participantId);
}
