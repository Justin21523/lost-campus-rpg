import React from 'react';
import { Physics } from '@react-three/rapier';
import { Sky } from '@react-three/drei';
import { Environment } from '../world/Environment';
import { Player } from '../player/Player';
import { FollowCamera } from '../camera/FollowCamera';

export const Scene: React.FC = () => {
  return (
    <>
      <color attach="background" args={['#9cc9f5']} />
      <fog attach="fog" args={['#9cc9f5', 45, 130]} />
      <Sky
        distance={450000}
        sunPosition={[80, 45, 40]}
        inclination={0.48}
        azimuth={0.25}
        turbidity={7}
        rayleigh={1.8}
      />

      {/* Lighting */}
      <hemisphereLight args={['#dbeafe', '#365314', 0.8]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[18, 26, 12]} intensity={1.2} castShadow />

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
