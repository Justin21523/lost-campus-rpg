import { useEffect, useMemo, useRef, useState } from 'react';
import { useGLTF, useAnimations } from '@react-three/drei';
import { SkeletonUtils } from 'three-stdlib';
import type { Group } from 'three';
import type { ModelAsset } from '../../data/spiritModelAssets';
import { resolveModelAsset, useModelStudioStore } from '../../stores/modelStudioStore';

interface SpiritGlbModelProps {
  assetId: string;
  motion?: string;   // named animation (e.g. 'idle', 'walk', 'attack'); falls back to random
}

// Inner: asset is guaranteed present; GLTF hooks run unconditionally.
const GlbInner = ({ asset, motion }: { asset: ModelAsset; motion: string }) => {
  const { scene, animations } = useGLTF(asset.path);
  // Clone so multiple instances of the same model each get their own skeleton.
  const cloned = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const ref = useRef<Group>(null);
  const { actions, names } = useAnimations(animations, ref);

  // Phase 46/C: resolve the clip to play. Priority: an exact track name (the Edit-Mode
  // animation picker stores the model's real clip name) → the asset's clip map → a random
  // clip per instance (variety) so unset spirit aren't all identical.
  const [randSeed] = useState(() => Math.floor(Math.random() * 1_000_003));
  const count = names.length;
  const byName = names.indexOf(motion);
  const assigned = asset.clips[motion];
  const clipIndex = byName >= 0 ? byName : assigned !== undefined ? assigned : (count ? randSeed % count : 0);

  useEffect(() => {
    const name = names[clipIndex] ?? names[0];
    const action = name ? actions[name] : undefined;
    action?.reset().fadeIn(0.25).play();
    return () => { action?.fadeOut(0.25); };
  }, [actions, names, clipIndex]);

  return (
    <group ref={ref} position={asset.position} rotation={asset.rotation} scale={asset.scale}>
      <primitive object={cloned} />
    </group>
  );
};

// Phase 42/46 — renders a real GLB spirit/player model with a named animation.
// Reacts to Model Studio overrides so live tuning updates in-game immediately.
// Callers must wrap this in <Suspense> (it suspends while the GLB loads).
export const SpiritGlbModel = ({ assetId, motion = 'idle' }: SpiritGlbModelProps) => {
  useModelStudioStore((s) => s.overrides[assetId]); // re-render on tuning changes
  const asset = resolveModelAsset(assetId);
  if (!asset) return null;
  return <GlbInner asset={asset} motion={motion} />;
};
