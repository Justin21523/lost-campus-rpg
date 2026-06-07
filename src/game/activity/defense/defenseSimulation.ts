import type { Vec3, ActivityParticipant, ActivityArenaConfig } from '../../../types/activity';
import type { ActiveEnemy } from '../../../types/activityEnemyRush';
import type { DefenseZoneConfig, DefenseState, DefenseParticipantState, DefenseInput } from '../../../types/activityDefense';
import { getEnemyStats } from '../../../game/yokai/enemyStats';
import { getYokaiDefinition } from '../../../data/yokaiDefinitions';
import { getYokaiModelProfile } from '../../../data/yokaiModelProfiles';
import { compassDir } from '../hideSeek/hideSeekSimulation';
import { getProfile, defenseMoveIntent } from '../ai/activityAI';

// Phase 81 — pure defense-zone simulation. No Date.now / Math.random in here:
// time is the caller-supplied dt accumulated into elapsedMs, randomness comes
// from an injected rng. Deterministic and headless-testable.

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

export function createDefenseState(
  config: DefenseZoneConfig,
  arena: ActivityArenaConfig,
  participants: ActivityParticipant[],
): DefenseState {
  const byParticipant: Record<string, DefenseParticipantState> = {};
  participants.forEach((p, idx) => {
    const start = arena.startPositions[idx] ?? { x: 0, y: 0, z: 6 };
    const roles = new Set(p.roleTags);
    byParticipant[p.participantId] = {
      position: { x: start.x, y: 0, z: start.z },
      hp: p.stats.hp,
      maxHp: p.stats.hp,
      alive: true,
      attackCooldownMs: 0,
      kills: 0,
      attackDamage: Math.max(4, Math.round(p.stats.attack * config.friendlyDamageScale)),
      isTank: roles.has('tank'),
      isHealer: roles.has('healer'),
      isGuardian: roles.has('guardian'),
      isAttacker: roles.has('attacker'),
      isScout: roles.has('scout') || roles.has('explorer'),
    };
  });
  return {
    configId: config.id,
    coreHp: config.coreHp,
    coreMaxHp: config.coreHp,
    corePosition: { ...config.corePosition },
    byParticipant,
    enemies: [],
    waveCount: config.waveCount,
    waveIndex: -1,
    wavesSpawned: 0,
    wavesCleared: 0,
    waveTimerMs: 0,
    nextWaveDirection: compassDir(config.corePosition, config.spawnPoints[0] ?? config.corePosition),
    nextSpawnSeq: 0,
    elapsedMs: 0,
    totalKills: 0,
    result: null,
  };
}

function spawnWave(state: DefenseState, config: DefenseZoneConfig, rng: () => number): void {
  const primary = config.spawnPoints[state.wavesSpawned % config.spawnPoints.length];
  for (let i = 0; i < config.enemiesPerWave; i += 1) {
    const isElite = rng() < config.eliteChance && config.eliteEnemyPoolIds.length > 0;
    const pool = isElite ? config.eliteEnemyPoolIds : config.enemyPoolIds;
    const defId = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
    const stats = getEnemyStats(defId);
    const maxHp = Math.max(8, Math.round((stats?.maxHp ?? 30) * config.enemyHpScale * (isElite ? 1.8 : 1)));
    const enemy: ActiveEnemy = {
      id: `denemy_${state.nextSpawnSeq}`,
      definitionId: defId,
      isElite,
      hp: maxHp,
      maxHp,
      position: { x: primary.x + (rng() - 0.5) * 3, y: 0, z: primary.z + (rng() - 0.5) * 3 },
      alive: true,
      attackCooldownMs: 0,
      color: enemyColor(defId, isElite),
      displayName: stats?.displayName ?? defId,
      scoreValue: 0,
      attack: stats?.attack ?? 6,
    };
    state.nextSpawnSeq += 1;
    state.enemies.push(enemy);
  }
  state.wavesSpawned += 1;
  state.waveIndex = state.wavesSpawned - 1;
  state.waveTimerMs = 0;
  const next = state.wavesSpawned; // index of the next wave to spawn
  state.nextWaveDirection = next < config.waveCount
    ? compassDir(config.corePosition, config.spawnPoints[next % config.spawnPoints.length])
    : '';
}

/** Nearest living tank within taunt radius of a point, else null. */
function tauntingTank(state: DefenseState, participants: ActivityParticipant[], from: Vec3, tauntRadius: number): string | null {
  let best: string | null = null;
  let bestD = tauntRadius;
  for (const p of participants) {
    const cp = state.byParticipant[p.participantId];
    if (!cp || !cp.alive || !cp.isTank) continue;
    const d = dist(from, cp.position);
    if (d <= bestD) { bestD = d; best = p.participantId; }
  }
  return best;
}

export interface DefenseStepResult {
  state: DefenseState;
  participants: ActivityParticipant[];
  logs: string[];
}

