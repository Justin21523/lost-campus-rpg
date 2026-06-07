import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Text } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SEED_BOSS_ENCOUNTERS } from '../../data/encounters';
import { getEnemyStats } from '../yokai/enemyStats';
import { useEncounterStore } from '../../stores/encounterStore';
import type { BattlePhase, BattleVisualEventType } from '../../types/encounter';
import { resolveYokaiVisual } from '../yokai/YokaiModelResolver';
import type { ResolvedModelType, ResolvedYokaiVisual } from '../yokai/YokaiModelResolver';
import { YokaiGlbModel } from '../yokai/YokaiGlbModel';
import { PLAYER_MEMBER_ID } from '../yokai/battleParty';
import { PLAYER_MODEL_ASSET_ID } from '../../data/yokaiModelAssets';

type Vec3 = [number, number, number];

const PLAYER_SLOTS: Vec3[] = [
  [-3.0, 1.15, 0],
  [-4.2, 1.15, -1.7],
  [-4.2, 1.15, 1.7],
];
const ENEMY_POSITION: Vec3 = [3.2, 1.15, 0];
const ATTACK_MS = 650;

const stubGeometry = (modelType: ResolvedModelType | undefined) => {
  switch (modelType) {
    case 'capsule': return <capsuleGeometry args={[0.6, 1.1, 8, 18]} />;
    case 'box': return <boxGeometry args={[1.3, 1.3, 1.3]} />;
    case 'cone': return <coneGeometry args={[0.85, 1.7, 16]} />;
    case 'customStub': return <octahedronGeometry args={[1.0, 0]} />;
    default: return <sphereGeometry args={[0.95, 32, 32]} />;
  }
};

const CAMERA_HOME = new THREE.Vector3(0, 4.2, 8.5);
const SHAKE_DURATION = 0.32;
const shakeOffset = new THREE.Vector3();

// Camera with an impact shake: each new damaging visual event restarts a short,
// decaying positional jitter whose amplitude scales with the hit's weight.
const BattleCamera = ({ shakeKey, shakeAmp }: { shakeKey: number; shakeAmp: number }) => {
  const { camera } = useThree();
  const shake = useRef({ key: -1, t: SHAKE_DURATION });
  useFrame((_, delta) => {
    if (shake.current.key !== shakeKey) shake.current = { key: shakeKey, t: 0 };
    camera.position.lerp(CAMERA_HOME, 0.08);
    if (shake.current.t < SHAKE_DURATION && shakeAmp > 0) {
      shake.current.t += delta;
      const decay = 1 - shake.current.t / SHAKE_DURATION;
      const amp = shakeAmp * decay * decay;
      shakeOffset.set((Math.random() * 2 - 1) * amp, (Math.random() * 2 - 1) * amp * 0.7, 0);
      camera.position.add(shakeOffset);
    }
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

const CombatantPlatform = ({ side, isBoss }: { side: 'player' | 'enemy'; isBoss?: boolean }) => {
  const position = side === 'player' ? [-3.2, 0.08, 0] : [3.2, 0.08, 0];
  const color = side === 'player' ? '#0e7490' : isBoss ? '#86198f' : '#991b1b';
  return (
    <group position={position as Vec3}>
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
      {[-3.8, -1.9, 1.9, 3.8].map((x) => (
        <mesh key={x} position={[x, 0, 0.16]}>
          <boxGeometry args={[0.08, 2.8, 0.08]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.55} />
        </mesh>
      ))}
    </group>
  );
};

// Primitive fallback fighter (used when a yokai has no ready GLB model).
const StubFighterMesh = ({ side, visual, isBoss, active, isLead, isHit }: { side: 'player' | 'enemy'; visual: ResolvedYokaiVisual | null; isBoss?: boolean; active: boolean; isLead?: boolean; isHit?: boolean }) => {
  const color = side === 'player' ? '#22d3ee' : visual?.color ?? (isBoss ? '#c026d3' : '#ef4444');
  const emissive = isHit ? '#ffffff' : (side === 'player' ? '#0e7490' : isBoss ? '#7e22ce' : '#991b1b');
  const emissiveIntensity = isHit ? 1.8 : (active && isLead ? 1.1 : active ? 0.75 : 0.38);
  return (
    <>
      <mesh castShadow>
        {side === 'player' ? <capsuleGeometry args={[0.62, 1.15, 8, 18]} /> : stubGeometry(visual?.modelType)}
        <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={emissiveIntensity} roughness={0.45} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.05, 0]}>
        <ringGeometry args={[0.95, 1.08, 32]} />
        <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={active && isLead ? 1.2 : active ? 0.75 : 0.25} transparent opacity={0.8} />
      </mesh>
      {isLead && active && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.04, 0]}>
          <ringGeometry args={[1.15, 1.32, 40]} />
          <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.9} transparent opacity={0.7} />
        </mesh>
      )}
    </>
  );
};

