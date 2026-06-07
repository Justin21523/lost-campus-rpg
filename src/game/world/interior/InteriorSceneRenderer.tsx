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
import { EditablePlacement, ProxyBox } from '../../edit/EditablePlacement';
import { objKey } from '../../edit/sceneEditMerge';
import { useIsAreaClearActive } from '../../../stores/sceneEditStore';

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

export const InteriorSceneRenderer = ({ scene, theme }: InteriorSceneRendererProps) => {
  const cleared = useIsAreaClearActive();
  return (
  <>
    {/* effectively-infinite base floor so the player can never fall into the void */}
    <RigidBody type="fixed" colliders={false} position={[0, -0.35, 0]}>
      <CuboidCollider args={[400, 0.2, 400]} />
      <mesh receiveShadow>
        <boxGeometry args={[800, 0.4, 800]} />
        <meshStandardMaterial color={baseColor(theme)} roughness={0.98} />
      </mesh>
    </RigidBody>

    {/* solid floor plates per level — editable (movable) via center swap */}
    {scene.floorPlates.map((plate) => (
      <EditablePlacement
        key={plate.id}
        objKey={objKey(scene.id, 'platform', `plate_${plate.id}`)}
        basePosition={plate.center}
        proxy={<ProxyBox size={[plate.size[0], 0.4, plate.size[1]]} color="#9ca3af" />}
        editVisual={<mesh><boxGeometry args={[plate.size[0], 0.3, plate.size[1]]} /><meshStandardMaterial color={plateColor(theme)} roughness={0.97} /></mesh>}
        render={(m) => (
          <RigidBody type="fixed" colliders={false} position={m.position}>
            <CuboidCollider args={[plate.size[0] / 2, 0.15, plate.size[1] / 2]} />
            <mesh receiveShadow>
              <boxGeometry args={[plate.size[0], 0.3, plate.size[1]]} />
              <meshStandardMaterial color={plateColor(theme)} roughness={0.97} />
            </mesh>
          </RigidBody>
        )}
      />
    ))}

    {scene.rooms.map((room) => (
      <EditablePlacement
        key={room.id}
        objKey={objKey(scene.id, 'structure', `room_${room.id}`)}
        basePosition={room.center}
        proxy={<ProxyBox size={room.size} color="#d8cfc2" />}
        editVisual={<mesh position={[0, room.size[1] / 2, 0]}><boxGeometry args={room.size} /><meshStandardMaterial color="#d8cfc2" transparent opacity={0.4} /></mesh>}
        render={(m) => (
          <InteriorRoomRenderer
            room={{ ...room, center: m.position }}
            entrances={scene.entrances.filter((e) => e.roomId === room.id)}
            theme={theme}
          />
        )}
      />
    ))}

    {scene.hallways.map((hall) => (
      <EditablePlacement
        key={hall.id}
        objKey={objKey(scene.id, 'structure', `hall_${hall.id}`)}
        basePosition={hall.center}
        proxy={<ProxyBox size={hall.size} color="#cbd5e1" />}
        editVisual={<mesh position={[0, hall.size[1] / 2, 0]}><boxGeometry args={hall.size} /><meshStandardMaterial color="#cbd5e1" transparent opacity={0.4} /></mesh>}
        render={(m) => <HallwayRenderer hallway={{ ...hall, center: m.position }} theme={theme} />}
      />
    ))}

    {scene.stairwells.map((stair) => (
      <EditablePlacement
        key={stair.id}
        objKey={objKey(scene.id, 'structure', `stair_${stair.id}`)}
        basePosition={stair.center}
        proxy={<ProxyBox size={[stair.size[0], stair.size[1], stair.size[2]]} color="#a8a29e" />}
        editVisual={<mesh position={[0, stair.size[1] / 2, 0]}><boxGeometry args={[stair.size[0], stair.size[1], stair.size[2]]} /><meshStandardMaterial color="#a8a29e" transparent opacity={0.4} /></mesh>}
        render={(m) => <StairwellRenderer stairwell={{ ...stair, center: m.position }} theme={theme} />}
      />
    ))}

    <InteriorDecorationRenderer areaId={scene.id} decorations={scene.decorations} />
    {!cleared && <IndoorExplorationPointRenderer points={scene.explorationPoints} />}
    <IndoorPlacementsRenderer
      areaId={scene.id}
      npcs={scene.npcPlacements}
      yokai={scene.yokaiPlacements}
      questMarkers={scene.questMarkers}
    />

    {!cleared && scene.hostileEncounters.map((enc, i) => (
      <EncounterTrigger key={`he-${i}`} enemyId={enc.enemyId} position={enc.position} label={enc.label} />
    ))}

    <IndoorLabelRenderer scene={scene} />
  </>
  );
};
