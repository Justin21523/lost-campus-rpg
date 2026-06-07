import type { Vec3 } from '../../../types/activity';
import type { HideAndSeekConfig, HideSeekState, HiddenTarget } from '../../../types/activityHideSeek';

// Phase 80 — pure hide & seek simulation. The searcher position is injected each
// tick (the real player's world position); no Date.now / Math.random in here.

const dist = (a: Vec3, b: Vec3): number => Math.hypot(a.x - b.x, a.z - b.z);

export function createHideSeekState(config: HideAndSeekConfig, hasScout: boolean): HideSeekState {
  return {
    configId: config.id,
    targets: config.targets.map<HiddenTarget>((t) => ({ id: t.id, name: t.name, position: { ...t.position }, found: false, foundAtMs: null })),
    elapsedMs: 0,
    foundCount: 0,
    hasScout,
    currentHint: 'Search the area for hidden targets…',
    nearestDist: Infinity,
    score: 0,
    result: null,
  };
}

/** +Z = North, +X = East. Returns a short compass direction from → to. */
export function compassDir(from: Vec3, to: Vec3): string {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const ns = dz > 1 ? 'North' : dz < -1 ? 'South' : '';
  const ew = dx > 1 ? 'East' : dx < -1 ? 'West' : '';
  const dir = `${ns}${ew ? (ns ? '-' : '') + ew : ''}`;
  return dir || 'right here';
}

export function hintForDistance(d: number, hintRadius: number): string {
  if (!Number.isFinite(d)) return 'All targets found!';
  if (d < hintRadius * 0.35) return 'Very close!';
  if (d < hintRadius * 0.7) return 'Getting warmer…';
  if (d < hintRadius) return 'Something is hidden nearby.';
  return 'Nothing nearby. Keep searching.';
}

export interface HideSeekStepResult {
  state: HideSeekState;
  logs: string[];
}

export function stepHideSeek(
  state: HideSeekState,
  searcherPos: Vec3,
  config: HideAndSeekConfig,
  dtMs: number,
): HideSeekStepResult {
  state.elapsedMs += dtMs;
  const logs: string[] = [];

  // Find targets within range.
  for (const t of state.targets) {
    if (t.found) continue;
    if (dist(searcherPos, t.position) <= config.findRadius) {
      t.found = true;
      t.foundAtMs = state.elapsedMs;
      state.foundCount += 1;
      state.score += config.scorePerTarget;
      logs.push(`Found ${t.name}! (${state.foundCount}/${state.targets.length})`);
    }
  }

  // Nearest unfound + hint text.
  let nearest: HiddenTarget | null = null;
  let nearestD = Infinity;
  for (const t of state.targets) {
    if (t.found) continue;
    const d = dist(searcherPos, t.position);
    if (d < nearestD) { nearestD = d; nearest = t; }
  }
  state.nearestDist = nearestD;
  let hint = hintForDistance(nearestD, config.hintRadius);
  if (nearest && config.scoutDirectionEnabled && state.hasScout && nearestD < config.hintRadius) {
    hint += ` (scout senses it to the ${compassDir(searcherPos, nearest.position)})`;
  }
  state.currentHint = hint;

  return { state, logs };
}
