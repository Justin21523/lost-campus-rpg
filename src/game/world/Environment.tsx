import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { SEED_NPCS } from '../../data/npcs';

export const Environment = () => {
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

      {/* NPC Placeholder (Static with Collision) */}
      <RigidBody type="fixed" position={[5, 1, 5]}>
        <CuboidCollider args={[0.5, 1, 0.5]} />
        <mesh castShadow>
          <capsuleGeometry args={[0.5, 1, 4, 8]} />
          <meshStandardMaterial color="#22c55e" />
          <Text position={[0, 1.2, 0]} fontSize={0.3} color="white" anchorX="center" anchorY="middle">
            {SEED_NPCS[0].name}
          </Text>
        </mesh>
      </RigidBody>

      {/* Pickup Item Placeholder (No collision for now, walk-through) */}
      <mesh position={[-5, 0.5, -5]} castShadow>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={0.8} />
        <Text position={[0, 0.6, 0]} fontSize={0.25} color="#fdba74" anchorX="center" anchorY="middle">
          Rusty Key
        </Text>
      </mesh>

      {/* Locked Door Placeholder (Static with Collision) */}
      <RigidBody type="fixed" position={[0, 2, -10]}>
        <CuboidCollider args={[1, 2, 0.1]} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2, 4, 0.2]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
        <Text position={[0, 2.5, 0]} fontSize={0.3} color="#fca5a5" anchorX="center" anchorY="middle">
          Locked Library Door
        </Text>
      </RigidBody>
    </>
  );
};