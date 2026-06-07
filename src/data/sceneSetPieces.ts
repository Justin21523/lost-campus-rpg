import type { Vec3 } from './yokaiModelAssets';

// Phase 86/88 — places GLB models into each area as visual set-pieces (no colliders).
// Positions are authored in TRUE world units: the area is centred at the origin, the
// player spawns near [0,0,0]/[0,0,10], the camera orbits ~10 units, and travel gates
// sit around radius ±22…±30. Big backdrops go toward the back/edges (mostly −Z),
// smaller props/decor dot the central play space. Models render at 0.2× (their asset
// scale), so they are small — fine-tune any individual model's size in Model Studio (F9).
// Per-placement `scale` multiplies the asset scale (rarely needed).

export interface SceneSetPiece {
  assetId: string;
  position: Vec3;
  scale?: number;   // multiplies the Model-Studio asset scale
  rotationY?: number;
}

const HALF_PI = Math.PI / 2;

// Phase 90 — set-pieces were bunching with the hand-authored area decorations near the
// centre. Push every set-piece radially outward from the area centre by SCENE_SPREAD
// world units so the GLB scenery fans out and fills the area. Tune this one number to
// spread more/less (0 = use authored positions). Edit Mode (F1) overrides win over it.
export const SCENE_SPREAD = 9;

export function spreadOutward(position: Vec3, amount = SCENE_SPREAD): Vec3 {
  const [x, y, z] = position;
  const r = Math.hypot(x, z);
  if (r < 0.001 || amount === 0) return position;
  const k = (r + amount) / r;
  return [x * k, y, z * k];
}

