import type { BiomeType } from '../types/environment';
import type { BiomeRule, OutdoorExplorationPoint, OutdoorZone } from '../types/outdoor';
import { BIOME_THEMES } from './environmentThemes';

// Phase 25 — outdoor terrain & biome system: first batch of authored zones.
// Positions are local to each area's origin. Terrain/water are visual; only
// elevation platforms and bridges have colliders.

// Derive a BiomeRule for every biome from its theme so the Record is complete.
export const BIOME_RULES: Record<BiomeType, BiomeRule> = Object.fromEntries(
  (Object.keys(BIOME_THEMES) as BiomeType[]).map((b) => [
    b,
    {
      biomeType: b,
      groundColor: BIOME_THEMES[b].groundColor,
      terrainColors: {
        grass: '#4d7c3a',
        plaza: '#9ca3af',
        stone_path: '#8b8b86',
        sand: '#d8c79a',
        dirt: '#6b5536',
        water_edge: '#6f8f86',
      },
      waterColor: '#2a6f97',
      roadColor: '#3a3a40',
    } satisfies BiomeRule,
  ]),
) as Record<BiomeType, BiomeRule>;

const exp = (
  id: string,
  label: string,
  position: [number, number, number],
  discoveryText: string,
): OutdoorExplorationPoint => ({
  id,
  label,
  position,
  discoveryText,
  onDiscoverEffects: [{ type: 'setWorldFlag', flag: id }],
});

// ── 1. Central Campus Expanded ────────────────────────────────────────────────
const CENTRAL_CAMPUS: OutdoorZone = {
  id: 'outdoor_central_campus',
  entryAreaId: 'area_central_courtyard',
  displayName: 'Central Campus',
  biomeType: 'campus',
  size: [90, 90],
  terrainPatches: [
    { id: 'tp_camp_plaza', surface: 'plaza', center: [0, 0, 0], size: [42, 42] },
    { id: 'tp_camp_grass_nw', surface: 'grass', center: [-28, 0, -28], size: [26, 26] },
    { id: 'tp_camp_grass_ne', surface: 'grass', center: [28, 0, -28], size: [26, 26] },
    { id: 'tp_camp_grass_sw', surface: 'grass', center: [-28, 0, 28], size: [26, 26] },
    { id: 'tp_camp_grass_se', surface: 'grass', center: [28, 0, 28], size: [26, 26] },
  ],
  elevationAreas: [],
  water: [],
  bridges: [],
  roads: {
    nodes: [
      { id: 'cn_c', position: [0, 0, 0] },
      { id: 'cn_n', position: [0, 0, -34] },
      { id: 'cn_s', position: [0, 0, 34] },
      { id: 'cn_e', position: [34, 0, 0] },
      { id: 'cn_w', position: [-34, 0, 0] },
    ],
    segments: [
      { id: 'cs_n', fromNodeId: 'cn_c', toNodeId: 'cn_n', width: 6 },
      { id: 'cs_s', fromNodeId: 'cn_c', toNodeId: 'cn_s', width: 6 },
      { id: 'cs_e', fromNodeId: 'cn_c', toNodeId: 'cn_e', width: 6 },
      { id: 'cs_w', fromNodeId: 'cn_c', toNodeId: 'cn_w', width: 6 },
    ],
  },
  landmarks: [{ id: 'lm_camp_statue', kind: 'statue', position: [0, 0, 6], label: 'Founder Statue', color: '#a16207' }],
  decorations: [
    { id: 'od_camp_tree1', type: 'tree', position: [-16, 0, -10], color: '#15803d', scale: 1.4 },
    { id: 'od_camp_tree2', type: 'tree', position: [16, 0, -10], color: '#15803d', scale: 1.4 },
    { id: 'od_camp_bench1', type: 'bench', position: [-10, 0.2, 10], color: '#92400e' },
    { id: 'od_camp_bench2', type: 'bench', position: [10, 0.2, 10], color: '#92400e' },
    { id: 'od_camp_notice', type: 'notice_board', position: [0, 0, 16], color: '#3f6212', label: 'Campus Notices' },
  ],
  explorationPoints: [
    exp('exp_camp_fountain2', 'Cracked Fountain', [0, 1, -8], 'The old fountain rim has fresh scratch marks in a spiral.'),
    exp('exp_camp_bench_note', 'Note Under Bench', [-10, 1, 12], 'A folded note taped under the bench: a meeting time, and a warning.'),
    exp('exp_camp_statue_base', 'Statue Inscription', [0, 1, 4], 'The founder statue base bears an inscription no longer in any record.'),
  ],
  spawnPoints: [
    { id: 'osp_camp_npc1', kind: 'npc', name: 'Senpai Riku', position: [8, 0, 8], color: '#22c55e', hint: 'New here? Try the shops.' },
    { id: 'osp_camp_npc2', kind: 'npc', name: 'Janitor Goro', position: [-8, 0, -6], color: '#64748b', hint: 'Strange noises at night...' },
    { id: 'osp_camp_yk1', kind: 'yokai', name: 'Gate Rattle', position: [14, 0, 4], color: '#a78bfa', yokaiId: 'yokai_gate_rattle_placeholder' },
    { id: 'osp_camp_yk2', kind: 'yokai', name: 'Noko', position: [-14, 0, 6], color: '#a3e635', yokaiId: 'yokai_noko_placeholder' },
    { id: 'osp_camp_yk3', kind: 'yokai', name: 'Shadow Moth', position: [6, 0, -14], color: '#6d28d9', yokaiId: 'yokai_shadow_moth_placeholder' },
  ],
  hostileEncounters: [
    { enemyId: 'yokai_komasan_placeholder', position: [0, 1, -20], label: 'Campus Shade [E]' },
  ],
  randomEvents: [
    { id: 'ore_camp_whisper', position: [0, 1, 22], radius: 3, probability: 0.4, cooldownFlag: 'ore_camp_whisper_fired', effectOnTrigger: { type: 'setWorldFlag', flag: 'ore_camp_whisper_fired' }, label: 'Whisper Zone' },
  ],
};

