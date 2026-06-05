import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { RANDOM_EVENT_RULES } from '../../data/randomEvents';
import { useRandomEventStore } from '../../stores/randomEventStore';

interface RandomEventVolumeRendererProps {
  areaId: string;
}

// Places sensor volumes for trigger==='triggerVolume' rules in the current area.
// Entering a volume rolls that specific rule via randomEventStore.tryTrigger().
export const RandomEventVolumeRenderer = ({ areaId }: RandomEventVolumeRendererProps) => {
  const volumes = RANDOM_EVENT_RULES.filter(
    (r) =>
      r.trigger === 'triggerVolume' &&
      (r.zoneId === '*' || r.zoneId === areaId) &&
      !!r.position,
  );

  return (
    <>
      {volumes.map((r) => {
        const radius = r.radius ?? 2;
        return (
          <RigidBody key={r.id} type="fixed" position={r.position} colliders={false}>
            <CuboidCollider
              args={[radius, radius, radius]}
              sensor
              onIntersectionEnter={() =>
                useRandomEventStore
                  .getState()
                  .tryTrigger('triggerVolume', { zoneId: areaId, ruleId: r.id })
              }
            />
          </RigidBody>
        );
      })}
    </>
  );
};
