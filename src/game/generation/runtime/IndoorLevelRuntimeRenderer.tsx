import { RigidBody, CuboidCollider } from '@react-three/rapier';
import type { IndoorLevelDraft } from '../../../types/indoorLevel';
import { ZoneGate } from '../../world/ZoneGate';
import { YokaiSpawnSystem } from '../../yokai/YokaiSpawnSystem';
import { IndoorLevelPreviewRenderer } from '../preview/indoor/IndoorLevelPreviewRenderer';

// Phase 53 — renders an APPLIED indoor level in the live world: reuses the preview
// renderer in `runtime` mode (no debug bounds), adds functional exit gates and the
// real yokai spawn system, plus a catch floor far below to avoid infinite falls.
export const IndoorLevelRuntimeRenderer = ({ level }: { level: IndoorLevelDraft }) => {
  return (
    <>
      {/* Catch floor well below the building */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[400, 0.5, 400]} position={[0, -12, 0]} />
        <mesh position={[0, -12, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[800, 800]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      </RigidBody>

      <IndoorLevelPreviewRenderer level={level} runtime />

      {/* Functional exit gates (toZoneId is the destination area) */}
      {level.travelGates.map((g) => (
        <ZoneGate key={g.id} targetAreaId={g.toZoneId} label={g.label} position={g.position} />
      ))}

      <YokaiSpawnSystem areaId={level.id} />
    </>
  );
};
