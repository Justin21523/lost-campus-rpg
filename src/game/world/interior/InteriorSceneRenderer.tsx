import { Color } from 'three';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import type { InteriorScene } from '../../../types/interior';
import type { EnvironmentTheme } from '../../../types/environment';
import { EncounterTrigger } from '../../interaction/EncounterTrigger';
import { InteriorRoomRenderer } from './InteriorRoomRenderer';
import { HallwayRenderer } from './HallwayRenderer';
import { StairwellRenderer } from './StairwellRenderer';
import { InteriorDecorationRenderer } from './InteriorDecorationRenderer';
import { IndoorExplorationPointRenderer } from './IndoorExplorationPointRenderer';
import { IndoorPlacementsRenderer } from './IndoorPlacementsRenderer';
import { IndoorLabelRenderer } from './IndoorLabelRenderer';

interface InteriorSceneRendererProps {
  scene: InteriorScene;
  theme: EnvironmentTheme;
}

// Renders a whole multi-floor interior: rooms, hallways, stairwells, decorations,
// exploration points, indoor NPC/yokai/quest placeholders and hostile encounters.
const plateColor = (theme: EnvironmentTheme): string =>
  `#${new Color(theme.groundColor).multiplyScalar(1.05).getHexString()}`;
const baseColor = (theme: EnvironmentTheme): string =>
  `#${new Color(theme.groundColor).multiplyScalar(0.7).getHexString()}`;

export const InteriorSceneRenderer = ({ scene, theme }: InteriorSceneRendererProps) => (
  <>
    {/* effectively-infinite base floor so the player can never fall into the void */}
    <RigidBody type="fixed" colliders={false} position={[0, -0.35, 0]}>
      <CuboidCollider args={[400, 0.2, 400]} />
      <mesh receiveShadow>
        <boxGeometry args={[800, 0.4, 800]} />
        <meshStandardMaterial color={baseColor(theme)} roughness={0.98} />
      </mesh>
    </RigidBody>

    {/* solid floor plates per level (prevent fall-through; stairwell columns left open) */}
    {scene.floorPlates.map((plate) => (
      <RigidBody key={plate.id} type="fixed" colliders={false} position={plate.center}>
        <CuboidCollider args={[plate.size[0] / 2, 0.15, plate.size[1] / 2]} />
        <mesh receiveShadow>
          <boxGeometry args={[plate.size[0], 0.3, plate.size[1]]} />
          <meshStandardMaterial color={plateColor(theme)} roughness={0.97} />
        </mesh>
      </RigidBody>
    ))}

    {scene.rooms.map((room) => (
      <InteriorRoomRenderer
        key={room.id}
        room={room}
        entrances={scene.entrances.filter((e) => e.roomId === room.id)}
        theme={theme}
      />
    ))}

    {scene.hallways.map((hall) => (
      <HallwayRenderer key={hall.id} hallway={hall} theme={theme} />
    ))}

    {scene.stairwells.map((stair) => (
      <StairwellRenderer key={stair.id} stairwell={stair} theme={theme} />
    ))}

    <InteriorDecorationRenderer decorations={scene.decorations} />
    <IndoorExplorationPointRenderer points={scene.explorationPoints} />
    <IndoorPlacementsRenderer
      npcs={scene.npcPlacements}
      yokai={scene.yokaiPlacements}
      questMarkers={scene.questMarkers}
    />

    {scene.hostileEncounters.map((enc, i) => (
      <EncounterTrigger key={`he-${i}`} enemyId={enc.enemyId} position={enc.position} label={enc.label} />
    ))}

    <IndoorLabelRenderer scene={scene} />
  </>
);
