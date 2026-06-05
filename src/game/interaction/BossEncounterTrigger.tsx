import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { BossEncounter } from '../../types/encounter';
import { useEncounterStore } from '../../stores/encounterStore';
import { useInteractionStore } from '../../stores/interactionStore';
import { useQuestStore } from '../../stores/questStore';
import { DEBUG_EXPLORATION_ENABLED } from '../debug/debugMode';

interface BossEncounterTriggerProps {
  boss: BossEncounter;
  position: [number, number, number];
}

export const BossEncounterTrigger = ({ boss, position }: BossEncounterTriggerProps) => {
  const setTarget = useInteractionStore((state) => state.setTarget);
  const clearTarget = useInteractionStore((state) => state.clearTarget);
  const startEncounter = useEncounterStore((state) => state.startEncounter);
  const isInEncounter = useEncounterStore((state) => state.isInEncounter);
  const isDefeated = useEncounterStore((state) => state.isEnemyDefeated(boss.enemyYokaiId));
  const prerequisiteStatus = useQuestStore(
    (state) => state.getQuestById(boss.prerequisiteQuestId)?.status
  );

  if ((!DEBUG_EXPLORATION_ENABLED && prerequisiteStatus !== 'Completed') || isDefeated) return null;

  const startBossEncounter = () => {
    if (isInEncounter) return;
    clearTarget(boss.enemyYokaiId);
    startEncounter(boss.enemyYokaiId);
  };

  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      <CuboidCollider
        args={[2.6, 2.2, 2.6]}
        sensor
        onIntersectionEnter={() =>
          setTarget(boss.enemyYokaiId, 'encounter', `Challenge ${boss.displayName}`)
        }
        onIntersectionExit={() => clearTarget(boss.enemyYokaiId)}
      />
      <CuboidCollider args={[1.15, 1.35, 1.15]} sensor onIntersectionEnter={startBossEncounter} />

      <mesh castShadow>
        <sphereGeometry args={[1.15, 24, 24]} />
        <meshStandardMaterial
          color="#7f1d1d"
          emissive="#581c87"
          emissiveIntensity={0.5}
          roughness={0.45}
        />
      </mesh>
      <Text position={[0, 1.65, 0]} fontSize={0.32} color="#f0abfc" anchorX="center" anchorY="middle" outlineWidth={0.025} outlineColor="#000000">
        {boss.displayName}
      </Text>
    </RigidBody>
  );
};
