import React from 'react';
import { Physics } from '@react-three/rapier';
import { Environment } from '../world/Environment';
import { Player } from '../player/Player';
import { FollowCamera } from '../camera/FollowCamera';
import { DynamicAmbience } from '../world/DynamicAmbience';
import { WeatherParticles } from '../world/WeatherParticles';
import { NightLights } from '../world/NightLights';
import { CompanionFollower } from '../yokai/CompanionFollower';

export const Scene: React.FC = () => {
  return (
    <>
      {/* Real-time day/night cycle: background, fog and lighting (Phase 20) */}
      <DynamicAmbience />

      {/* Optional rain / firefly / star particle layers (Phase 21) */}
      <WeatherParticles />

      {/* Street lamps that light up at night (Phase 47) */}
      <NightLights />

      {/* Physics World */}
      <Physics gravity={[0, -9.81, 0]}>
        <Environment />
        <Player />
      </Physics>

      {/* Companion-slot yokai following the player on the map (Phase 35) */}
      <CompanionFollower />

      {/* Camera System */}
      <FollowCamera />
    </>
  );
};