// ── 2. Shopping Street ────────────────────────────────────────────────────────
const SHOPPING_STREET: OutdoorZone = {
  id: 'outdoor_shopping_street',
  entryAreaId: 'area_shopping_street',
  displayName: 'Shopping Street',
  biomeType: 'shoppingStreet',
  size: [90, 80],
  terrainPatches: [
    { id: 'tp_shop_paveL', surface: 'stone_path', center: [0, 0, -10], size: [80, 8] },
    { id: 'tp_shop_paveR', surface: 'stone_path', center: [0, 0, 10], size: [80, 8] },
  ],
  elevationAreas: [],
  water: [],
  bridges: [],
  roads: {
    nodes: [
      { id: 'sn_w', position: [-38, 0, 0] },
      { id: 'sn_e', position: [38, 0, 0] },
    ],
    segments: [{ id: 'ss_main', fromNodeId: 'sn_w', toNodeId: 'sn_e', width: 7, color: '#2f2f33' }],
  },
  landmarks: [{ id: 'lm_shop_sign', kind: 'sign', position: [0, 0, -16], label: 'Shopping Street', color: '#be123c' }],
  decorations: [
    { id: 'od_shop_front1', type: 'shopfront', position: [-22, 0, -16], color: '#cbd5e1', label: 'Bakery' },
    { id: 'od_shop_front2', type: 'shopfront', position: [0, 0, -16], color: '#fcd34d', label: 'Bookstore' },
    { id: 'od_shop_front3', type: 'shopfront', position: [22, 0, -16], color: '#a7f3d0', label: 'Cafe' },
    { id: 'od_shop_vending', type: 'vending_machine', position: [12, 0, 14], color: '#475569' },
    { id: 'od_shop_lamp', type: 'street_lamp', position: [-12, 0, 14], color: '#fde68a' },
  ],
  explorationPoints: [
    exp('exp_shop_alley', 'Suspicious Alley', [30, 1, 14], 'A narrow gap between shops. Something glints in the dark.'),
    exp('exp_shop_poster', 'Faded Poster', [-22, 1, -14], 'A peeling poster advertises a festival that never happened.'),
    exp('exp_shop_drain', 'Storm Drain', [0, 1, 16], 'A low gurgle echoes from the storm drain grate.'),
  ],
  spawnPoints: [
    { id: 'osp_shop_npc1', kind: 'npc', name: 'Shopkeeper Mai', position: [-22, 0, -13], color: '#fb7185', hint: 'Fresh bread!' },
    { id: 'osp_shop_npc2', kind: 'npc', name: 'Tourist Ken', position: [4, 0, 4], color: '#93c5fd', hint: 'Where is the shrine?' },
    { id: 'osp_shop_npc3', kind: 'npc', name: 'Old Man Sato', position: [18, 0, -4], color: '#a8a29e', hint: 'In my day...' },
    { id: 'osp_shop_yk1', kind: 'yokai', name: 'Receipt Sprite', position: [10, 0, -4], color: '#e2e8f0', yokaiId: 'yokai_receipt_sprite_placeholder' },
    { id: 'osp_shop_yk2', kind: 'yokai', name: 'Stall Spark', position: [-8, 0, -4], color: '#fbbf24', yokaiId: 'yokai_stall_spark_placeholder' },
    { id: 'osp_shop_yk3', kind: 'yokai', name: 'Notice Pin', position: [24, 0, 6], color: '#f472b6', yokaiId: 'yokai_notice_pin_placeholder' },
  ],
  hostileEncounters: [
    { enemyId: 'yokai_roughraff_placeholder', position: [32, 1, 12], label: 'Alley Glitch [E]' },
  ],
  randomEvents: [
    { id: 'ore_shop_food', position: [0, 1, 12], radius: 3, probability: 0.35, cooldownFlag: 'ore_shop_food_fired', effectOnTrigger: { type: 'setWorldFlag', flag: 'ore_shop_food_fired' }, label: 'Food Ghost Zone' },
  ],
};

