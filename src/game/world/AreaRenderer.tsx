import { AreaContentDef } from '../../types/areaDef';
import { SEED_AREAS } from '../../data/areas';
import { SEED_BOSS_ENCOUNTERS } from '../../data/encounters';
import { useQuestStore } from '../../stores/questStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import {
  ZoneFloor,
  ZoneLabel,
  Building,
  NpcPlaceholder,
  ItemPickup,
  LockedDoor,
  OutdoorBackdrop,
} from './WorldPrimitives';
import type { OutdoorBackdropKind } from './WorldPrimitives';
import { EncounterTrigger } from '../interaction/EncounterTrigger';
import { BossEncounterTrigger } from '../interaction/BossEncounterTrigger';
import { ZoneGate } from './ZoneGate';
import { YokaiPlaceholder } from '../yokai/YokaiPlaceholder';
import { RoadRenderer } from './RoadRenderer';
import { DecorationRenderer } from './DecorationRenderer';
import { RoomRenderer } from './RoomRenderer';
import { ExplorationPointTrigger } from './ExplorationPointTrigger';
import { RandomEventTriggerRenderer } from './RandomEventTriggerRenderer';
import { ProceduralOutdoorLayer } from './ProceduralOutdoorLayer';
import { TerrainReliefLayer } from './TerrainReliefLayer';
import { RegionalSetPieceLayer } from './RegionalSetPieceLayer';
import { evaluateCondition } from '../evaluateCondition';
import { DEBUG_EXPLORATION_ENABLED } from '../debug/debugMode';
import { YokaiSpawnSystem } from '../yokai/YokaiSpawnSystem';

interface AreaRendererProps {
  def: AreaContentDef;
  areaName: string;
}

const NATURAL_OUTDOOR_AREA_IDS = new Set([
  'area_shrine_path',
  'area_forest_edge',
  'area_sports_field',
  'area_shrine_grounds',
  'area_deep_forest_trail',
  'area_ancient_grove',
  'area_campus_garden',
  'area_riverside_walk',
  'area_bamboo_slope',
  'area_observation_hill',
  'area_wild_meadow',
  'area_farmland_path',
  'area_small_hill',
  'area_mountain_foot',
  'area_high_mountain_pass',
  'area_beachfront',
  'area_sandy_beach',
  'area_harbor_dock',
  'area_offshore_water',
  'area_roadside_district',
  'area_highway_interchange',
  'area_commercial_block',
  'area_residential_lane',
]);

function getOutdoorBackdropKind(areaId: string): OutdoorBackdropKind {
  if (areaId.includes('beach') || areaId.includes('sand') || areaId.includes('harbor')) return 'beach';
  if (areaId.includes('offshore') || areaId.includes('river')) return 'water';
  if (areaId.includes('road') || areaId.includes('highway')) return 'road';
  if (areaId.includes('commercial') || areaId.includes('residential')) return 'urban';
  if (areaId.includes('mountain') || areaId.includes('hill')) return 'mountain';
  if (areaId.includes('farm') || areaId.includes('meadow')) return 'farm';
  if (areaId.includes('shrine')) return 'shrine';
  if (areaId.includes('forest') || areaId.includes('bamboo') || areaId.includes('grove')) return 'forest';
  return 'campus';
}

export const AreaRenderer = ({ def, areaName }: AreaRendererProps) => {
  const quests = useQuestStore((s) => s.quests);
  const items = useInventoryStore((s) => s.items);
  const isNaturalOutdoor = NATURAL_OUTDOOR_AREA_IDS.has(def.areaId);
  const outdoorKind = getOutdoorBackdropKind(def.areaId);

  function isGateLocked(targetAreaId: string): boolean {
    if (DEBUG_EXPLORATION_ENABLED) return false;
    const cond = SEED_AREAS.find((a) => a.id === targetAreaId)?.unlockCondition;
    if (!cond) return false;
    if (cond.type === 'questCompleted') {
      return quests[cond.targetId]?.status !== 'Completed';
    }
    return !items[cond.targetId];
  }

  return (
    <>
      <ZoneFloor color={def.floorColor} size={isNaturalOutdoor ? 1000 : 50} />
      {isNaturalOutdoor && (
        <>
          <TerrainReliefLayer areaId={def.areaId} kind={outdoorKind} />
          <OutdoorBackdrop kind={outdoorKind} />
          <RegionalSetPieceLayer areaId={def.areaId} kind={outdoorKind} />
          <ProceduralOutdoorLayer areaId={def.areaId} kind={outdoorKind} />
        </>
      )}
      <ZoneLabel name={areaName} />

      {!isNaturalOutdoor && def.buildings?.map((b, i) => (
        <Building key={i} position={b.position} color={b.color} />
      ))}

      {def.npcs?.map((p) => (
        <NpcPlaceholder key={p.npcId} npcId={p.npcId} position={p.position} color={p.color} />
      ))}

      {def.items?.map((p) => (
        <ItemPickup key={p.itemId} itemId={p.itemId} position={p.position} color={p.color} />
      ))}

      {/* Conditional yokai — skipped if condition evaluates false */}
      {def.yokai
        ?.filter((p) => !p.condition || evaluateCondition(p.condition))
        .map((p) => (
          <YokaiPlaceholder
            key={p.yokaiId}
            yokaiId={p.yokaiId}
            name={p.name}
            position={p.position}
            color={p.color}
          />
        ))}

      <YokaiSpawnSystem areaId={def.areaId} />

      {def.doors?.map((p) => (
        <LockedDoor key={p.doorId} doorId={p.doorId} />
      ))}

      {def.encounters?.map((p, i) => (
        <EncounterTrigger key={`enc-${i}`} enemyId={p.enemyId} position={p.position} label={p.label} />
      ))}

      {def.bossEncounters?.map((p) => {
        const boss = SEED_BOSS_ENCOUNTERS.find((b) => b.id === p.bossEncounterId);
        if (!boss) return null;
        return <BossEncounterTrigger key={p.bossEncounterId} boss={boss} position={p.position} />;
      })}

      {def.gates?.map((p) => (
        <ZoneGate
          key={p.targetAreaId}
          targetAreaId={p.targetAreaId}
          label={p.label}
          position={p.position}
          isLocked={isGateLocked(p.targetAreaId)}
        />
      ))}

      {/* ── Phase 15: new world content renderers ── */}
      {def.roads && <RoadRenderer roads={def.roads} />}

      {def.decorations && <DecorationRenderer decorations={def.decorations} />}

      {def.rooms && <RoomRenderer rooms={def.rooms} />}

      {def.explorationPoints?.map((p) => (
        <ExplorationPointTrigger key={p.id} point={p} />
      ))}

      {def.randomEvents && <RandomEventTriggerRenderer events={def.randomEvents} />}
    </>
  );
};
