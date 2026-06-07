// Phase 105 (perf) — a global budget for animated characters. Each rendered character reports its
// distance to the player; a character is "within budget" only if it is among the N closest (N =
// preset.maxAnimatedCharacters). Combined with a hard distance cull, this bounds how many full
// skinned-GLB clones + animation mixers can exist at once — the root cause of the crash when many
// yokai/NPCs/passersby appear. O(n) per query with small n (tens), polled at a few Hz.

const distances = new Map<string, number>();

export function reportDistance(id: string, d: number): void {
  distances.set(id, d);
}

export function unregisterCharacter(id: string): void {
  distances.delete(id);
}

/** True if `id` is among the `budget` closest reported characters (ties keep the earlier query in). */
export function isWithinBudget(id: string, budget: number): boolean {
  const mine = distances.get(id);
  if (mine === undefined) return true;
  let closer = 0;
  for (const d of distances.values()) {
    if (d < mine) {
      closer += 1;
      if (closer >= budget) return false;
    }
  }
  return true;
}

/** Test/debug helper. */
export function activeCharacterCount(): number {
  return distances.size;
}