// ── 3. Shrine Path ────────────────────────────────────────────────────────────
const SHRINE_PATH: OutdoorZone = {
  id: 'outdoor_shrine_path',
  entryAreaId: 'area_shrine_path',
  displayName: 'Shrine Path',
  biomeType: 'shrine',
  size: [80, 100],
  terrainPatches: [
    { id: 'tp_shr_path', surface: 'stone_path', center: [0, 0, 8], size: [8, 40] },
    { id: 'tp_shr_grounds', surface: 'plaza', center: [0, 6, -30], size: [40, 30], color: '#7a6a55' },
    { id: 'tp_shr_grass1', surface: 'grass', center: [-22, 0, 16], size: [24, 30], color: '#3f5b34' },
    { id: 'tp_shr_grass2', surface: 'grass', center: [22, 0, 16], size: [24, 30], color: '#3f5b34' },
  ],
  elevationAreas: [
    { id: 'ev_shr_hill', center: [0, 0, -30], size: [40, 30], height: 6, color: '#6e5a4a', ramp: { side: 'south', length: 18 } },
  ],
  water: [],
  bridges: [],
  roads: { nodes: [], segments: [] },
  landmarks: [
    { id: 'lm_shr_torii1', kind: 'torii', position: [0, 0, 24], label: 'Shrine Path', color: '#b91c1c' },
    { id: 'lm_shr_torii2', kind: 'torii', position: [0, 6, -16], color: '#b91c1c', scale: 1.2 },
  ],
  decorations: [
    { id: 'od_shr_tree1', type: 'tree', position: [-10, 0, 20], color: '#14532d', scale: 1.5 },
    { id: 'od_shr_tree2', type: 'tree', position: [10, 0, 20], color: '#14532d', scale: 1.5 },
    { id: 'od_shr_lantern1', type: 'lantern', position: [-5, 0, 8], color: '#fbbf24' },
    { id: 'od_shr_lantern2', type: 'lantern', position: [5, 0, 8], color: '#fbbf24' },
  ],
  explorationPoints: [
    exp('exp_shr_offering', 'Offering Box', [0, 7, -32], 'An old offering box. A coin inside is warm to the touch.'),
    exp('exp_shr_fox_statue', 'Fox Statue', [-12, 7, -28], 'A stone fox guardian, its eyes oddly polished.'),
    exp('exp_shr_hidden_grove', 'Hidden Grove', [26, 1, 26], 'Behind the trees, a tiny clearing with a single smooth stone.'),
  ],
  spawnPoints: [
    { id: 'osp_shr_npc1', kind: 'npc', name: 'Miko Yuki', position: [4, 6, -28], color: '#f5d0a9', hint: 'The kami are restless.' },
    { id: 'osp_shr_npc2', kind: 'npc', name: 'Pilgrim Jiro', position: [-3, 0, 12], color: '#a8a29e', hint: 'Climb the steps slowly.' },
    { id: 'osp_shr_yk1', kind: 'yokai', name: 'Torii Echo', position: [8, 6, -24], color: '#f0abfc', yokaiId: 'yokai_torii_echo_placeholder' },
    { id: 'osp_shr_yk2', kind: 'yokai', name: 'Bell Leaf', position: [-8, 0, 16], color: '#84cc16', yokaiId: 'yokai_bell_leaf_placeholder' },
    { id: 'osp_shr_yk3', kind: 'yokai', name: 'Lantern Puff', position: [6, 0, 6], color: '#facc15', yokaiId: 'yokai_lantern_puff_placeholder' },
  ],
  hostileEncounters: [
    { enemyId: 'yokai_jibanyan_placeholder', position: [0, 6, -38], label: 'Shrine Guardian [E]' },
  ],
  randomEvents: [
    { id: 'ore_shr_clue', position: [0, 6, -26], radius: 3, probability: 0.5, cooldownFlag: 'ore_shr_clue_fired', effectOnTrigger: { type: 'setWorldFlag', flag: 'ore_shr_clue_fired' }, label: 'Shrine Clue' },
  ],
};

// ── 4. Forest Edge ────────────────────────────────────────────────────────────
const FOREST_EDGE: OutdoorZone = {
  id: 'outdoor_forest_edge',
  entryAreaId: 'area_forest_edge',
  displayName: 'Forest Edge',
  biomeType: 'forest',
  size: [120, 120],
  terrainPatches: [
    { id: 'tp_for_clearing', surface: 'dirt', center: [0, 0, 30], size: [30, 24] },
    { id: 'tp_for_grass', surface: 'grass', center: [0, 0, -10], size: [110, 70], color: '#365314' },
  ],
  elevationAreas: [],
  water: [],
  bridges: [],
  roads: {
    nodes: [
      { id: 'fn_entry', position: [0, 0, 44] },
      { id: 'fn_fork', position: [0, 0, 10] },
      { id: 'fn_left', position: [-34, 0, -18] },
      { id: 'fn_right', position: [34, 0, -18] },
      { id: 'fn_deep', position: [0, 0, -44] },
    ],
    segments: [
      { id: 'fs_a', fromNodeId: 'fn_entry', toNodeId: 'fn_fork', width: 5, color: '#5a4a32' },
      { id: 'fs_b', fromNodeId: 'fn_fork', toNodeId: 'fn_left', width: 5, color: '#5a4a32' },
      { id: 'fs_c', fromNodeId: 'fn_fork', toNodeId: 'fn_right', width: 5, color: '#5a4a32' },
      { id: 'fs_d', fromNodeId: 'fn_fork', toNodeId: 'fn_deep', width: 5, color: '#5a4a32' },
    ],
  },
  landmarks: [
    { id: 'lm_for_gate', kind: 'gate_arch', position: [0, 0, -48], label: 'Deep Forest (Boss)', color: '#3f3f46', scale: 1.2 },
  ],
  decorations: [
    { id: 'od_for_tree1', type: 'tree', position: [-20, 0, 24], color: '#14532d', scale: 1.8 },
    { id: 'od_for_tree2', type: 'tree', position: [22, 0, 22], color: '#14532d', scale: 1.8 },
    { id: 'od_for_tree3', type: 'tree', position: [-30, 0, -6], color: '#166534', scale: 2 },
    { id: 'od_for_stump', type: 'stump', position: [8, 0, 28], color: '#78350f' },
  ],
  explorationPoints: [
    exp('exp_for_hollow', 'Tree Hollow', [-20, 1, 22], 'A hollow at the base of a great tree. Eyes blink inside, then vanish.'),
    exp('exp_for_marker', 'Trail Marker', [0, 1, 10], 'A weathered trail marker. The deep path is crossed out in red.'),
    exp('exp_for_circle', 'Mushroom Circle', [30, 1, -16], 'A perfect ring of glowing mushrooms. Standing inside, sounds dampen.'),
  ],
  spawnPoints: [
    { id: 'osp_for_npc1', kind: 'npc', name: 'Ranger Tomo', position: [4, 0, 34], color: '#84cc16', hint: 'Do not take the deep path alone.' },
    { id: 'osp_for_yk1', kind: 'yokai', name: 'Root Murmur', position: [-12, 0, 6], color: '#65a30d', yokaiId: 'yokai_root_murmur_placeholder' },
    { id: 'osp_for_yk2', kind: 'yokai', name: 'Moss Pebble', position: [14, 0, 2], color: '#4d7c0f', yokaiId: 'yokai_moss_pebble_placeholder' },
    { id: 'osp_for_yk3', kind: 'yokai', name: 'Shadow Moth', position: [-26, 0, -14], color: '#6d28d9', yokaiId: 'yokai_shadow_moth_placeholder' },
    { id: 'osp_for_yk4', kind: 'yokai', name: 'Bamboo Clicker', position: [26, 0, -12], color: '#a3e635', yokaiId: 'yokai_bamboo_clicker_placeholder' },
  ],
  hostileEncounters: [
    { enemyId: 'yokai_roughraff_placeholder', position: [-34, 1, -18], label: 'Forest Ambush [E]' },
  ],
  randomEvents: [
    { id: 'ore_for_fog', position: [0, 1, -20], radius: 4, probability: 0.5, cooldownFlag: 'ore_for_fog_fired', effectOnTrigger: { type: 'setWorldFlag', flag: 'ore_for_fog_fired' }, label: 'Fog Phantom' },
  ],
};

