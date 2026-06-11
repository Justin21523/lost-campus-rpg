// Built-in ability types (used by the collectible→resource economy and, later, characters). The actual ability
// EXECUTION (player effects) lands with the character/ability system; until then a resource reaching its
// threshold emits an `ability:<type>` game event (see resourceStore). Ported from the POLI kit fork.
export type AbilityType = 'water_spray' | 'wind_gust' | 'heal_aura' | 'scan_pulse' | 'speed_boost';
export const ABILITY_TYPES: AbilityType[] = ['water_spray', 'wind_gust', 'heal_aura', 'scan_pulse', 'speed_boost'];
