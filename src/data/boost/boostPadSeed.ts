import type { BoostPadConfig } from '../../types/boostPad';

// Seed boost pads. Authored in Edit Mode (⚡ Boost Pads tab); persisted by editorBoostPadStore; round-trips via
// the content registry (domain 'editorBoostPad'). Phase 10g — a short dash trail in the open sports field as a
// fun optional activity (each forward pad pushes the player via triggerDash; ambient collectibles fill the
// meter as you go). All gizmo-editable.
const PAD = (id: string, z: number): BoostPadConfig => ({
  id, enabled: true, boostMode: 'forward', boostSpeed: 22, acceleration: 12, duration: 0.45, cooldown: 1,
  enterPathFollow: false, exitBehavior: 'continueMomentum',
  areaId: 'area_sports_field', position: [0, 0, z], rotation: [0, 0, 0],
});

export const BOOST_PAD_SEED: BoostPadConfig[] = [
  PAD('pad_field_1', 4), PAD('pad_field_2', 11), PAD('pad_field_3', 18), PAD('pad_field_4', 25),
];
