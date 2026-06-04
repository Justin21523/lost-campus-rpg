import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { SEED_NPCS } from '../../data/npcs';
import { SEED_ITEMS } from '../../data/items';
import { SEED_DOORS } from '../../data/doors';
import { Interactable } from '../interaction/Interactable';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useDoorStore } from '../../stores/doorStore';
import { EncounterTrigger } from '../interaction/EncounterTrigger';
import { YokaiPlaceholder } from '../yokai/YokaiPlaceholder';

export const Environment = () => {
    const isPickedUp = useInventoryStore((state) => state.isPickedUp);
    const isDoorUnlocked = useDoorStore((state) => state.isUnlocked);

    return (
    <>
      {/* Floor */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[25, 0.1, 25]} position={[0, -0.1, 0]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[50, 50]} />
          <meshStandardMaterial color="#808080" />
        </mesh>
      </RigidBody>

      {/* Building 1 */}
      <RigidBody type="fixed" position={[-10, 2.5, -10]}>
        <CuboidCollider args={[2.5, 2.5, 2.5]} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[5, 5, 5]} />
          <meshStandardMaterial color="#a0a0a0" />
        </mesh>
      </RigidBody>
      
      {/* Building 2 */}
      <RigidBody type="fixed" position={[10, 2.5, -10]}>
        <CuboidCollider args={[2.5, 2.5, 2.5]} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[5, 5, 5]} />
          <meshStandardMaterial color="#a0a0a0" />
        </mesh>
      </RigidBody>

      {/* NPC Placeholder */}
      <Interactable 
        id={SEED_NPCS[0].id} 
        type="npc" 
        label={`Talk to ${SEED_NPCS[0].name}`} 
        position={[5, 1, 5]} 
        isSolid 
        colliderArgs={[0.5, 1, 0.5]}
      >
        <mesh castShadow>
          <capsuleGeometry args={[0.5, 1, 4, 8]} />
          <meshStandardMaterial color="#22c55e" />
        </mesh>
        <Text position={[0, 1.2, 0]} fontSize={0.3} color="white" anchorX="center" anchorY="middle">
          {SEED_NPCS[0].name}
        </Text>
      </Interactable>

      {/* Pickup Item */}
      {!isPickedUp(SEED_ITEMS[0].id) && (
        <Interactable 
          id={SEED_ITEMS[0].id} 
          type="item" 
          label={`Pick up ${SEED_ITEMS[0].name}`} 
          position={[-5, 0.5, -5]}
        >
          <mesh castShadow>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={0.8} />
          </mesh>
          <Text position={[0, 0.6, 0]} fontSize={0.25} color="#fdba74" anchorX="center" anchorY="middle">
            {SEED_ITEMS[0].name}
          </Text>
        </Interactable>
      )}

      {/* Library Door — locked or open based on doorStore */}
      {!isDoorUnlocked('door_old_library') ? (
        <Interactable
          id="door_old_library"
          type="door"
          label="Locked Library Door"
          position={SEED_DOORS[0].position}
          isSolid
          colliderArgs={[1, 2, 0.1]}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2, 4, 0.2]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <Text position={[0, 2.5, 0]} fontSize={0.3} color="#fca5a5" anchorX="center" anchorY="middle">
            Locked Library Door
          </Text>
        </Interactable>
      ) : (
        <RigidBody type="fixed" position={SEED_DOORS[0].position} colliders={false}>
          <CuboidCollider args={[1, 2, 0.1]} />
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2, 4, 0.2]} />
            <meshStandardMaterial color="#4ade80" />
          </mesh>
          <Text position={[0, 2.5, 0]} fontSize={0.3} color="#86efac" anchorX="center" anchorY="middle">
            Old Library Entrance (Open)
          </Text>
        </RigidBody>
      )}

      {/* Discoverable Yokai Placeholders */}
      <YokaiPlaceholder
        yokaiId="yokai_noko_placeholder"
        name="Noko"
        position={[8, 0.5, 3]}
        color="#a3e635"
      />
      <YokaiPlaceholder
        yokaiId="yokai_roughraff_placeholder"
        name="Roughraff"
        position={[-8, 0.5, 3]}
        color="#f87171"
      />

      {/* Encounter Trigger Placeholder (e.g., edge of the courtyard) */}
      <EncounterTrigger 
        enemyId="yokai_komasan_placeholder"
        position={[0, 1, 10]} // Placed at the edge of the map
        label="Strange Energy (Press E)"
      />
    </>
  );
};
