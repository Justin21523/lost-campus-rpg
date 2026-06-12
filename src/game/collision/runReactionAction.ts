import type { GameplayCollisionEvent, ReactionAction } from '../../types/collision';
import { emitGameEvent } from './gameEventBus';

// Execute one ReactionAction. Ported from the POLI kit fork, where each branch resolved to a concrete system
// (animationRegistry / playerHitBus / combat-pathFollow / incidentStore / relationshipStore / dialogueStore /
// playSfx). Those systems aren't present in this fork, so every action is **surfaced on the game-event bus**
// (never a silent no-op) — a project wires the real effect by subscribing to gameEventBus. Called by the engine.
export function runReactionAction(a: ReactionAction, e: GameplayCollisionEvent): void {
  switch (a.type) {
    case 'playAnimation':
      emitGameEvent({ kind: 'reaction', payload: a.animationId, on: a.on, ...anchor(e) });
      return;
    case 'playSound':
      emitGameEvent({ kind: 'gameEvent', payload: `sound:${a.soundId}` });
      return;
    case 'spawnEffect':
      emitGameEvent({ kind: 'spawnEffect', payload: a.effectId, ...anchor(e) });
      return;
    case 'applyForce':
      emitGameEvent({ kind: 'gameEvent', payload: `applyForce:${a.on}:${a.strength}`, ...anchor(e) });
      return;
    case 'changeState':
      emitGameEvent({ kind: 'changeState', payload: a.state, on: a.on });
      return;
    case 'startDialogue':
      emitGameEvent({ kind: 'gameEvent', payload: `dialogue:${a.dialogueTreeId}` });
      return;
    case 'triggerNpcReaction':
      emitGameEvent({ kind: 'npcReaction', payload: a.reaction });
      return;
    case 'startIncident':
      emitGameEvent({ kind: 'gameEvent', payload: `incident:${a.incidentId}` });
      return;
    case 'enterPathFollow':
      emitGameEvent({ kind: 'gameEvent', payload: `enterPathFollow:${a.pathId}:${a.mode}` });
      return;
    case 'exitPathFollow':
      emitGameEvent({ kind: 'gameEvent', payload: 'exitPathFollow' });
      return;
    case 'modifyRelationship':
      emitGameEvent({ kind: 'gameEvent', payload: `relationship:${a.characterId}:${a.amount}` });
      return;
    case 'emitGameEvent':
      emitGameEvent({ kind: 'gameEvent', payload: a.event, ...anchor(e) });
      return;
  }
}

function anchor(e: GameplayCollisionEvent): { x?: number; y?: number; z?: number } {
  const p = e.contactPoint;
  return p ? { x: p[0], y: p[1], z: p[2] } : {};
}
