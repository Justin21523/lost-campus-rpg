import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import type { IndoorLevelDraft, Stairwell } from '../../../../types/indoorLevel';
import { useWorldPreviewStore } from '../../../../stores/worldPreviewStore';
import { useGeneratedRenderMode } from '../renderContext';

// Phase 53 — a stairwell is a walkable ramp from the lower floor up to the upper
// floor's opening. Kept at a gentle incline with high friction so the dynamic
// player capsule can climb it. A small landing platform sits at the top.
export const IndoorStairwellPreviewRenderer = ({
  level,
  stairwell,
}: {
  level: IndoorLevelDraft;
  stairwell: Stairwell;
}) => {
  const { runtime } = useGeneratedRenderMode();
  const showStairs = useWorldPreviewStore((s) => s.overlays.stairwells);
  const labels = runtime ? true : showStairs;

  const from = level.floors.find((f) => f.id === stairwell.fromFloorId);
  const to = level.floors.find((f) => f.id === stairwell.toFloorId);
  if (!from || !to) return null;

  const [px, , pz] = stairwell.position;
  const [w, d] = stairwell.footprint;
  const lowY = Math.min(from.elevation, to.elevation);
  const highY = Math.max(from.elevation, to.elevation);
  const rise = highY - lowY;
  const run = Math.max(2, d);
  const length = Math.sqrt(run * run + rise * rise);
  const angle = Math.atan2(rise, run); // incline
  const midY = (lowY + highY) / 2;
  const midZ = pz + run / 2;

  return (
    <group>
      {/* Inclined ramp (rotated about X so it rises toward +Z) */}
      <RigidBody type="fixed" colliders={false} position={[px, midY, midZ]} rotation={[-angle, 0, 0]}>
        <CuboidCollider args={[w / 2, 0.2, length / 2]} friction={2} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w, 0.4, length]} />
          <meshStandardMaterial color="#7c5e3b" />
        </mesh>
      </RigidBody>

      {/* Landing at the top, flush with the upper floor */}
      <RigidBody type="fixed" colliders={false} position={[px, highY - 0.2, pz + run]}>
        <CuboidCollider args={[w / 2, 0.2, Math.max(1.5, w / 2)]} />
        <mesh receiveShadow>
          <boxGeometry args={[w, 0.4, Math.max(3, w)]} />
          <meshStandardMaterial color="#6b5436" />
        </mesh>
      </RigidBody>

      {labels && (
        <Text position={[px, lowY + rise / 2 + 1.2, midZ]} fontSize={0.36} color="#fcd34d" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000">
          {`⇡ ${stairwell.label}`}
        </Text>
      )}
    </group>
  );
};
