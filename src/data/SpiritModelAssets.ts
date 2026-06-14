// Phase 42/46/85 — registry of ALL real GLB model assets (served from public/models/).
// Spirit/character models carry animation clips (name -> clip INDEX); static scene
// models (decor / props / buildings / ground / kit / scenes / markers) carry no
// clips. Every asset has a `category` so the Model Studio (F9) can group them and a
// dev can tune transform/scale per model and save it (localStorage override).

export type Vec3 = [number, number, number];

export type ModelCategory =
  | 'spirit'
  | 'decor'
  | 'props'
  | 'buildings'
  | 'ground'
  | 'kit'
  | 'scenes'
  | 'markers';

export const MODEL_CATEGORY_ORDER: ModelCategory[] = [
  'spirit', 'decor', 'props', 'buildings', 'ground', 'kit', 'scenes', 'markers',
];

export interface ModelAsset {
  id: string;
  path: string;                      // URL under public/ (filenames keep their original spaces/'+')
  scale: number;
  position: Vec3;
  rotation: Vec3;                    // radians (x, y, z)
  clips: Record<string, number>;     // animation name -> clip index (empty for static scene models)
  category: ModelCategory;
}

const SPIRIT_BASE = '/models/spirits/';
const defaultClips = (): Record<string, number> => ({ idle: 0, walk: 1 });

// Animated spirit/character asset.
const asset = (id: string, file: string, position: Vec3 = [0, 0, 0]): ModelAsset => ({
  id, path: `${SPIRIT_BASE}${file}`, scale: 1, position, rotation: [0, 0, 0], clips: defaultClips(), category: 'spirit',
});

// Static scene asset (no animation clips). Default scale 0.2 — the raw GLBs import
// far too large for our world, so every non-spirit scene model is shrunk to 0.2×
// here (spirit/characters via asset() stay 1×). Fine-tune any one in Model Studio (F9).
const sa = (folder: string, category: ModelCategory, id: string, file: string, scale = 0.2): ModelAsset => ({
  id, path: `/models/${folder}/${file}`, scale, position: [0, 0, 0], rotation: [0, 0, 0], clips: {}, category,
});

const SPIRIT_ASSETS: ModelAsset[] = [
  asset('cat_warrior_purple', 'black+purple+cat+warrior+3d+model.glb', [0, -1, 0]),
  asset('cat_warrior', 'stylized+cat+warrior+3d+model.glb'),
  asset('cat_fantasy', 'fantasy+cat+alike+3d+model.glb'),
  asset('fire_lion', 'red+fire+lion+3d+model.glb'),
  asset('lion_captain', 'red+lion+captain+3d+model.glb'),
  asset('detective_bear', 'purple+detective+bear+3d+model.glb'),
  asset('armored_knight', 'fantasy+armored+knight+3d+model.glb'),
  asset('demon_pirate', 'red+demon+pirate+3d+model.glb'),
  asset('demon_human', 'fantasy+demon+human+character+3d+model.glb'),
  asset('robot', 'stylized+robot+3d+model.glb'),
  asset('sakura_man', 'sakura+man+3d+model.glb'),
  asset('martial_boy', 'martial+art+boy+character+3d+model.glb'),
  asset('muscle_man', 'muscle+exercise+man+character+3d+model.glb'),
  asset('sunglasses_boy', 'orange+sunglassess+boy+3d+model.glb'),
  // Phase 85 — newly added character models.
  asset('ancient_cat', 'armored+ancient+cat+3d+model.glb'),
  asset('brave_cat', 'brave+cat+warrior+3d+model.glb'),
  asset('red_cat', 'stylized+red+cat+warrior+3d+model.glb'),
  asset('freeze_cat', 'cold+freeze+cat+3d+model.glb'),
  asset('ghost', 'cold+japanese+ghost+3d+model.glb'),
  asset('water_snake', 'giant+water+snake+3d+model.glb'),
  asset('star_warrior', 'golden+star+warrior+3d+model.glb'),
  asset('orange_lion', 'hip+hop+orange+lion+3d+model.glb'),
  asset('white_lion', 'hip+hop+white+lion+3d+model.glb'),
  asset('god_lion', 'yello+god+lion+3d+model.glb'),
  asset('ninja', 'japanese+ninja+3d+model.glb'),
  asset('fast_runner', 'super+fast+runner+3d+model.glb'),
  asset('soccer_boy', 'advanced+soccer+boy+3d+model.glb'),
  asset('martial_boy_yellow', 'yello+martial+art+boy+3d+model.glb'),
  asset('messenger_spirit', 'friendly+messenger+spirit+3d+model.glb'),
  asset('scholarly_owl', 'scholarly+owl+3d+model.glb'),
];

