import { Text } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { SEED_BOSS_ENCOUNTERS } from '../../data/encounters';
import { getEnemyStats } from '../yokai/enemyStats';
import { useEncounterStore } from '../../stores/encounterStore';
import type { BattleVisualEventType } from '../../types/encounter';
import { resolveYokaiVisual } from '../yokai/YokaiModelResolver';
import type { ResolvedModelType } from '../yokai/YokaiModelResolver';

const enemyGeometry = (modelType: ResolvedModelType | undefined) => {
  switch (modelType) {
    case 'capsule': return <capsuleGeometry args={[0.6, 1.1, 8, 18]} />;
    case 'box': return <boxGeometry args={[1.3, 1.3, 1.3]} />;
    case 'cone': return <coneGeometry args={[0.85, 1.7, 16]} />;
    case 'customStub': return <octahedronGeometry args={[1.0, 0]} />;
    default: return <sphereGeometry args={[0.95, 32, 32]} />;
  }
};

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
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
      <ringGeometry args={[1.55, 1.62, 64]} />
      <meshStandardMaterial color="#facc15" emissive="#ca8a04" emissiveIntensity={0.22} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
      <planeGeometry args={[0.08, 9.4]} />
      <meshStandardMaterial color="#64748b" emissive="#334155" emissiveIntensity={0.2} />
    </mesh>
  </group>
);

const CombatantPlatform = ({
  side,
  isBoss,
}: {
  side: 'player' | 'enemy';
  isBoss?: boolean;
}) => {
  const position = side === 'player' ? [-3.2, 0.08, 0] : [3.2, 0.08, 0];
  const color = side === 'player' ? '#0e7490' : isBoss ? '#86198f' : '#991b1b';

  return (
    <group position={position as [number, number, number]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <cylinderGeometry args={[1.55, 1.8, 0.16, 40]} />
        <meshStandardMaterial color="#111827" roughness={0.62} metalness={0.18} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.11, 0]}>
        <ringGeometry args={[1.28, 1.45, 40]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
};

const ArenaBackdrop = ({ isBoss }: { isBoss: boolean }) => {
  const accent = isBoss ? '#a21caf' : '#0e7490';

  return (
    <group position={[0, 2.4, -3.6]}>
      <mesh>
        <boxGeometry args={[9.5, 3.2, 0.12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} metalness={0.12} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <boxGeometry args={[8.6, 2.35, 0.08]} />
        <meshStandardMaterial
          color="#111827"
          emissive={accent}
          emissiveIntensity={0.08}
          roughness={0.55}
        />
      </mesh>
      {[-3.8, -1.9, 1.9, 3.8].map((x) => (
        <mesh key={x} position={[x, 0, 0.16]}>
          <boxGeometry args={[0.08, 2.8, 0.08]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.55} />
        </mesh>
      ))}
    </group>
  );
};

const RotatingArenaAccents = ({ isBoss }: { isBoss: boolean }) => {
  const groupRef = useRef<THREE.Group>(null);
  const color = isBoss ? '#d946ef' : '#38bdf8';

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = clock.elapsedTime * 0.22;
  });

  return (
    <group ref={groupRef}>
      {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle) => (
        <mesh
          key={angle}
          rotation={[0, angle, 0]}
          position={[Math.cos(angle) * 4.35, 0.55, Math.sin(angle) * 4.35]}
        >
          <boxGeometry args={[0.16, 1.05, 0.16]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
        </mesh>
      ))}
    </group>
  );
};

const CombatantModel = ({
  name,
  side,
  active,
  visualEventId,
  visualEventType,
  isBoss,
  yokaiId,
}: {
  name: string;
  side: 'player' | 'enemy';
  active: boolean;
  visualEventId: number;
  visualEventType: BattleVisualEventType;
  isBoss?: boolean;
  yokaiId?: string;
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const lastEventIdRef = useRef(0);
  const eventStartRef = useRef(-10);
  const position = side === 'player' ? playerPosition : enemyPosition;
  // Enemy stub visual comes from its model profile (Phase 33); player stays a capsule.
  const enemyVisual = useMemo(
    () => (side === 'enemy' && yokaiId ? resolveYokaiVisual({ yokaiId, purpose: isBoss ? 'boss' : 'enemy', tags: { isDiscovered: true } }) : null),
    [side, yokaiId, isBoss],
  );
  const color = side === 'player' ? '#22d3ee' : enemyVisual?.color ?? (isBoss ? '#c026d3' : '#ef4444');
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
          enemyGeometry(enemyVisual?.modelType)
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

  const enemyStats = currentEnemyId ? getEnemyStats(currentEnemyId) : null;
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
      <ArenaBackdrop isBoss={isBoss} />
      <ArenaRing />
      <CombatantPlatform side="player" />
      <CombatantPlatform side="enemy" isBoss={isBoss} />
      <RotatingArenaAccents isBoss={isBoss} />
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
        yokaiId={currentEnemyId ?? undefined}
      />
    </>
  );
};
