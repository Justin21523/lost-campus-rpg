import type { OutdoorKind } from './ProceduralOutdoorLayer';

export const NATURAL_OUTDOOR_AREA_IDS = new Set([
  'area_shrine_path',
  'area_forest_edge',
  'area_sports_field',
  'area_shrine_grounds',
  'area_deep_forest_trail',
  'area_ancient_grove',
  'area_campus_garden',
  'area_riverside_walk',
  'area_bamboo_slope',
  'area_observation_hill',
  'area_wild_meadow',
  'area_farmland_path',
  'area_small_hill',
  'area_mountain_foot',
  'area_high_mountain_pass',
  'area_beachfront',
  'area_sandy_beach',
  'area_harbor_dock',
  'area_offshore_water',
  'area_roadside_district',
  'area_highway_interchange',
  'area_commercial_block',
  'area_residential_lane',
]);

export function isNaturalOutdoorArea(areaId: string): boolean {
  return NATURAL_OUTDOOR_AREA_IDS.has(areaId);
}

export function getOutdoorKind(areaId: string): OutdoorKind {
  if (areaId.includes('beach') || areaId.includes('sand') || areaId.includes('harbor')) return 'beach';
  if (areaId.includes('offshore') || areaId.includes('river')) return 'water';
  if (areaId.includes('road') || areaId.includes('highway')) return 'road';
  if (areaId.includes('commercial') || areaId.includes('residential')) return 'urban';
  if (areaId.includes('mountain') || areaId.includes('hill')) return 'mountain';
  if (areaId.includes('farm') || areaId.includes('meadow')) return 'farm';
  if (areaId.includes('shrine')) return 'shrine';
  if (areaId.includes('forest') || areaId.includes('bamboo') || areaId.includes('grove')) return 'forest';
  return 'campus';
}