const SCENE_ASSETS: ModelAsset[] = [
  // ── decor/ ──────────────────────────────────────────────────────────────
  sa('decor', 'decor', 'decor_tree', 'stylized tree 3d model.glb'),
  sa('decor', 'decor', 'decor_bush', 'round leafy bush 3d model.glb'),
  sa('decor', 'decor', 'decor_rock', 'rock boulder 3d model.glb'),
  sa('decor', 'decor', 'decor_stump', 'tree stump 3d model.glb'),
  sa('decor', 'decor', 'decor_torii', 'torii gate 3d model.glb'),
  sa('decor', 'decor', 'decor_lantern', 'japanese lantern 3d model.glb'),
  sa('decor', 'decor', 'decor_fence', 'fence 3d model.glb'),
  sa('decor', 'decor', 'decor_signpost', 'colorful wooden signpost 3d model.glb'),
  sa('decor', 'decor', 'decor_house', 'stylized house 3d model.glb'),
  sa('decor', 'decor', 'decor_shopfront', 'cartoon shop storefront 3d model.glb'),
  sa('decor', 'decor', 'decor_boat', 'fishing boat 3d model.glb'),
  sa('decor', 'decor', 'decor_dock', 'wooden dock 3d model.glb'),
  sa('decor', 'decor', 'decor_footbridge', 'wooden footbridge 3d model.glb'),
  sa('decor', 'decor', 'decor_mountain', 'stylized mountain 3d model.glb'),
  sa('decor', 'decor', 'decor_grass', 'stylized grass tufts 3d model.glb'),
  sa('decor', 'decor', 'decor_flower', 'glowing flower 3d model.glb'),
  sa('decor', 'decor', 'decor_sand', 'round sand patch 3d model.glb'),
  sa('decor', 'decor', 'decor_ceiling_light', 'ceiling light panel 3d model.glb'),
  sa('decor', 'decor', 'decor_highway_sign', 'highway sign 3d model.glb'),
  sa('decor', 'decor', 'decor_guardrail', 'highway guardrail 3d model.glb'),
  sa('decor', 'decor', 'decor_road', 'asphalt road 3d model.glb'),
  sa('decor', 'decor', 'decor_crops', 'stylized crop rows 3d model.glb'),
  sa('decor', 'decor', 'decor_torus', 'inflatable torus 3d model.glb'),

  // ── props/ ──────────────────────────────────────────────────────────────
  sa('props', 'props', 'prop_desk', 'stylized desk 3d model.glb'),
  sa('props', 'props', 'prop_chair', 'wooden school chair 3d model.glb'),
  sa('props', 'props', 'prop_table', 'wooden table 3d model.glb'),
  sa('props', 'props', 'prop_bench', 'wooden bench 3d model.glb'),
  sa('props', 'props', 'prop_bookshelf', 'wooden bookshelf 3d model.glb'),
  sa('props', 'props', 'prop_cabinet', 'wooden cabinet 3d model.glb'),
  sa('props', 'props', 'prop_crate', 'wooden crate 3d model.glb'),
  sa('props', 'props', 'prop_locker', 'school locker 3d model.glb'),
  sa('props', 'props', 'prop_sofa', 'stylized sofa 3d model.glb'),
  sa('props', 'props', 'prop_lamp', 'stylized lamp 3d model.glb'),
  sa('props', 'props', 'prop_plant', 'potted plant 3d model.glb'),
  sa('props', 'props', 'prop_vending', 'vending machine 3d model.glb'),
  sa('props', 'props', 'prop_notice_board', 'cork notice board 3d model.glb'),
  sa('props', 'props', 'prop_chalkboard', 'chalkboard wooden frame 3d model.glb'),
  sa('props', 'props', 'prop_cafeteria_table', 'cafeteria table 3d model.glb'),
  sa('props', 'props', 'prop_shelving', 'colorful shelving unit 3d model.glb'),
  sa('props', 'props', 'prop_signpost', 'standing signpost 3d model.glb'),
  sa('props', 'props', 'prop_doorway', 'stylized doorway 3d model.glb'),
  sa('props', 'props', 'prop_rug', 'stylized rug 3d model.glb'),
  sa('props', 'props', 'prop_window', 'wall window 3d model.glb'),
  sa('props', 'props', 'prop_safety_railing', 'safety railing 3d model.glb'),
  sa('props', 'props', 'prop_handrail', 'colorful handrail 3d model.glb'),
  sa('props', 'props', 'prop_ring_stack', 'colorful ring stack 3d model.glb'),
  sa('props', 'props', 'prop_tissue_box', 'tissue box 3d model.glb'),
  sa('props', 'props', 'prop_airport_kiosk', 'airport check-in kiosk 3d model.glb'),
  sa('props', 'props', 'prop_boxes', 'stacked cardboard boxes 3d model.glb'),
  sa('props', 'props', 'prop_container', 'shipping container 3d model.glb'),

  // ── buildings/ ──────────────────────────────────────────────────────────
  sa('buildings', 'buildings', 'bldg_beach_hut', 'beach hut 3d model.glb'),
  sa('buildings', 'buildings', 'bldg_convenience', 'convenience store 3d model.glb'),
  sa('buildings', 'buildings', 'bldg_generic', 'generic building block 3d model.glb'),
  sa('buildings', 'buildings', 'bldg_lighthouse', 'lighthouse 3d model.glb'),
  sa('buildings', 'buildings', 'bldg_airport', 'modern airport terminal 3d model.glb'),
  sa('buildings', 'buildings', 'bldg_office', 'modern office building 3d model.glb'),
  sa('buildings', 'buildings', 'bldg_house', 'stylized cartoon house 3d model.glb'),
  sa('buildings', 'buildings', 'bldg_interior', 'stylized interior 3d model.glb'),
  sa('buildings', 'buildings', 'bldg_interior_room', 'stylized interior room 3d model.glb'),
  sa('buildings', 'buildings', 'bldg_island_mountain', 'stylized island mountain 3d model.glb'),
  sa('buildings', 'buildings', 'bldg_pool', 'swimming pool 3d model.glb'),
  sa('buildings', 'buildings', 'bldg_thatched_hut', 'thatched hut 3d model.glb'),
  sa('buildings', 'buildings', 'bldg_watchtower', 'watchtower 3d model.glb'),

  // ── ground/ ─────────────────────────────────────────────────────────────
  // Ground tiles are EXEMPT from the 0.2× shrink: they must stay large enough to
  // tile the floor (TiledGroundLayer repeats them at GROUND_TILING.tileSize spacing).
  // Fine-tune these per-tile scales in Model Studio until neighbours meet seamlessly.
  sa('ground', 'ground', 'ground_grass', 'stylized grass tile 3d model.glb', 1),
  sa('ground', 'ground', 'ground_cobblestone', 'cobblestone tile 3d model.glb', 1),
  sa('ground', 'ground', 'ground_sand', 'seamless sand tile 3d model.glb', 1),
  sa('ground', 'ground', 'ground_shoreline', 'beach shoreline tile 3d model.glb', 1),
  sa('ground', 'ground', 'ground_block_tiles', 'colorful block tiles 3d model.glb', 1),
  sa('ground', 'ground', 'ground_tile_texture', 'colorful tile texture 3d model.glb', 1),

  // ── kit/ ────────────────────────────────────────────────────────────────
  sa('kit', 'kit', 'kit_doorway', 'cartoon doorway 3d model.glb'),
  sa('kit', 'kit', 'kit_railing', 'colorful railing 3d model.glb'),
  sa('kit', 'kit', 'kit_square_tiles', 'colorful square tiles 3d model.glb'),
  sa('kit', 'kit', 'kit_ceiling_panel', 'decorative ceiling panel 3d model.glb'),
  sa('kit', 'kit', 'kit_staircase', 'staircase 3d model.glb'),

  // ── scenes/ (large set-pieces / backdrops) ──────────────────────────────
  sa('scenes', 'scenes', 'scene_ancient_forest', 'ancient tree forest 3d model.glb'),
  sa('scenes', 'scenes', 'scene_bridge_sign', 'bridge and sign 3d model.glb'),
  sa('scenes', 'scenes', 'scene_city_street', 'city street 3d model.glb'),
  sa('scenes', 'scenes', 'scene_city_street_lamp', 'city street lamp 3d model.glb'),
  sa('scenes', 'scenes', 'scene_classroom', 'classroom interior 3d model.glb'),
  sa('scenes', 'scenes', 'scene_dinosaur', 'dinosaur skeleton 3d model.glb'),
  sa('scenes', 'scenes', 'scene_fantasy_forest', 'fantasy forest tree scene 3d model.glb'),
  sa('scenes', 'scenes', 'scene_mine_intersection', 'fantasy mine intersection model.glb'),
  sa('scenes', 'scenes', 'scene_forest_landscape', 'forest landscape 3d model.glb'),
  sa('scenes', 'scenes', 'scene_forest_path', 'forest path 3d model.glb'),
  sa('scenes', 'scenes', 'scene_forest_pond1', 'forest pond1 3d model.glb'),
  sa('scenes', 'scenes', 'scene_forest_pond_a', 'forest pond 3d model (1).glb'),
  sa('scenes', 'scenes', 'scene_forest_pond_b', 'forest pond 3d model.glb'),
  sa('scenes', 'scenes', 'scene_forest_shrine2', 'forest shrine2 3d model.glb'),
  sa('scenes', 'scenes', 'scene_forest_shrine', 'forest shrine 3d model.glb'),
  sa('scenes', 'scenes', 'scene_forest_trail', 'forest trail 3d model.glb'),
  sa('scenes', 'scenes', 'scene_gacha', 'gacha capsule machine 3d model.glb'),
  sa('scenes', 'scenes', 'scene_main_school', 'main school building 3d model.glb'),
  sa('scenes', 'scenes', 'scene_mine_tunnel', 'mine tunnel 3d model.glb'),
  sa('scenes', 'scenes', 'scene_museum', 'museum exhibit 3d model.glb'),
  sa('scenes', 'scenes', 'scene_narrow_street', 'narrow street scene 3d model.glb'),
  sa('scenes', 'scenes', 'scene_rooftop_hvac', 'rooftop hvac units 3d model.glb'),
  sa('scenes', 'scenes', 'scene_school_building', 'school building 3d model.glb'),
  sa('scenes', 'scenes', 'scene_school_outside', 'school building outside 3d model.glb'),
  sa('scenes', 'scenes', 'scene_school_hallway', 'school hallway 3d model.glb'),
  sa('scenes', 'scenes', 'scene_shrine', 'shrine 3d model.glb'),
  sa('scenes', 'scenes', 'scene_street', 'street scene 3d model.glb'),
  sa('scenes', 'scenes', 'scene_forest_bridge', 'stylized forest bridge 3d model.glb'),
  sa('scenes', 'scenes', 'scene_stylized_street', 'stylized street scene 3d model.glb'),
  sa('scenes', 'scenes', 'scene_torii_gate', 'torii shrine gate 3d model.glb'),
  sa('scenes', 'scenes', 'scene_train_station', 'train station entrance 3d model.glb'),
  sa('scenes', 'scenes', 'scene_underground_mine', 'underground mine 3d model.glb'),
  sa('scenes', 'scenes', 'scene_mine_cart', 'underground mine cart 3d model.glb'),
  sa('scenes', 'scenes', 'scene_underground_tunnel', 'underground mine tunnel 3d model.glb'),
  sa('scenes', 'scenes', 'scene_urban_shop', 'urban shop scene 3d model.glb'),
  sa('scenes', 'scenes', 'scene_urban_street', 'urban street scene 3d model.glb'),

  // ── others/ → interaction markers + a couple of street scenes ───────────
  sa('others', 'markers', 'marker_encounter', 'flaming sigil 3d model.glb'),
  sa('others', 'markers', 'marker_boss', 'crystal boss 3d model.glb'),
  sa('others', 'markers', 'marker_exploration', 'golden discovery totem 3d model.glb'),
  sa('others', 'markers', 'marker_gate', 'torii portal 3d model.glb'),
  sa('others', 'scenes', 'scene_japanese_street', 'japanese street 3d model.glb'),
];

