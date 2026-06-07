import { Suspense } from 'react';
import { useGLTF } from '@react-three/drei';
import { YokaiGlbModel } from '../yokai/YokaiGlbModel';
import { MODEL_ASSETS, PLAYER_MODEL_ASSET_ID } from '../../data/yokaiModelAssets';
import { usePlayerYokaiStore } from '../../stores/playerYokaiStore';

// Preload the player's GLB so the avatar appears as soon as possible.
useGLTF.preload(MODEL_ASSETS[PLAYER_MODEL_ASSET_ID].path);

// Stub shown while the GLB streams in (and if it ever fails to load).
const CapsuleFallback = () => (
  <mesh castShadow>
    <capsuleGeometry args={[0.5, 1, 4, 8]} />
    <meshStandardMaterial color="#3b82f6" />
  </mesh>
);

// Phase 42 — the player IS a yokai (default: Black-Purple Cat Warrior), animated idle/walk.
// Phase 106 — the player can "become" any yokai via the Yokai Picker; that model overrides the
// default. `key` forces a clean remount when the chosen model changes.
export const PlayerModel = ({ moving }: { moving: boolean }) => {
  const chosen = usePlayerYokaiStore((s) => s.modelAssetId);
  const assetId = chosen && MODEL_ASSETS[chosen] ? chosen : PLAYER_MODEL_ASSET_ID;
  return (
    <Suspense fallback={<CapsuleFallback />}>
      <YokaiGlbModel key={assetId} assetId={assetId} motion={moving ? 'walk' : 'idle'} />
    </Suspense>
  );
};
