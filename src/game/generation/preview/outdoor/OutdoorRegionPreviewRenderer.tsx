import { Text } from '@react-three/drei';
import type {
  OutdoorRegionDraft,
  ElevationArea,
  RoadPath,
  WaterArea,
  Bridge,
  Landmark,
} from '../../../../types/outdoorRegion';
import type { GeneratedTerrainPatch } from '../../../../types/generatedWorld';
import { GeneratedRenderContext, useGeneratedRenderMode } from '../renderContext';
import { useWorldPreviewStore } from '../../../../stores/worldPreviewStore';
import { GeneratedZonePreviewRenderer } from '../GeneratedZonePreviewRenderer';
import { GeneratedDecorationPreviewRenderer } from '../GeneratedDecorationPreviewRenderer';
import { GeneratedNPCPreviewRenderer } from '../GeneratedNPCPreviewRenderer';
import { GeneratedYokaiSpawnPreviewRenderer } from '../GeneratedYokaiSpawnPreviewRenderer';
import { GeneratedEventTriggerPreviewRenderer } from '../GeneratedEventTriggerPreviewRenderer';
import { GeneratedTravelGatePreviewRenderer } from '../GeneratedTravelGatePreviewRenderer';
import { EditableScenery } from '../../../edit/EditableScenery';
import { objKey } from '../../../edit/sceneEditMerge';
import { usePlayerStore } from '../../../../stores/playerStore';

const ORIGIN: [number, number, number] = [0, 0, 0];

// Phase 54 — orchestrates an outdoor region. Reuses the shared zone/decoration/
// NPC/yokai/event/gate renderers and adds outdoor geometry (terrain, elevation,
// roads/paths, water, bridges, landmarks).

const TERRAIN_COLORS: Record<string, string> = {
  ground: '#4d7c0f',
  water: '#0e7490',
  elevated: '#65a30d',
  cliff: '#78716c',
  path: '#a8a29e',
};

