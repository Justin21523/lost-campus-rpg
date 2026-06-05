import { Suspense } from 'react';
import { useGLTF } from '@react-three/drei';
import { YokaiGlbModel } from '../yokai/YokaiGlbModel';
import { MODEL_ASSETS, PLAYER_MODEL_ASSET_ID } from '../../data/yokaiModelAssets';

// Preload the player's GLB so the avatar appears as soon as possible.
useGLTF.preload(MODEL_ASSETS[PLAYER_MODEL_ASSET_ID].path);

// Stub shown while the GLB streams in (and if it ever fails to load).
const CapsuleFallback = () => (
  <mesh castShadow>
    <capsuleGeometry args={[0.5, 1, 4, 8]} />
    <meshStandardMaterial color="#3b82f6" />
  </mesh>
);

// Phase 42 — the player IS a yokai (Black-Purple Cat Warrior), animated idle/walk.
export const PlayerModel = ({ moving }: { moving: boolean }) => (
  <Suspense fallback={<CapsuleFallback />}>
    <YokaiGlbModel assetId={PLAYER_MODEL_ASSET_ID} motion={moving ? 'walk' : 'idle'} />
  </Suspense>
);
