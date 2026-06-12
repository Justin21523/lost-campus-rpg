import React from 'react';
import { Physics } from '@react-three/rapier';
import { Environment } from '../world/Environment';
import { Player } from '../player/Player';
import { FollowCamera } from '../camera/FollowCamera';
import { SceneEditorGizmo } from '../edit/SceneEditorGizmo';
import { EditModeAmbience } from '../edit/EditModeAmbience';
import { useUiStore } from '../../stores/uiStore';
import { DynamicAmbience } from '../world/DynamicAmbience';
import { WeatherParticles } from '../world/WeatherParticles';
import { BiomeParticles } from '../world/BiomeParticles';
import { NightLights } from '../world/NightLights';
import { CompanionFollower } from '../yokai/CompanionFollower';
import { ActivityArenaRenderer } from '../activity/ActivityArenaRenderer';
import { ActivityParticipantRenderer } from '../activity/ActivityParticipantRenderer';
import { ActivityTriggerRenderer } from '../activity/ActivityTriggerRenderer';
import { RaceTrackRenderer } from '../activity/RaceTrackRenderer';
import { EnemyRushRenderer } from '../activity/EnemyRushRenderer';
import { CollectionRushRenderer } from '../activity/CollectionRushRenderer';
import { HideSeekRenderer } from '../activity/HideSeekRenderer';
import { DefenseZoneRenderer } from '../activity/DefenseZoneRenderer';
import { TransformSmoke } from '../player/TransformSmoke';
import { AbilityFx } from '../player/AbilityFx';
import { SuperAbilityFx } from '../player/SuperAbilityFx';
import { AfterimageLayer } from '../player/AfterimageLayer';

export const Scene: React.FC = () => {
  const editMode = useUiStore((state) => state.editMode);
  return (
    <>
      {/* Phase 90: in Edit Mode, swap the dynamic day/night + weather for flat bright
          daylight so nothing obscures placement; otherwise the normal ambience runs. */}
      {editMode ? (
        <EditModeAmbience />
      ) : (
        <>
          {/* Real-time day/night cycle: background, fog and lighting (Phase 20) */}
          <DynamicAmbience />

          {/* Optional rain / firefly / star particle layers (Phase 21) */}
          <WeatherParticles />

          {/* Per-biome ambient particles: leaves, petals, snow, embers, wisps (Phase 60) */}
          <BiomeParticles />

          {/* Street lamps that light up at night (Phase 47) */}
          <NightLights />
        </>
      )}

      {/* Physics World */}
      <Physics gravity={[0, -9.81, 0]}>
        <Environment />
        <Player />
      </Physics>

      {/* Companion-slot yokai following the player on the map (Phase 35) */}
      <CompanionFollower />

      {/* Phase 77: Random Activity arena + participants (stub geometry) */}
      <ActivityArenaRenderer />
      <ActivityParticipantRenderer />
      <ActivityTriggerRenderer />
      {/* Phase 78: race track zones + item boxes */}
      <RaceTrackRenderer />
      {/* Phase 79: enemy rush enemies + spawn markers */}
      <EnemyRushRenderer />
      {/* Phase 80: collection items + hide-and-seek targets */}
      <CollectionRushRenderer />
      <HideSeekRenderer />
      {/* Phase 81: defense core + waves */}
      <DefenseZoneRenderer />

      {/* Phase 5b: POLI player transform / ability / super-move VFX layers (ported from the kit fork; inert
          until Phase 5c wires the Q / R / 1·2·3 / C / T keys into Player.tsx). */}
      <TransformSmoke />
      <AbilityFx />
      <SuperAbilityFx />
      <AfterimageLayer />

      {/* Camera System */}
      <FollowCamera />

      {/* Phase 89: in-game Edit Mode transform gizmo (attaches to the selected object) */}
      {editMode && <SceneEditorGizmo />}
    </>
  );
};
