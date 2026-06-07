import type { Vec3, ActivityParticipant } from '../../../types/activity';
import type { RaceActivityConfig, RaceState, RaceParticipantState, RaceInput, ProjectedMarker } from '../../../types/activityRace';
import type { ActivityArenaConfig } from '../../../types/activity';
import { applyItemUse, rollRandomItem } from './raceItems';
import { getProfile, raceShouldNpcUseItem } from '../ai/activityAI';

// Phase 78 — pure race simulation. No Date.now / Math.random in here: time is the
// caller-supplied dt accumulated into state.elapsedMs, and randomness comes from
// an injected rng. This keeps the race deterministic and headless-testable.

const dxz = (a: Vec3, b: Vec3): number => Math.hypot(a.x - b.x, a.z - b.z);

/** Build the one-lap polyline: start anchor → checkpoints → finish. */
function buildPath(arena: ActivityArenaConfig): Vec3[] {
  const startZ = arena.startPositions[0]?.z ?? 0;
  const start: Vec3 = { x: 0, y: 0, z: startZ };
  const finish: Vec3 = arena.finishLinePosition ?? { x: 0, y: 0, z: startZ + 1 };
  return [start, ...arena.checkpointPositions, finish];
}

function cumulativeLengths(path: Vec3[]): { segmentLengths: number[]; total: number } {
  const segmentLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < path.length - 1; i += 1) {
    const len = dxz(path[i], path[i + 1]);
    segmentLengths.push(len);
    total += len;
  }
  return { segmentLengths, total };
}

/** Project a world point to its nearest distance along a single lap of the path. */
export function projectToTrackDistance(path: Vec3[], segmentLengths: number[], point: Vec3): number {
  let best = 0;
  let bestDist = Infinity;
  let acc = 0;
  for (let i = 0; i < path.length - 1; i += 1) {
    const a = path[i];
    const b = path[i + 1];
    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const len2 = abx * abx + abz * abz || 1;
    let t = ((point.x - a.x) * abx + (point.z - a.z) * abz) / len2;
    t = Math.max(0, Math.min(1, t));
    const px = a.x + abx * t;
    const pz = a.z + abz * t;
    const d = Math.hypot(point.x - px, point.z - pz);
    if (d < bestDist) {
      bestDist = d;
      best = acc + segmentLengths[i] * t;
    }
    acc += segmentLengths[i];
  }
  return best;
}

/** Interpolate a 3-D point at a given distance along the (multi-lap) path. */
export function pathPointAt(state: RaceState, distance: number): Vec3 {
  const clamped = Math.max(0, Math.min(state.trackLength, distance));
  const lapDist = state.singleLapLength > 0 ? clamped % state.singleLapLength : 0;
  // If exactly at the end of the final lap, snap to the finish point.
  const useDist = clamped >= state.trackLength ? state.singleLapLength : lapDist;
  let acc = 0;
  for (let i = 0; i < state.segmentLengths.length; i += 1) {
    const seg = state.segmentLengths[i];
    if (useDist <= acc + seg || i === state.segmentLengths.length - 1) {
      const t = seg > 0 ? Math.max(0, Math.min(1, (useDist - acc) / seg)) : 0;
      const a = state.trackPath[i];
      const b = state.trackPath[i + 1];
      return { x: a.x + (b.x - a.x) * t, y: 0, z: a.z + (b.z - a.z) * t };
    }
    acc += seg;
  }
  return state.trackPath[state.trackPath.length - 1];
}

function cruiseFromStats(baseSpeed: number, speedStat: number): number {
  const factor = 0.8 + 0.4 * Math.max(0, Math.min(2, speedStat / 20));
  return baseSpeed * factor;
}

function projectMarkers(path: Vec3[], segs: number[], points: Vec3[], radius: number): ProjectedMarker[] {
  return points.map((p) => ({ trackDistance: projectToTrackDistance(path, segs, p), radius }));
}