// ── 5. Coast Preview Zone ─────────────────────────────────────────────────────
const COAST_PREVIEW: OutdoorZone = {
  id: 'outdoor_coast_preview',
  entryAreaId: 'area_beachfront',
  displayName: 'Coast',
  biomeType: 'coast',
  size: [100, 90],
  terrainPatches: [
    { id: 'tp_coast_sand', surface: 'sand', center: [0, 0, 14], size: [96, 34] },
    { id: 'tp_coast_promenade', surface: 'stone_path', center: [0, 0, -8], size: [96, 8] },
    { id: 'tp_coast_edge', surface: 'water_edge', center: [0, 0, 34], size: [96, 6] },
  ],
  elevationAreas: [],
  water: [{ id: 'wa_coast_sea', center: [0, -0.1, 50], size: [110, 40] }],
  bridges: [{ id: 'br_coast_dock', center: [18, 0.6, 42], size: [5, 0.5, 26], axis: 'z', color: '#8a6a45' }],
  roads: { nodes: [], segments: [] },
  landmarks: [{ id: 'lm_coast_lighthouse', kind: 'lighthouse', position: [-34, 0, 8], label: 'Old Lighthouse', color: '#e2e8f0' }],
  decorations: [
    { id: 'od_coast_boat', type: 'boat', position: [18, 0, 30], color: '#94a3b8' },
    { id: 'od_coast_bench', type: 'bench', position: [-8, 0.2, -8], color: '#92400e' },
    { id: 'od_coast_lamp', type: 'street_lamp', position: [8, 0, -8], color: '#fde68a' },
    { id: 'od_coast_sign', type: 'sign', position: [0, 0, -12], color: '#0ea5e9', label: 'Beachfront' },
  ],
  explorationPoints: [
    exp('exp_coast_bottle', 'Drift Bottle', [-10, 1, 24], 'A glass bottle washed ashore, a damp note curled inside.'),
    exp('exp_coast_tidepool', 'Tide Pool', [24, 1, 22], 'A tide pool that does not quite reflect the sky above it.'),
    exp('exp_coast_dock_end', 'Dock End', [18, 1, 52], 'At the end of the dock, the water below is unnaturally still.'),
  ],
  spawnPoints: [
    { id: 'osp_coast_npc1', kind: 'npc', name: 'Fisher Kaito', position: [16, 0, 40], color: '#38bdf8', hint: 'The catch has been... odd.' },
    { id: 'osp_coast_npc2', kind: 'npc', name: 'Beachcomber Aoi', position: [-6, 0, 18], color: '#fcd34d', hint: 'Found anything shiny?' },
    { id: 'osp_coast_yk1', kind: 'yokai', name: 'Puddle Peeper', position: [-10, 0, 26], color: '#22d3ee', yokaiId: 'yokai_puddle_peeper_placeholder' },
    { id: 'osp_coast_yk2', kind: 'yokai', name: 'Stream Tap', position: [10, 0, 22], color: '#48cae4', yokaiId: 'yokai_stream_tap_placeholder' },
  ],
  hostileEncounters: [
    { enemyId: 'yokai_komasan_placeholder', position: [-20, 1, 24], label: 'Tide Shade [E]' },
  ],
  randomEvents: [
    { id: 'ore_coast_song', position: [18, 1, 48], radius: 4, probability: 0.4, cooldownFlag: 'ore_coast_song_fired', effectOnTrigger: { type: 'setWorldFlag', flag: 'ore_coast_song_fired' }, label: 'Sea Song' },
  ],
};

