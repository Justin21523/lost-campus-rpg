import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CapsuleCollider, RapierRigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { useKeyboard } from '../../hooks/useKeyboard';
import { usePlayerStore } from '../../stores/playerStore';
import { useDialogueStore } from '../../stores/dialogueStore';
import { useEncounterStore } from '../../stores/encounterStore';

const SPEED = 5;

export const Player = () => {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const keys = useKeyboard();
  const setPlayerPosition = usePlayerStore((state) => state.setPosition);
  const spawnRequest = usePlayerStore((state) => state.spawnRequest);
  const clearSpawnRequest = usePlayerStore((state) => state.clearSpawnRequest);
  const isDialogueActive = useDialogueStore((state) => state.isActive);
  const isInEncounter = useEncounterStore((state) => state.isInEncounter);
  // Visual rotation state (separated from physics to prevent rolling)
  const [rotation, setRotation] = useState(0);

  useFrame((state) => {
    if (!rigidBodyRef.current) return;

    // Apply pending teleport (zone travel or save-load spawn)
    if (spawnRequest) {
      rigidBodyRef.current.setTranslation(spawnRequest, true);
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      clearSpawnRequest();
      return;
    }

    // Pause movement during dialogue OR encounter
    if (isDialogueActive || isInEncounter) {
      const currentVelocity = rigidBodyRef.current.linvel();
      rigidBodyRef.current.setLinvel({ x: 0, y: currentVelocity.y, z: 0 }, true);
      return;
    }

    // 1. Calculate Camera-Relative Movement Direction
    const camera = state.camera;
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);
    cameraDirection.y = 0; // Flatten to XZ plane
    cameraDirection.normalize();

    const right = new THREE.Vector3();
    right.crossVectors(cameraDirection, new THREE.Vector3(0, 1, 0)).normalize();

    const moveDirection = new THREE.Vector3(0, 0, 0);
    if (keys.current.forward) moveDirection.add(cameraDirection);
    if (keys.current.backward) moveDirection.sub(cameraDirection);
    if (keys.current.left) moveDirection.sub(right);
    if (keys.current.right) moveDirection.add(right);

    // 2. Apply Physics Velocity
    const currentVelocity = rigidBodyRef.current.linvel();
    
    if (moveDirection.length() > 0) {
      moveDirection.normalize();
      
      rigidBodyRef.current.setLinvel(
        { x: moveDirection.x * SPEED, y: currentVelocity.y, z: moveDirection.z * SPEED },
        true
      );

      // Rotate visual mesh to face movement direction
      const angle = Math.atan2(moveDirection.x, moveDirection.z);
      setRotation(angle);
    } else {
      // Stop horizontal movement but preserve gravity (Y velocity)
      rigidBodyRef.current.setLinvel({ x: 0, y: currentVelocity.y, z: 0 }, true);
    }

    // 3. Update Zustand Store for UI/Debug
    const pos = rigidBodyRef.current.translation();
    setPlayerPosition({ x: pos.x, y: pos.y, z: pos.z });
  });

  return (
    <RigidBody
      ref={rigidBodyRef}
      position={[0, 2, 0]}
      colliders={false}
      mass={1}
      type="dynamic"
      lockRotations // Prevent physics from rolling the capsule
    >
      {/* Physics Collider */}
      <CapsuleCollider args={[0.5, 0.5]} />
      
      {/* Visual Mesh (Rotates independently of physics body) */}
      <group rotation={[0, rotation, 0]}>
        <mesh castShadow>
          <capsuleGeometry args={[0.5, 1, 4, 8]} />
          <meshStandardMaterial color="#3b82f6" />
        </mesh>
        <Text position={[0, 1.2, 0]} fontSize={0.3} color="white" anchorX="center" anchorY="middle">
          Player
        </Text>
      </group>
    </RigidBody>
  );
};