export function createRaceState(
  config: RaceActivityConfig,
  arena: ActivityArenaConfig,
  participants: ActivityParticipant[],
): RaceState {
  const trackPath = buildPath(arena);
  const { segmentLengths, total: singleLapLength } = cumulativeLengths(trackPath);
  // Cumulative distance at each checkpoint (path index 1..n-2 are checkpoints).
  const checkpointDistances: number[] = [];
  let acc = 0;
  for (let i = 0; i < segmentLengths.length; i += 1) {
    acc += segmentLengths[i];
    // distance reached after segment i corresponds to path point i+1
    if (i + 1 >= 1 && i + 1 <= arena.checkpointPositions.length) checkpointDistances.push(acc);
  }
  const lapCount = Math.max(1, config.lapCount);

  const byParticipant: Record<string, RaceParticipantState> = {};
  const n = participants.length;
  participants.forEach((p, idx) => {
    byParticipant[p.participantId] = {
      currentCheckpointIndex: 0,
      lap: 0,
      raceProgress: 0,
      finishTime: null,
      currentSpeed: 0,
      speedModifier: 1,
      cruiseSpeed: cruiseFromStats(config.baseSpeed, p.stats.speed),
      laneOffsetX: (idx - (n - 1) / 2) * 1.3,
      activeItemEffects: [],
      heldItem: null,
      shielded: false,
      collectedBoxes: [],
    };
  });

  return {
    configId: config.id,
    trackPath,
    segmentLengths,
    checkpointDistances,
    singleLapLength,
    trackLength: singleLapLength * lapCount,
    lapCount,
    boostZones: projectMarkers(trackPath, segmentLengths, config.speedBoostZones, config.zoneRadius),
    slowZones: projectMarkers(trackPath, segmentLengths, config.slowZones, config.zoneRadius),
    itemBoxes: projectMarkers(trackPath, segmentLengths, config.itemBoxPositions, config.zoneRadius),
    byParticipant,
    finishedOrder: [],
    elapsedMs: 0,
    allowItems: config.allowItems,
    result: null,
  };
}

function hasActiveSource(rps: RaceParticipantState, source: string, now: number): boolean {
  return rps.activeItemEffects.some((e) => e.source === source && e.expiresAt > now);
}

function withinZone(lapDist: number, zone: ProjectedMarker): boolean {
  return Math.abs(lapDist - zone.trackDistance) <= zone.radius;
}

export interface StepResult {
  state: RaceState;
  participants: ActivityParticipant[];
  logs: string[];
  finishedNow: string[];
}

/**
 * Advance the race by dtMs. `inputs` maps participantId → RaceInput (player only;
 * AI is handled internally). Returns the mutated state, updated participants
 * (with refreshed currentPosition + score), and any log messages.
 */
