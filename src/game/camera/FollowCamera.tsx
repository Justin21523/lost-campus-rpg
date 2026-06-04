import { OrbitControls } from '@react-three/drei';
import { usePlayerStore } from '../../stores/playerStore';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';

export const FollowCamera = () => {
  const controlsRef = useRef<any>(null);
  const playerPosition = usePlayerStore((state) => state.position);

  useFrame(() => {
    if (controlsRef.current && playerPosition) {
      // Lock camera target to player's upper body
      controlsRef.current.target.set(playerPosition.x, playerPosition.y + 1, playerPosition.z);
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      minPolarAngle={0.2} // Prevent camera from going completely top-down
      maxPolarAngle={Math.PI / 2.2} // Prevent camera from going under the floor
      minDistance={3}
      maxDistance={15}
      enablePan={false} // Disable panning, keep focus on player
      enableDamping
      dampingFactor={0.1}
    />
  );
};