// ── 6. Airport District ───────────────────────────────────────────────────────
const AIRPORT_DISTRICT: OutdoorZone = {
  id: 'outdoor_airport_district',
  entryAreaId: 'area_airport_district',
  displayName: 'Airport District',
  biomeType: 'airport',
  size: [110, 90],
  terrainPatches: [
    { id: 'tp_air_hall', surface: 'plaza', center: [0, 0, 0], size: [52, 40], color: '#9aa6b4' },
    { id: 'tp_air_apron', surface: 'stone_path', center: [-26, 0, -6], size: [16, 60], color: '#6b7280' },
    { id: 'tp_air_runway', surface: 'dirt', center: [18, 0, -8], size: [14, 70], color: '#1f2937' },
  ],
  elevationAreas: [
    { id: 'ev_air_mezz', center: [0, 0, -12], size: [30, 14], height: 2, color: '#aeb8c4', ramp: { side: 'south', length: 8 } },
  ],
  water: [],
  bridges: [],
  roads: {
    nodes: [
      { id: 'an_entry', position: [0, 0, 40] },
      { id: 'an_hall', position: [0, 0, 6] },
    ],
    segments: [{ id: 'as_main', fromNodeId: 'an_entry', toNodeId: 'an_hall', width: 7, color: '#52525b' }],
  },
  landmarks: [
    { id: 'lm_air_tower', kind: 'tower', position: [36, 0, -16], label: 'Air Control Tower', color: '#cbd5e1', scale: 1.2 },
    { id: 'lm_air_board', kind: 'gate_arch', position: [0, 2, -19], label: 'Boarding Gate', color: '#64748b' },
    { id: 'lm_air_sign', kind: 'sign', position: [0, 0, 36], label: 'Airport District', color: '#38bdf8' },
  ],
  decorations: [
    { id: 'od_air_counter1', type: 'counter', position: [-10, 0, 6], color: '#d8cfc2' },
    { id: 'od_air_counter2', type: 'counter', position: [0, 0, 6], color: '#d8cfc2' },
    { id: 'od_air_counter3', type: 'counter', position: [10, 0, 6], color: '#d8cfc2' },
    { id: 'od_air_bench', type: 'bench', position: [-8, 0.2, 14], color: '#475569' },
    { id: 'od_air_vending', type: 'vending_machine', position: [14, 0, 12], color: '#475569' },
    { id: 'od_air_sign_sec', type: 'sign', position: [0, 0, -4], color: '#f59e0b', label: 'Security Gate' },
  ],
  explorationPoints: [
    exp('exp_air_luggage', 'Lost Luggage', [-12, 1, 8], 'An unclaimed suitcase rocks gently on the carousel, though nothing is moving it.'),
    exp('exp_air_departures', 'Departures Board', [8, 1, -2], 'The board lists a flight to a destination that is not on any map.'),
    exp('exp_air_runway', 'Runway Edge', [18, 1, 10], 'Out on the runway, a single light blinks in a slow, deliberate rhythm.'),
  ],
  spawnPoints: [
    { id: 'osp_air_npc1', kind: 'npc', name: 'Ground Crew Hana', position: [-6, 0, 10], color: '#38bdf8', hint: 'Boarding for the sky gate is... unusual.' },
    { id: 'osp_air_npc2', kind: 'npc', name: 'Traveler Sora', position: [6, 0, 16], color: '#fcd34d', hint: 'I have been waiting for a long time.' },
    { id: 'osp_air_yk1', kind: 'yokai', name: 'Gate Lurker', position: [0, 0, -14], color: '#a78bfa', yokaiId: 'yokai_gate_lurker_placeholder' },
    { id: 'osp_air_yk2', kind: 'yokai', name: 'Gate Rattle', position: [-14, 0, -2], color: '#94a3b8', yokaiId: 'yokai_gate_rattle_placeholder' },
    { id: 'osp_air_yk3', kind: 'yokai', name: 'Notice Pin', position: [12, 0, 2], color: '#f472b6', yokaiId: 'yokai_notice_pin_placeholder' },
  ],
  hostileEncounters: [
    { enemyId: 'yokai_roughraff_placeholder', position: [-20, 1, -20], label: 'Apron Glitch [E]' },
  ],
  randomEvents: [
    { id: 'ore_air_announce', position: [0, 1, 0], radius: 3.5, probability: 0.45, cooldownFlag: 'ore_air_announce_fired', effectOnTrigger: { type: 'setWorldFlag', flag: 'ore_air_announce_fired' }, label: 'Garbled Announcement' },
    { id: 'ore_air_flicker', position: [16, 1, -10], radius: 3.5, probability: 0.4, cooldownFlag: 'ore_air_flicker_fired', effectOnTrigger: { type: 'setWorldFlag', flag: 'ore_air_flicker_fired' }, label: 'Runway Flicker' },
  ],
};