interface FighterProps {
  yokaiId?: string;
  name: string;
  side: 'player' | 'enemy';
  basePosition: Vec3;
  isBoss?: boolean;
  isActor: boolean;
  isTarget: boolean;
  active: boolean;
  isLead?: boolean;
  visualEventId: number;
  visualEventType: BattleVisualEventType;
  phase: BattlePhase;
  isHit: boolean;
}

const BattleFighter = ({
  yokaiId, name, side, basePosition, isBoss, isActor, isTarget, active, isLead, visualEventId, visualEventType, phase, isHit,
}: FighterProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const flashRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const lastEventIdRef = useRef(0);
  const eventStartRef = useRef(-10);
  const [motion, setMotion] = useState('idle');

  // Impact tint: gold for a Soultimate landing, cyan for a normal player hit on an
  // enemy, red when the player side is struck. Works for GLB and stub alike.
  const isSkillEvent = visualEventType === 'PlayerSkill' || visualEventType === 'PlayerSoultimate';
  const impactColor = side === 'player' ? '#f87171' : isSkillEvent ? '#fde047' : '#38bdf8';

  const visual = useMemo(
    () => (yokaiId ? resolveYokaiVisual({ yokaiId, purpose: side === 'enemy' ? (isBoss ? 'boss' : 'enemy') : 'field', tags: { isDiscovered: true } }) : null),
    [yokaiId, side, isBoss],
  );
  // Player fallback member uses the player avatar model directly.
  const assetId = yokaiId === PLAYER_MEMBER_ID
    ? PLAYER_MODEL_ASSET_ID
    : (visual && visual.modelStatus === 'ready' ? visual.modelAssetId : undefined);
  const scale = isBoss ? 1.3 : 1;

  // Transient named animation: pick the motion when a new visual event arrives
  // (adjust-state-during-render), then revert to idle after a short window.
  const [seenEventId, setSeenEventId] = useState(visualEventId);
  if (visualEventId !== seenEventId) {
    setSeenEventId(visualEventId);
    const m = isActor ? (isSkillEvent ? 'skill' : 'attack') : isTarget ? 'hurt' : 'idle';
    setMotion(m);
  }
  useEffect(() => {
    if (motion === 'idle') return;
    const t = setTimeout(() => setMotion('idle'), ATTACK_MS);
    return () => clearTimeout(t);
  }, [motion, seenEventId]);

  // Phase-level animation override (win/lose poses).
  const phaseMotion = phase === 'Victory' && side === 'player' ? 'victory'
    : phase === 'Defeat' && side === 'player' ? 'hurt'
      : null;
  const playMotion = phaseMotion ?? motion;

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    if (lastEventIdRef.current !== visualEventId) {
      lastEventIdRef.current = visualEventId;
      eventStartRef.current = clock.elapsedTime;
    }
    const eventAge = clock.elapsedTime - eventStartRef.current;
    const eventActive = eventAge >= 0 && eventAge < 0.55;
    const arc = eventActive ? Math.sin((eventAge / 0.55) * Math.PI) : 0;

    let xOffset = 0;
    let zOffset = 0;
    if (eventActive && isActor) xOffset += (side === 'player' ? 1 : -1) * arc * 0.55;
    if (eventActive && isTarget) {
      xOffset += Math.sin(eventAge * 46) * 0.08;
      zOffset += Math.cos(eventAge * 38) * 0.05;
    }
    const bob = Math.sin(clock.elapsedTime * 2) * 0.04;
    groupRef.current.position.set(basePosition[0] + xOffset, basePosition[1] + bob, basePosition[2] + zOffset);

    // Impact VFX — only on the fighter being struck this event.
    const struck = isTarget && eventAge >= 0 && eventAge < 0.5;
    if (flashRef.current) {
      const mat = flashRef.current.material as THREE.MeshBasicMaterial;
      const k = struck ? Math.max(0, 1 - eventAge / 0.4) : 0;
      flashRef.current.visible = k > 0.02;
      mat.opacity = 0.6 * k;
      flashRef.current.scale.setScalar(1 + (1 - k) * 0.35);
    }
    if (ringRef.current) {
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      const k = struck ? eventAge / 0.5 : 1;
      ringRef.current.visible = struck;
      if (struck) {
        ringRef.current.scale.setScalar(0.6 + k * 2.4);
        mat.opacity = 0.75 * (1 - k);
      }
    }
  });

  return (
    <group ref={groupRef} position={basePosition} rotation={[0, side === 'player' ? Math.PI / 2 : -Math.PI / 2, 0]} scale={scale}>
      {assetId ? (
        <Suspense fallback={<StubFighterMesh side={side} visual={visual} isBoss={isBoss} active={active} isLead={isLead} isHit={isHit} />}>
          <YokaiGlbModel assetId={assetId} motion={playMotion} />
        </Suspense>
      ) : (
        <StubFighterMesh side={side} visual={visual} isBoss={isBoss} active={active} isLead={isLead} isHit={isHit} />
      )}

      {/* Impact flash (additive sphere over the model) + ground shockwave ring. */}
      <mesh ref={flashRef} visible={false}>
        <sphereGeometry args={[0.95, 16, 16]} />
        <meshBasicMaterial color={impactColor} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh ref={ringRef} visible={false} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.0, 0]}>
        <ringGeometry args={[0.5, 0.7, 40]} />
        <meshBasicMaterial color={impactColor} transparent opacity={0} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* Name faces the camera regardless of fighter facing. */}
      <Text
        position={[0, side === 'player' ? 1.7 : 1.9, 0]}
        rotation={[0, side === 'player' ? -Math.PI / 2 : Math.PI / 2, 0]}
        fontSize={0.26}
        color="#f8fafc"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        {name}
      </Text>
    </group>
  );
};

