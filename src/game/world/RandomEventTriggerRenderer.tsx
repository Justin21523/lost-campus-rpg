import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { RandomEventDef } from '../../types/worldContent';
import { useFlagStore } from '../../stores/flagStore';
import { executeEffect } from '../executeEffect';
import { useWorldDebug } from '../debug/useWorldDebug';

const RandomEventZone = ({ event }: { event: RandomEventDef }) => {
  const hasCooldown = useFlagStore((s) => s.hasFlag(event.cooldownFlag));
  const { showRandomEvents } = useWorldDebug();

  // Once the cooldown flag is set, remove the sensor entirely
  if (hasCooldown) return null;

  const handleEnter = () => {
    // Re-read fresh state to guard against double-fire from Rapier's physics step
    if (useFlagStore.getState().hasFlag(event.cooldownFlag)) return;
    if (Math.random() <= event.probability) {
      executeEffect(event.effectOnTrigger);
    }
  };

  return (
    <RigidBody type="fixed" position={event.position} colliders={false}>
      <CuboidCollider
        args={[event.radius, event.radius, event.radius]}
        sensor
        onIntersectionEnter={handleEnter}
      />
      {showRandomEvents && (
        <>
          <mesh>
            <boxGeometry args={[event.radius * 2, event.radius * 2, event.radius * 2]} />
            <meshStandardMaterial color="#f59e0b" transparent opacity={0.07} wireframe />
          </mesh>
          {event.label && (
            <Text
              position={[0, event.radius + 0.35, 0]}
              fontSize={0.22}
              color="#fbbf24"
              anchorX="center"
              anchorY="middle"
            >
              {event.label}
            </Text>
          )}
        </>
      )}
    </RigidBody>
  );
};

interface RandomEventTriggerRendererProps {
  events: RandomEventDef[];
}

export const RandomEventTriggerRenderer = ({ events }: RandomEventTriggerRendererProps) => (
  <>
    {events.map((e) => (
      <RandomEventZone key={e.id} event={e} />
    ))}
  </>
);
