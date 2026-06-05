import type { MapMarkerDef } from '../types/worldContent';

export const SEED_MAP_MARKERS: MapMarkerDef[] = [
  {
    id: 'marker_mina_quest',
    areaId: 'area_central_courtyard',
    label: 'Researcher Mina',
    type: 'quest',
  },
  {
    id: 'marker_library_boss',
    areaId: 'area_old_library_entrance',
    label: 'Library Warden',
    type: 'danger',
  },
  {
    id: 'marker_vendor_sora',
    areaId: 'area_shopping_street',
    label: 'Vendor Sora',
    type: 'shop',
  },
  {
    id: 'marker_shrine_emi',
    areaId: 'area_shrine_path',
    label: 'Caretaker Emi',
    type: 'poi',
  },
  {
    id: 'marker_classroom_block',
    areaId: 'area_old_classroom_exterior',
    label: 'Old Classroom Block',
    type: 'poi',
  },
  // Phase 16 markers
  {
    id: 'marker_main_gate',
    areaId: 'area_main_gate',
    label: 'Main Gate',
    type: 'poi',
  },
  {
    id: 'marker_student_plaza',
    areaId: 'area_student_plaza',
    label: 'Student Plaza',
    type: 'poi',
  },
  {
    id: 'marker_cafeteria_nene',
    areaId: 'area_cafeteria',
    label: 'Cafeteria – Staff Nene',
    type: 'shop',
  },
  {
    id: 'marker_club_dai',
    areaId: 'area_club_building_floor_1',
    label: 'Club President Dai',
    type: 'poi',
  },
  {
    id: 'marker_library_restricted',
    areaId: 'area_old_library_floor_2',
    label: 'Restricted Archive',
    type: 'danger',
  },
  {
    id: 'marker_sports_stranger',
    areaId: 'area_sports_field',
    label: 'Masked Stranger',
    type: 'poi',
  },
  {
    id: 'marker_shrine_grounds',
    areaId: 'area_shrine_grounds',
    label: 'Shrine Grounds',
    type: 'poi',
  },
  {
    id: 'marker_deep_forest_trail',
    areaId: 'area_deep_forest_trail',
    label: 'Deep Forest Trail',
    type: 'danger',
  },
  {
    id: 'marker_ancient_grove',
    areaId: 'area_ancient_grove',
    label: 'Ancient Grove',
    type: 'danger',
  },
  {
    id: 'marker_campus_garden',
    areaId: 'area_campus_garden',
    label: 'Campus Garden',
    type: 'poi',
  },
  {
    id: 'marker_riverside_walk',
    areaId: 'area_riverside_walk',
    label: 'Riverside Walk',
    type: 'poi',
  },
  {
    id: 'marker_bamboo_slope',
    areaId: 'area_bamboo_slope',
    label: 'Bamboo Slope',
    type: 'danger',
  },
  {
    id: 'marker_observation_hill',
    areaId: 'area_observation_hill',
    label: 'Observation Hill',
    type: 'poi',
  },
  {
    id: 'marker_wild_meadow',
    areaId: 'area_wild_meadow',
    label: 'Wild Meadow',
    type: 'poi',
  },
  {
    id: 'marker_farmland_path',
    areaId: 'area_farmland_path',
    label: 'Farmland Path',
    type: 'poi',
  },
  {
    id: 'marker_small_hill',
    areaId: 'area_small_hill',
    label: 'Small Hill',
    type: 'poi',
  },
  {
    id: 'marker_mountain_pass',
    areaId: 'area_high_mountain_pass',
    label: 'High Mountain Pass',
    type: 'danger',
  },
  {
    id: 'marker_residential_lane',
    areaId: 'area_residential_lane',
    label: 'Residential Lane',
    type: 'poi',
  },
  {
    id: 'marker_commercial_block',
    areaId: 'area_commercial_block',
    label: 'Commercial Block',
    type: 'shop',
  },
  {
    id: 'marker_highway_interchange',
    areaId: 'area_highway_interchange',
    label: 'Highway Interchange',
    type: 'danger',
  },
  {
    id: 'marker_sandy_beach',
    areaId: 'area_sandy_beach',
    label: 'Sandy Beach',
    type: 'poi',
  },
  {
    id: 'marker_harbor_dock',
    areaId: 'area_harbor_dock',
    label: 'Harbor Dock',
    type: 'poi',
  },
  {
    id: 'marker_offshore_water',
    areaId: 'area_offshore_water',
    label: 'Offshore Route',
    type: 'poi',
  },
  // ── Phase 27: major travel locations ──
  { id: 'marker_airport_boarding', areaId: 'area_airport_district', label: 'Boarding Gate', type: 'poi' },
  { id: 'marker_airport_tower', areaId: 'area_airport_district', label: 'Air Control Tower', type: 'poi' },
  { id: 'marker_port_master', areaId: 'area_harbor_dock', label: 'Harbor Master', type: 'shop' },
  { id: 'marker_port_warehouse', areaId: 'area_harbor_dock', label: 'Warehouse Shade', type: 'danger' },
  { id: 'marker_mountain_shrine', areaId: 'area_high_mountain_pass', label: 'Mountain Shrine', type: 'poi' },
  { id: 'marker_mountain_boss', areaId: 'area_high_mountain_pass', label: 'Summit Boss Gate', type: 'danger' },
  { id: 'marker_sea_shrine', areaId: 'area_sea_platform', label: 'Sea Shrine', type: 'poi' },
  { id: 'marker_sea_boss', areaId: 'area_sea_platform', label: 'Deep Sea Gate', type: 'danger' },
  { id: 'marker_sky_gate', areaId: 'area_sky_preview', label: 'Sky Gate', type: 'poi' },
  { id: 'marker_sky_arena', areaId: 'area_sky_preview', label: 'Sky Boss Arena', type: 'danger' },
];

export function getMarkersForArea(areaId: string): MapMarkerDef[] {
  return SEED_MAP_MARKERS.filter((m) => m.areaId === areaId);
}
