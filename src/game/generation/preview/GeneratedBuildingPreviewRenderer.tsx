import { Text } from '@react-three/drei';
import type { GeneratedBuildingDraft } from '../../../types/generatedWorld';
import { useWorldPreviewStore } from '../../../stores/worldPreviewStore';
import { useGeneratedRenderMode } from './renderContext';
import { buildingColor } from './previewHelpers';

// Phase 51 — placeholder box for a generated building, sized from `size` and
// coloured by `buildingType`, with a floating label and optional bounds wireframe.
export const GeneratedBuildingPreviewRenderer = ({
  building,
}: {
  building: GeneratedBuildingDraft;
}) => {
  const { runtime } = useGeneratedRenderMode();
  const overlayBounds = useWorldPreviewStore((s) => s.overlays.buildingBounds);
  const showBounds = runtime ? false : overlayBounds;
  const [x, y, z] = building.position;
  const [w, h, d] = building.size;

  return (
    <group position={[x, y, z]}>
      {/* Building sits on the ground: lift by half its height */}
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={buildingColor(building.buildingType)} />
      </mesh>

      {showBounds && (
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w * 1.02, h * 1.02, d * 1.02]} />
          <meshBasicMaterial color="#fbbf24" wireframe />
        </mesh>
      )}

      <Text
        position={[0, h + 0.8, 0]}
        fontSize={0.5}
        color="#fde68a"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        {`🏢 ${building.label}`}
      </Text>
    </group>
  );
};
