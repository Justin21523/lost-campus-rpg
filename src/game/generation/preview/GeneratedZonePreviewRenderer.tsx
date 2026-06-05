import { Text } from '@react-three/drei';
import type { GeneratedZoneDraft } from '../../../types/generatedWorld';
import type { ZoneBasedDraft } from '../../../types/generatedDraft';
import { useWorldPreviewStore } from '../../../stores/worldPreviewStore';
import { useGeneratedRenderMode } from './renderContext';
import { zoneCenter } from './previewHelpers';
import { effectiveZoneBounds } from '../runtime/zoneGeometry';

// Phase 51 — renders a single generated zone as a translucent ground plate with
// an optional wireframe boundary (zoneBounds overlay) and a floating name label.
// Uses content-aware bounds so the footprint sits under the zone's content even
// when the LLM's declared bounds are disconnected from it.
export const GeneratedZonePreviewRenderer = ({
  zone,
  draft,
}: {
  zone: GeneratedZoneDraft;
  draft: ZoneBasedDraft;
}) => {
  const { runtime } = useGeneratedRenderMode();
  const overlayBounds = useWorldPreviewStore((s) => s.overlays.zoneBounds);
  const showBounds = runtime ? false : overlayBounds;
  const { minX, maxX, minZ, maxZ } = effectiveZoneBounds(draft, zone);
  const width = Math.max(1, maxX - minX);
  const depth = Math.max(1, maxZ - minZ);
  const [cx, , cz] = zoneCenter(draft, zone);

  return (
    <group position={[cx, 0, cz]}>
      {/* Translucent zone footprint */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#1e293b" transparent opacity={0.35} />
      </mesh>

      {/* Wireframe boundary box */}
      {showBounds && (
        <mesh position={[0, 1, 0]}>
          <boxGeometry args={[width, 2, depth]} />
          <meshBasicMaterial color="#38bdf8" wireframe />
        </mesh>
      )}

      <Text
        position={[0, 4, 0]}
        fontSize={1}
        color="#7dd3fc"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.03}
        outlineColor="#000000"
      >
        {`▣ ${zone.name}`}
      </Text>
    </group>
  );
};