export function stepRace(
  state: RaceState,
  participants: ActivityParticipant[],
  dtMs: number,
  inputs: Record<string, RaceInput>,
  rng: () => number,
): StepResult {
  const dt = dtMs / 1000;
  state.elapsedMs += dtMs;
  const logs: string[] = [];
  const finishedNow: string[] = [];

  for (const p of participants) {
    const rps = state.byParticipant[p.participantId];
    if (!rps || rps.finishTime !== null) continue;

    // Expire old effects.
    rps.activeItemEffects = rps.activeItemEffects.filter((e) => e.expiresAt > state.elapsedMs);

    // Item use: player on request; AI per its profile's itemUseStyle (Phase 82).
    const input = inputs[p.participantId];
    let wantsUse = false;
    if (rps.heldItem) {
      if (p.isControlledByPlayer) {
        wantsUse = !!input?.useItem;
      } else if (p.isControlledByAI) {
        const hasOpponentAhead = participants.some((o) => o.participantId !== p.participantId && (state.byParticipant[o.participantId]?.raceProgress ?? 0) > rps.raceProgress);
        wantsUse = raceShouldNpcUseItem(getProfile(p), { hasOpponentAhead, heldKind: rps.heldItem });
      }
    }
    if (state.allowItems && wantsUse && rps.heldItem) {
      const msg = applyItemUse(state, p.participantId, participants);
      if (msg) logs.push(msg);
    }

    // Speed: cruise × (1 + Σ effects), plus optional player throttle.
    const effectSum = rps.activeItemEffects.reduce((s, e) => s + e.magnitude, 0);
    const throttle = p.isControlledByPlayer && input?.throttle ? 0.45 : 0;
    rps.speedModifier = Math.max(0.2, Math.min(2.5, 1 + effectSum + throttle));
    rps.currentSpeed = rps.cruiseSpeed * rps.speedModifier;
    rps.raceProgress = Math.min(state.trackLength, rps.raceProgress + rps.currentSpeed * dt);

    const lapDist = state.singleLapLength > 0 ? rps.raceProgress % state.singleLapLength : 0;
    rps.lap = Math.floor(rps.raceProgress / Math.max(1, state.singleLapLength));

    // Zones (each source can only be active once at a time → no stacking).
    for (let zi = 0; zi < state.boostZones.length; zi += 1) {
      const z = state.boostZones[zi];
      const src = `zone_boost_${zi}`;
      if (withinZone(lapDist, z) && !hasActiveSource(rps, src, state.elapsedMs)) {
        rps.activeItemEffects.push({ magnitude: 0.5, expiresAt: state.elapsedMs + 2000, source: src });
      }
    }
    for (let zi = 0; zi < state.slowZones.length; zi += 1) {
      const z = state.slowZones[zi];
      const src = `zone_slow_${zi}`;
      if (withinZone(lapDist, z) && !hasActiveSource(rps, src, state.elapsedMs)) {
        if (rps.shielded) { rps.shielded = false; }
        else rps.activeItemEffects.push({ magnitude: -0.4, expiresAt: state.elapsedMs + 2000, source: src });
      }
    }

    // Item boxes (collect once per box per race).
    if (state.allowItems) {
      for (let bi = 0; bi < state.itemBoxes.length; bi += 1) {
        const box = state.itemBoxes[bi];
        if (withinZone(lapDist, box) && !rps.collectedBoxes.includes(bi) && !rps.heldItem) {
          rps.collectedBoxes.push(bi);
          rps.heldItem = rollRandomItem(rng);
        }
      }
    }

    // Checkpoint progression (within the current lap).
    let cp = 0;
    for (let ci = 0; ci < state.checkpointDistances.length; ci += 1) {
      if (lapDist >= state.checkpointDistances[ci]) cp = ci + 1;
    }
    rps.currentCheckpointIndex = cp;

    // Finish. (lapDist wraps to 0 at the exact end, so pin the checkpoint count.)
    if (rps.raceProgress >= state.trackLength) {
      rps.finishTime = state.elapsedMs;
      rps.currentSpeed = 0;
      rps.currentCheckpointIndex = state.checkpointDistances.length;
      state.finishedOrder.push(p.participantId);
      finishedNow.push(p.participantId);
      logs.push(`${p.displayName} crossed the finish line!`);
    }
  }

  // Write updated positions + scores back onto the participants.
  const updated = participants.map((p) => {
    const rps = state.byParticipant[p.participantId];
    if (!rps) return p;
    const base = pathPointAt(state, rps.raceProgress);
    const score = rps.finishTime !== null ? 1_000_000 - rps.finishTime : Math.round(rps.raceProgress * 100);
    return {
      ...p,
      currentPosition: { x: base.x + rps.laneOffsetX, y: base.y, z: base.z },
      score,
      activityState: (rps.finishTime !== null ? 'finished' : 'active') as ActivityParticipant['activityState'],
    };
  });

  return { state, participants: updated, logs, finishedNow };
}

/** Final ranking: finishers first (by finish time), then the rest by progress. */
export function deriveRanking(state: RaceState, participants: ActivityParticipant[]): string[] {
  return participants
    .slice()
    .sort((a, b) => {
      const ra = state.byParticipant[a.participantId];
      const rb = state.byParticipant[b.participantId];
      const fa = ra?.finishTime ?? null;
      const fb = rb?.finishTime ?? null;
      if (fa !== null && fb !== null) return fa - fb;
      if (fa !== null) return -1;
      if (fb !== null) return 1;
      return (rb?.raceProgress ?? 0) - (ra?.raceProgress ?? 0);
    })
    .map((p) => p.participantId);
}