// ── Auto-discovery (folder-based) ───────────────────────────────────────────
// Every GLB/glTF under public/models/** is picked up automatically (Vite globs the KEYS — public assets
// can't be JS-imported — and we derive the served /models/... URL). The curated entries above WIN (they
// keep their semantic id + tuned scale/position/clips); any file NOT already curated is appended with an
// id = its path under models/ (always contains '/', so it never collides with a curated semantic id),
// category = its top-level folder, and sensible defaults (characters in spirits/ get idle+walk clips at 1×,
// everything else is a static scene model at 0.2×). Drop a new model into any subfolder → it just appears.
const FOLDER_CATEGORY: Record<string, ModelCategory> = {
  spirits: 'spirit', decor: 'decor', props: 'props', buildings: 'buildings',
  ground: 'ground', kit: 'kit', scenes: 'scenes', others: 'markers',
};
const DISCOVERED_KEYS = Object.keys(import.meta.glob('/public/models/**/*.{glb,gltf}'));

function autoAsset(absKey: string): ModelAsset {
  const rel = absKey.replace('/public/models/', '');     // e.g. 'spirits/new+model.glb'
  const folder = rel.includes('/') ? rel.split('/')[0] : 'scenes';
  const category = FOLDER_CATEGORY[folder] ?? 'scenes';
  const isSpirit = category === 'spirit';
  return {
    id: rel.replace(/\.[^.]+$/, ''),                     // 'spirits/new+model' — stable, never collides
    path: absKey.replace(/^\/public/, ''),               // '/models/spirits/new+model.glb'
    scale: isSpirit ? 1 : 0.2, position: [0, 0, 0], rotation: [0, 0, 0],
    clips: isSpirit ? defaultClips() : {}, category,
  };
}