export const SCENE_SET_PIECES: Record<string, SceneSetPiece[]> = {
  // ── Forests / nature ─────────────────────────────────────────────────────────
  area_forest_edge: [
    { assetId: 'scene_fantasy_forest', position: [-18, 0, -16], rotationY: 0.4 },
    { assetId: 'scene_forest_path', position: [16, 0, -12] },
    { assetId: 'scene_forest_trail', position: [0, 0, -22], rotationY: 0.8 },
    { assetId: 'decor_tree', position: [-10, 0, 8] },
    { assetId: 'decor_tree', position: [11, 0, 6] },
    { assetId: 'decor_bush', position: [-6, 0, 12] },
    { assetId: 'decor_stump', position: [7, 0, 11] },
  ],
  area_deep_forest_trail: [
    { assetId: 'scene_ancient_forest', position: [-18, 0, -16] },
    { assetId: 'scene_forest_landscape', position: [18, 0, -14], rotationY: -0.5 },
    { assetId: 'scene_forest_pond1', position: [-12, 0, 12] },
    { assetId: 'scene_forest_bridge', position: [10, 0, 14], rotationY: HALF_PI },
    { assetId: 'decor_tree', position: [4, 0, -8] },
    { assetId: 'decor_rock', position: [-8, 0, 4] },
  ],
  area_ancient_grove: [
    { assetId: 'scene_forest_shrine', position: [0, 0, -20] },
    { assetId: 'scene_forest_pond_a', position: [-15, 0, -8] },
    { assetId: 'scene_forest_pond_b', position: [15, 0, -8] },
    { assetId: 'scene_forest_shrine2', position: [-18, 0, 10], rotationY: 0.6 },
    { assetId: 'decor_stump', position: [0, 0, 6] },
    { assetId: 'decor_lantern', position: [-4, 0, -2] },
    { assetId: 'decor_lantern', position: [4, 0, -2] },
  ],
  area_bamboo_slope: [
    { assetId: 'scene_forest_trail', position: [0, 0, -18], rotationY: 0.3 },
    { assetId: 'decor_tree', position: [-10, 0, -6] },
    { assetId: 'decor_tree', position: [10, 0, -8] },
    { assetId: 'decor_bush', position: [-6, 0, 8] },
    { assetId: 'decor_grass', position: [6, 0, 10] },
    { assetId: 'decor_rock', position: [12, 0, 2] },
  ],
  area_riverside_walk: [
    { assetId: 'scene_forest_pond1', position: [0, 0, -16] },
    { assetId: 'decor_footbridge', position: [0, 0, 4], rotationY: HALF_PI },
    { assetId: 'decor_boat', position: [-10, 0, -4] },
    { assetId: 'decor_grass', position: [10, 0, 6] },
    { assetId: 'decor_bush', position: [-8, 0, 10] },
  ],
  area_campus_garden: [
    { assetId: 'decor_flower', position: [-6, 0, -6] },
    { assetId: 'decor_flower', position: [6, 0, -6] },
    { assetId: 'decor_grass', position: [0, 0, -12] },
    { assetId: 'prop_plant', position: [-8, 0, 6] },
    { assetId: 'prop_plant', position: [8, 0, 6] },
    { assetId: 'prop_bench', position: [0, 0, 8] },
    { assetId: 'decor_bush', position: [-12, 0, 0] },
    { assetId: 'decor_bush', position: [12, 0, 0] },
  ],

  // ── Campus / school (outdoor) ─────────────────────────────────────────────────
  area_central_courtyard: [
    { assetId: 'scene_main_school', position: [0, 0, -22] },
    { assetId: 'scene_school_hallway', position: [-20, 0, -8], rotationY: HALF_PI },
    { assetId: 'prop_bench', position: [-6, 0, 6] },
    { assetId: 'prop_bench', position: [6, 0, 6] },
    { assetId: 'prop_plant', position: [-10, 0, -2] },
    { assetId: 'prop_plant', position: [10, 0, -2] },
    { assetId: 'decor_signpost', position: [0, 0, 10] },
    { assetId: 'prop_handrail', position: [12, 0, 4] },
    { assetId: 'prop_ring_stack', position: [-12, 0, 8] },
  ],
  area_school_entrance: [
    { assetId: 'scene_school_building', position: [0, 0, -20] },
    { assetId: 'decor_signpost', position: [-6, 0, 8] },
    { assetId: 'prop_signpost', position: [6, 0, 8] },
    { assetId: 'prop_plant', position: [-10, 0, 0] },
    { assetId: 'prop_plant', position: [10, 0, 0] },
  ],
  area_main_gate: [
    { assetId: 'decor_torii', position: [0, 0, -14] },
    { assetId: 'bldg_generic', position: [-12, 0, -10] },
    { assetId: 'bldg_generic', position: [12, 0, -10] },
    { assetId: 'decor_signpost', position: [6, 0, 8] },
    { assetId: 'decor_fence', position: [-14, 0, 2], rotationY: HALF_PI },
    { assetId: 'decor_fence', position: [14, 0, 2], rotationY: HALF_PI },
  ],
  area_student_plaza: [
    { assetId: 'scene_school_building', position: [0, 0, -24] },
    { assetId: 'scene_school_outside', position: [-20, 0, -8], rotationY: 0.5 },
    { assetId: 'scene_gacha', position: [10, 0, 4] },
    { assetId: 'prop_vending', position: [-10, 0, 6] },
    { assetId: 'prop_doorway', position: [-6, 0, -4] },
    { assetId: 'kit_railing', position: [14, 0, -2] },
    { assetId: 'prop_bench', position: [4, 0, 10] },
    { assetId: 'decor_signpost', position: [-12, 0, 10] },
  ],
  area_sports_field: [
    { assetId: 'prop_bench', position: [-14, 0, 8] },
    { assetId: 'prop_bench', position: [14, 0, 8] },
    { assetId: 'decor_guardrail', position: [-16, 0, -6], rotationY: HALF_PI },
    { assetId: 'decor_guardrail', position: [16, 0, -6], rotationY: HALF_PI },
    { assetId: 'prop_ring_stack', position: [0, 0, -10] },
    { assetId: 'decor_grass', position: [0, 0, 12] },
  ],
  area_school_rooftop: [
    { assetId: 'scene_rooftop_hvac', position: [-6, 0, -8] },
    { assetId: 'prop_safety_railing', position: [-14, 0, 0], rotationY: HALF_PI },
    { assetId: 'prop_safety_railing', position: [14, 0, 0], rotationY: HALF_PI },
    { assetId: 'prop_safety_railing', position: [0, 0, -16] },
    { assetId: 'prop_container', position: [8, 0, -6] },
    { assetId: 'prop_boxes', position: [10, 0, 4] },
  ],
  area_old_classroom_exterior: [
    { assetId: 'scene_school_outside', position: [0, 0, -18] },
    { assetId: 'bldg_generic', position: [-14, 0, -12] },
    { assetId: 'decor_bush', position: [-8, 0, 6] },
    { assetId: 'decor_bush', position: [8, 0, 8] },
    { assetId: 'decor_tree', position: [12, 0, -2] },
  ],
  area_classroom_b_exterior: [
    { assetId: 'bldg_generic', position: [0, 0, -18] },
    { assetId: 'decor_signpost', position: [6, 0, 8] },
    { assetId: 'prop_plant', position: [-8, 0, 2] },
  ],
  area_club_building_exterior: [
    { assetId: 'bldg_generic', position: [0, 0, -16] },
    { assetId: 'decor_signpost', position: [6, 0, 8] },
    { assetId: 'prop_plant', position: [-8, 0, 2] },
  ],

  // ── Indoor: classrooms / cafeteria / library / club ──────────────────────────
  area_old_classroom_floor_1: [
    { assetId: 'scene_classroom', position: [0, 0, -12] },
    { assetId: 'prop_chalkboard', position: [0, 0, -10] },
    { assetId: 'prop_desk', position: [-6, 0, -2] },
    { assetId: 'prop_chair', position: [-6, 0, -0.5] },
    { assetId: 'prop_desk', position: [0, 0, -2] },
    { assetId: 'prop_chair', position: [0, 0, -0.5] },
    { assetId: 'prop_desk', position: [6, 0, -2] },
    { assetId: 'prop_chair', position: [6, 0, -0.5] },
    { assetId: 'prop_locker', position: [-12, 0, 4], rotationY: HALF_PI },
    { assetId: 'prop_notice_board', position: [10, 0, -8] },
    { assetId: 'prop_tissue_box', position: [8, 0, 2] },
    { assetId: 'kit_ceiling_panel', position: [0, 3, 0] },
    { assetId: 'decor_ceiling_light', position: [0, 3, 4] },
  ],
  area_old_classroom_floor_2: [
    { assetId: 'prop_desk', position: [-6, 0, -2] },
    { assetId: 'prop_chair', position: [-6, 0, 0] },
    { assetId: 'prop_desk', position: [4, 0, -2] },
    { assetId: 'prop_chair', position: [4, 0, 0] },
    { assetId: 'prop_cabinet', position: [-12, 0, -6] },
    { assetId: 'prop_bookshelf', position: [12, 0, -6], rotationY: -HALF_PI },
    { assetId: 'prop_window', position: [0, 2, -12] },
    { assetId: 'kit_square_tiles', position: [-4, 0, 4] },
  ],
  area_classroom_b_floor_1: [
    { assetId: 'scene_classroom', position: [0, 0, -12] },
    { assetId: 'prop_chalkboard', position: [0, 0, -10] },
    { assetId: 'prop_desk', position: [-6, 0, -2] },
    { assetId: 'prop_chair', position: [-6, 0, 0] },
    { assetId: 'prop_desk', position: [6, 0, -2] },
    { assetId: 'prop_chair', position: [6, 0, 0] },
    { assetId: 'prop_table', position: [10, 0, 4] },
    { assetId: 'prop_cabinet', position: [-12, 0, -6] },
  ],
  area_classroom_b_floor_2: [
    { assetId: 'prop_desk', position: [-6, 0, -2] },
    { assetId: 'prop_chair', position: [-6, 0, 0] },
    { assetId: 'prop_desk', position: [6, 0, -2] },
    { assetId: 'prop_chair', position: [6, 0, 0] },
    { assetId: 'prop_cabinet', position: [-12, 0, -6] },
    { assetId: 'prop_shelving', position: [12, 0, -6], rotationY: -HALF_PI },
  ],
  area_classroom_b_floor_3: [
    { assetId: 'prop_bench', position: [-8, 0, 2] },
    { assetId: 'prop_cabinet', position: [-12, 0, -6] },
    { assetId: 'prop_table', position: [6, 0, 0] },
    { assetId: 'prop_chair', position: [6, 0, 2] },
    { assetId: 'prop_window', position: [0, 2, -12] },
  ],
  area_cafeteria: [
    { assetId: 'prop_cafeteria_table', position: [-8, 0, -2] },
    { assetId: 'prop_cafeteria_table', position: [0, 0, -2] },
    { assetId: 'prop_cafeteria_table', position: [8, 0, -2] },
    { assetId: 'prop_chair', position: [-8, 0, 0] },
    { assetId: 'prop_chair', position: [8, 0, 0] },
    { assetId: 'prop_vending', position: [-14, 0, -8] },
    { assetId: 'prop_shelving', position: [14, 0, -8], rotationY: -HALF_PI },
    { assetId: 'prop_table', position: [0, 0, 8] },
    { assetId: 'decor_ceiling_light', position: [0, 3, -2] },
  ],
  area_old_library_entrance: [
    { assetId: 'scene_museum', position: [0, 0, -16] },
    { assetId: 'scene_dinosaur', position: [-12, 0, -8] },
    { assetId: 'prop_bookshelf', position: [10, 0, -6], rotationY: -HALF_PI },
    { assetId: 'prop_signpost', position: [0, 0, 8] },
    { assetId: 'prop_table', position: [-6, 0, 4] },
  ],
  area_old_library_floor_1: [
    { assetId: 'prop_bookshelf', position: [-10, 0, -6], rotationY: HALF_PI },
    { assetId: 'prop_bookshelf', position: [-10, 0, 0], rotationY: HALF_PI },
    { assetId: 'prop_bookshelf', position: [10, 0, -6], rotationY: -HALF_PI },
    { assetId: 'prop_bookshelf', position: [10, 0, 0], rotationY: -HALF_PI },
    { assetId: 'prop_rug', position: [0, 0, 2] },
    { assetId: 'prop_table', position: [0, 0, 2] },
    { assetId: 'prop_chair', position: [0, 0, 4] },
    { assetId: 'prop_lamp', position: [-6, 0, 8] },
  ],
  area_old_library_floor_2: [
    { assetId: 'prop_bookshelf', position: [-10, 0, -4], rotationY: HALF_PI },
    { assetId: 'prop_bookshelf', position: [10, 0, -4], rotationY: -HALF_PI },
    { assetId: 'prop_cabinet', position: [0, 0, -12] },
    { assetId: 'prop_crate', position: [-6, 0, 6] },
    { assetId: 'prop_boxes', position: [6, 0, 6] },
  ],
  area_club_building_floor_1: [
    { assetId: 'bldg_interior', position: [0, 0, -14] },
    { assetId: 'prop_sofa', position: [-6, 0, 2] },
    { assetId: 'prop_table', position: [0, 0, 4] },
    { assetId: 'prop_chair', position: [4, 0, 4] },
    { assetId: 'prop_shelving', position: [-12, 0, -6], rotationY: HALF_PI },
    { assetId: 'kit_doorway', position: [0, 0, 12] },
  ],
  area_club_building_floor_2: [
    { assetId: 'bldg_interior_room', position: [0, 0, -14] },
    { assetId: 'prop_table', position: [-4, 0, 0] },
    { assetId: 'prop_chair', position: [-4, 0, 2] },
    { assetId: 'prop_cabinet', position: [10, 0, -6], rotationY: -HALF_PI },
    { assetId: 'kit_staircase', position: [-12, 0, 4] },
  ],

  // ── Shrine ────────────────────────────────────────────────────────────────────
  area_shrine_path: [
    { assetId: 'decor_torii', position: [0, 0, -16] },
    { assetId: 'scene_bridge_sign', position: [6, 0, -12], rotationY: 0.3 },
    { assetId: 'decor_lantern', position: [-4, 0, -4] },
    { assetId: 'decor_lantern', position: [-4, 0, 2] },
    { assetId: 'decor_lantern', position: [-4, 0, 8] },
    { assetId: 'decor_fence', position: [-8, 0, 0], rotationY: HALF_PI },
    { assetId: 'decor_fence', position: [8, 0, 0], rotationY: HALF_PI },
  ],
  area_shrine_grounds: [
    { assetId: 'scene_shrine', position: [0, 0, -18] },
    { assetId: 'scene_torii_gate', position: [0, 0, -2] },
    { assetId: 'decor_lantern', position: [-6, 0, -8] },
    { assetId: 'decor_lantern', position: [6, 0, -8] },
    { assetId: 'decor_lantern', position: [-6, 0, 6] },
    { assetId: 'decor_lantern', position: [6, 0, 6] },
    { assetId: 'decor_fence', position: [-12, 0, -2], rotationY: HALF_PI },
    { assetId: 'decor_fence', position: [12, 0, -2], rotationY: HALF_PI },
  ],
  area_shrine_storage: [
    { assetId: 'bldg_thatched_hut', position: [0, 0, -12] },
    { assetId: 'prop_crate', position: [-6, 0, 2] },
    { assetId: 'prop_crate', position: [-4, 0, 4] },
    { assetId: 'prop_boxes', position: [6, 0, 2] },
    { assetId: 'decor_fence', position: [10, 0, -2], rotationY: HALF_PI },
  ],

  // ── Urban / shopping / residential ───────────────────────────────────────────
  area_shopping_street: [
    { assetId: 'scene_stylized_street', position: [0, 0, -20] },
    { assetId: 'scene_japanese_street', position: [-18, 0, -6], rotationY: 0.6 },
    { assetId: 'scene_urban_shop', position: [18, 0, -8], rotationY: -0.5 },
    { assetId: 'decor_shopfront', position: [-10, 0, 6] },
    { assetId: 'decor_shopfront', position: [10, 0, 6] },
    { assetId: 'prop_vending', position: [-6, 0, 10] },
    { assetId: 'decor_lantern', position: [6, 0, 10] },
    { assetId: 'prop_signpost', position: [0, 0, 12] },
  ],
  area_back_alley: [
    { assetId: 'scene_narrow_street', position: [0, 0, -16] },
    { assetId: 'prop_crate', position: [-6, 0, -4] },
    { assetId: 'prop_boxes', position: [-5, 0, -1] },
    { assetId: 'prop_container', position: [10, 0, -8], rotationY: HALF_PI },
    { assetId: 'prop_vending', position: [-12, 0, 4] },
    { assetId: 'decor_road', position: [0, 0, 4] },
  ],
  area_commercial_block: [
    { assetId: 'scene_city_street', position: [0, 0, -22] },
    { assetId: 'scene_urban_street', position: [-20, 0, -6], rotationY: 1.0 },
    { assetId: 'bldg_convenience', position: [16, 0, -10] },
    { assetId: 'bldg_office', position: [-16, 0, -14] },
    { assetId: 'scene_city_street_lamp', position: [-6, 0, 4] },
    { assetId: 'scene_city_street_lamp', position: [6, 0, 4] },
    { assetId: 'decor_road', position: [0, 0, 8] },
  ],
  area_roadside_district: [
    { assetId: 'scene_street', position: [0, 0, -22] },
    { assetId: 'scene_narrow_street', position: [-20, 0, -8], rotationY: 0.8 },
    { assetId: 'scene_train_station', position: [20, 0, -12] },
    { assetId: 'decor_road', position: [0, 0, 2] },
    { assetId: 'decor_guardrail', position: [-10, 0, 8], rotationY: HALF_PI },
    { assetId: 'decor_highway_sign', position: [10, 0, 6] },
  ],
  area_residential_lane: [
    { assetId: 'bldg_house', position: [-14, 0, -12] },
    { assetId: 'decor_house', position: [14, 0, -12] },
    { assetId: 'bldg_house', position: [0, 0, -18] },
    { assetId: 'decor_fence', position: [-8, 0, 2], rotationY: HALF_PI },
    { assetId: 'decor_fence', position: [8, 0, 2], rotationY: HALF_PI },
    { assetId: 'prop_plant', position: [-6, 0, 8] },
    { assetId: 'decor_signpost', position: [6, 0, 8] },
  ],

  // ── Road / highway / airport ─────────────────────────────────────────────────
  area_highway_interchange: [
    { assetId: 'decor_road', position: [0, 0, -10] },
    { assetId: 'decor_road', position: [0, 0, 2] },
    { assetId: 'decor_guardrail', position: [-12, 0, -6], rotationY: HALF_PI },
    { assetId: 'decor_guardrail', position: [12, 0, -6], rotationY: HALF_PI },
    { assetId: 'decor_highway_sign', position: [-6, 0, 8] },
    { assetId: 'decor_highway_sign', position: [6, 0, 8] },
    { assetId: 'prop_container', position: [-16, 0, -12] },
    { assetId: 'prop_container', position: [16, 0, -12] },
  ],
  area_airport_district: [
    { assetId: 'bldg_airport', position: [0, 0, -22] },
    { assetId: 'prop_airport_kiosk', position: [-8, 0, -2] },
    { assetId: 'prop_airport_kiosk', position: [0, 0, -2] },
    { assetId: 'prop_airport_kiosk', position: [8, 0, -2] },
    { assetId: 'prop_container', position: [-16, 0, -10] },
    { assetId: 'prop_boxes', position: [16, 0, -8] },
    { assetId: 'decor_road', position: [0, 0, 10] },
    { assetId: 'scene_city_street_lamp', position: [-10, 0, 6] },
    { assetId: 'scene_city_street_lamp', position: [10, 0, 6] },
  ],

  // ── Coast / beach / harbor / sea ─────────────────────────────────────────────
  area_beachfront: [
    { assetId: 'bldg_lighthouse', position: [-18, 0, -14] },
    { assetId: 'decor_dock', position: [10, 0, -10], rotationY: HALF_PI },
    { assetId: 'decor_boat', position: [14, 0, -6] },
    { assetId: 'bldg_beach_hut', position: [-10, 0, 4] },
    { assetId: 'decor_sand', position: [0, 0, 8] },
    { assetId: 'decor_grass', position: [-14, 0, 8] },
  ],
  area_sandy_beach: [
    { assetId: 'bldg_beach_hut', position: [-14, 0, -8] },
    { assetId: 'decor_boat', position: [12, 0, -10] },
    { assetId: 'decor_dock', position: [16, 0, -2], rotationY: HALF_PI },
    { assetId: 'bldg_pool', position: [-6, 0, 8] },
    { assetId: 'decor_torus', position: [6, 0, 6], scale: 0.6 },
    { assetId: 'decor_sand', position: [0, 0, 2] },
    { assetId: 'decor_grass', position: [-16, 0, 6] },
  ],
  area_offshore_water: [
    { assetId: 'bldg_island_mountain', position: [0, 0, -20] },
    { assetId: 'decor_boat', position: [0, 0, -8] },
    { assetId: 'decor_boat', position: [-10, 0, 4], rotationY: 0.6 },
    { assetId: 'decor_dock', position: [10, 0, -2], rotationY: HALF_PI },
  ],
  area_harbor_dock: [
    { assetId: 'bldg_lighthouse', position: [-18, 0, -14] },
    { assetId: 'decor_dock', position: [0, 0, -8], rotationY: HALF_PI },
    { assetId: 'prop_container', position: [-12, 0, -12] },
    { assetId: 'prop_container', position: [-9, 0, -12] },
    { assetId: 'prop_boxes', position: [12, 0, -10] },
    { assetId: 'decor_boat', position: [8, 0, 2] },
  ],
  area_sea_platform: [
    { assetId: 'scene_torii_gate', position: [0, 0, -18] },
    { assetId: 'bldg_island_mountain', position: [-18, 0, -14] },
    { assetId: 'decor_dock', position: [0, 0, -6], rotationY: HALF_PI },
    { assetId: 'decor_boat', position: [12, 0, 2] },
  ],

  // ── Outdoor landscape / mountain ─────────────────────────────────────────────
  area_observation_hill: [
    { assetId: 'decor_mountain', position: [0, 0, -20] },
    { assetId: 'bldg_watchtower', position: [-14, 0, -12] },
    { assetId: 'prop_bench', position: [0, 0, 8] },
    { assetId: 'decor_rock', position: [10, 0, 4] },
    { assetId: 'decor_tree', position: [-10, 0, 2] },
  ],
  area_wild_meadow: [
    { assetId: 'decor_grass', position: [-8, 0, -6] },
    { assetId: 'decor_grass', position: [8, 0, -6] },
    { assetId: 'decor_flower', position: [-4, 0, 4] },
    { assetId: 'decor_flower', position: [4, 0, 4] },
    { assetId: 'decor_bush', position: [0, 0, -12] },
    { assetId: 'decor_crops', position: [12, 0, 8] },
  ],
  area_farmland_path: [
    { assetId: 'bldg_thatched_hut', position: [0, 0, -18] },
    { assetId: 'decor_crops', position: [-10, 0, -8] },
    { assetId: 'decor_crops', position: [10, 0, -8] },
    { assetId: 'decor_fence', position: [-12, 0, 2], rotationY: HALF_PI },
    { assetId: 'decor_fence', position: [12, 0, 2], rotationY: HALF_PI },
    { assetId: 'prop_crate', position: [6, 0, 8] },
  ],
  area_small_hill: [
    { assetId: 'decor_mountain', position: [0, 0, -18] },
    { assetId: 'decor_rock', position: [-10, 0, -6] },
    { assetId: 'decor_rock', position: [10, 0, -4] },
    { assetId: 'decor_tree', position: [-8, 0, 6] },
    { assetId: 'decor_tree', position: [8, 0, 8] },
    { assetId: 'decor_bush', position: [0, 0, 10] },
  ],
  area_mountain_foot: [
    { assetId: 'scene_underground_mine', position: [0, 0, -20] },
    { assetId: 'decor_mountain', position: [-16, 0, -12] },
    { assetId: 'scene_mine_cart', position: [6, 0, -2] },
    { assetId: 'decor_rock', position: [-8, 0, 4] },
    { assetId: 'decor_rock', position: [8, 0, 6] },
  ],
  area_high_mountain_pass: [
    { assetId: 'scene_mine_tunnel', position: [0, 0, -20] },
    { assetId: 'scene_underground_tunnel', position: [-16, 0, -12], rotationY: 0.5 },
    { assetId: 'scene_mine_intersection', position: [16, 0, -14] },
    { assetId: 'scene_mine_cart', position: [4, 0, 4] },
    { assetId: 'decor_rock', position: [-10, 0, 6] },
    { assetId: 'decor_guardrail', position: [-12, 0, 0], rotationY: HALF_PI },
    { assetId: 'decor_guardrail', position: [12, 0, 0], rotationY: HALF_PI },
  ],

  // ── Sky ──────────────────────────────────────────────────────────────────────
  area_sky_preview: [
    { assetId: 'bldg_island_mountain', position: [0, 0, -18] },
    { assetId: 'decor_flower', position: [-6, 0, 4] },
    { assetId: 'decor_flower', position: [6, 0, 4] },
  ],
};

