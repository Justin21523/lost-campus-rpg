import React from 'react';
import { OrbitControls, Text } from '@react-three/drei';
import { SEED_AREAS } from '../../data/areas';
import { SEED_NPCS } from '../../data/npcs';

export const Scene: React.FC = () => {
  const spawn = SEED_AREAS[0].spawnPoint;

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />

      {/* Environment: Greybox Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#808080" />
      </mesh>

      {/* Environment: Placeholder Buildings */}
      <mesh position={[-10, 2.5, -10]} castShadow receiveShadow>
        <boxGeometry args={[5, 5, 5]} />
        <meshStandardMaterial color="#a0a0a0" />
      </mesh>
      <mesh position={[10, 2.5, -10]} castShadow receiveShadow>
        <boxGeometry args={[5, 5, 5]} />
        <meshStandardMaterial color="#a0a0a0" />
      </mesh>

      {/* Player Placeholder (Blue Capsule) */}
      <mesh position={[spawn.x, spawn.y, spawn.z]} castShadow>
        <capsuleGeometry args={[0.5, 1, 4, 8]} />
        <meshStandardMaterial color="#3b82f6" />
        <Text position={[0, 1.2, 0]} fontSize={0.3} color="white" anchorX="center" anchorY="middle">
          Player
        </Text>
      </mesh>

      {/* NPC Placeholder (Green Capsule) */}
      <mesh position={[5, 1, 5]} castShadow>
        <capsuleGeometry args={[0.5, 1, 4, 8]} />
        <meshStandardMaterial color="#22c55e" />
        <Text position={[0, 1.2, 0]} fontSize={0.3} color="white" anchorX="center" anchorY="middle">
          {SEED_NPCS[0].name}
        </Text>
      </mesh>

      {/* Pickup Item Placeholder (Glowing Orange Sphere) */}
      <mesh position={[-5, 0.5, -5]} castShadow>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={0.8} />
        <Text position={[0, 0.6, 0]} fontSize={0.25} color="#fdba74" anchorX="center" anchorY="middle">
          Rusty Key
        </Text>
      </mesh>

      {/* Locked Door Placeholder (Brown Box) */}
      <mesh position={[0, 2, -10]} castShadow receiveShadow>
        <boxGeometry args={[2, 4, 0.2]} />
        <meshStandardMaterial color="#78350f" />
        <Text position={[0, 2.5, 0]} fontSize={0.3} color="#fca5a5" anchorX="center" anchorY="middle">
          Locked Library Door
        </Text>
      </mesh>

      {/* Camera Controls */}
      <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 2.2} />
    </>
  );
};