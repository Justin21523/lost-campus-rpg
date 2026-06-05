import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CapsuleCollider, RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { PlayerModel } from './PlayerModel';
import { useKeyboard } from '../../hooks/useKeyboard';
import { usePlayerStore } from '../../stores/playerStore';
import { useDialogueStore } from '../../stores/dialogueStore';
import { useEncounterStore } from '../../stores/encounterStore';
import { useWorldPreviewStore } from '../../stores/worldPreviewStore';
import { getOutdoorKind, isNaturalOutdoorArea } from '../world/outdoorAreaInfo';
import { getOutdoorTerrainHeight } from '../world/terrainModel';

const SPEED = 5;
const TERRAIN_PLAYER_Y_OFFSET = 1.05;

function getWalkablePlayerY(areaId: string, x: number, z: number): number | null {
  if (!isNaturalOutdoorArea(areaId)) return null;
  return getOutdoorTerrainHeight(x, z, getOutdoorKind(areaId), areaId) + TERRAIN_PLAYER_Y_OFFSET;
}

export const Player = () => {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const keys = useKeyboard();
  const setPlayerPosition = usePlayerStore((state) => state.setPosition);
  const currentAreaId = usePlayerStore((state) => state.currentAreaId);
  const spawnRequest = usePlayerStore((state) => state.spawnRequest);
  const clearSpawnRequest = usePlayerStore((state) => state.clearSpawnRequest);
  const isDialogueActive = useDialogueStore((state) => state.isActive);
  const isInEncounter = useEncounterStore((state) => state.isInEncounter);
  // Phase 51: in sandbox preview we walk on a flat sandbox floor, so skip the
  // official-area terrain-height snapping entirely.
  const isPreviewActive = useWorldPreviewStore((state) => state.draft !== null);
  // Visual rotation state (separated from physics to prevent rolling)
  const [rotation, setRotation] = useState(0);
  // Whether the player is moving (drives idle vs walk animation)
  const [moving, setMoving] = useState(false);

  useFrame((state) => {
    if (!rigidBodyRef.current) return;

    // Apply pending teleport (zone travel or save-load spawn)
    if (spawnRequest) {
      const walkableY = isPreviewActive
        ? null
        : getWalkablePlayerY(currentAreaId, spawnRequest.x, spawnRequest.z);
      const nextSpawn = {
        x: spawnRequest.x,
        y: walkableY ?? spawnRequest.y,
        z: spawnRequest.z,
      };
      rigidBodyRef.current.setTranslation(nextSpawn, true);
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      setPlayerPosition(nextSpawn);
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
      setMoving(true);
    } else {
      // Stop horizontal movement but preserve gravity (Y velocity)
      rigidBodyRef.current.setLinvel({ x: 0, y: currentVelocity.y, z: 0 }, true);
      setMoving(false);
    }

    // 3. Update Zustand Store for UI/Debug
    const pos = rigidBodyRef.current.translation();
    const walkableY = isPreviewActive
      ? null
      : getWalkablePlayerY(currentAreaId, pos.x, pos.z);
    if (walkableY !== null) {
      const nextPosition = { x: pos.x, y: walkableY, z: pos.z };
      rigidBodyRef.current.setTranslation(nextPosition, true);
      rigidBodyRef.current.setLinvel({ x: rigidBodyRef.current.linvel().x, y: 0, z: rigidBodyRef.current.linvel().z }, true);
      setPlayerPosition(nextPosition);
    } else {
      setPlayerPosition({ x: pos.x, y: pos.y, z: pos.z });
    }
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
      
      {/* Visual model — the player is a yokai (rotates independently of physics).
          Vertical grounding is controlled by the model asset's position (Model Studio). */}
      <group rotation={[0, rotation, 0]}>
        <PlayerModel moving={moving} />
      </group>
    </RigidBody>
  );
};
