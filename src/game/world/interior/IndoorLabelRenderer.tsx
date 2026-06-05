import { Text } from '@react-three/drei';
import type { InteriorScene } from '../../../types/interior';
import { useWorldDebug } from '../../debug/useWorldDebug';

interface IndoorLabelRendererProps {
  scene: InteriorScene;
}

// Debug-facing labels and bounds for the interior: room names + floor index,
// hallway names, stairwell names, and room bounding boxes.
export const IndoorLabelRenderer = ({ scene }: IndoorLabelRendererProps) => {
  const { showRoomLabels, showRoomBounds } = useWorldDebug();

  return (
    <>
      {scene.rooms.map((room) => {
        const [cx, cy, cz] = room.center;
        const [w, h, d] = room.size;
        return (
          <group key={room.id} position={[cx, cy, cz]}>
            {showRoomLabels && (
              <Text
                position={[0, h + 0.8, 0]}
                fontSize={0.5}
                color="white"
                outlineWidth={0.03}
                outlineColor="#000"
                anchorX="center"
                anchorY="middle"
              >
                {`${room.displayName}  (F${room.floorIndex + 1})`}
              </Text>
            )}
            {showRoomBounds && (
              <mesh position={[0, h / 2, 0]}>
                <boxGeometry args={[w, h, d]} />
                <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.4} />
              </mesh>
            )}
          </group>
        );
      })}

      {showRoomLabels &&
        scene.hallways.map((hall) => (
          <Text
            key={hall.id}
            position={[hall.center[0], hall.center[1] + hall.size[1] + 0.6, hall.center[2]]}
            fontSize={0.4}
            color="#bae6fd"
            outlineWidth={0.02}
            outlineColor="#000"
            anchorX="center"
            anchorY="middle"
          >
            {hall.displayName}
          </Text>
        ))}

      {showRoomLabels &&
        scene.stairwells.map((stair) => (
          <Text
            key={stair.id}
            position={[stair.center[0], stair.center[1] + stair.size[1] + 1, stair.center[2]]}
            fontSize={0.45}
            color="#fcd34d"
            outlineWidth={0.03}
            outlineColor="#000"
            anchorX="center"
            anchorY="middle"
          >
            {`${stair.displayName} ↑ F${stair.toFloorIndex + 1}`}
          </Text>
        ))}
    </>
  );
};