const TerrainPatchRenderer = ({ patch }: { patch: GeneratedTerrainPatch }) => {
  const [x, y, z] = patch.position;
  const [w, d] = patch.size;
  return (
    <mesh position={[x, y + 0.03, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial color={TERRAIN_COLORS[patch.terrainType] ?? '#4d7c0f'} />
    </mesh>
  );
};

const ElevationRenderer = ({ area }: { area: ElevationArea }) => {
  const [x, y, z] = area.position;
  const [w, d] = area.size;
  return (
    <mesh position={[x, y + area.height / 2, z]} castShadow receiveShadow>
      <boxGeometry args={[w, area.height, d]} />
      <meshStandardMaterial color="#5b8c2a" />
    </mesh>
  );
};

const RoadPathRenderer = ({ road, color }: { road: RoadPath; color: string }) => (
  <group>
    {road.points.slice(0, -1).map((p, i) => {
      const q = road.points[i + 1];
      const dx = q[0] - p[0];
      const dz = q[1] - p[1];
      const len = Math.hypot(dx, dz) || 0.1;
      const angle = Math.atan2(dz, dx);
      return (
        <mesh
          key={i}
          position={[(p[0] + q[0]) / 2, 0.06, (p[1] + q[1]) / 2]}
          rotation={[0, -angle, 0]}
          receiveShadow
        >
          <boxGeometry args={[len, 0.08, road.width]} />
          <meshStandardMaterial color={color} roughness={0.95} />
        </mesh>
      );
    })}
  </group>
);

const WaterRenderer = ({ area }: { area: WaterArea }) => {
  const [x, y, z] = area.position;
  const [w, d] = area.size;
  return (
    <mesh position={[x, y + 0.05, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial color="#0891b2" transparent opacity={0.7} />
    </mesh>
  );
};

const BridgeRenderer = ({ bridge }: { bridge: Bridge }) => {
  const [x, y, z] = bridge.position;
  const [w, h, d] = bridge.size;
  return (
    <mesh position={[x, y + h / 2 + 0.3, z]} castShadow receiveShadow>
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial color="#92745a" />
    </mesh>
  );
};

const LandmarkRenderer = ({ landmark }: { landmark: Landmark }) => {
  const [x, y, z] = landmark.position;
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 3, 0]} castShadow>
        <cylinderGeometry args={[0.6, 1, 6, 8]} />
        <meshStandardMaterial color="#d97706" emissive="#b45309" emissiveIntensity={0.3} />
      </mesh>
      <Text position={[0, 7, 0]} fontSize={0.6} color="#fde68a" anchorX="center" anchorY="middle" outlineWidth={0.03} outlineColor="#000">
        {`★ ${landmark.label}`}
      </Text>
    </group>
  );
};

const OutdoorBody = ({ region }: { region: OutdoorRegionDraft }) => {
  const { runtime } = useGeneratedRenderMode();
  const overlays = useWorldPreviewStore((s) => s.overlays);
  const showTerrain = runtime ? true : overlays.terrain;
  const showWater = runtime ? true : overlays.water;
  const showLandmarks = runtime ? true : overlays.landmarks;
  const areaId = usePlayerStore((s) => s.currentAreaId);
  const wrap = (kind: 'structure' | 'platform' | 'landmark' | 'decoration' | 'npc' | 'trigger', id: string, pos: [number, number, number], node: React.ReactNode) => (
    <EditableScenery key={id} objKey={objKey(areaId, kind, `gen_${id}`)} base={{ position: pos, rotation: ORIGIN, scale: 1 }}>{node}</EditableScenery>
  );

  return (
    <group>
      {region.zones.map((z) => (
        <GeneratedZonePreviewRenderer key={z.id} zone={z} draft={region} />
      ))}

      {showTerrain && region.terrainPatches.map((t) => wrap('structure', t.id, t.position, <TerrainPatchRenderer patch={{ ...t, position: ORIGIN }} />))}
      {region.elevationAreas.map((e) => wrap('platform', e.id, e.position, <ElevationRenderer area={{ ...e, position: ORIGIN }} />))}
      {region.roads.map((r) => wrap('structure', r.id, ORIGIN, <RoadPathRenderer road={r} color="#3f3f46" />))}
      {region.paths.map((p) => wrap('structure', p.id, ORIGIN, <RoadPathRenderer road={p} color="#a8a29e" />))}
      {showWater && region.waterAreas.map((w) => wrap('structure', w.id, w.position, <WaterRenderer area={{ ...w, position: ORIGIN }} />))}
      {region.bridges.map((b) => wrap('platform', b.id, b.position, <BridgeRenderer bridge={{ ...b, position: ORIGIN }} />))}
      {showLandmarks && region.landmarks.map((lm) => wrap('landmark', lm.id, lm.position, <LandmarkRenderer landmark={{ ...lm, position: ORIGIN }} />))}

      {region.decorations.map((d) => wrap('decoration', d.id, d.position, <GeneratedDecorationPreviewRenderer decoration={{ ...d, position: ORIGIN }} />))}
      {region.npcs.map((n) => wrap('npc', n.id, n.position, <GeneratedNPCPreviewRenderer npc={{ ...n, position: ORIGIN }} />))}
      {!runtime &&
        region.yokaiSpawns.map((s) => (
          <GeneratedYokaiSpawnPreviewRenderer key={s.id} spawn={s} draft={region} />
        ))}
      {region.randomEventTriggers.map((ev) => (
        <GeneratedEventTriggerPreviewRenderer key={ev.id} event={ev} draft={region} />
      ))}

      {/* Exploration points */}
      {region.explorationPoints.map((e) => wrap('trigger', e.id, e.position, (
        <>
          <mesh position={[0, 0.6, 0]} rotation={[0, Math.PI / 4, 0]}>
            <octahedronGeometry args={[0.4, 0]} />
            <meshStandardMaterial color="#facc15" emissive="#ca8a04" emissiveIntensity={0.5} />
          </mesh>
          <Text position={[0, 1.4, 0]} fontSize={0.3} color="#fef08a" anchorX="center" anchorY="middle" outlineWidth={0.015} outlineColor="#000">
            {`◇ ${e.label}`}
          </Text>
        </>
      )))}

      {/* Preview gates (runtime renders functional ZoneGates instead) */}
      {!runtime && region.travelGates.map((g) => (
        <GeneratedTravelGatePreviewRenderer key={g.id} gate={g} />
      ))}
    </group>
  );
};

export const OutdoorRegionPreviewRenderer = ({
  region,
  runtime = false,
}: {
  region: OutdoorRegionDraft;
  runtime?: boolean;
}) => (
  <GeneratedRenderContext.Provider value={{ runtime }}>
    <OutdoorBody region={region} />
  </GeneratedRenderContext.Provider>
);
