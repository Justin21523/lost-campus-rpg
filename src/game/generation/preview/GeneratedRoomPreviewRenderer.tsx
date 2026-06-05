import { Text } from '@react-three/drei';
import type {
  GeneratedBuildingDraft,
  GeneratedRoomDraft,
} from '../../../types/generatedWorld';
import { useWorldPreviewStore } from '../../../stores/worldPreviewStore';

// Phase 51 — rooms have no world position (only a parent buildingId + size), so
// we visualise them as small wireframe boxes stacked above their building with
// labels. Gated by the roomLabels overlay.
export const GeneratedRoomPreviewRenderer = ({
  building,
  rooms,
}: {
  building: GeneratedBuildingDraft;
  rooms: GeneratedRoomDraft[];
}) => {
  const show = useWorldPreviewStore((s) => s.overlays.roomLabels);
  if (!show || rooms.length === 0) return null;

  const [x, y, z] = building.position;
  const [, bh] = building.size;
  const baseY = y + bh + 1.6; // start above the building + its label

  return (
    <group position={[x, baseY, z]}>
      {rooms.map((room, i) => {
        const [rw, rh, rd] = room.size;
        const offsetY = i * 1.2;
        return (
          <group key={room.id} position={[0, offsetY, 0]}>
            <mesh>
              <boxGeometry args={[Math.min(rw, 2), Math.min(rh, 1), Math.min(rd, 2)]} />
              <meshBasicMaterial color="#c4b5fd" wireframe />
            </mesh>
            <Text
              position={[Math.min(rw, 2) / 2 + 0.3, 0, 0]}
              fontSize={0.32}
              color="#ddd6fe"
              anchorX="left"
              anchorY="middle"
              outlineWidth={0.015}
              outlineColor="#000000"
            >
              {`▢ ${room.label} (${room.roomType})`}
            </Text>
          </group>
        );
      })}
    </group>
  );
};
