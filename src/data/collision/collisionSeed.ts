import type { CollisionObjectDef, CollisionReactionRule } from '../../types/collision';
import type { AnimationDefinition } from '../../types/animationDef';

// Seed collision objects / reaction rules / animation definitions. Authored in Edit Mode (💥 Reactions tab);
// persisted by editorCollisionStore / editorAnimationStore; round-trip via 'editorCollision' / 'editorAnimation'.
// Phase 10f — a couple of interactive campus props (the ReactionEventBridge turns their `playSound` actions into
// procedural SFX). Each is a CollisionObjectDef + a CollisionReactionRule, both editable + gizmo-movable.
export const COLLISION_OBJECT_SEED: CollisionObjectDef[] = [
  { id: 'prop_bell_courtyard', areaId: 'area_central_courtyard', objectType: 'custom', position: [6, 0, -3], size: [1, 2, 1], solid: true, tags: ['bell', 'prop'], color: '#fbbf24', label: 'Bell — bump me!', enabled: true },
  { id: 'prop_board_courtyard', areaId: 'area_central_courtyard', objectType: 'custom', position: [-7, 0, 7], size: [1.6, 2, 0.4], solid: false, tags: ['board', 'prop'], color: '#a78bfa', label: 'Notice Board', enabled: true },
  { id: 'prop_bell_shrine', areaId: 'area_shrine_grounds', objectType: 'custom', position: [4, 0, 4], size: [1, 2.4, 1], solid: true, tags: ['bell', 'prop'], color: '#fde047', label: 'Shrine Bell', enabled: true },
];

export const COLLISION_RULE_SEED: CollisionReactionRule[] = [
  { id: 'rule_bell_chime', name: 'Bell chime', enabled: true, priority: 10, sourceTypes: ['player'], targetTypes: ['custom'], requiredTargetTags: ['bell'], phases: ['enter', 'impact'], actions: [{ type: 'playSound', soundId: 'super' }], cooldown: 0.6, oncePerContact: false },
  { id: 'rule_board_read', name: 'Notice board', enabled: true, priority: 10, sourceTypes: ['player'], targetTypes: ['custom'], requiredTargetTags: ['board'], phases: ['enter'], actions: [{ type: 'playSound', soundId: 'uiConfirm' }], cooldown: 1.5, oncePerContact: false },
];

export const ANIMATION_DEF_SEED: AnimationDefinition[] = [];
