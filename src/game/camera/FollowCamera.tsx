import { OrbitControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { usePlayerStore } from '../../stores/playerStore';

export const FollowCamera = () => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const playerPosition = usePlayerStore((state) => state.position);

  useFrame(() => {
    if (!controlsRef.current || !playerPosition) return;

    controlsRef.current.target.set(playerPosition.x, playerPosition.y + 1, playerPosition.z);
    controlsRef.current.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI / 2.2}
      minDistance={3}
      maxDistance={15}
      enablePan={false}
      enableDamping
      dampingFactor={0.1}
    />
  );
};
