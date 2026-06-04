import { Text } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { SEED_BOSS_ENCOUNTERS } from '../../data/encounters';
import { SEED_ENEMIES } from '../../data/enemies';
import { useEncounterStore } from '../../stores/encounterStore';
import type { BattleVisualEventType } from '../../types/encounter';

const playerPosition = new THREE.Vector3(-3.2, 1.15, 0);
const enemyPosition = new THREE.Vector3(3.2, 1.15, 0);

const BattleCamera = () => {
  const { camera } = useThree();

  useFrame(() => {
    camera.position.lerp(new THREE.Vector3(0, 4.2, 8.5), 0.08);
    camera.lookAt(0, 1.1, 0);
  });

  return null;
};

const ArenaRing = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[5.2, 64]} />
      <meshStandardMaterial color="#172033" roughness={0.65} metalness={0.1} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
      <ringGeometry args={[2.9, 3.05, 64]} />
      <meshStandardMaterial color="#38bdf8" emissive="#0891b2" emissiveIntensity={0.35} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
      <ringGeometry args={[4.8, 5.05, 64]} />
      <meshStandardMaterial color="#a855f7" emissive="#7e22ce" emissiveIntensity={0.25} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
      <planeGeometry args={[18, 18]} />
      <meshStandardMaterial color="#050816" roughness={0.9} />
    </mesh>
  </group>
);

const CombatantModel = ({
  name,
  side,
  active,
  visualEventId,
  visualEventType,
  isBoss,
}: {
  name: string;
  side: 'player' | 'enemy';
  active: boolean;
  visualEventId: number;
  visualEventType: BattleVisualEventType;
  isBoss?: boolean;
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const lastEventIdRef = useRef(0);
  const eventStartRef = useRef(-10);
  const position = side === 'player' ? playerPosition : enemyPosition;
  const color = side === 'player' ? '#22d3ee' : isBoss ? '#c026d3' : '#ef4444';
  const emissive = side === 'player' ? '#0e7490' : isBoss ? '#7e22ce' : '#991b1b';
  const scale = isBoss ? 1.35 : 1;

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    if (lastEventIdRef.current !== visualEventId) {
      lastEventIdRef.current = visualEventId;
      eventStartRef.current = clock.elapsedTime;
    }

    const eventAge = clock.elapsedTime - eventStartRef.current;
    const eventActive = eventAge >= 0 && eventAge < 0.55;
    const eventProgress = eventActive ? eventAge / 0.55 : 1;
    const attackArc = eventActive ? Math.sin(eventProgress * Math.PI) : 0;

    const isPlayerAction =
      visualEventType === 'PlayerAttack' ||
      visualEventType === 'PlayerSkill' ||
      visualEventType === 'PlayerDefend' ||
      visualEventType === 'PlayerItem' ||
      visualEventType === 'Analyze';
    const isEnemyAction = visualEventType === 'EnemyAttack';
    const isActor =
      (side === 'player' && isPlayerAction) || (side === 'enemy' && isEnemyAction);
    const isTarget =
      (side === 'enemy' &&
        (visualEventType === 'PlayerAttack' || visualEventType === 'PlayerSkill')) ||
      (side === 'player' && isEnemyAction);

    let xOffset = 0;
    let zOffset = 0;
    let scaleBoost = 0;

    if (eventActive && isActor) {
      const direction = side === 'player' ? 1 : -1;
      const lungeDistance =
        visualEventType === 'PlayerDefend' ||
        visualEventType === 'PlayerItem' ||
        visualEventType === 'Analyze'
          ? 0.1
          : 0.58;
      xOffset += direction * attackArc * lungeDistance;
      scaleBoost +=
        visualEventType === 'PlayerSkill' || visualEventType === 'PlayerItem'
          ? attackArc * 0.18
          : attackArc * 0.08;
    }

    if (eventActive && isTarget) {
      xOffset += Math.sin(eventAge * 46) * 0.08;
      zOffset += Math.cos(eventAge * 38) * 0.05;
      scaleBoost += attackArc * 0.05;
    }

    const pulse = active ? Math.sin(clock.elapsedTime * 6) * 0.06 : 0;
    groupRef.current.position.set(
      position.x + xOffset,
      position.y + Math.sin(clock.elapsedTime * 2) * 0.04,
      position.z + zOffset
    );
    groupRef.current.scale.setScalar(scale + pulse + scaleBoost);
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh castShadow>
        {side === 'player' ? (
          <capsuleGeometry args={[0.62, 1.15, 8, 18]} />
        ) : (
          <sphereGeometry args={[0.95, 32, 32]} />
        )}
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={active ? 0.75 : 0.38}
          roughness={0.45}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.05, 0]}>
        <ringGeometry args={[0.95, 1.08, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={active ? 0.75 : 0.25}
          transparent
          opacity={0.8}
        />
      </mesh>
      <Text
        position={[0, side === 'player' ? 1.55 : 1.75, 0]}
        fontSize={0.28}
        color="#f8fafc"
        anchorX="center"
        anchorY="middle"
      >
        {name}
      </Text>
    </group>
  );
};

export const BattleScene = () => {
  const currentEnemyId = useEncounterStore((state) => state.currentEnemyId);
  const battlePhase = useEncounterStore((state) => state.battlePhase);
  const visualEventId = useEncounterStore((state) => state.visualEventId);
  const visualEventType = useEncounterStore((state) => state.visualEventType);

  const enemyStats = currentEnemyId ? SEED_ENEMIES[currentEnemyId] : null;
  const isBoss = useMemo(
    () => !!currentEnemyId && SEED_BOSS_ENCOUNTERS.some((boss) => boss.enemyYokaiId === currentEnemyId),
    [currentEnemyId]
  );

  if (!enemyStats) return null;

  return (
    <>
      <color attach="background" args={['#050816']} />
      <fog attach="fog" args={['#050816', 7, 18]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[0, 7, 5]} intensity={1.4} castShadow />
      <pointLight position={[-3, 2.8, 2.5]} intensity={2.5} color="#22d3ee" />
      <pointLight position={[3, 2.8, 2.5]} intensity={2.5} color={isBoss ? '#d946ef' : '#ef4444'} />

      <BattleCamera />
      <ArenaRing />
      <CombatantModel
        name="You"
        side="player"
        active={battlePhase === 'PlayerTurn'}
        visualEventId={visualEventId}
        visualEventType={visualEventType}
      />
      <CombatantModel
        name={enemyStats.displayName}
        side="enemy"
        active={battlePhase === 'EnemyTurn' || battlePhase === 'Resolving'}
        visualEventId={visualEventId}
        visualEventType={visualEventType}
        isBoss={isBoss}
      />
    </>
  );
};
