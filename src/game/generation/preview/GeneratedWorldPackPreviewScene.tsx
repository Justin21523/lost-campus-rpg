import React from 'react';
import { Physics, RigidBody, CuboidCollider } from '@react-three/rapier';
import { Player } from '../../player/Player';
import { FollowCamera } from '../../camera/FollowCamera';
import { ZoneFloor } from '../../world/WorldPrimitives';
import { useWorldPreviewStore } from '../../../stores/worldPreviewStore';
import { draftKind } from '../../../types/generatedDraft';
import type { GeneratedWorldPackDraft } from '../../../types/generatedWorld';
import type { IndoorLevelDraft } from '../../../types/indoorLevel';
import type { OutdoorRegionDraft } from '../../../types/outdoorRegion';
import { GeneratedWorldPackPreviewRenderer } from './GeneratedWorldPackPreviewRenderer';
import { IndoorLevelPreviewRenderer } from './indoor/IndoorLevelPreviewRenderer';
import { OutdoorRegionPreviewRenderer } from './outdoor/OutdoorRegionPreviewRenderer';

// Phase 51/53/54 — throwaway sandbox scene that renders the selected generated
// draft (world pack / indoor level / outdoor region) with primitive placeholders.
// Reuses Player + FollowCamera for walk-around inspection.
export const GeneratedWorldPackPreviewScene: React.FC = () => {
  const draft = useWorldPreviewStore((s) => s.draft);
  if (!draft) return null;
  const kind = draftKind(draft);

  return (
    <>
      {/* Neutral sandbox lighting — no day/night coupling */}
      <color attach="background" args={['#0b1120']} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[20, 30, 10]} intensity={1.1} castShadow />
      <hemisphereLight args={['#cbd5e1', '#1e293b', 0.4]} />

      <Physics gravity={[0, -9.81, 0]}>
        {kind === 'indoor' ? (
          <>
            {/* Indoor walkable surface is room/hallway platforms; add a catch floor below */}
            <RigidBody type="fixed" colliders={false}>
              <CuboidCollider args={[400, 0.5, 400]} position={[0, -12, 0]} />
            </RigidBody>
            <IndoorLevelPreviewRenderer level={draft as IndoorLevelDraft} />
          </>
        ) : kind === 'outdoor' ? (
          <>
            <ZoneFloor color="#2f3a2a" size={500} />
            <OutdoorRegionPreviewRenderer region={draft as OutdoorRegionDraft} />
          </>
        ) : (
          <>
            <ZoneFloor color="#334155" size={500} />
            <GeneratedWorldPackPreviewRenderer draft={draft as GeneratedWorldPackDraft} />
          </>
        )}
        <Player />
      </Physics>

      <FollowCamera />
    </>
  );
};
