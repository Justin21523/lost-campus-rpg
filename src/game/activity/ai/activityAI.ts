import type { Vec3, ActivityParticipant } from '../../../types/activity';
import type { ActivityAIProfile } from '../../../types/activityAI';
import type { Collectible } from '../../../types/activityCollection';
import type { ActiveEnemy } from '../../../types/activityEnemyRush';
import type { RaceItemKind } from '../../../types/activityRace';
import { getActivityAIProfile, ACTIVITY_AI_PROFILES } from '../../../data/activityAIProfiles';

// Phase 82 — pure rule-based AI selectors shared by the activity simulations.
// No Date.now / Math.random in here; deterministic given the inputs. The LLM
// never reaches this layer.

const dist = (a: Vec3, b: Vec3): number => Math.hypot(a.x - b.x, a.z - b.z);

/** Resolve a participant's AI profile (falls back sensibly when unset). */
export function getProfile(p: ActivityParticipant): ActivityAIProfile {
  return (p.aiProfileId ? getActivityAIProfile(p.aiProfileId) : undefined) ?? ACTIVITY_AI_PROFILES.attacker;
}

function nearestOf<T extends { position: Vec3 }>(items: T[], from: Vec3): T | null {
  let best: T | null = null;
  let bestD = Infinity;
  for (const it of items) {
    const d = dist(from, it.position);
    if (d < bestD) { bestD = d; best = it; }
  }
  return best;
}

/**
 * Choose a collectible to pursue. Traps are never deliberately targeted.
 * collector → highest value; scout → prefer rare/friendshipOrb; trickster →
 * prefer bonusTime; otherwise → nearest.
 */
export function pickItemTarget(profile: ActivityAIProfile, from: Vec3, items: Collectible[]): Collectible | null {
  const candidates = items.filter((i) => !i.collected && i.kind !== 'trap');
  if (candidates.length === 0) return null;

  const prefersKind = (kind: Collectible['kind']): Collectible | null => {
    const subset = candidates.filter((i) => i.kind === kind);
    return subset.length > 0 ? nearestOf(subset, from) : null;
  };

  if (profile.preferredTargets.includes('highestValueItem')) {
    // Highest value, nearest as a tie-break.
    return candidates.slice().sort((a, b) => (b.value - a.value) || (dist(from, a.position) - dist(from, b.position)))[0];
  }
  if (profile.preferredTargets.includes('rareItem')) {
    return prefersKind('rare') ?? prefersKind('friendshipOrb') ?? nearestOf(candidates, from);
  }
  if (profile.preferredTargets.includes('bonusItem')) {
    return prefersKind('bonusTime') ?? nearestOf(candidates, from);
  }
  return nearestOf(candidates, from);
}

/**
 * Choose an enemy to engage. scout → prefer an elite; support → the enemy
 * nearest the protected ally (ctx.allyPos); otherwise → nearest to self.
 */
export function pickEnemyTarget(
  profile: ActivityAIProfile,
  selfPos: Vec3,
  enemies: ActiveEnemy[],
  ctx?: { allyPos?: Vec3 },
): ActiveEnemy | null {
  const alive = enemies.filter((e) => e.alive);
  if (alive.length === 0) return null;

  if (profile.preferredTargets.includes('eliteEnemy')) {
    const elites = alive.filter((e) => e.isElite);
    if (elites.length > 0) return nearestOf(elites, selfPos);
  }
  if (profile.preferredTargets.includes('enemyNearAlly') && ctx?.allyPos) {
    return nearestOf(alive, ctx.allyPos);
  }
  return nearestOf(alive, selfPos);
}

export interface DefenseIntent {
  engage: ActiveEnemy | null; // enemy to attack/approach, or null to hold
  moveTarget: Vec3; // where to move this tick
}

/**
 * Decide how a defender should move. anchorCore profiles (defender/support)
 * hold near the core and only engage threats within the anchor radius of the
 * core or themselves; others chase the nearest enemy.
 */
export function defenseMoveIntent(
  profile: ActivityAIProfile,
  selfPos: Vec3,
  corePos: Vec3,
  enemies: ActiveEnemy[],
  anchorRadius: number,
): DefenseIntent {
  const alive = enemies.filter((e) => e.alive);
  const anchors = profile.movementStyle === 'anchorCore' || profile.movementStyle === 'followAlly';

  if (!anchors) {
    const target = nearestOf(alive, selfPos);
    return { engage: target, moveTarget: target ? target.position : selfPos };
  }

  // Anchored: only engage threats near the core or near self.
  const threats = alive.filter((e) => dist(e.position, corePos) <= anchorRadius || dist(e.position, selfPos) <= anchorRadius);
  const target = nearestOf(threats, selfPos);
  if (target) return { engage: target, moveTarget: target.position };
  // No nearby threat → return to guard the core.
  return { engage: null, moveTarget: corePos };
}

/** Whether an AI racer should use its held item now. */
export function raceShouldNpcUseItem(profile: ActivityAIProfile, ctx: { hasOpponentAhead: boolean; heldKind: RaceItemKind }): boolean {
  switch (profile.itemUseStyle) {
    case 'immediate':
      return true;
    case 'opportunist':
      return ctx.heldKind === 'speedBoost' || ctx.heldKind === 'shield' || ctx.hasOpponentAhead;
    case 'hoarder':
      return false;
    default:
      return true;
  }
}
