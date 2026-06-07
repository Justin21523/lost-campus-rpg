import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Sparkles, ContactShadows } from '@react-three/drei';
import type { Group } from 'three';
import { useBattleStore } from '../../stores/battleStore';
import { useBattleAnimationStore } from '../../stores/battleAnimationStore';
import { BattleFormationRenderer } from './BattleFormationRenderer';
import { BattleProjectiles } from './BattleProjectiles';

// Phase 68 / environment + impact — the 3D battlefield. Players left, enemies
// right. Mouse-orbitable camera. A starlit void with drifting motes, a glowing
// dais, soft contact shadows, and a hit-shake on the battlefield group (the
// camera is owned by OrbitControls, so we shake the world instead).

function InitBattleCamera() {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    camera.position.set(0, 4.6, 9.6);
    camera.lookAt(0, 1, 0);
    // Phase 72 — drive the animation pipeline with real timers while in-battle.
    useBattleAnimationStore.getState().setEnabled(true);
    return () => {
      useBattleAnimationStore.getState().clearQueue();
      useBattleAnimationStore.getState().setEnabled(false);
    };
  }, [camera]);
  return null;
}

// Shakes its children on every attack (delayed for ranged/special to land with
// the projectile impact), giving heavy hits weight.
function BattleShakeGroup({ children }: { children: ReactNode }) {
  const lastFx = useBattleStore((s) => s.lastFx);
  const ref = useRef<Group>(null);
  const seen = useRef(0);
  const start = useRef(0);
  const amp = useRef(0);
  useFrame(() => {
    if (lastFx && lastFx.key !== seen.current) {
      seen.current = lastFx.key;
      if (lastFx.style === 'melee' || lastFx.style === 'ranged' || lastFx.style === 'special') {
        start.current = performance.now() + (lastFx.style === 'melee' ? 0 : 230);
        amp.current = lastFx.style === 'special' ? 0.32 : 0.15;
      }
    }
    if (!ref.current) return;
    const dt = (performance.now() - start.current) / 1000;
    const k = dt >= 0 && dt < 0.3 ? 1 - dt / 0.3 : 0;
    const a = amp.current * k;
    ref.current.position.set((Math.random() * 2 - 1) * a, (Math.random() * 2 - 1) * a * 0.7, 0);
  });
  return <group ref={ref}>{children}</group>;
}

function ArenaDais() {
  return (
    <group>
      <mesh position={[0, -0.2, 0]} receiveShadow>
        <cylinderGeometry args={[7.4, 8.0, 0.4, 72]} />
        <meshStandardMaterial color="#11182e" roughness={0.55} metalness={0.35} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow>
        <circleGeometry args={[7.2, 72]} />
        <meshStandardMaterial color="#0b1020" roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[6.9, 7.2, 72]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[3.4, 3.55, 72]} />
        <meshBasicMaterial color="#7c3aed" transparent opacity={0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[0.12, 13]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

export function BattleScene() {
  return (
    <>
      <color attach="background" args={['#060912']} />
      <fog attach="fog" args={['#0a1024', 16, 40]} />

      <InitBattleCamera />
      <OrbitControls
        makeDefault
        target={[0, 1, 0]}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={5}
        maxDistance={22}
        maxPolarAngle={Math.PI / 2.04}
      />

      <ambientLight intensity={0.45} />
      <hemisphereLight args={['#bae6fd', '#0b1020', 0.5]} />
      <directionalLight position={[6, 11, 7]} intensity={1.15} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-8, 4, 4]} intensity={40} color="#38bdf8" distance={30} />
      <pointLight position={[8, 4, 4]} intensity={40} color="#f472b6" distance={30} />

      <Stars radius={70} depth={40} count={1600} factor={3.5} saturation={0} fade speed={0.6} />
      <Sparkles count={70} scale={[18, 7, 14]} size={4} speed={0.35} opacity={0.7} color="#a5b4fc" />

      <BattleShakeGroup>
        <ArenaDais />
        <ContactShadows position={[0, 0.03, 0]} opacity={0.55} scale={22} blur={2.6} far={7} resolution={512} color="#000000" />
        <BattleFormationRenderer side="player" />
        <BattleFormationRenderer side="enemy" />
        <BattleProjectiles />
      </BattleShakeGroup>
    </>
  );
}
