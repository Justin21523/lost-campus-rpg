import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { useInteractionStore } from '../../stores/interactionStore';
import { useCodexStore } from '../../stores/codexStore';
import { useFriendshipStore } from '../../stores/friendshipStore';
import { YokaiRenderer } from './YokaiRenderer';

interface YokaiPlaceholderProps {
  yokaiId: string;
  name: string;
  position: [number, number, number];
  color: string;
  motion?: string;
  promptVerb?: string; // interaction prompt verb (e.g. 'Observe', 'Talk to')
}

// Field yokai: observe sensor + discovered state; visuals come from YokaiRenderer
// (Phase 33 model-replacement pipeline).
export const YokaiPlaceholder = ({ yokaiId, name, position, color, motion, promptVerb = 'Observe' }: YokaiPlaceholderProps) => {
  const setTarget = useInteractionStore((state) => state.setTarget);
  const clearTarget = useInteractionStore((state) => state.clearTarget);
  const discovered = useCodexStore((state) => state.unlockedYokaiIds.includes(yokaiId));

  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      {/* Sensor only active before discovery — disappears after unlock */}
      {!discovered && (
        <CuboidCollider
          args={[1.5, 1.5, 1.5]}
          sensor
          onIntersectionEnter={() => {
            setTarget(yokaiId, 'yokai', `${promptVerb} ${name}`);
            useFriendshipStore.getState().markSeen(yokaiId);
          }}
          onIntersectionExit={() => clearTarget(yokaiId)}
        />
      )}
      <YokaiRenderer
        yokaiId={yokaiId}
        purpose="field"
        colorOverride={color}
        labelOverride={name}
        tags={{ isDiscovered: discovered }}
        motion={motion}
      />
    </RigidBody>
  );
};
