import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { ExplorationPointDef } from '../../types/worldContent';
import { useInteractionStore } from '../../stores/interactionStore';
import { useFlagStore } from '../../stores/flagStore';
import { useYokaiTeamStore } from '../../stores/yokaiTeamStore';
import { evaluateCondition } from '../evaluateCondition';
import { SceneGlbModel } from './SceneGlbModel';
import { MARKER_MODELS } from '../../data/sceneModelRegistry';

interface ExplorationPointTriggerProps {
  point: ExplorationPointDef;
}

export const ExplorationPointTrigger = ({ point }: ExplorationPointTriggerProps) => {
  const setTarget = useInteractionStore((s) => s.setTarget);
  const clearTarget = useInteractionStore((s) => s.clearTarget);
  const isExplored = useFlagStore((s) => s.hasFlag(point.id));
  // Phase 35: support-slot yokai with detectExplorationPoint widen the sensor.
  const rangeBonus = useYokaiTeamStore((s) => s.getSupportBonuses().explorationRangeBonus);

  // If a condition is present and evaluates false, don't render this point at all
  if (point.condition && !evaluateCondition(point.condition)) return null;

  const activeColor = '#facc15';
  const doneColor = '#6b7280';
  const color = isExplored ? doneColor : activeColor;

  return (
    <RigidBody type="fixed" position={point.position} colliders={false}>
      {!isExplored && (
        <CuboidCollider
          args={[1.2 + rangeBonus, 1, 1.2 + rangeBonus]}
          sensor
          onIntersectionEnter={() => setTarget(point.id, 'explorationPoint', `[E] ${point.label}`)}
          onIntersectionExit={() => clearTarget(point.id)}
        />
      )}

      {/* Ground ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.9, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={isExplored ? '#374151' : activeColor}
          emissiveIntensity={isExplored ? 0.05 : 0.55}
          transparent
          opacity={isExplored ? 0.25 : 0.85}
          depthWrite={false}
        />
      </mesh>

      {/* Vertical marker — GLB discovery totem with the box as fallback. */}
      <SceneGlbModel
        assetId={MARKER_MODELS.exploration}
        fallback={
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[0.1, 1, 0.1]} />
            <meshStandardMaterial color={color} emissive={isExplored ? '#111827' : activeColor} emissiveIntensity={isExplored ? 0 : 0.5} transparent opacity={isExplored ? 0.2 : 0.9} />
          </mesh>
        }
      />

      {!isExplored && (
        <Text
          position={[0, 1.3, 0]}
          fontSize={0.24}
          color="#fef9c3"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000000"
        >
          {point.label}
        </Text>
      )}
    </RigidBody>
  );
};
