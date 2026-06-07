import { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { resolveYokaiVisual } from './YokaiModelResolver';
import type { YokaiVisualPurpose, YokaiVisualTags } from './YokaiModelResolver';
import { YokaiStubModel } from './YokaiStubModel';
import { YokaiGlbModel } from './YokaiGlbModel';
import { YokaiLabel } from './YokaiLabel';
import { YokaiDebugInfo } from './YokaiDebugInfo';

interface YokaiRendererProps {
  yokaiId?: string;
  position?: [number, number, number];
  purpose: YokaiVisualPurpose;
  tags?: YokaiVisualTags;
  colorOverride?: string;
  labelOverride?: string;
  scaleOverride?: number;
  ignoreContextScale?: boolean; // render at configured size (skip boss/companion size multipliers)
  showLabel?: boolean;
  floating?: boolean; // gentle bob (default true for field/companion)
  motion?: string;    // named animation clip ('idle','walk','attack'…); falls back per asset
}

// Phase 33 — single entry point for rendering a yokai as a stub (visual only).
// Physics/sensors are added by callers (e.g. YokaiPlaceholder wraps this).
export const YokaiRenderer = ({
  yokaiId,
  position,
  purpose,
  tags,
  colorOverride,
  labelOverride,
  scaleOverride,
  ignoreContextScale,
  showLabel = true,
  floating,
  motion = 'idle',
}: YokaiRendererProps) => {
  const groupRef = useRef<Group>(null);
  const visual = useMemo(
    () => resolveYokaiVisual({ yokaiId, purpose, tags, colorOverride, labelOverride, scaleOverride, ignoreContextScale }),
    [yokaiId, purpose, tags, colorOverride, labelOverride, scaleOverride, ignoreContextScale],
  );

  const doBob = floating ?? (purpose === 'field' || purpose === 'companion');
  const baseY = position?.[1] ?? 0;

  useFrame(({ clock }) => {
    if (doBob && groupRef.current) {
      groupRef.current.position.y = baseY + Math.sin(clock.elapsedTime * 1.6) * 0.06;
    }
  });

  // Phase 42: render the real GLB when the model is marked ready; otherwise stub.
  const useGlb = visual.modelStatus === 'ready' && !!visual.modelAssetId;

  return (
    <group ref={groupRef} position={position}>
      {useGlb ? (
        <Suspense fallback={<YokaiStubModel visual={visual} />}>
          <YokaiGlbModel assetId={visual.modelAssetId!} motion={motion} />
        </Suspense>
      ) : (
        <YokaiStubModel visual={visual} />
      )}
      {showLabel && <YokaiLabel visual={visual} discovered={tags?.isDiscovered} isBoss={visual.marker === 'boss'} />}
      <YokaiDebugInfo visual={visual} purpose={purpose} />
    </group>
  );
};
