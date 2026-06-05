import { Text } from '@react-three/drei';
import type { GeneratedRandomEventDraft } from '../../../types/generatedWorld';
import type { ZoneBasedDraft } from '../../../types/generatedDraft';
import { useWorldPreviewStore } from '../../../stores/worldPreviewStore';
import { useGeneratedRenderMode } from './renderContext';
import { positionForZone } from './previewHelpers';

// Phase 51 — random-event trigger marker: a translucent radius ring + title.
// Position/ radius fall back to the owning zone when unspecified.
export const GeneratedEventTriggerPreviewRenderer = ({
  event,
  draft,
}: {
  event: GeneratedRandomEventDraft;
  draft: ZoneBasedDraft;
}) => {
  const { runtime } = useGeneratedRenderMode();
  const overlayShow = useWorldPreviewStore((s) => s.overlays.eventTriggerLabels);
  const show = runtime ? true : overlayShow;
  if (!show) return null;
  const [x, y, z] = positionForZone(draft, event.zoneId, event.position);
  const radius = event.radius ?? 2;

  return (
    <group position={[x, y, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[Math.max(0.5, radius - 0.2), radius, 24]} />
        <meshBasicMaterial color="#fb7185" transparent opacity={0.6} side={2} />
      </mesh>
      <Text
        position={[0, 1.6, 0]}
        fontSize={0.3}
        color="#fecdd3"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.015}
        outlineColor="#000000"
      >
        {`⚡ ${event.title} (${event.triggerKind})`}
      </Text>
    </group>
  );
};
