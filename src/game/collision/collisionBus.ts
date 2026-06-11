import type { GameplayCollisionEvent } from '../../types/collision';

// The GameplayCollisionEvent bus. Collision sources (follower sensors; later NPC/vehicle colliders) call
// emitCollision(); a reaction engine subscribes once and matches rules. `lastEvent` is kept for a debug HUD. A
// plain listener array mutated outside React. Ported from POLI (no subscriber yet in this fork until a reaction
// engine lands — emit is a safe no-op consumer-wise).
type Listener = (e: GameplayCollisionEvent) => void;

const listeners: Listener[] = [];

export const collisionState: { lastEvent: GameplayCollisionEvent | null } = { lastEvent: null };

export function subscribeCollision(cb: Listener): () => void {
  listeners.push(cb);
  return () => {
    const i = listeners.indexOf(cb);
    if (i >= 0) listeners.splice(i, 1);
  };
}

export function emitCollision(e: GameplayCollisionEvent): void {
  collisionState.lastEvent = e;
  for (const cb of listeners) cb(e);
}
