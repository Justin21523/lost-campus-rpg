import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { useInteractionStore } from '../../stores/interactionStore';
import { useCodexStore } from '../../stores/codexStore';

interface YokaiPlaceholderProps {
  yokaiId: string;
  name: string;
  position: [number, number, number];
  color: string;
}

export const YokaiPlaceholder = ({ yokaiId, name, position, color }: YokaiPlaceholderProps) => {
  const setTarget = useInteractionStore((state) => state.setTarget);
  const clearTarget = useInteractionStore((state) => state.clearTarget);
  // Subscribe to the array directly so the component re-renders when unlock state changes
  const discovered = useCodexStore((state) => state.unlockedYokaiIds.includes(yokaiId));

  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      {/* Sensor only active before discovery — disappears after unlock */}
      {!discovered && (
        <CuboidCollider
          args={[1.5, 1.5, 1.5]}
          sensor
          onIntersectionEnter={() => setTarget(yokaiId, 'yokai', `Observe ${name}`)}
          onIntersectionExit={() => clearTarget(yokaiId)}
        />
      )}
      <mesh castShadow>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={discovered ? 0.1 : 0.4}
          transparent
          opacity={discovered ? 0.5 : 0.9}
        />
      </mesh>
      <Text
        position={[0, 0.8, 0]}
        fontSize={0.25}
        color={discovered ? '#6b7280' : 'white'}
        anchorX="center"
        anchorY="middle"
      >
        {discovered ? `${name} ✓` : name}
      </Text>
    </RigidBody>
  );
};
