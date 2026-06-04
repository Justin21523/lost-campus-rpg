import type { RandomEventDef } from '../types/worldContent';

// Random event definitions keyed by areaId.
// These are inlined into AreaContentDef.randomEvents[] in areaDefs.ts.
// This file serves as the authoritative catalog for cross-reference and future tooling.
export const AREA_RANDOM_EVENTS: Record<string, RandomEventDef[]> = {
  area_central_courtyard: [
    {
      id: 'event_courtyard_shadow_whisper',
      position: [0, 1, 10],
      radius: 2.5,
      probability: 0.4,
      cooldownFlag: 'event_courtyard_shadow_whisper_fired',
      effectOnTrigger: { type: 'setWorldFlag', flag: 'event_courtyard_shadow_whisper_fired' },
      label: 'Shadow Whisper Zone',
    },
  ],
  area_old_classroom_floor_2: [
    {
      id: 'event_f2_ghost_chalk',
      position: [0, 1, -2],
      radius: 2,
      probability: 0.6,
      cooldownFlag: 'event_f2_ghost_chalk_fired',
      effectOnTrigger: { type: 'setWorldFlag', flag: 'event_f2_ghost_chalk_fired' },
      label: 'Ghost Chalk Event',
    },
  ],
  area_shopping_street: [
    {
      id: 'event_shop_food_ghost',
      position: [-3, 1, 5],
      radius: 2,
      probability: 0.35,
      cooldownFlag: 'event_shop_food_ghost_fired',
      effectOnTrigger: { type: 'setWorldFlag', flag: 'event_shop_food_ghost_fired' },
      label: 'Food Ghost Zone',
    },
  ],
};
