// Per-frame player motion, shared as a plain mutable singleton (like editorSpawn) so VFX/rotor/skid layers can
// read it inside their own useFrame WITHOUT subscribing (no re-renders). Player / applyMovement write it every
// frame (the player-controller integration is Phase 5c). Ported from the POLI kit fork.
export const playerMotion = {
  heading: 0,     // current facing yaw (radians), movement direction
  moving: false,  // true while flying AND a movement key is held (drives the rotor spin)
  skidding: false, // true while braking/coasting fast (drives skid marks)
  speed: 0,        // current horizontal speed (m/s)
  speedMult: 1,    // transient multiplier from the speed_boost ability (abilityEffects sets/resets it)
  superMult: 1,    // multiplier from super-boost mode; 1 when inactive
  surfaceSpeedMult: 1, // current surface's max-speed multiplier (1 = default ground)
  surfaceAccelMult: 1, // current surface's acceleration multiplier
  surfaceBrakeMult: 1, // current surface's braking multiplier (lower = slidey, e.g. ice)
};
