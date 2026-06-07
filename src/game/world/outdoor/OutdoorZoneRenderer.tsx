import { Text } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import type { ElevationArea, OutdoorZone } from '../../../types/outdoor';
import type { EnvironmentTheme } from '../../../types/environment';
import { BIOME_RULES } from '../../../data/outdoorZones';
import { useWorldDebug } from '../../debug/useWorldDebug';
import { EncounterTrigger } from '../../interaction/EncounterTrigger';
import { RandomEventTriggerRenderer } from '../RandomEventTriggerRenderer';
import { TerrainPatchRenderer } from './TerrainPatchRenderer';
import { RoadNetworkRenderer } from './RoadNetworkRenderer';
import { WaterAreaRenderer } from './WaterAreaRenderer';
import { BridgeRenderer } from './BridgeRenderer';
import { LandmarkRenderer } from './LandmarkRenderer';
import { OutdoorDecorationRenderer } from './OutdoorDecorationRenderer';
import { OutdoorExplorationPointRenderer } from './OutdoorExplorationPointRenderer';
import { OutdoorSpawnRenderer } from './OutdoorSpawnRenderer';
import { EditablePlacement, ProxyBox } from '../../edit/EditablePlacement';
import { objKey } from '../../edit/sceneEditMerge';
import { useIsAreaClearActive } from '../../../stores/sceneEditStore';

const ElevationPlatform = ({ area }: { area: ElevationArea }) => {
  const [cx, cy, cz] = area.center;
  const [w, d] = area.size;
  const h = area.height;
  const color = area.color ?? '#6b6357';

  let ramp: React.ReactNode = null;
  if (area.ramp) {
    const { side, length } = area.ramp;
    const hyp = Math.hypot(length, h);
    const angle = Math.atan2(h, length);
    const y = cy + h / 2;
    if (side === 'south') {
      ramp = (
        <RigidBody type="fixed" colliders={false} position={[cx, y, cz + d / 2 + length / 2]} rotation={[angle, 0, 0]}>
          <CuboidCollider args={[w / 2, 0.2, hyp / 2]} />
          <mesh receiveShadow><boxGeometry args={[w, 0.4, hyp]} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>
        </RigidBody>
      );
    } else if (side === 'north') {
      ramp = (
        <RigidBody type="fixed" colliders={false} position={[cx, y, cz - d / 2 - length / 2]} rotation={[-angle, 0, 0]}>
          <CuboidCollider args={[w / 2, 0.2, hyp / 2]} />
          <mesh receiveShadow><boxGeometry args={[w, 0.4, hyp]} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>
        </RigidBody>
      );
    } else if (side === 'east') {
      ramp = (
        <RigidBody type="fixed" colliders={false} position={[cx + w / 2 + length / 2, y, cz]} rotation={[0, 0, -angle]}>
          <CuboidCollider args={[hyp / 2, 0.2, d / 2]} />
          <mesh receiveShadow><boxGeometry args={[hyp, 0.4, d]} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>
        </RigidBody>
      );
    } else {
      ramp = (
        <RigidBody type="fixed" colliders={false} position={[cx - w / 2 - length / 2, y, cz]} rotation={[0, 0, angle]}>
          <CuboidCollider args={[hyp / 2, 0.2, d / 2]} />
          <mesh receiveShadow><boxGeometry args={[hyp, 0.4, d]} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>
        </RigidBody>
      );
    }
  }

  return (
    <>
      <RigidBody type="fixed" colliders={false} position={[cx, cy + h / 2, cz]}>
        <CuboidCollider args={[w / 2, h / 2, d / 2]} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial color={color} roughness={0.96} />
        </mesh>
      </RigidBody>
      {ramp}
    </>
  );
};

interface OutdoorZoneRendererProps {
  zone: OutdoorZone;
  theme: EnvironmentTheme;
}

// Renders a whole authored outdoor zone: terrain, elevation, water, bridges,
// roads, landmarks, decorations, exploration, spawns, hostiles, random events.
export const OutdoorZoneRenderer = ({ zone }: OutdoorZoneRendererProps) => {
  const { showBiomeLabels } = useWorldDebug();
  const biome = BIOME_RULES[zone.biomeType];
  const cleared = useIsAreaClearActive();

  return (
    <>
      <TerrainPatchRenderer areaId={zone.id} patches={zone.terrainPatches} biome={biome} />
      {zone.elevationAreas.map((a) => (
        <EditablePlacement
          key={a.id}
          objKey={objKey(zone.id, 'platform', `elev_${a.id}`)}
          basePosition={a.center}
          proxy={<ProxyBox size={[a.size[0], a.height, a.size[1]]} color="#a8a29e" />}
          editVisual={(
            <mesh position={[0, a.height / 2, 0]}>
              <boxGeometry args={[a.size[0], a.height, a.size[1]]} />
              <meshStandardMaterial color={a.color ?? '#6b6357'} roughness={0.96} />
            </mesh>
          )}
          render={(m) => <ElevationPlatform area={{ ...a, center: m.position }} />}
        />
      ))}
      <WaterAreaRenderer areaId={zone.id} water={zone.water} color={biome.waterColor} />
      <BridgeRenderer areaId={zone.id} bridges={zone.bridges} />
      <RoadNetworkRenderer areaId={zone.id} roads={zone.roads} color={biome.roadColor} />
      <LandmarkRenderer areaId={zone.id} landmarks={zone.landmarks} />
      <OutdoorDecorationRenderer areaId={zone.id} decorations={zone.decorations} />
      {!cleared && <OutdoorExplorationPointRenderer points={zone.explorationPoints} />}
      {!cleared && <OutdoorSpawnRenderer spawns={zone.spawnPoints} />}

      {zone.hostileEncounters.map((enc, i) => (
        <EncounterTrigger key={`oze-${i}`} enemyId={enc.enemyId} position={enc.position} label={enc.label} />
      ))}
      {!cleared && zone.randomEvents.length > 0 && <RandomEventTriggerRenderer events={zone.randomEvents} />}

      {showBiomeLabels && (
        <Text position={[0, 12, 0]} fontSize={1} color="#fde047" outlineWidth={0.04} outlineColor="#000" anchorX="center" anchorY="middle">
          {`${zone.displayName} · ${zone.biomeType}`}
        </Text>
      )}
    </>
  );
};