export interface GroundTilingConfig {
  assetId: string;
  tileSize: number;  // world units per tile (= the tile's rendered footprint)
  gridRadius: number; // tiles each side of centre (gridRadius=5 → 11×11)
}

// Ground tiles repeat to cover the central play area. tileSize is in true world units
// (one tile per cell). Each tile is editable in Edit Mode (F1) — select/move/scale/
// delete/Shift+D-duplicate — so the ground can be laid out by hand. Default gridRadius
// is small (1 → 3×3) so the tiles don't form a big square that surrounds the scene;
// duplicate/extend from there.
export const GROUND_TILING: Record<string, GroundTilingConfig> = {
  area_central_courtyard: { assetId: 'ground_cobblestone', tileSize: 4, gridRadius: 1 },
  area_student_plaza: { assetId: 'ground_cobblestone', tileSize: 4, gridRadius: 1 },
  area_shopping_street: { assetId: 'ground_cobblestone', tileSize: 4, gridRadius: 1 },
  area_forest_edge: { assetId: 'ground_grass', tileSize: 4, gridRadius: 1 },
  area_campus_garden: { assetId: 'ground_grass', tileSize: 4, gridRadius: 1 },
  area_wild_meadow: { assetId: 'ground_grass', tileSize: 4, gridRadius: 1 },
  area_sandy_beach: { assetId: 'ground_sand', tileSize: 4, gridRadius: 1 },
  area_beachfront: { assetId: 'ground_shoreline', tileSize: 4, gridRadius: 1 },
  area_harbor_dock: { assetId: 'ground_shoreline', tileSize: 4, gridRadius: 1 },
  area_commercial_block: { assetId: 'ground_block_tiles', tileSize: 4, gridRadius: 1 },
  area_roadside_district: { assetId: 'ground_block_tiles', tileSize: 4, gridRadius: 1 },
  area_airport_district: { assetId: 'ground_tile_texture', tileSize: 4, gridRadius: 1 },
};
