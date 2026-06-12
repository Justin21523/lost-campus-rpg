// A thin registry over a clip/mixer system. AnimationDefinition names a clip (by clip name — NEVER an
// AnimationClip object) + playback metadata; an AnimationReactionProfile maps reaction keys to animation ids.
// Ported from the POLI kit fork (the runtime mixer wiring is a project concern).
export type AnimationLayer = 'base' | 'upperBody' | 'additive' | 'reaction';
export const ANIMATION_LAYERS: AnimationLayer[] = ['base', 'upperBody', 'additive', 'reaction'];

export interface AnimationDefinition {
  id: string;
  displayName: string;
  clipName: string;        // the clip's name in the GLB (resolved at runtime; never stored as a clip object)
  layer: AnimationLayer;
  loop: boolean;
  fadeIn: number;
  fadeOut: number;
  speed: number;
  priority: number;
  interruptible: boolean;
  returnState?: string;    // animation id to fall back to when this finishes
}

// Maps reaction keys → animation ids for a given character/vehicle profile.
export interface AnimationReactionProfile {
  id: string;
  name: string;
  forKind: 'humanoid' | 'vehicle';
  entries: { reaction: string; animationId: string }[];
}
