import { Suspense, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { YokaiGlbModel } from '../yokai/YokaiGlbModel';
import type { PasserbyDef } from '../../types/areaDef';

const StubPasserby = ({ color, shape }: { color: string; shape: NonNullable<PasserbyDef['stubShape']> }) => (
  <mesh castShadow>
    {shape === 'box' ? (
      <boxGeometry args={[0.65, 1.4, 0.5]} />
    ) : shape === 'sphere' ? (
      <sphereGeometry args={[0.52, 16, 16]} />
    ) : (
      <capsuleGeometry args={[0.38, 0.85, 4, 8]} />
    )}
    <meshStandardMaterial color={color} roughness={0.78} />
  </mesh>
);

const WanderingNpc = ({ def }: { def: PasserbyDef }) => {
  const groupRef = useRef<THREE.Group>(null);
  const waypointIdxRef = useRef(0);
  const pauseElapsedRef = useRef(0);
  const movingRef = useRef(true);
  const lastMotionRef = useRef<'walk' | 'idle'>('walk');
  const [motion, setMotion] = useState<'walk' | 'idle'>('walk');

  const speed = def.speed ?? 1.5;
  const pauseDuration = def.pauseDuration ?? 1.2;
  const shape = def.stubShape ?? 'capsule';

  useFrame(({ clock }, delta) => {
    if (!groupRef.current || def.waypoints.length < 2) return;

    const nextIdx = (waypointIdxRef.current + 1) % def.waypoints.length;
    const nextWp = def.waypoints[nextIdx];
    const pos = groupRef.current.position;

    if (!movingRef.current) {
      pauseElapsedRef.current += delta;
      if (pauseElapsedRef.current >= pauseDuration) {
        movingRef.current = true;
        pauseElapsedRef.current = 0;
        waypointIdxRef.current = nextIdx;
        if (lastMotionRef.current !== 'walk') {
          lastMotionRef.current = 'walk';
          setMotion('walk');
        }
      }
      return;
    }

    const target = new THREE.Vector3(...nextWp);
    const dir = new THREE.Vector3().subVectors(target, pos);
    const dist = dir.length();

    if (dist < 0.12) {
      pos.set(...nextWp);
      movingRef.current = false;
      pauseElapsedRef.current = 0;
      if (lastMotionRef.current !== 'idle') {
        lastMotionRef.current = 'idle';
        setMotion('idle');
      }
      return;
    }

    groupRef.current.rotation.y = Math.atan2(dir.x, dir.z);
    dir.normalize().multiplyScalar(Math.min(speed * delta, dist));
    pos.add(dir);
    pos.y = def.waypoints[0][1] + Math.sin(clock.elapsedTime * 2.2) * 0.025;
  });

  const useModel = def.modelStatus === 'ready' && def.modelAssetId;

  return (
    <group ref={groupRef} position={def.waypoints[0]} scale={def.scale ?? 1}>
      {useModel ? (
        <Suspense fallback={<StubPasserby color={def.color} shape={shape} />}>
          <YokaiGlbModel assetId={def.modelAssetId!} motion={motion} />
        </Suspense>
      ) : (
        <StubPasserby color={def.color} shape={shape} />
      )}
    </group>
  );
};

export const PasserbyRenderer = ({ passersby }: { passersby: PasserbyDef[] }) => (
  <>
    {passersby.map((def) => (
      <WanderingNpc key={def.id} def={def} />
    ))}
  </>
);
