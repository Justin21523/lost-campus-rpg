// Phase 42 — registry of real GLB model assets (served from public/models/).
// Animation clips in these GLBs are generically named (NlaTrack.*), so motions
// are selected by INDEX. Defaults are best-guesses to be tuned on-screen.

export interface ModelAsset {
  id: string;
  path: string;        // URL under public/ (filenames keep their original '+')
  scale: number;
  yOffset: number;
  rotationY?: number;
  idleClip: number;    // animation index used while idle
  walkClip: number;    // animation index used while moving
  actionClip?: number; // optional attack/cast index (future use)
}

const M = '/models/';

export const MODEL_ASSETS: Record<string, ModelAsset> = {
  cat_warrior_purple: { id: 'cat_warrior_purple', path: `${M}black+purple+cat+warrior+3d+model.glb`, scale: 1, yOffset: 0, idleClip: 0, walkClip: 1 },
  cat_warrior:        { id: 'cat_warrior',        path: `${M}stylized+cat+warrior+3d+model.glb`,     scale: 1, yOffset: 0, idleClip: 0, walkClip: 1 },
  cat_fantasy:        { id: 'cat_fantasy',        path: `${M}fantasy+cat+alike+3d+model.glb`,        scale: 1, yOffset: 0, idleClip: 0, walkClip: 1 },
  fire_lion:          { id: 'fire_lion',          path: `${M}red+fire+lion+3d+model.glb`,            scale: 1, yOffset: 0, idleClip: 0, walkClip: 1 },
  lion_captain:       { id: 'lion_captain',       path: `${M}red+lion+captain+3d+model.glb`,         scale: 1, yOffset: 0, idleClip: 0, walkClip: 1 },
  detective_bear:     { id: 'detective_bear',     path: `${M}purple+detective+bear+3d+model.glb`,    scale: 1, yOffset: 0, idleClip: 0, walkClip: 1 },
  armored_knight:     { id: 'armored_knight',     path: `${M}fantasy+armored+knight+3d+model.glb`,   scale: 1, yOffset: 0, idleClip: 0, walkClip: 1 },
  demon_pirate:       { id: 'demon_pirate',       path: `${M}red+demon+pirate+3d+model.glb`,         scale: 1, yOffset: 0, idleClip: 0, walkClip: 1 },
  demon_human:        { id: 'demon_human',        path: `${M}fantasy+demon+human+character+3d+model.glb`, scale: 1, yOffset: 0, idleClip: 0, walkClip: 1 },
  robot:              { id: 'robot',              path: `${M}stylized+robot+3d+model.glb`,           scale: 1, yOffset: 0, idleClip: 0, walkClip: 1 },
  sakura_man:         { id: 'sakura_man',         path: `${M}sakura+man+3d+model.glb`,               scale: 1, yOffset: 0, idleClip: 0, walkClip: 1 },
  martial_boy:        { id: 'martial_boy',        path: `${M}martial+art+boy+character+3d+model.glb`, scale: 1, yOffset: 0, idleClip: 0, walkClip: 1 },
  muscle_man:         { id: 'muscle_man',         path: `${M}muscle+exercise+man+character+3d+model.glb`, scale: 1, yOffset: 0, idleClip: 0, walkClip: 1 },
  sunglasses_boy:     { id: 'sunglasses_boy',     path: `${M}orange+sunglassess+boy+3d+model.glb`,   scale: 1, yOffset: 0, idleClip: 0, walkClip: 1 },
};

// The default player avatar is itself a yokai (user's choice).
export const PLAYER_MODEL_ASSET_ID = 'cat_warrior_purple';

export function getModelAsset(id: string | undefined): ModelAsset | undefined {
  return id ? MODEL_ASSETS[id] : undefined;
}
