import React from 'react';
import { Physics } from '@react-three/rapier';
import { Environment } from '../world/Environment';
import { Player } from '../player/Player';
import { FollowCamera } from '../camera/FollowCamera';

export const Scene: React.FC = () => {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />

      {/* Physics World */}
      <Physics gravity={[0, -9.81, 0]}>
        <Environment />
        <Player />
      </Physics>

      {/* Camera System */}
      <FollowCamera />
    </>
  );
};