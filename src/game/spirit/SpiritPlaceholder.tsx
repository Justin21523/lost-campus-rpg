import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { useInteractionStore } from '../../stores/interactionStore';
import { useCodexStore } from '../../stores/codexStore';
import { useFriendshipStore } from '../../stores/friendshipStore';
import { SpiritRenderer } from './SpiritRenderer';

interface SpiritPlaceholderProps {
  spiritId: string;
  name: string;
  position: [number, number, number];
  color: string;
  motion?: string;
  promptVerb?: string; // interaction prompt verb (e.g. 'Observe', 'Talk to')
}

// Field spirit: observe sensor + discovered state; visuals come from SpiritRenderer
// (Phase 33 model-replacement pipeline).
export const SpiritPlaceholder = ({ spiritId, name, position, color, motion, promptVerb = 'Observe' }: SpiritPlaceholderProps) => {
  const setTarget = useInteractionStore((state) => state.setTarget);
  const clearTarget = useInteractionStore((state) => state.clearTarget);
  const discovered = useCodexStore((state) => state.unlockedSpiritIds.includes(spiritId));

  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      {/* Sensor only active before discovery — disappears after unlock */}
      {!discovered && (
        <CuboidCollider
          args={[1.5, 1.5, 1.5]}
          sensor
          onIntersectionEnter={() => {
            setTarget(spiritId, 'spirit', `${promptVerb} ${name}`);
            useFriendshipStore.getState().markSeen(spiritId);
          }}
          onIntersectionExit={() => clearTarget(spiritId)}
        />
      )}
      <SpiritRenderer
        spiritId={spiritId}
        purpose="field"
        colorOverride={color}
        labelOverride={name}
        tags={{ isDiscovered: discovered }}
        motion={motion}
      />
    </RigidBody>
  );
};
