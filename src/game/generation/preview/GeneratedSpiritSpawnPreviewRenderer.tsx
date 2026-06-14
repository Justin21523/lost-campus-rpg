import { Text } from '@react-three/drei';
import type { GeneratedSpiritSpawnRule } from '../../../types/generatedWorld';
import type { ZoneBasedDraft } from '../../../types/generatedDraft';
import { useWorldPreviewStore } from '../../../stores/worldPreviewStore';
import { positionForZone } from './previewHelpers';

// Phase 51 — translucent sphere marking a spirit spawn rule. Position falls back
// to the owning zone's spawn point when the rule has no explicit position.
export const GeneratedSpiritSpawnPreviewRenderer = ({
  spawn,
  draft,
}: {
  spawn: GeneratedSpiritSpawnRule;
  draft: ZoneBasedDraft;
}) => {
  const showLabels = useWorldPreviewStore((s) => s.overlays.spiritSpawnLabels);
  const [x, y, z] = positionForZone(draft, spawn.zoneId, spawn.position);

  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.9, 0]}>
        <sphereGeometry args={[0.6, 12, 12]} />
        <meshStandardMaterial color="#a78bfa" transparent opacity={0.55} emissive="#7c3aed" emissiveIntensity={0.4} />
      </mesh>
      {showLabels && (
        <Text
          position={[0, 2, 0]}
          fontSize={0.3}
          color="#ddd6fe"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.015}
          outlineColor="#000000"
        >
          {`👻 ${spawn.spiritNameHint} [${spawn.triggerType}]`}
        </Text>
      )}
    </group>
  );
};
