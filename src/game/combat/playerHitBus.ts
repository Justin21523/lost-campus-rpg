// Light, recoverable "player got bumped" bus. A hit calls triggerPlayerHit with the knockback direction +
// strength; Player.tsx consumes the pending flag each frame to shove the player back briefly (Phase 5c). No
// death, fully recoverable. Ported from POLI.
export const playerHit = { pending: false, dirX: 0, dirZ: 0, strength: 0 };

export function triggerPlayerHit(dirX: number, dirZ: number, strength: number): void {
  playerHit.pending = true; playerHit.dirX = dirX; playerHit.dirZ = dirZ; playerHit.strength = strength;
}
