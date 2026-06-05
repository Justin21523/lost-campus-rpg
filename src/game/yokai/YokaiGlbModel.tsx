import { useEffect, useMemo, useRef, useState } from 'react';
import { useGLTF, useAnimations } from '@react-three/drei';
import { SkeletonUtils } from 'three-stdlib';
import type { Group } from 'three';
import type { ModelAsset } from '../../data/yokaiModelAssets';
import { resolveModelAsset, useModelStudioStore, type ModelAssetOverride } from '../../stores/modelStudioStore';

export type ModelMotion = 'idle' | 'walk';

interface YokaiGlbModelProps {
  assetId: string;
  motion?: ModelMotion;
}

// Inner: asset is guaranteed present; GLTF hooks run unconditionally.
const GlbInner = ({ asset, motion, override }: { asset: ModelAsset; motion: ModelMotion; override: ModelAssetOverride | undefined }) => {
  const { scene, animations } = useGLTF(asset.path);
  // Clone so multiple instances of the same model each get their own skeleton.
  const cloned = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const ref = useRef<Group>(null);
  const { actions, names } = useAnimations(animations, ref);

  // Phase 44: default to RANDOM animations per instance for variety; the Model
  // Studio override (if the user pinned idle/walk) takes priority.
  const [randIdle] = useState(() => Math.floor(Math.random() * 1_000_003));
  const [randWalk] = useState(() => Math.floor(Math.random() * 1_000_003) + 7);
  const count = names.length;
  let clipIndex: number;
  if (motion === 'walk') {
    clipIndex = override?.walkClip !== undefined ? override.walkClip : (count ? randWalk % count : 0);
  } else {
    clipIndex = override?.idleClip !== undefined ? override.idleClip : (count ? randIdle % count : 0);
  }

  useEffect(() => {
    const name = names[clipIndex] ?? names[0];
    const action = name ? actions[name] : undefined;
    action?.reset().fadeIn(0.25).play();
    return () => { action?.fadeOut(0.25); };
  }, [actions, names, clipIndex]);

  return (
    <group ref={ref} position={[0, asset.yOffset, 0]} rotation={[0, asset.rotationY ?? 0, 0]} scale={asset.scale}>
      <primitive object={cloned} />
    </group>
  );
};

// Phase 42 — renders a real GLB yokai/player model with a looping animation.
// Reacts to Model Studio overrides so live tuning updates in-game immediately.
// Callers must wrap this in <Suspense> (it suspends while the GLB loads).
export const YokaiGlbModel = ({ assetId, motion = 'idle' }: YokaiGlbModelProps) => {
  const override = useModelStudioStore((s) => s.overrides[assetId]); // re-render on tuning changes
  const asset = resolveModelAsset(assetId);
  if (!asset) return null;
  return <GlbInner asset={asset} motion={motion} override={override} />;
};