const CURATED = [...SPIRIT_ASSETS, ...SCENE_ASSETS];
const CURATED_PATHS = new Set(CURATED.map((a) => a.path));
const AUTO_ASSETS: ModelAsset[] = DISCOVERED_KEYS
  .filter((k) => !CURATED_PATHS.has(k.replace(/^\/public/, '')))
  .map(autoAsset);

export const MODEL_ASSETS: Record<string, ModelAsset> = Object.fromEntries(
  [...CURATED, ...AUTO_ASSETS].map((a) => [a.id, a]),
);

// The default player avatar is itself a spirit (user's choice).
export const PLAYER_MODEL_ASSET_ID = 'cat_warrior_purple';

export function getModelAsset(id: string | undefined): ModelAsset | undefined {
  return id ? MODEL_ASSETS[id] : undefined;
}

// Phase 102 — animation clip/track options for a model. Returns the model's declared clips
// FIRST (its real tracks), then a broad set of common GLB clip names so the editor always offers
// many actions to try; SpiritGlbModel resolves a name to the matching GLB track (or falls back).
const COMMON_ANIMATIONS = [
  'idle', 'idle2', 'walk', 'run', 'sprint', 'jump', 'attack', 'attack2', 'attack3', 'cast', 'shoot',
  'block', 'dodge', 'roll', 'hit', 'hurt', 'stun', 'die', 'death', 'spawn', 'cheer', 'dance', 'wave',
  'taunt', 'victory', 'defeat', 'sit', 'sleep', 'eat', 'interact', 'talk', 'fly', 'swim', 'crouch',
];
export function modelAnimationNames(assetId: string | undefined): string[] {
  const a = getModelAsset(assetId);
  const declared = a ? Object.keys(a.clips) : [];
  return Array.from(new Set([...declared, ...COMMON_ANIMATIONS]));
}
