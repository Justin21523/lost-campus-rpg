import type { YokaiRarityTier } from '../types/yokai';
import type { YokaiSpawnRuleDef } from '../types/worldContent';
import type { TimeOfDay } from '../types/randomEvent';
import { YOKAI_DEFINITIONS } from './yokaiDefinitions';
import { getYokaiModelProfile } from './yokaiModelProfiles';

function timeConditionForTribe(tribe: string | undefined): TimeOfDay | 'any' {
  if (tribe === 'Eerie') return 'night';
  if (tribe === 'Mysterious') return 'night';
  if (tribe === 'Brave' || tribe === 'Tough' || tribe === 'Charming') return 'day';
  return 'any';
}

// Phase 43 — map real areas to a biome so we can place biome-appropriate
// wild yokai encounters in them.
export const AREA_BIOME: Record<string, string> = {
  // campus  (area_central_courtyard intentionally excluded — no auto-generated ecology yokai there)
  area_school_entrance: 'campus', area_student_plaza: 'campus',
  area_campus_garden: 'campus', area_main_gate: 'campus', area_sports_field: 'campus',
  area_school_rooftop: 'campus', area_club_building_exterior: 'campus', area_cafeteria: 'campus',
  // classroom
  area_old_classroom_exterior: 'classroom', area_classroom_b_exterior: 'classroom',
  // library
  area_old_library_entrance: 'library',
  // shopping street / urban
  area_shopping_street: 'shoppingStreet', area_commercial_block: 'shoppingStreet',
  area_back_alley: 'shoppingStreet', area_roadside_district: 'shoppingStreet', area_residential_lane: 'shoppingStreet',
  // shrine
  area_shrine_path: 'shrine', area_shrine_grounds: 'shrine',
  // underground
  area_shrine_storage: 'underground',
  // forest
  area_forest_edge: 'forest', area_deep_forest_trail: 'forest', area_ancient_grove: 'forest',
  area_bamboo_slope: 'forest', area_wild_meadow: 'forest', area_farmland_path: 'forest',
  // mountain
  area_mountain_foot: 'mountain', area_high_mountain_pass: 'mountain', area_small_hill: 'mountain',
  area_observation_hill: 'mountain',
  // coast
  area_riverside_walk: 'coast', area_beachfront: 'coast', area_sandy_beach: 'coast', area_offshore_water: 'coast',
  // port
  area_harbor_dock: 'port', area_sea_platform: 'port',
  // airport
  area_airport_district: 'airport', area_highway_interchange: 'airport',
  // sky
  area_sky_preview: 'sky',
};

const RARITY_MIN_LEVEL: Record<YokaiRarityTier, number> = {
  common: 1, uncommon: 2, rare: 4, epic: 6, legendary: 8, mythic: 9, hidden: 6,
};

const SPOT_POSITIONS: [number, number, number][] = [
  [-7, 0.6, -5],
  [7, 0.6, -6],
  [0, 0.6, -9],
];

const MAX_PER_AREA = 2;

function buildRules(): YokaiSpawnRuleDef[] {
  const rules: YokaiSpawnRuleDef[] = [];
  for (const [areaId, biome] of Object.entries(AREA_BIOME)) {
    // Deterministic pick: matching yokai sorted by id, take the first few.
    const matches = YOKAI_DEFINITIONS
      .filter((d) => d.defaultBiomeTags.includes(biome))
      .sort((a, b) => a.id.localeCompare(b.id))
      .slice(0, MAX_PER_AREA);

    matches.forEach((def, i) => {
      const color = getYokaiModelProfile(def.modelProfileId)?.placeholderColor ?? '#ef4444';
      rules.push({
        id: `ecology_${areaId}_${def.id}`,
        yokaiId: def.id,
        zoneId: areaId,
        spawnType: 'visible',
        name: def.commonEnglishName || def.romajiName || def.id,
        position: SPOT_POSITIONS[i % SPOT_POSITIONS.length],
        color,
        minPlayerLevel: RARITY_MIN_LEVEL[def.rarityTier] ?? 1,
        timeCondition: timeConditionForTribe(def.tribeByGame?.['mainline']),
        weatherCondition: 'any',
        spawnChance: 0.85,
        maxActiveCount: 1,
        behaviorType: 'hostile',
      });
    });
  }
  return rules;
}

// Generated wild-encounter spawn rules, merged into YOKAI_SPAWN_RULES.
export const ECOLOGY_SPAWN_RULES: YokaiSpawnRuleDef[] = buildRules();
