import { Color } from 'three';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import type { InteriorEntrance, InteriorRoom, WallSide } from '../../../types/interior';
import type { EnvironmentTheme } from '../../../types/environment';

const WALL_T = 0.3;
const OPEN_CEILING_TYPES = new Set(['lobby', 'libraryReadingRoom', 'cafeteria']);

const shade = (hex: string, f: number): string => `#${new Color(hex).multiplyScalar(f).getHexString()}`;

interface Segment {
  center: number;
  length: number;
}

// Split a wall of length L into segments, leaving a doorway gap if present.
function buildSegments(length: number, gapWidth?: number, gapOffset = 0): Segment[] {
  if (!gapWidth || gapWidth <= 0) return [{ center: 0, length }];
  const gapStart = gapOffset - gapWidth / 2;
  const gapEnd = gapOffset + gapWidth / 2;
  const segs: Segment[] = [];
  const aLen = gapStart + length / 2;
  if (aLen > 0.1) segs.push({ center: (-length / 2 + gapStart) / 2, length: aLen });
  const bLen = length / 2 - gapEnd;
  if (bLen > 0.1) segs.push({ center: (gapEnd + length / 2) / 2, length: bLen });
  return segs;
}

interface InteriorRoomRendererProps {
  room: InteriorRoom;
  entrances: InteriorEntrance[];
  theme: EnvironmentTheme;
}

// Renders one room as a floor slab + four walls (with doorway gaps) + optional ceiling.
export const InteriorRoomRenderer = ({ room, entrances, theme }: InteriorRoomRendererProps) => {
  const [cx, cy, cz] = room.center;
  const [w, h, d] = room.size;
  const floorColor = shade(theme.groundColor, 1.15);
  const wallColor = theme.wallColor;
  const ceilColor = shade(theme.wallColor, 0.65);

  const gapFor = (side: WallSide) => {
    const e = entrances.find((entry) => entry.side === side);
    return e ? { width: e.width ?? 4, offset: e.offset ?? 0 } : undefined;
  };

  const wallY = cy + h / 2;
  const renderWallAlongX = (zPos: number, gap?: { width: number; offset: number }) =>
    buildSegments(w, gap?.width, gap?.offset).map((s, i) => (
      <RigidBody key={`${zPos}-${i}`} type="fixed" colliders={false} position={[cx + s.center, wallY, zPos]}>
        <CuboidCollider args={[s.length / 2, h / 2, WALL_T / 2]} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[s.length, h, WALL_T]} />
          <meshStandardMaterial color={wallColor} roughness={0.9} />
        </mesh>
      </RigidBody>
    ));
  const renderWallAlongZ = (xPos: number, gap?: { width: number; offset: number }) =>
    buildSegments(d, gap?.width, gap?.offset).map((s, i) => (
      <RigidBody key={`${xPos}-${i}`} type="fixed" colliders={false} position={[xPos, wallY, cz + s.center]}>
        <CuboidCollider args={[WALL_T / 2, h / 2, s.length / 2]} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[WALL_T, h, s.length]} />
          <meshStandardMaterial color={wallColor} roughness={0.9} />
        </mesh>
      </RigidBody>
    ));

  const hasCeiling = room.ceiling ?? !OPEN_CEILING_TYPES.has(room.roomType);

  return (
    <group>
      {/* floor slab */}
      {!room.floorHole && (
        <RigidBody type="fixed" colliders={false} position={[cx, cy - 0.1, cz]}>
          <CuboidCollider args={[w / 2, 0.1, d / 2]} />
          <mesh receiveShadow>
            <boxGeometry args={[w, 0.2, d]} />
            <meshStandardMaterial color={floorColor} roughness={0.95} />
          </mesh>
        </RigidBody>
      )}

      {renderWallAlongX(cz - d / 2, gapFor('north'))}
      {renderWallAlongX(cz + d / 2, gapFor('south'))}
      {renderWallAlongZ(cx + w / 2, gapFor('east'))}
      {renderWallAlongZ(cx - w / 2, gapFor('west'))}

      {hasCeiling && (
        <mesh position={[cx, cy + h, cz]} receiveShadow>
          <boxGeometry args={[w, 0.2, d]} />
          <meshStandardMaterial color={ceilColor} roughness={1} />
        </mesh>
      )}
    </group>
  );
};