// ── 7. Port District (Harbor Dock) ────────────────────────────────────────────
const PORT_DISTRICT: OutdoorZone = {
  id: 'outdoor_port_district',
  entryAreaId: 'area_harbor_dock',
  displayName: 'Port District',
  biomeType: 'port',
  size: [100, 90],
  terrainPatches: [
    { id: 'tp_port_road', surface: 'stone_path', center: [0, 0, 10], size: [80, 12], color: '#3a3f47' },
    { id: 'tp_port_quay', surface: 'plaza', center: [0, 0, -6], size: [60, 16], color: '#52555c' },
  ],
  elevationAreas: [
    { id: 'ev_port_warehouse', center: [-24, 0, -12], size: [22, 16], height: 4, color: '#6b7280', ramp: { side: 'south', length: 8 } },
  ],
  water: [{ id: 'wa_port_harbor', center: [0, -0.1, -32], size: [92, 30] }],
  bridges: [{ id: 'br_port_dock', center: [16, 0.6, -22], size: [5, 0.5, 26], axis: 'z', color: '#8a6a45' }],
  roads: { nodes: [], segments: [] },
  landmarks: [
    { id: 'lm_port_lighthouse', kind: 'lighthouse', position: [-34, 0, -8], label: 'Harbor Lighthouse', color: '#e2e8f0' },
    { id: 'lm_port_crane', kind: 'tower', position: [22, 0, -6], label: 'Cargo Crane', color: '#71717a', scale: 1.1 },
  ],
  decorations: [
    { id: 'od_port_cargo1', type: 'crate', position: [-12, 0.4, -2], color: '#b45309', scale: 1.6 },
    { id: 'od_port_cargo2', type: 'crate', position: [-9, 0.4, -2], color: '#1d4ed8', scale: 1.6 },
    { id: 'od_port_cargo3', type: 'crate', position: [-12, 0.4, -5], color: '#15803d', scale: 1.6 },
    { id: 'od_port_boat', type: 'boat', position: [16, 0, -34], color: '#94a3b8' },
    { id: 'od_port_dock', type: 'dock', position: [-6, 0, 8], color: '#8a6a45' },
    { id: 'od_port_sign', type: 'sign', position: [0, 0, 16], color: '#0ea5e9', label: 'Harbor Road' },
  ],
  explorationPoints: [
    exp('exp_port_manifest', 'Cargo Manifest', [-12, 1, -2], 'A shipping manifest lists a container that weighs nothing yet sank the crane.'),
    exp('exp_port_crate', 'Drifting Crate', [16, 1, -30], 'A crate bobs against the dock, scratching from the inside.'),
    exp('exp_port_log', 'Lighthouse Log', [-34, 1, -6], 'The keeper\'s log stops mid-sentence: "the light answered back—"'),
  ],
  spawnPoints: [
    { id: 'osp_port_npc1', kind: 'npc', name: 'Harbor Master Goro', position: [-4, 0, 8], color: '#f97316', hint: 'Mind the containers. They move.' },
    { id: 'osp_port_yk1', kind: 'yokai', name: 'Receipt Sprite', position: [-10, 0, -4], color: '#e2e8f0', yokaiId: 'yokai_receipt_sprite_placeholder' },
    { id: 'osp_port_yk2', kind: 'yokai', name: 'Stall Spark', position: [8, 0, 2], color: '#fbbf24', yokaiId: 'yokai_stall_spark_placeholder' },
    { id: 'osp_port_yk3', kind: 'yokai', name: 'Puddle Peeper', position: [10, 0, -16], color: '#22d3ee', yokaiId: 'yokai_puddle_peeper_placeholder' },
  ],
  hostileEncounters: [
    { enemyId: 'yokai_komasan_placeholder', position: [-22, 1, -14], label: 'Warehouse Shade [E]' },
  ],
  randomEvents: [
    { id: 'ore_port_foghorn', position: [0, 1, -16], radius: 4, probability: 0.4, cooldownFlag: 'ore_port_foghorn_fired', effectOnTrigger: { type: 'setWorldFlag', flag: 'ore_port_foghorn_fired' }, label: 'Distant Foghorn' },
    { id: 'ore_port_smuggle', position: [-12, 1, 0], radius: 3.5, probability: 0.4, cooldownFlag: 'ore_port_smuggle_fired', effectOnTrigger: { type: 'setWorldFlag', flag: 'ore_port_smuggle_fired' }, label: 'Whispered Deal' },
  ],
};

// ── 8. Mountain Region (High Mountain Pass) ───────────────────────────────────
const MOUNTAIN_REGION: OutdoorZone = {
  id: 'outdoor_mountain_region',
  entryAreaId: 'area_high_mountain_pass',
  displayName: 'Mountain Region',
  biomeType: 'mountain',
  size: [120, 120],
  terrainPatches: [
    { id: 'tp_mtn_trail', surface: 'dirt', center: [0, 0, 18], size: [12, 50], color: '#6b5536' },
    { id: 'tp_mtn_grass', surface: 'grass', center: [0, 0, 0], size: [110, 60], color: '#3f5b34' },
  ],
  elevationAreas: [
    { id: 'ev_mtn_trail', center: [0, 0, -6], size: [24, 16], height: 3, color: '#6b6357', ramp: { side: 'south', length: 12 } },
    { id: 'ev_mtn_cliff', center: [-22, 3, -26], size: [20, 16], height: 6, color: '#78716c', ramp: { side: 'east', length: 12 } },
    { id: 'ev_mtn_view', center: [0, 0, -44], size: [22, 16], height: 9, color: '#a8a29e', ramp: { side: 'south', length: 16 } },
  ],
  water: [],
  bridges: [{ id: 'br_mtn_rope', center: [11, 3.2, -22], size: [4, 0.4, 18], axis: 'x', color: '#8a6a45' }],
  roads: { nodes: [], segments: [] },
  landmarks: [
    { id: 'lm_mtn_shrine', kind: 'torii', position: [16, 3, -24], label: 'Mountain Shrine', color: '#b91c1c' },
    { id: 'lm_mtn_boss', kind: 'gate_arch', position: [0, 9, -52], label: 'Summit Boss Gate', color: '#3f3f46', scale: 1.2 },
    { id: 'lm_mtn_sign', kind: 'sign', position: [0, 0, 40], label: 'Mountain Trail', color: '#a16207' },
  ],
  decorations: [
    { id: 'od_mtn_rock1', type: 'rock', position: [-8, 0, 10], color: '#78716c', scale: 1.6 },
    { id: 'od_mtn_rock2', type: 'mountain_ridge', position: [-30, 0, -10], color: '#57534e', scale: 1.4 },
    { id: 'od_mtn_stump', type: 'stump', position: [8, 0, 14], color: '#78350f' },
    { id: 'od_mtn_tree1', type: 'tree', position: [-14, 0, 22], color: '#166534', scale: 1.6 },
    { id: 'od_mtn_marker', type: 'trail_marker', position: [3, 0, 8], color: '#a16207', label: 'Cave Entrance' },
  ],
  explorationPoints: [
    exp('exp_mtn_cave', 'Cave Entrance', [-30, 1, -8], 'A black gap in the rock breathes a cold, mineral wind. Something deep inside shifts.'),
    exp('exp_mtn_cairn', 'Summit Cairn', [0, 10, -44], 'A cairn of stacked stones at the high viewpoint, each carved with a single eye.'),
    exp('exp_mtn_ledge', 'Hidden Ledge', [-22, 7, -26], 'A narrow ledge behind the cliff hides a weather-beaten charm.'),
  ],
  spawnPoints: [
    { id: 'osp_mtn_npc1', kind: 'npc', name: 'Hermit Ryo', position: [4, 0, 12], color: '#a8a29e', hint: 'The summit gate only opens for the worthy.' },
    { id: 'osp_mtn_yk1', kind: 'yokai', name: 'Hill Whistler', position: [-6, 3, -6], color: '#93c5fd', yokaiId: 'yokai_hill_whistler_placeholder' },
    { id: 'osp_mtn_yk2', kind: 'yokai', name: 'Moss Pebble', position: [8, 0, 4], color: '#4d7c0f', yokaiId: 'yokai_moss_pebble_placeholder' },
    { id: 'osp_mtn_yk3', kind: 'yokai', name: 'Bamboo Clicker', position: [-12, 0, 2], color: '#a3e635', yokaiId: 'yokai_bamboo_clicker_placeholder' },
  ],
  hostileEncounters: [
    { enemyId: 'yokai_jibanyan_placeholder', position: [0, 9, -48], label: 'Summit Guardian [E]' },
  ],
  randomEvents: [
    { id: 'ore_mtn_rockslide', position: [-20, 3, -20], radius: 4, probability: 0.45, cooldownFlag: 'ore_mtn_rockslide_fired', effectOnTrigger: { type: 'setWorldFlag', flag: 'ore_mtn_rockslide_fired' }, label: 'Rockslide' },
    { id: 'ore_mtn_echo', position: [0, 0, 0], radius: 4, probability: 0.4, cooldownFlag: 'ore_mtn_echo_fired', effectOnTrigger: { type: 'setWorldFlag', flag: 'ore_mtn_echo_fired' }, label: 'Mountain Echo' },
  ],
};

