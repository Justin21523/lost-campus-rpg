import type { RaceItemKind, RaceState } from '../../../types/activityRace';
import type { ActivityParticipant } from '../../../types/activity';

// Phase 78 — simplified race items. Effects are fixed system constants; the LLM
// never touches them. Effects are expressed as additive speedModifier deltas
// with a duration, applied to per-participant race state.

export const RACE_ITEMS: Record<RaceItemKind, { label: string; emoji: string }> = {
  speedBoost: { label: 'Speed Boost', emoji: '⚡' },
  slowTrap: { label: 'Slow Trap', emoji: '🪤' },
  shield: { label: 'Shield', emoji: '🛡️' },
  confuseCloud: { label: 'Confuse Cloud', emoji: '🌫️' },
};

const ALL_ITEMS: RaceItemKind[] = ['speedBoost', 'slowTrap', 'shield', 'confuseCloud'];

export function rollRandomItem(rng: () => number): RaceItemKind {
  return ALL_ITEMS[Math.min(ALL_ITEMS.length - 1, Math.floor(rng() * ALL_ITEMS.length))];
}

/** Apply a slow effect to a target unless its shield absorbs it. */
function applySlow(state: RaceState, targetId: string, magnitude: number, durationMs: number, source: string): void {
  const t = state.byParticipant[targetId];
  if (!t) return;
  if (t.shielded) {
    t.shielded = false; // shield consumes one slow
    return;
  }
  t.activeItemEffects.push({ magnitude, expiresAt: state.elapsedMs + durationMs, source });
}

/**
 * Use the participant's held item. SYSTEM-controlled effects:
 * - speedBoost: self +0.6 for 2s
 * - slowTrap: nearest opponent ahead −0.4 for 2s (blocked by shield)
 * - shield: self gains a one-hit shield
 * - confuseCloud: all AI opponents −0.3 for 1.5s (blocked by shield)
 * Returns a short log message, or null if nothing happened.
 */
export function applyItemUse(state: RaceState, userId: string, participants: ActivityParticipant[]): string | null {
  const user = state.byParticipant[userId];
  if (!user || !user.heldItem) return null;
  const item = user.heldItem;
  user.heldItem = null;
  const userName = participants.find((p) => p.participantId === userId)?.displayName ?? 'Racer';

  switch (item) {
    case 'speedBoost':
      user.activeItemEffects.push({ magnitude: 0.6, expiresAt: state.elapsedMs + 2000, source: 'item_speedBoost' });
      return `${userName} used Speed Boost ⚡`;
    case 'slowTrap': {
      // nearest opponent strictly ahead of the user
      let target: string | null = null;
      let bestGap = Infinity;
      for (const p of participants) {
        if (p.participantId === userId) continue;
        const rp = state.byParticipant[p.participantId];
        if (!rp || rp.finishTime !== null) continue;
        const gap = rp.raceProgress - user.raceProgress;
        if (gap > 0 && gap < bestGap) { bestGap = gap; target = p.participantId; }
      }
      if (target) {
        applySlow(state, target, -0.4, 2000, 'item_slowTrap');
        return `${userName} dropped a Slow Trap 🪤`;
      }
      return null;
    }
    case 'shield':
      user.shielded = true;
      return `${userName} raised a Shield 🛡️`;
    case 'confuseCloud':
      for (const p of participants) {
        if (p.participantId === userId) continue;
        if (!p.isControlledByAI) continue;
        applySlow(state, p.participantId, -0.3, 1500, 'item_confuse');
      }
      return `${userName} released a Confuse Cloud 🌫️`;
    default:
      return null;
  }
}
