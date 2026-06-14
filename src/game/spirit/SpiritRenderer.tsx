import { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { resolveSpiritVisual } from './SpiritModelResolver';
import type { SpiritVisualPurpose, SpiritVisualTags } from './SpiritModelResolver';
import { SpiritStubModel } from './SpiritStubModel';
import { SpiritGlbModel } from './SpiritGlbModel';
import { SpiritLabel } from './SpiritLabel';
import { SpiritDebugInfo } from './SpiritDebugInfo';

interface SpiritRendererProps {
  spiritId?: string;
  position?: [number, number, number];
  purpose: SpiritVisualPurpose;
  tags?: SpiritVisualTags;
  colorOverride?: string;
  labelOverride?: string;
  scaleOverride?: number;
  ignoreContextScale?: boolean; // render at configured size (skip boss/companion size multipliers)
  showLabel?: boolean;
  floating?: boolean; // gentle bob (default true for field/companion)
  motion?: string;    // named animation clip ('idle','walk','attack'…); falls back per asset
}

// Phase 33 — single entry point for rendering a spirit as a stub (visual only).
// Physics/sensors are added by callers (e.g. SpiritPlaceholder wraps this).
export const SpiritRenderer = ({
  spiritId,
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
}: SpiritRendererProps) => {
  const groupRef = useRef<Group>(null);
  const visual = useMemo(
    () => resolveSpiritVisual({ spiritId, purpose, tags, colorOverride, labelOverride, scaleOverride, ignoreContextScale }),
    [spiritId, purpose, tags, colorOverride, labelOverride, scaleOverride, ignoreContextScale],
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
        <Suspense fallback={<SpiritStubModel visual={visual} />}>
          <SpiritGlbModel assetId={visual.modelAssetId!} motion={motion} />
        </Suspense>
      ) : (
        <SpiritStubModel visual={visual} />
      )}
      {showLabel && <SpiritLabel visual={visual} discovered={tags?.isDiscovered} isBoss={visual.marker === 'boss'} />}
      <SpiritDebugInfo visual={visual} purpose={purpose} />
    </group>
  );
};
