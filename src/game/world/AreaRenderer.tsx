import { AreaContentDef } from '../../types/areaDef';
import { SEED_AREAS } from '../../data/areas';
import { SEED_BOSS_ENCOUNTERS } from '../../data/encounters';
import { useQuestStore } from '../../stores/questStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import {
  ZoneFloor,
  ZoneLabel,
  NpcPlaceholder,
  ItemPickup,
  LockedDoor,
  OutdoorBackdrop,
  RestPointInteractable,
} from './WorldPrimitives';
import { ThemedBuilding } from '../environment/ThemedBuilding';
import { EnvironmentDebugHelpers } from '../environment/EnvironmentDebugHelpers';
import { getEnvironmentTheme } from '../environment/environmentTheme';
import { useWorldDebug } from '../debug/useWorldDebug';
import { getInteriorScene } from '../../data/interiorScenes';
import { InteriorSceneRenderer } from './interior/InteriorSceneRenderer';
import { getOutdoorZone } from '../../data/outdoorZones';
import { OutdoorZoneRenderer } from './outdoor/OutdoorZoneRenderer';
import { InteriorPropLayer } from '../environment/InteriorPropLayer';
import { GATE_RADIUS, edgeGate, isDoorTarget } from './gateLayout';
import { EncounterTrigger } from '../interaction/EncounterTrigger';
import { BossEncounterTrigger } from '../interaction/BossEncounterTrigger';
import { ZoneGate } from './ZoneGate';
import { YokaiPlaceholder } from '../yokai/YokaiPlaceholder';
import { RoadRenderer } from './RoadRenderer';
import { DecorationRenderer } from './DecorationRenderer';
import { RoomRenderer } from './RoomRenderer';
import { ExplorationPointTrigger } from './ExplorationPointTrigger';
import { RandomEventTriggerRenderer } from './RandomEventTriggerRenderer';
import { RandomEventVolumeRenderer } from './RandomEventVolumeRenderer';
import { ProceduralOutdoorLayer } from './ProceduralOutdoorLayer';
import { PasserbyRenderer } from './PasserbyRenderer';
import { TerrainReliefLayer } from './TerrainReliefLayer';
import { RegionalSetPieceLayer } from './RegionalSetPieceLayer';
import { evaluateCondition } from '../evaluateCondition';
import { DEBUG_EXPLORATION_ENABLED } from '../debug/debugMode';
import { YokaiSpawnSystem } from '../yokai/YokaiSpawnSystem';
import { getOutdoorKind, isNaturalOutdoorArea } from './outdoorAreaInfo';

interface AreaRendererProps {
  def: AreaContentDef;
  areaName: string;
}

export const AreaRenderer = ({ def, areaName }: AreaRendererProps) => {
  const quests = useQuestStore((s) => s.quests);
  const items = useInventoryStore((s) => s.items);
  const isNaturalOutdoor = isNaturalOutdoorArea(def.areaId);
  const outdoorKind = getOutdoorKind(def.areaId);
  const theme = getEnvironmentTheme(def.areaId, def.areaThemeId);
  const debug = useWorldDebug();
  const interior = getInteriorScene(def.areaId);
  const outdoor = getOutdoorZone(def.areaId);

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
      {/* Effectively-infinite ground so the player can never fall off an edge */}
      {!interior && (
        <ZoneFloor
          color={def.floorColor ?? theme.groundColor}
          size={def.groundSize ?? 1000}
        />
      )}

      {interior && <InteriorSceneRenderer scene={interior} theme={theme} />}

      {/* Authored outdoor zone replaces the procedural natural layers when present */}
      {outdoor && <OutdoorZoneRenderer zone={outdoor} theme={theme} />}

      {/* ── Phase 28: data-driven detail props ── */}
      <InteriorPropLayer areaId={def.areaId} />

      {isNaturalOutdoor && !outdoor && (
        <>
          <TerrainReliefLayer areaId={def.areaId} kind={outdoorKind} />
          <OutdoorBackdrop kind={outdoorKind} />
          <RegionalSetPieceLayer areaId={def.areaId} kind={outdoorKind} />
          <ProceduralOutdoorLayer areaId={def.areaId} kind={outdoorKind} />
        </>
      )}
      {debug.showZoneLabels && <ZoneLabel name={areaName} />}

      {!isNaturalOutdoor && !interior && def.buildings?.map((b, i) => (
        <ThemedBuilding
          key={i}
          position={b.position}
          theme={theme}
          footprint={b.footprint}
          height={b.height}
          label={debug.showZoneLabels ? b.label : undefined}
          showBounds={debug.showBuildingBounds}
        />
      ))}

      {def.npcs?.map((p) => (
        <NpcPlaceholder key={p.npcId} npcId={p.npcId} position={p.position} color={p.color} questId={p.questId} />
      ))}

      {def.passersby && <PasserbyRenderer passersby={def.passersby} />}

      {def.restPoints?.map((rp) => (
        <RestPointInteractable key={rp.id} def={rp} />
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

      {def.gates?.map((p) => {
        // Outdoor-to-outdoor gates go to the map edge with a road; door gates stay put.
        const layout = !interior && !isDoorTarget(p.targetAreaId) ? edgeGate(p.targetAreaId) : null;
        const pos = layout ? layout.position : p.position;
        return (
          <group key={p.targetAreaId}>
            {layout && (
              <mesh
                position={[
                  (Math.cos(layout.angle) * GATE_RADIUS) / 2,
                  0.06,
                  (Math.sin(layout.angle) * GATE_RADIUS) / 2,
                ]}
                rotation={[0, -layout.angle, 0]}
                receiveShadow
              >
                <boxGeometry args={[GATE_RADIUS, 0.08, 3.2]} />
                <meshStandardMaterial color="#3f3f46" roughness={0.95} />
              </mesh>
            )}
            <ZoneGate
              targetAreaId={p.targetAreaId}
              label={p.label}
              position={pos}
              isLocked={isGateLocked(p.targetAreaId)}
            />
          </group>
        );
      })}

      {/* ── Phase 15: new world content renderers ── */}
      {def.roads && <RoadRenderer roads={def.roads} />}

      {!interior && def.decorations && <DecorationRenderer decorations={def.decorations} />}

      {!interior && def.rooms && <RoomRenderer rooms={def.rooms} />}

      {def.explorationPoints?.map((p) => (
        <ExplorationPointTrigger key={p.id} point={p} />
      ))}

      {def.randomEvents && <RandomEventTriggerRenderer events={def.randomEvents} />}

      {/* ── Phase 18: rule-based random event trigger volumes ── */}
      <RandomEventVolumeRenderer areaId={def.areaId} />

      {/* ── Phase 23: environment debug visualizers ── */}
      <EnvironmentDebugHelpers
        theme={theme}
        showThemeColors={debug.showThemeColors}
        showLightingHelpers={debug.showLightingHelpers}
      />
      {debug.showTravelGates &&
        def.gates?.map((g) => (
          <mesh key={`gate-bound-${g.targetAreaId}`} position={g.position}>
            <boxGeometry args={[2.4, 4, 2.4]} />
            <meshBasicMaterial color={theme.portalColor} wireframe transparent opacity={0.6} />
          </mesh>
        ))}
      {debug.showExplorationPoints &&
        def.explorationPoints?.map((p) => (
          <mesh key={`ep-bound-${p.id}`} position={p.position}>
            <boxGeometry args={[2.4, 2.4, 2.4]} />
            <meshBasicMaterial color={theme.interactableColor} wireframe transparent opacity={0.6} />
          </mesh>
        ))}
    </>
  );
};
