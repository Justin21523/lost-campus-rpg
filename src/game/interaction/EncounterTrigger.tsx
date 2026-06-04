import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { useInteractionStore } from '../../stores/interactionStore';
import { useEncounterStore } from '../../stores/encounterStore';

interface EncounterTriggerProps {
  id: string;
  enemyId: string;
  position: [number, number, number];
  label: string;
}

export const EncounterTrigger = ({ id, enemyId, position, label }: EncounterTriggerProps) => {
  const setTarget = useInteractionStore((state) => state.setTarget);
  const clearTarget = useInteractionStore((state) => state.clearTarget);
  const startEncounter = useEncounterStore((state) => state.startEncounter);

  // We handle the 'E' key logic directly here for encounter triggers 
  // to bypass the standard InteractionHandler for simplicity in this phase
  const handleInteract = () => {
    startEncounter(enemyId);
    clearTarget(id);
  };

  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      {/* Sensor for proximity */}
      <CuboidCollider 
        args={[1.5, 1.5, 1.5]} 
        sensor 
        onIntersectionEnter={() => setTarget(id, 'encounter', label)}
        onIntersectionExit={() => clearTarget(id)}
      />
      
      {/* Visual Placeholder: A swirling purple portal-like box */}
      <mesh castShadow>
        <boxGeometry args={[1, 2, 0.2]} />
        <meshStandardMaterial color="#7c3aed" emissive="#7c3aed" emissiveIntensity={0.5} transparent opacity={0.8} />
      </mesh>
      <Text position={[0, 1.5, 0]} fontSize={0.3} color="#c4b5fd" anchorX="center" anchorY="middle">
        {label}
      </Text>
    </RigidBody>
  );
};