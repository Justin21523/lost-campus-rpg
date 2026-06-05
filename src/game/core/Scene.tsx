import React from 'react';
import { Physics } from '@react-three/rapier';
import { Environment } from '../world/Environment';
import { Player } from '../player/Player';
import { FollowCamera } from '../camera/FollowCamera';
import { DynamicAmbience } from '../world/DynamicAmbience';
import { WeatherParticles } from '../world/WeatherParticles';

export const Scene: React.FC = () => {
  return (
    <>
      {/* Real-time day/night cycle: background, fog and lighting (Phase 20) */}
      <DynamicAmbience />

      {/* Optional rain / firefly / star particle layers (Phase 21) */}
      <WeatherParticles />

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
