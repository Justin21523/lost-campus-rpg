// Phase 42/46 — registry of real GLB model assets (served from public/models/).
// Animation clips are generically named (NlaTrack.*), so each named animation maps
// to a clip INDEX. The Model Studio (F9) lets a dev fully tune transform + clip map.

export type Vec3 = [number, number, number];

export interface ModelAsset {
  id: string;
  path: string;                      // URL under public/ (filenames keep their original '+')
  scale: number;
  position: Vec3;
  rotation: Vec3;                    // radians (x, y, z)
  clips: Record<string, number>;     // animation name -> clip index (e.g. { idle: 0, walk: 1 })
}

const M = '/models/';
const defaultClips = (): Record<string, number> => ({ idle: 0, walk: 1 });

const asset = (id: string, file: string, position: Vec3 = [0, 0, 0]): ModelAsset => ({
  id,
  path: `${M}${file}`,
  scale: 1,
  position,
  rotation: [0, 0, 0],
  clips: defaultClips(),
});

export const MODEL_ASSETS: Record<string, ModelAsset> = {
  cat_warrior_purple: asset('cat_warrior_purple', 'black+purple+cat+warrior+3d+model.glb', [0, -1, 0]),
  cat_warrior: asset('cat_warrior', 'stylized+cat+warrior+3d+model.glb'),
  cat_fantasy: asset('cat_fantasy', 'fantasy+cat+alike+3d+model.glb'),
  fire_lion: asset('fire_lion', 'red+fire+lion+3d+model.glb'),
  lion_captain: asset('lion_captain', 'red+lion+captain+3d+model.glb'),
  detective_bear: asset('detective_bear', 'purple+detective+bear+3d+model.glb'),
  armored_knight: asset('armored_knight', 'fantasy+armored+knight+3d+model.glb'),
  demon_pirate: asset('demon_pirate', 'red+demon+pirate+3d+model.glb'),
  demon_human: asset('demon_human', 'fantasy+demon+human+character+3d+model.glb'),
  robot: asset('robot', 'stylized+robot+3d+model.glb'),
  sakura_man: asset('sakura_man', 'sakura+man+3d+model.glb'),
  martial_boy: asset('martial_boy', 'martial+art+boy+character+3d+model.glb'),
  muscle_man: asset('muscle_man', 'muscle+exercise+man+character+3d+model.glb'),
  sunglasses_boy: asset('sunglasses_boy', 'orange+sunglassess+boy+3d+model.glb'),
};

// The default player avatar is itself a yokai (user's choice).
export const PLAYER_MODEL_ASSET_ID = 'cat_warrior_purple';

export function getModelAsset(id: string | undefined): ModelAsset | undefined {
  return id ? MODEL_ASSETS[id] : undefined;
}
