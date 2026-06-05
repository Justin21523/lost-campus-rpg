import type { DiscoveryRule } from '../types/yokaiSocial';

// Phase 34 — how each seed yokai is first found (drives UI hints; world triggers
// still call friendshipStore.markSeen/markDiscovered).
export const DISCOVERY_RULES: DiscoveryRule[] = [
  { yokaiId: 'yokai_komasan_placeholder', method: 'field', hint: 'Wandering the campus. Talk to befriend.' },
  { yokaiId: 'yokai_noko_placeholder', method: 'field', hint: 'Roams forest edges. Loves snacks.' },
  { yokaiId: 'yokai_whisper_placeholder', method: 'field', hint: 'The guide spirit on campus.' },
  { yokaiId: 'yokai_jibanyan_placeholder', method: 'field', hint: 'Found near the central courtyard.' },
  { yokaiId: 'yokai_herb_sprite_001', method: 'quest', conditionTags: ['quest'], hint: 'Tied to the old library quest.' },
  { yokaiId: 'yokai_coin_collector_001', method: 'field', hint: 'Drawn to the shopping street.' },
  { yokaiId: 'yokai_stone_guardian_001', method: 'field', hint: 'Guards the mountain pass.' },
  { yokaiId: 'yokai_shadow_moth_placeholder', method: 'event', conditionTags: ['fog'], hint: 'Appears in foggy forests.' },
  { yokaiId: 'yokai_courier_tanuki_001', method: 'field', hint: 'Trots the roads between towns.' },
  { yokaiId: 'yokai_blade_oni_001', method: 'battle', hint: 'Guards the deepest gates.' },
  { yokaiId: 'yokai_midnight_fox_001', method: 'conditional', conditionTags: ['night'], hint: 'Only appears at night...' },
  { yokaiId: 'yokai_roughraff_placeholder', method: 'battle', hint: 'A delinquent looking for a fight.' },
];

export function getDiscoveryRule(yokaiId: string): DiscoveryRule | undefined {
  return DISCOVERY_RULES.find((r) => r.yokaiId === yokaiId);
}
