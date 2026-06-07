// Phase 85 — maps each renderer's logical "kind" to a Model-Studio asset id (see
// MODEL_ASSETS / yokaiModelAssets.ts). Unmapped kinds keep their Three.js primitive
// (the renderers fall back). Tuning each model's transform/scale is done in the
// Model Studio (F9), grouped by category.

// Outdoor decorations (DecorationType → assetId).
export const DECOR_MODELS: Record<string, string> = {
  tree: 'decor_tree',
  bush: 'decor_bush',
  rock: 'decor_rock',
  stump: 'decor_stump',
  torii: 'decor_torii',
  lantern: 'decor_lantern',
  fence: 'decor_fence',
  sign: 'decor_signpost',
  trail_marker: 'decor_signpost',
  house: 'decor_house',
  shopfront: 'decor_shopfront',
  boat: 'decor_boat',
  dock: 'decor_dock',
  footbridge: 'decor_footbridge',
  mountain_ridge: 'decor_mountain',
  grass_patch: 'decor_grass',
  flower_patch: 'decor_flower',
  sand_patch: 'decor_sand',
  ceiling_light: 'decor_ceiling_light',
  highway_sign: 'decor_highway_sign',
  guardrail: 'decor_guardrail',
  highway_lane: 'decor_road',
  field_row: 'decor_crops',
  street_lamp: 'scene_city_street_lamp',
  bench: 'prop_bench',
  crate: 'prop_crate',
  locker: 'prop_locker',
  desk: 'prop_desk',
  chair: 'prop_chair',
  bookshelf: 'prop_bookshelf',
  vending_machine: 'prop_vending',
  plant: 'prop_plant',
  notice_board: 'prop_notice_board',
  counter: 'prop_shelving',
  table: 'prop_table',
};

// Interior props (InteriorProp kind → assetId).
export const PROP_MODELS: Record<string, string> = {
  desk: 'prop_desk',
  chair: 'prop_chair',
  table: 'prop_table',
  bench: 'prop_bench',
  bookshelf: 'prop_bookshelf',
  archiveShelf: 'prop_shelving',
  bookshelfWall: 'prop_bookshelf',
  locker: 'prop_locker',
  cabinet: 'prop_cabinet',
  counter: 'prop_shelving',
  airportCounter: 'prop_airport_kiosk',
  cafeteriaTable: 'prop_cafeteria_table',
  vendingMachine: 'prop_vending',
  noticeBoard: 'prop_notice_board',
  blackboard: 'prop_chalkboard',
  lamp: 'prop_lamp',
  plant: 'prop_plant',
  crate: 'prop_crate',
  boxStack: 'prop_boxes',
  portCargoCrate: 'prop_container',
  sofa: 'prop_sofa',
  sign: 'prop_signpost',
  rug: 'prop_rug',
  railing: 'prop_safety_railing',
  stairRail: 'kit_staircase',
  windowPlaceholder: 'prop_window',
  doorFrame: 'kit_doorway',
};

// Building themes (EnvironmentTheme → assetId).
export const BUILDING_MODELS: Record<string, string> = {
  campus: 'scene_main_school',
  city: 'bldg_office',
  residential: 'bldg_house',
  shoppingStreet: 'bldg_convenience',
  indoor: 'bldg_interior',
  library: 'bldg_interior_room',
  shrine: 'scene_shrine',
  forest: 'bldg_thatched_hut',
  mountain: 'bldg_island_mountain',
  coast: 'bldg_beach_hut',
  ocean: 'bldg_thatched_hut',
  airport: 'bldg_airport',
  port: 'bldg_generic',
  sky: 'bldg_generic',
  underground: 'scene_mine_tunnel',
  yokaiRealm: 'bldg_generic',
};

// Landmark kinds (LandmarkKind → assetId).
export const LANDMARK_MODELS: Record<string, string> = {
  torii: 'decor_torii',
  tower: 'bldg_watchtower',
  statue: 'scene_dinosaur',
  sign: 'decor_signpost',
  gate_arch: 'marker_gate',
  lighthouse: 'bldg_lighthouse',
};

// Interaction markers (logical marker → assetId).
export const MARKER_MODELS: Record<string, string> = {
  encounter: 'marker_encounter',
  boss: 'marker_boss',
  exploration: 'marker_exploration',
  gate: 'marker_gate',
};

// Ground / terrain surfaces (TerrainSurface → assetId) — best-effort, one tile per patch.
export const GROUND_MODELS: Record<string, string> = {
  grass: 'ground_grass',
  plaza: 'ground_cobblestone',
  stone_path: 'ground_cobblestone',
  sand: 'ground_sand',
  water_edge: 'ground_shoreline',
  dirt: 'ground_block_tiles',
};