// ── 9. Sea Platform / Small Island ────────────────────────────────────────────
const SEA_PLATFORM: OutdoorZone = {
  id: 'outdoor_sea_platform',
  entryAreaId: 'area_sea_platform',
  displayName: 'Sea Platform',
  biomeType: 'ocean',
  size: [110, 100],
  terrainPatches: [
    { id: 'tp_sea_island', surface: 'sand', center: [0, 0, -12], size: [28, 24], color: '#d8c79a' },
    { id: 'tp_sea_edge', surface: 'water_edge', center: [0, 0, 4], size: [40, 8], color: '#6f8f86' },
  ],
  elevationAreas: [
    { id: 'ev_sea_mound', center: [0, 0, -14], size: [20, 16], height: 1.5, color: '#cdb892', ramp: { side: 'south', length: 8 } },
  ],
  water: [{ id: 'wa_sea_ocean', center: [0, -0.1, 6], size: [120, 90] }],
  bridges: [{ id: 'br_sea_pier', center: [0, 0.6, 14], size: [5, 0.5, 26], axis: 'z', color: '#8a6a45' }],
  roads: { nodes: [], segments: [] },
  landmarks: [
    { id: 'lm_sea_shrine', kind: 'torii', position: [0, 1.5, -16], label: 'Sea Shrine', color: '#b91c1c' },
    { id: 'lm_sea_lighthouse', kind: 'lighthouse', position: [-30, 0, 2], label: 'Reef Light', color: '#e2e8f0' },
    { id: 'lm_sea_boss', kind: 'gate_arch', position: [0, 0, -36], label: 'Deep Sea Gate', color: '#1e3a5f', scale: 1.2 },
  ],
  decorations: [
    { id: 'od_sea_boat', type: 'boat', position: [10, 0, 24], color: '#94a3b8' },
    { id: 'od_sea_crate', type: 'crate', position: [-6, 1.6, -14], color: '#a16207' },
    { id: 'od_sea_lantern', type: 'lantern', position: [5, 1.6, -16], color: '#fbbf24' },
    { id: 'od_sea_sign', type: 'sign', position: [0, 0, 22], color: '#0ea5e9', label: 'Sea Platform' },
  ],
  explorationPoints: [
    exp('exp_sea_fishing', 'Fishing Spot', [4, 1, 24], 'A perfect fishing spot at the pier end — the line tugs before you cast.'),
    exp('exp_sea_tidepool', 'Tide Pool', [-10, 2, -14], 'A tide pool on the island reflects stars that are not in tonight\'s sky.'),
    exp('exp_sea_offering', 'Shrine Offering', [0, 2, -16], 'The sea shrine\'s offering bowl is full of seawater that never spills.'),
  ],
  spawnPoints: [
    { id: 'osp_sea_npc1', kind: 'npc', name: 'Fisher Kaito', position: [2, 0, 22], color: '#38bdf8', hint: 'Do not fish past the deep gate.' },
    { id: 'osp_sea_yk1', kind: 'yokai', name: 'Stream Tap', position: [8, 0, 8], color: '#48cae4', yokaiId: 'yokai_stream_tap_placeholder' },
    { id: 'osp_sea_yk2', kind: 'yokai', name: 'Puddle Peeper', position: [-8, 0, 6], color: '#22d3ee', yokaiId: 'yokai_puddle_peeper_placeholder' },
    { id: 'osp_sea_yk3', kind: 'yokai', name: 'Torii Echo', position: [0, 2, -18], color: '#f0abfc', yokaiId: 'yokai_torii_echo_placeholder' },
  ],
  hostileEncounters: [
    { enemyId: 'yokai_roughraff_placeholder', position: [0, 1, -30], label: 'Deep Tide Shade [E]' },
  ],
  randomEvents: [
    { id: 'ore_sea_storm', position: [0, 1, 4], radius: 5, probability: 0.5, cooldownFlag: 'ore_sea_storm_fired', effectOnTrigger: { type: 'setWorldFlag', flag: 'ore_sea_storm_fired' }, label: 'Sudden Storm' },
    { id: 'ore_sea_song', position: [0, 1, -24], radius: 4, probability: 0.4, cooldownFlag: 'ore_sea_song_fired', effectOnTrigger: { type: 'setWorldFlag', flag: 'ore_sea_song_fired' }, label: 'Sea Song' },
  ],
};

