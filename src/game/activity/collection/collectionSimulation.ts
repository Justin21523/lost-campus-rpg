import type { Vec3, ActivityParticipant, ActivityArenaConfig } from '../../../types/activity';
import type {
  CollectionRushConfig,
  CollectionRushState,
  CollectionParticipantState,
  Collectible,
  CollectibleKind,
  CollectionInput,
} from '../../../types/activityCollection';
import { getProfile, pickItemTarget } from '../ai/activityAI';

// Phase 80 — pure collection-rush simulation. No Date.now / Math.random in here:
// time is the caller-supplied dt accumulated into elapsedMs, randomness comes
// from an injected rng. Deterministic and headless-testable.

const dist = (a: Vec3, b: Vec3): number => Math.hypot(a.x - b.x, a.z - b.z);

function moveToward(from: Vec3, to: Vec3, step: number): Vec3 {
  const d = dist(from, to);
  if (d <= step || d === 0) return { x: to.x, y: 0, z: to.z };
  const t = step / d;
  return { x: from.x + (to.x - from.x) * t, y: 0, z: from.z + (to.z - from.z) * t };
}

const EXPLORER_ROLES = new Set(['explorer', 'scout', 'collector']);

const KIND_COLOR: Record<CollectibleKind, string> = {
  normal: '#34d399',
  rare: '#fbbf24',
  trap: '#ef4444',
  bonusTime: '#22d3ee',
  friendshipOrb: '#f472b6',
};

function rollKind(weights: Record<CollectibleKind, number>, rng: () => number): CollectibleKind {
  const entries = Object.entries(weights) as [CollectibleKind, number][];
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = rng() * total;
  for (const [kind, w] of entries) {
    r -= w;
    if (r <= 0) return kind;
  }
  return entries[0][0];
}

function spawnItem(state: CollectionRushState, config: CollectionRushConfig, rng: () => number): void {
  const kind = rollKind(config.kindWeights, rng);
  const angle = rng() * Math.PI * 2;
  const radius = Math.sqrt(rng()) * config.spawnArea.radius;
  const item: Collectible = {
    id: `item_${state.nextItemSeq}`,
    kind,
    position: {
      x: config.spawnArea.center.x + Math.cos(angle) * radius,
      y: 0,
      z: config.spawnArea.center.z + Math.sin(angle) * radius,
    },
    value: config.scoreRules[kind],
    color: KIND_COLOR[kind],
    collected: false,
  };
  state.nextItemSeq += 1;
  state.items.push(item);
}

export function createCollectionRushState(
  config: CollectionRushConfig,
  arena: ActivityArenaConfig,
  participants: ActivityParticipant[],
  rng: () => number,
): CollectionRushState {
  const byParticipant: Record<string, CollectionParticipantState> = {};
  participants.forEach((p, idx) => {
    const start = arena.startPositions[idx] ?? { x: 0, y: 0, z: 4 };
    byParticipant[p.participantId] = {
      position: { x: start.x, y: 0, z: start.z },
      score: 0,
      collected: 0,
      speedModifier: 1,
      slowUntilMs: 0,
      friendshipOrbs: 0,
      isExplorer: p.roleTags.some((r) => EXPLORER_ROLES.has(r)),
    };
  });
  const state: CollectionRushState = {
    configId: config.id,
    byParticipant,
    items: [],
    spawnTimerMs: 0,
    nextItemSeq: 0,
    elapsedMs: 0,
    addedTimeMs: 0,
    result: null,
  };
  for (let i = 0; i < config.initialItems; i += 1) spawnItem(state, config, rng);
  return state;
}

export interface CollectionStepResult {
  state: CollectionRushState;
  participants: ActivityParticipant[];
  logs: string[];
}

export function stepCollectionRush(
  state: CollectionRushState,
  participants: ActivityParticipant[],
  config: CollectionRushConfig,
  dtMs: number,
  input: CollectionInput,
  rng: () => number,
): CollectionStepResult {
  const dt = dtMs / 1000;
  state.elapsedMs += dtMs;
  const logs: string[] = [];

  // Spawning (up to the cap).
  state.spawnTimerMs += dtMs;
  if (state.spawnTimerMs >= config.spawnIntervalSeconds * 1000) {
    state.spawnTimerMs = 0;
    if (state.items.filter((i) => !i.collected).length < config.maxActiveItems) {
      spawnItem(state, config, rng);
    }
  }

  for (const p of participants) {
    const cp = state.byParticipant[p.participantId];
    if (!cp) continue;
    const slowed = state.elapsedMs < cp.slowUntilMs;
    const dash = p.isControlledByPlayer && input.dash ? 1.4 : 1;
    cp.speedModifier = (slowed ? config.trapSlowFactor : 1) * dash;
    const step = config.moveSpeed * cp.speedModifier * dt;

    // Phase 82 — AI profile chooses which collectible to pursue.
    const target = pickItemTarget(getProfile(p), cp.position, state.items);
    if (!target) continue;
    const d = dist(cp.position, target.position);
    if (d > config.collectRadius) {
      cp.position = moveToward(cp.position, target.position, step);
    } else if (!target.collected) {
      target.collected = true;
      const mult = cp.isExplorer ? config.explorerBonusMult : 1;
      switch (target.kind) {
        case 'trap':
          cp.score += target.value; // negative, not multiplied
          cp.slowUntilMs = state.elapsedMs + config.trapSlowMs;
          logs.push(`${p.displayName} hit a trap! (${target.value})`);
          break;
        case 'bonusTime':
          cp.score += Math.round(target.value * mult);
          cp.collected += 1;
          state.addedTimeMs += config.bonusTimeSeconds * 1000;
          logs.push(`${p.displayName} found bonus time (+${config.bonusTimeSeconds}s)`);
          break;
        case 'friendshipOrb':
          cp.score += Math.round(target.value * mult);
          cp.collected += 1;
          cp.friendshipOrbs += 1;
          break;
        default: // normal / rare
          cp.score += Math.round(target.value * mult);
          cp.collected += 1;
          if (target.kind === 'rare') logs.push(`${p.displayName} grabbed a rare item! (+${Math.round(target.value * mult)})`);
          break;
      }
    }
  }

  // Cull collected items occasionally to bound the array.
  if (state.items.length > 60) state.items = state.items.filter((i) => !i.collected);

  const updated = participants.map((p) => {
    const cp = state.byParticipant[p.participantId];
    if (!cp) return p;
    return { ...p, currentPosition: { x: cp.position.x, y: 0, z: cp.position.z }, score: cp.score };
  });

  return { state, participants: updated, logs };
}

export function totalDurationMs(state: CollectionRushState, config: CollectionRushConfig): number {
  return config.durationSeconds * 1000 + state.addedTimeMs;
}

export function totalCollected(state: CollectionRushState): number {
  return Object.values(state.byParticipant).reduce((s, cp) => s + cp.collected, 0);
}

export function deriveRanking(state: CollectionRushState, participants: ActivityParticipant[]): string[] {
  return participants
    .slice()
    .sort((a, b) => {
      const ra = state.byParticipant[a.participantId];
      const rb = state.byParticipant[b.participantId];
      const sd = (rb?.score ?? 0) - (ra?.score ?? 0);
      if (sd !== 0) return sd;
      return (rb?.collected ?? 0) - (ra?.collected ?? 0);
    })
    .map((p) => p.participantId);
}