export function stepDefense(
  state: DefenseState,
  participants: ActivityParticipant[],
  config: DefenseZoneConfig,
  dtMs: number,
  input: DefenseInput,
  rng: () => number,
): DefenseStepResult {
  const dt = dtMs / 1000;
  state.elapsedMs += dtMs;
  state.waveTimerMs += dtMs;
  const logs: string[] = [];

  const aliveEnemies = () => state.enemies.filter((e) => e.alive).length;

  // Wave control: spawn the next wave when none are alive, or the timer elapses.
  if (state.wavesSpawned < config.waveCount) {
    if (state.wavesSpawned === 0 || aliveEnemies() === 0 || state.waveTimerMs >= config.waveIntervalSeconds * 1000) {
      const anyScout = participants.some((p) => state.byParticipant[p.participantId]?.alive && state.byParticipant[p.participantId]?.isScout);
      if (anyScout && state.nextWaveDirection) logs.push(`Scout senses the next wave from the ${state.nextWaveDirection}!`);
      spawnWave(state, config, rng);
      logs.push(`Wave ${state.waveIndex + 1} incoming!`);
    }
  }

  const anyGuardianAlive = participants.some((p) => state.byParticipant[p.participantId]?.alive && state.byParticipant[p.participantId]?.isGuardian);

  // Healers repair the core.
  if (config.repairAllowed && state.coreHp < state.coreMaxHp) {
    const livingHealers = participants.filter((p) => state.byParticipant[p.participantId]?.alive && state.byParticipant[p.participantId]?.isHealer).length;
    if (livingHealers > 0) {
      state.coreHp = Math.min(state.coreMaxHp, state.coreHp + config.roleBonuses.repairPerSec * livingHealers * dt);
    }
  }

  // Friendlies: AI profile decides whether to chase enemies or guard the core.
  // anchorCore profiles (defender/support) hover near the core; attackers push out.
  for (const p of participants) {
    const cp = state.byParticipant[p.participantId];
    if (!cp || !cp.alive) continue;
    cp.attackCooldownMs = Math.max(0, cp.attackCooldownMs - dtMs);
    const intent = defenseMoveIntent(getProfile(p), cp.position, state.corePosition, state.enemies, config.roleBonuses.tauntRadius);
    const target = intent.engage;
    const inRange = target && dist(cp.position, target.position) <= config.friendlyAttackRange;
    if (target && inRange) {
      if (cp.attackCooldownMs <= 0) {
        const burst = p.isControlledByPlayer && input.attack ? 1.6 : 1;
        const mult = cp.isAttacker ? config.roleBonuses.attackerMult : 1;
        target.hp -= cp.attackDamage * mult * burst;
        cp.attackCooldownMs = config.friendlyAttackCooldownMs;
        if (target.hp <= 0 && target.alive) {
          target.alive = false;
          cp.kills += 1;
          state.totalKills += 1;
        }
      }
    } else {
      cp.position = moveToward(cp.position, intent.moveTarget, config.moveSpeed * dt);
    }
  }

  // Enemies: target a taunting tank if in range, else the core.
  for (const e of state.enemies) {
    if (!e.alive) continue;
    e.attackCooldownMs = Math.max(0, e.attackCooldownMs - dtMs);
    const tankId = tauntingTank(state, participants, e.position, config.roleBonuses.tauntRadius);
    if (tankId) {
      const cp = state.byParticipant[tankId];
      const d = dist(e.position, cp.position);
      if (d > config.enemyAttackRange) {
        e.position = moveToward(e.position, cp.position, config.moveSpeed * dt);
      } else if (e.attackCooldownMs <= 0) {
        cp.hp -= e.attack;
        e.attackCooldownMs = config.enemyAttackCooldownMs;
        if (cp.hp <= 0 && cp.alive) {
          cp.alive = false;
          const name = participants.find((pp) => pp.participantId === tankId)?.displayName ?? 'A defender';
          logs.push(`${name} was knocked out!`);
        }
      }
    } else {
      const d = dist(e.position, state.corePosition);
      if (d > config.enemyAttackRange) {
        e.position = moveToward(e.position, state.corePosition, config.moveSpeed * dt);
      } else if (e.attackCooldownMs <= 0) {
        const reduction = anyGuardianAlive ? 1 - config.roleBonuses.guardianReduction : 1;
        state.coreHp = Math.max(0, state.coreHp - config.enemyCoreDamage * reduction);
        e.attackCooldownMs = config.enemyAttackCooldownMs;
        logs.push(`The core is under attack! (${Math.round(state.coreHp)} HP)`);
      }
    }
  }

  // Track cleared waves.
  if (aliveEnemies() === 0 && state.wavesCleared < state.wavesSpawned) {
    state.wavesCleared = state.wavesSpawned;
  }
  if (state.enemies.length > 60) state.enemies = state.enemies.filter((e) => e.alive);

  const updated = participants.map((p) => {
    const cp = state.byParticipant[p.participantId];
    if (!cp) return p;
    return {
      ...p,
      currentPosition: { x: cp.position.x, y: 0, z: cp.position.z },
      score: cp.kills,
      activityState: (cp.alive ? 'active' : 'eliminated') as ActivityParticipant['activityState'],
    };
  });

  return { state, participants: updated, logs };
}

/** Has the defense been won/lost yet? Returns the outcome or null if ongoing. */
export function defenseOutcome(state: DefenseState, config: DefenseZoneConfig): 'win' | 'lose' | null {
  if (state.coreHp <= 0) return 'lose';
  const allWavesDone = state.wavesSpawned >= config.waveCount && state.enemies.every((e) => !e.alive);
  if (allWavesDone) return 'win';
  if (state.elapsedMs >= config.durationSeconds * 1000) return 'win';
  return null;
}
