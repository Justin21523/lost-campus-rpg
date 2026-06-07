import { Suspense, useRef } from 'react';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getNpcProfile } from '../../data/npcs';
import { SEED_ITEMS } from '../../data/items';
import { SEED_DOORS } from '../../data/doors';
import { Interactable } from '../interaction/Interactable';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useDoorStore } from '../../stores/doorStore';
import { DEBUG_EXPLORATION_ENABLED } from '../debug/debugMode';
import { usePlayerStore } from '../../stores/playerStore';
import { useQuestStore } from '../../stores/questStore';
import { YokaiGlbModel } from '../yokai/YokaiGlbModel';
import type { RestPointDef } from '../../types/areaDef';

export const ZoneFloor = ({ color, size = 50 }: { color: string; size?: number }) => (
  <RigidBody type="fixed" colliders={false}>
    <CuboidCollider args={[size / 2, 0.1, size / 2]} position={[0, -0.1, 0]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[size, size, 12, 12]} />
      <meshStandardMaterial color={color} />
    </mesh>
  </RigidBody>
);

export type OutdoorBackdropKind =
  | 'campus'
  | 'forest'
  | 'shrine'
  | 'water'
  | 'beach'
  | 'road'
  | 'urban'
  | 'mountain'
  | 'farm';

export const OutdoorBackdrop = ({ kind = 'campus' }: { kind?: OutdoorBackdropKind }) => {
  const playerPosition = usePlayerStore((state) => state.position);
  const treeColor =
    kind === 'shrine' ? '#14532d'
      : kind === 'water' || kind === 'beach' ? '#0f766e'
        : kind === 'mountain' ? '#365314'
          : kind === 'urban' || kind === 'road' ? '#475569'
            : '#15803d';
  const hillColor =
    kind === 'forest' ? '#1f3d23'
      : kind === 'beach' || kind === 'water' ? '#0f5f78'
        : kind === 'road' || kind === 'urban' ? '#334155'
          : kind === 'mountain' ? '#3f3f46'
            : kind === 'farm' ? '#4d5f24'
              : '#315f33';
  const radius = 72;
  const parallaxX = (playerPosition?.x ?? 0) * 0.55;
  const parallaxZ = (playerPosition?.z ?? 0) * 0.55;
  const treePositions: Array<[number, number, number]> = [
    [-64, 0, -58],
    [-46, 0, -66],
    [-24, 0, -70],
    [2, 0, -72],
    [28, 0, -68],
    [52, 0, -62],
    [68, 0, -44],
    [-70, 0, -30],
    [-72, 0, 0],
    [-68, 0, 34],
    [70, 0, -28],
    [72, 0, 4],
    [68, 0, 36],
    [-46, 0, 65],
    [-18, 0, 70],
    [14, 0, 70],
    [42, 0, 66],
  ];

  return (
    <group position={[parallaxX, 0, parallaxZ]}>
      <mesh position={[0, -0.04, -radius]} receiveShadow>
        <boxGeometry args={[145, 1.2, 5]} />
        <meshStandardMaterial color={hillColor} />
      </mesh>
      <mesh position={[-radius, -0.04, 0]} receiveShadow>
        <boxGeometry args={[5, 1.2, 145]} />
        <meshStandardMaterial color={hillColor} />
      </mesh>
      <mesh position={[radius, -0.04, 0]} receiveShadow>
        <boxGeometry args={[5, 1.2, 145]} />
        <meshStandardMaterial color={hillColor} />
      </mesh>
      {treePositions.map((position, index) => {
        const scale = 1.5 + (index % 4) * 0.18;
        return (
          <group key={index} position={position}>
            <mesh castShadow position={[0, 1.1 * scale, 0]}>
              <cylinderGeometry args={[0.16 * scale, 0.24 * scale, 2.2 * scale, 8]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
            <mesh castShadow position={[0, 2.7 * scale, 0]}>
              <sphereGeometry args={[0.9 * scale, 10, 10]} />
              <meshStandardMaterial color={treeColor} roughness={0.95} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export const Building = ({
  position,
  color = '#a0a0a0',
}: {
  position: [number, number, number];
  color?: string;
}) => (
  <RigidBody type="fixed" position={position}>
    <CuboidCollider args={[2.5, 2.5, 2.5]} />
    <mesh castShadow receiveShadow>
      <boxGeometry args={[5, 5, 5]} />
      <meshStandardMaterial color={color} />
    </mesh>
  </RigidBody>
);

export const ZoneLabel = ({ name }: { name: string }) => (
  <Text position={[0, 6, 0]} fontSize={0.6} color="white" anchorX="center" anchorY="middle">
    {name}
  </Text>
);

// Floating ! / ? above NPCs that have associated quests.
const QuestIndicator = ({ text, color }: { text: string; color: string }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = 2.1 + Math.sin(clock.elapsedTime * 3.2) * 0.1;
  });
  return (
    <group ref={ref} position={[0, 2.1, 0]}>
      <mesh>
        <sphereGeometry args={[0.2, 10, 10]} />
        <meshStandardMaterial color="#1e1b4b" transparent opacity={0.82} />
      </mesh>
      <Text
        position={[0, 0, 0.21]}
        fontSize={0.24}
        color={color}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.015}
        outlineColor="#000000"
      >
        {text}
      </Text>
    </group>
  );
};

export const NpcPlaceholder = ({
  npcId,
  position,
  color,
  questId,
  label,
}: {
  npcId: string;
  position: [number, number, number];
  color: string;
  questId?: string;
  label?: string; // overrides the proximity prompt (editor interactionLabel)
}) => {
  const npc = getNpcProfile(npcId);
  const questStatus = useQuestStore((s) => (questId ? s.quests[questId]?.status : undefined));
  // Phase 96/100: ❗ when this NPC has a generated quest to offer; ❓ when one is waiting
  // to be turned in here.
  const hasGiverOffer = useQuestStore((s) => {
    void s.quests; // subscribe to quest changes
    return !!s.getOfferedQuestForNpc(npcId);
  });
  const hasTurnIn = useQuestStore((s) => {
    void s.quests;
    return !!s.getTurnInQuestForNpc(npcId);
  });
  if (!npc) return null;

  const indicator =
    questId
      ? questStatus === 'NotStarted' || !questStatus
        ? { text: '!', color: '#fbbf24' }
        : questStatus === 'InProgress'
          ? { text: '?', color: '#fb923c' }
          : null
      : hasTurnIn
        ? { text: '?', color: '#fb923c' }
        : hasGiverOffer
          ? { text: '!', color: '#fbbf24' }
          : null;

  // Model-ready path — swap capsule stub for a real GLB when modelStatus === 'ready'.
  const body = npc.modelStatus === 'ready' && npc.modelAssetId
    ? (
      <Suspense fallback={<mesh castShadow><capsuleGeometry args={[0.5, 1, 4, 8]} /><meshStandardMaterial color={color} /></mesh>}>
        <YokaiGlbModel assetId={npc.modelAssetId} motion={npc.animation ?? 'idle'} />
      </Suspense>
    )
    : (
      <mesh castShadow>
        <capsuleGeometry args={[0.5, 1, 4, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
    );

  return (
    <Interactable
      id={npc.id}
      type="npc"
      label={label ?? `Talk to ${npc.name}`}
      position={position}
      isSolid
      colliderArgs={[0.5, 1, 0.5]}
    >
      {body}
      <Text position={[0, 1.2, 0]} fontSize={0.3} color="white" anchorX="center" anchorY="middle">
        {npc.name}
      </Text>
      {indicator && <QuestIndicator text={indicator.text} color={indicator.color} />}
    </Interactable>
  );
};

export const RestPointInteractable = ({ def }: { def: RestPointDef }) => (
  <Interactable
    id={def.id}
    type="restPoint"
    label={def.label ?? 'Rest here'}
    position={def.position}
    isSolid={false}
    colliderArgs={[0.9, 0.5, 0.9]}
  >
    {/* Bench stub: seat + two legs */}
    <group>
      <mesh castShadow position={[0, 0.35, 0]}>
        <boxGeometry args={[1.4, 0.12, 0.48]} />
        <meshStandardMaterial color="#92400e" roughness={0.7} />
      </mesh>
      <mesh position={[-0.55, 0.0, 0]}>
        <boxGeometry args={[0.1, 0.7, 0.44]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>
      <mesh position={[0.55, 0.0, 0]}>
        <boxGeometry args={[0.1, 0.7, 0.44]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>
    </group>
    <Text position={[0, 0.9, 0]} fontSize={0.22} color="#fde68a" anchorX="center" anchorY="middle">
      {def.label ?? 'Rest Here'}
    </Text>
  </Interactable>
);

export const ItemPickup = ({
  itemId,
  position,
  color = '#fbbf24',
}: {
  itemId: string;
  position: [number, number, number];
  color?: string;
}) => {
  const item = SEED_ITEMS.find((i) => i.id === itemId);
  const isPickedUp = useInventoryStore((state) => state.isPickedUp);
  if (!item || isPickedUp(item.id)) return null;

  return (
    <Interactable
      id={item.id}
      type="item"
      label={`Pick up ${item.name}`}
      position={position}
    >
      <mesh castShadow>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} />
      </mesh>
      <Text position={[0, 0.6, 0]} fontSize={0.24} color={color} anchorX="center" anchorY="middle">
        {item.name}
      </Text>
    </Interactable>
  );
};

export const LockedDoor = ({ doorId }: { doorId: string }) => {
  const isDoorUnlocked = useDoorStore((state) => state.isUnlocked);
  const door = SEED_DOORS.find((d) => d.id === doorId);
  if (!door) return null;

  if (!DEBUG_EXPLORATION_ENABLED && !isDoorUnlocked(door.id)) {
    return (
      <Interactable
        id={door.id}
        type="door"
        label={door.label}
        position={door.position}
        isSolid
        colliderArgs={[1, 2, 0.1]}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2, 4, 0.2]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
        <Text position={[0, 2.5, 0]} fontSize={0.28} color="#fca5a5" anchorX="center" anchorY="middle">
          {door.label}
        </Text>
      </Interactable>
    );
  }

  return (
    <RigidBody type="fixed" position={door.position} colliders={false}>
      {!DEBUG_EXPLORATION_ENABLED && <CuboidCollider args={[1, 2, 0.1]} />}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2, 4, 0.2]} />
        <meshStandardMaterial color="#4ade80" />
      </mesh>
      <Text position={[0, 2.5, 0]} fontSize={0.28} color="#86efac" anchorX="center" anchorY="middle">
        {door.label} (Open)
      </Text>
    </RigidBody>
  );
};
