import { Text } from '@react-three/drei';
import { RoomDef } from '../../types/worldContent';
import { useWorldDebug } from '../debug/useWorldDebug';

interface RoomRendererProps {
  rooms: RoomDef[];
}

export const RoomRenderer = ({ rooms }: RoomRendererProps) => {
  const { showRoomLabels, showRoomBounds } = useWorldDebug();

  return (
    <>
      {rooms.map((room) => (
        <group key={room.id} position={room.position}>
          {showRoomBounds && (
            <>
              {/* Filled semi-transparent volume */}
              <mesh>
                <boxGeometry args={room.size} />
                <meshStandardMaterial
                  color={room.color ?? '#a5f3fc'}
                  transparent
                  opacity={0.1}
                  depthWrite={false}
                />
              </mesh>
              {/* Wireframe edge outline */}
              <mesh>
                <boxGeometry args={[room.size[0] + 0.02, room.size[1] + 0.02, room.size[2] + 0.02]} />
                <meshBasicMaterial
                  color={room.color ?? '#a5f3fc'}
                  wireframe
                  transparent
                  opacity={0.45}
                />
              </mesh>
            </>
          )}
          {showRoomLabels && (
            <Text
              position={[0, room.size[1] / 2 + 0.3, 0]}
              fontSize={0.3}
              color="white"
              anchorX="center"
              anchorY="middle"
            >
              {room.label}
            </Text>
          )}
        </group>
      ))}
    </>
  );
};