// ── 10. Sky Area Preview ──────────────────────────────────────────────────────
const SKY_PREVIEW: OutdoorZone = {
  id: 'outdoor_sky_preview',
  entryAreaId: 'area_sky_preview',
  displayName: 'Sky Sanctuary',
  biomeType: 'sky',
  size: [110, 100],
  terrainPatches: [
    { id: 'tp_sky_cloud1', surface: 'plaza', center: [0, 0, 18], size: [24, 16], color: '#f1f5f9' },
    { id: 'tp_sky_cloud2', surface: 'plaza', center: [-22, 0, -8], size: [18, 16], color: '#e2e8f0' },
  ],
  elevationAreas: [
    { id: 'ev_sky_main', center: [0, 0, 2], size: [26, 18], height: 3, color: '#f8fafc', ramp: { side: 'south', length: 12 } },
    { id: 'ev_sky_left', center: [-24, 2, -16], size: [18, 14], height: 5, color: '#e2e8f0', ramp: { side: 'east', length: 12 } },
    { id: 'ev_sky_arena', center: [0, 0, -38], size: [24, 18], height: 7, color: '#dbeafe', ramp: { side: 'south', length: 16 } },
  ],
  water: [],
  bridges: [{ id: 'br_sky_cloud', center: [12, 3.2, -16], size: [4, 0.4, 16], axis: 'x', color: '#cbd5e1' }],
  roads: { nodes: [], segments: [] },
  landmarks: [
    { id: 'lm_sky_gate', kind: 'gate_arch', position: [0, 3, 30], label: 'Sky Gate', color: '#c4b5fd' },
    { id: 'lm_sky_dock', kind: 'tower', position: [28, 0, -10], label: 'Airship Dock', color: '#e2e8f0', scale: 1.2 },
    { id: 'lm_sky_arena', kind: 'gate_arch', position: [0, 7, -44], label: 'Sky Boss Arena', color: '#a78bfa', scale: 1.3 },
  ],
  decorations: [
    { id: 'od_sky_pillar1', type: 'pillar', position: [-8, 3, 2], color: '#f8fafc', scale: 1.4 },
    { id: 'od_sky_pillar2', type: 'pillar', position: [8, 3, 2], color: '#f8fafc', scale: 1.4 },
    { id: 'od_sky_lantern1', type: 'lantern', position: [0, 3, -2], color: '#bfdbfe' },
    { id: 'od_sky_sign', type: 'sign', position: [0, 0, 28], color: '#c4b5fd', label: 'Sky Sanctuary' },
  ],
  explorationPoints: [
    exp('exp_sky_rift', 'Cloud Rift', [-24, 2, -16], 'A tear in the cloud floor shows the world far, far below — and something climbing up.'),
    exp('exp_sky_mooring', 'Airship Mooring', [28, 1, -10], 'An empty mooring ring still warm, as if a vessel left moments ago.'),
    exp('exp_sky_fragment', 'Star Fragment', [0, 8, -38], 'A shard of cold light hovers at the arena\'s heart, humming a single note.'),
  ],
  spawnPoints: [
    { id: 'osp_sky_npc1', kind: 'npc', name: 'Cloud Wanderer', position: [4, 3, 2], color: '#c4b5fd', hint: 'Few find their way this high.' },
    { id: 'osp_sky_yk1', kind: 'yokai', name: 'Rooftop Gleam', position: [-6, 3, 0], color: '#fde047', yokaiId: 'yokai_rooftop_gleam_placeholder' },
    { id: 'osp_sky_yk2', kind: 'yokai', name: 'Midnight Cricket', position: [8, 3, -2], color: '#a78bfa', yokaiId: 'yokai_midnight_cricket_placeholder' },
    { id: 'osp_sky_yk3', kind: 'yokai', name: 'Page Flutter', position: [-24, 2, -16], color: '#fde047', yokaiId: 'yokai_page_flutter_placeholder' },
  ],
  hostileEncounters: [
    { enemyId: 'yokai_komasan_placeholder', position: [0, 7, -40], label: 'Arena Sentinel [E]' },
  ],
  randomEvents: [
    { id: 'ore_sky_updraft', position: [0, 3, 2], radius: 4, probability: 0.45, cooldownFlag: 'ore_sky_updraft_fired', effectOnTrigger: { type: 'setWorldFlag', flag: 'ore_sky_updraft_fired' }, label: 'Sudden Updraft' },
    { id: 'ore_sky_light', position: [0, 7, -38], radius: 4, probability: 0.4, cooldownFlag: 'ore_sky_light_fired', effectOnTrigger: { type: 'setWorldFlag', flag: 'ore_sky_light_fired' }, label: 'Sky Lightning' },
  ],
};

export const OUTDOOR_ZONES: OutdoorZone[] = [
  CENTRAL_CAMPUS,
  SHOPPING_STREET,
  SHRINE_PATH,
  FOREST_EDGE,
  COAST_PREVIEW,
  AIRPORT_DISTRICT,
  PORT_DISTRICT,
  MOUNTAIN_REGION,
  SEA_PLATFORM,
  SKY_PREVIEW,
];

export function getOutdoorZone(areaId: string): OutdoorZone | undefined {
  return OUTDOOR_ZONES.find((z) => z.entryAreaId === areaId);
}

export function getOutdoorExplorationPoints(areaId: string): OutdoorExplorationPoint[] {
  return getOutdoorZone(areaId)?.explorationPoints ?? [];
}
