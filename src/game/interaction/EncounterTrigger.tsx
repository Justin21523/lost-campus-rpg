import type { ReactNode } from 'react';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { useInteractionStore } from '../../stores/interactionStore';
import { useEncounterStore } from '../../stores/encounterStore';
import { useBattleStore } from '../../stores/battleStore';
import { startEncounterBattle, startPlacedBossBattle } from '../battle/startEncounterBattle';
import { SceneGlbModel } from '../world/SceneGlbModel';
import { MARKER_MODELS } from '../../data/sceneModelRegistry';

interface EncounterTriggerProps {
  enemyId: string;
  position: [number, number, number];
  label: string;
  level?: number;  // Phase C: Edit-Mode placed yokai encounter level
  boss?: boolean;  // Phase C: fight as a boss (large slot / phases)
  visual?: ReactNode; // Phase 89.x: custom visual (e.g. the yokai model) instead of the cone marker
}

export const EncounterTrigger = ({ enemyId, position, label, level, boss, visual }: EncounterTriggerProps) => {
  const setTarget = useInteractionStore((state) => state.setTarget);
  const clearTarget = useInteractionStore((state) => state.clearTarget);
  const battleActive = useBattleStore((state) => state.state !== 'idle');
  const isDefeated = useEncounterStore((state) => state.isEnemyDefeated(enemyId));

  if (isDefeated) return null;

  const startTouchEncounter = () => {
    if (battleActive) return;
    clearTarget(enemyId);
    if (boss) startPlacedBossBattle(enemyId, level);
    else startEncounterBattle(enemyId, { level });
  };

  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      {/* Proximity sensor for keyboard interaction */}
      <CuboidCollider 
        args={[1.5, 1.5, 1.5]} 
        sensor 
        onIntersectionEnter={() => setTarget(enemyId, 'encounter', label)}
        onIntersectionExit={() => clearTarget(enemyId)}
      />

      {/* Contact sensor starts battle when the player touches the hostile placeholder. */}
      <CuboidCollider
        args={[0.55, 0.75, 0.55]}
        sensor
        onIntersectionEnter={startTouchEncounter}
      />
      
      {/* Visual: a custom one (the yokai model) when provided, else the GLB sigil / cone. */}
      {visual ?? (
        <SceneGlbModel
          assetId={MARKER_MODELS.encounter}
          fallback={
            <mesh castShadow>
              <coneGeometry args={[0.65, 1.25, 5]} />
              <meshStandardMaterial color="#dc2626" emissive="#7f1d1d" emissiveIntensity={0.45} transparent opacity={0.9} />
            </mesh>
          }
        />
      )}
      <Text position={[0, 1.6, 0]} fontSize={0.25} color="#fecaca" anchorX="center" anchorY="middle" outlineWidth={0.022} outlineColor="#000000">
        {label}
      </Text>
    </RigidBody>
  );
};
