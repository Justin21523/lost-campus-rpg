import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import type { IndoorLevelDraft, IndoorFloor } from '../../../../types/indoorLevel';
import { useWorldPreviewStore } from '../../../../stores/worldPreviewStore';
import { useGeneratedRenderMode } from '../renderContext';

const THICKNESS = 0.4;

// Phase 53 — a floor's walkable surface is its rooms + hallways rendered as solid
// platform colliders at the floor elevation (top of each platform == elevation).
// There is no full slab, so floor openings are naturally empty and never block stairs.
export const IndoorFloorPreviewRenderer = ({
  level,
  floor,
}: {
  level: IndoorLevelDraft;
  floor: IndoorFloor;
}) => {
  const { runtime } = useGeneratedRenderMode();
  const showFloorBounds = useWorldPreviewStore((s) => s.overlays.floorBounds);
  const showRoomLabels = useWorldPreviewStore((s) => s.overlays.roomLabels);
  const labels = runtime ? true : showRoomLabels;
  const bounds = runtime ? false : showFloorBounds;

  const rooms = level.rooms.filter((r) => r.floorId === floor.id);
  const hallways = level.hallways.filter((h) => h.floorId === floor.id);
  const top = floor.elevation;
  const centerY = top - THICKNESS / 2;

  return (
    <group>
      {rooms.map((r) => (
        <group key={r.id} position={[r.rect.x, 0, r.rect.z]}>
          <RigidBody type="fixed" colliders={false}>
            <CuboidCollider args={[r.rect.w / 2, THICKNESS / 2, r.rect.d / 2]} position={[0, centerY, 0]} />
            <mesh position={[0, centerY, 0]} receiveShadow>
              <boxGeometry args={[r.rect.w, THICKNESS, r.rect.d]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
          </RigidBody>
          {labels && (
            <Text position={[0, top + 0.6, 0]} fontSize={0.4} color="#e2e8f0" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000">
              {`▢ ${r.label}`}
            </Text>
          )}
        </group>
      ))}

      {hallways.map((h) => (
        <group key={h.id} position={[h.rect.x, 0, h.rect.z]}>
          <RigidBody type="fixed" colliders={false}>
            <CuboidCollider args={[h.rect.w / 2, THICKNESS / 2, h.rect.d / 2]} position={[0, centerY, 0]} />
            <mesh position={[0, centerY, 0]} receiveShadow>
              <boxGeometry args={[h.rect.w, THICKNESS, h.rect.d]} />
              <meshStandardMaterial color="#374151" />
            </mesh>
          </RigidBody>
          {labels && (
            <Text position={[0, top + 0.4, 0]} fontSize={0.32} color="#cbd5e1" anchorX="center" anchorY="middle" outlineWidth={0.015} outlineColor="#000">
              {`╪ ${h.label} (w${h.width})`}
            </Text>
          )}
        </group>
      ))}

      {bounds && (
        <mesh position={[(floor.bounds.minX + floor.bounds.maxX) / 2, top + 1.5, (floor.bounds.minZ + floor.bounds.maxZ) / 2]}>
          <boxGeometry args={[Math.max(1, floor.bounds.maxX - floor.bounds.minX), 3, Math.max(1, floor.bounds.maxZ - floor.bounds.minZ)]} />
          <meshBasicMaterial color="#38bdf8" wireframe />
        </mesh>
      )}

      {labels && (
        <Text position={[floor.bounds.minX + 2, top + 3, floor.bounds.minZ + 2]} fontSize={0.7} color="#7dd3fc" anchorX="left" anchorY="middle" outlineWidth={0.03} outlineColor="#000">
          {`▣ ${floor.label} (y=${top})`}
        </Text>
      )}
    </group>
  );
};
