import type { CollisionObjectDef, CollisionReactionRule } from '../../types/collision';
import type { AnimationDefinition } from '../../types/animationDef';

// Seed collision objects / reaction rules / animation definitions. Empty by default — authored in Edit Mode
// (💥 Reactions tab). Persisted by editorCollisionStore / editorAnimationStore; round-trip via the content
// registry (domains 'editorCollision' / 'editorAnimation').
export const COLLISION_OBJECT_SEED: CollisionObjectDef[] = [];
export const COLLISION_RULE_SEED: CollisionReactionRule[] = [];
export const ANIMATION_DEF_SEED: AnimationDefinition[] = [];
