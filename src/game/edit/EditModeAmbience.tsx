// Phase 90 — while Edit Mode is on we replace the dynamic day/night + weather system
// with flat, bright, neutral daylight (and no fog) so darkness/rain never obscures
// what you're placing. No useFrame, no clock ticking — fully static.
export const EditModeAmbience = () => (
  <>
    <color attach="background" args={['#9fb3c8']} />
    <hemisphereLight args={['#ffffff', '#9aa7b4', 1.0]} />
    <ambientLight color="#ffffff" intensity={1.15} />
    <directionalLight position={[24, 36, 18]} color="#ffffff" intensity={1.5} castShadow />
  </>
);