export const BattleScene = () => {
  const members = useEncounterStore((s) => s.members);
  const currentEnemyId = useEncounterStore((s) => s.currentEnemyId);
  const battlePhase = useEncounterStore((s) => s.battlePhase);
  const visualEventId = useEncounterStore((s) => s.visualEventId);
  const visualEventType = useEncounterStore((s) => s.visualEventType);

  const enemyStats = currentEnemyId ? getEnemyStats(currentEnemyId) : null;
  const isBoss = useMemo(
    () => !!currentEnemyId && SEED_BOSS_ENCOUNTERS.some((b) => b.enemyYokaiId === currentEnemyId),
    [currentEnemyId],
  );

  if (!enemyStats || !currentEnemyId) return null;

  const front = members.filter((m) => !m.fainted).slice(0, PLAYER_SLOTS.length);
  const playerActs = visualEventType === 'PlayerAttack' || visualEventType === 'PlayerSkill' || visualEventType === 'PlayerSoultimate';
  const enemyActs = visualEventType === 'EnemyAttack';

  // Camera shake amplitude by hit weight: Soultimate hardest, then skills, then strikes.
  const shakeAmp = visualEventType === 'PlayerSoultimate' ? 0.6
    : visualEventType === 'PlayerSkill' ? 0.45
      : visualEventType === 'EnemyAttack' ? 0.34
        : visualEventType === 'PlayerAttack' ? 0.22
          : 0;

  // Hit flash: active for the duration of the visual event window (≈ 550ms).
  const playerHit = enemyActs;
  const enemyHit = playerActs;

  return (
    <>
      <color attach="background" args={['#050816']} />
      <fog attach="fog" args={['#050816', 7, 18]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[0, 7, 5]} intensity={1.4} castShadow />
      <pointLight position={[-3, 2.8, 2.5]} intensity={2.5} color="#22d3ee" />
      <pointLight position={[3, 2.8, 2.5]} intensity={2.5} color={isBoss ? '#d946ef' : '#ef4444'} />

      <BattleCamera shakeKey={visualEventId} shakeAmp={shakeAmp} />
      <ArenaBackdrop isBoss={isBoss} />
      <ArenaRing />
      <CombatantPlatform side="player" />
      <CombatantPlatform side="enemy" isBoss={isBoss} />

      {front.map((m, i) => (
        <BattleFighter
          key={m.instanceId}
          yokaiId={m.yokaiId}
          name={m.name}
          side="player"
          basePosition={PLAYER_SLOTS[i]}
          isActor={playerActs}
          isTarget={enemyActs && i === 0}
          active={battlePhase === 'PlayerTurn'}
          isLead={i === 0}
          visualEventId={visualEventId}
          visualEventType={visualEventType}
          phase={battlePhase}
          isHit={playerHit && i === 0}
        />
      ))}

      <BattleFighter
        yokaiId={currentEnemyId}
        name={enemyStats.displayName}
        side="enemy"
        basePosition={ENEMY_POSITION}
        isBoss={isBoss}
        isActor={enemyActs}
        isTarget={playerActs}
        active={battlePhase === 'EnemyTurn' || battlePhase === 'Resolving'}
        visualEventId={visualEventId}
        visualEventType={visualEventType}
        phase={battlePhase}
        isHit={enemyHit}
      />
    </>
  );
};
