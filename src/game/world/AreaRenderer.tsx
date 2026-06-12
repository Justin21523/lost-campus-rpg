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
import { EditableNPCRenderer } from '../editor/EditableNPCRenderer';
import { NpcPathGizmoLayer } from './NpcPathGizmoLayer';
import { EditableYokaiSpawnRenderer } from '../editor/EditableYokaiSpawnRenderer';
import { EditableTriggerRenderer } from '../editor/EditableTriggerRenderer';
import { BattleEncounterMarkerRenderer } from '../editor/BattleEncounterMarkerRenderer';
import { ActivityArenaEditRenderer } from '../editor/ActivityArenaEditRenderer';
import { QuestMarkerRenderer } from '../editor/QuestMarkerRenderer';
import { PathDebugLayer } from '../path/PathDebugLayer';
import { PathModelLayer } from '../path/PathModelLayer';
import { PathFollowerLayer } from '../path/PathFollowerLayer';
import { IncidentMarkerEditLayer } from './IncidentMarkerEditLayer';
import { TrafficLayer } from './TrafficLayer';
import { RoadEditLayer } from './RoadEditLayer';
import { TrafficIncidentLayer } from './TrafficIncidentLayer';
import { LandmarkLayer } from './LandmarkLayer';
import { CollectibleLayer } from './CollectibleLayer';
import { PickupLayer } from './PickupLayer';
import { BoostPadLayer } from './BoostPadLayer';
import { SurfaceZoneLayer } from './SurfaceZoneLayer';
import { SurfaceFxLayer } from './SurfaceFxLayer';
import { CollisionTestLayer } from './CollisionTestLayer';
import { PortalLayer } from './PortalLayer';
import { MapPointLayer } from './MapPointLayer';
import { LayoutLayer } from './LayoutLayer';
import { PoliNpcLayer } from './PoliNpcLayer';
import { BossEncounterTrigger } from '../interaction/BossEncounterTrigger';
import { ZoneGate } from './ZoneGate';
import { YokaiPlaceholder } from '../yokai/YokaiPlaceholder';
import { RoadRenderer } from './RoadRenderer';
import { DecorationRenderer } from './DecorationRenderer';
import { SceneSetPieceLayer } from './SceneSetPieceLayer';
import { TiledGroundLayer } from './TiledGroundLayer';
import { FlatPbrGround } from './FlatPbrGround';
import { HeightfieldGround } from './HeightfieldGround';
import { PbrPatchLayer } from './PbrPatchLayer';
import { resolveAreaEnvironment } from '../environment/resolveAreaEnvironment';
import { useEditorEnvironmentStore } from '../../stores/editorEnvironmentStore';
import { EditablePlacement, ProxyBox } from '../edit/EditablePlacement';
import { objKey } from '../edit/sceneEditMerge';
import { useSceneEditStore, useIsAreaClearActive, useIsAreaFullClearActive } from '../../stores/sceneEditStore';
import { SceneGlbModel } from './SceneGlbModel';
import { YokaiRenderer } from '../yokai/YokaiRenderer';
import { YokaiGlbModel } from '../yokai/YokaiGlbModel';
import { BUILDING_MODELS, MARKER_MODELS } from '../../data/sceneModelRegistry';
import { SEED_NPCS } from '../../data/npcs';
import { getQuestBoardsForArea } from '../../data/questBoards';
import { QuestBoardInteractable } from './QuestBoardInteractable';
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
  const hideBackdrop = useSceneEditStore((s) => s.hideBackdrop);
  const cleared = useIsAreaClearActive();
  const fullCleared = useIsAreaFullClearActive();
  // Phase 98c — when the area uses a heightfield, the terrain provides the collision surface, so the
  // flat ZoneFloor is suppressed (otherwise its y=0 collider would block valleys). Subscribe so a live
  // ground-type toggle in the editor adds/removes the flat floor immediately.
  useEditorEnvironmentStore((s) => s.overrides[def.areaId]);
  useEditorEnvironmentStore((s) => s.defaultMode);
  const groundType = resolveAreaEnvironment(def.areaId).groundType;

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
      {!interior && groundType !== 'heightfield' && (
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

      {/* ── Phase 86: GLB scene set-pieces + tiled ground (uses every model) ── */}
      <SceneSetPieceLayer areaId={def.areaId} />
      {!interior && <TiledGroundLayer areaId={def.areaId} />}
      {!interior && <FlatPbrGround areaId={def.areaId} size={def.groundSize ?? 1000} />}
      {!interior && <HeightfieldGround areaId={def.areaId} />}
      {!interior && <PbrPatchLayer areaId={def.areaId} />}

      {isNaturalOutdoor && !outdoor && (
        <>
          {!hideBackdrop && !cleared && <TerrainReliefLayer areaId={def.areaId} kind={outdoorKind} />}
          {!hideBackdrop && !cleared && <OutdoorBackdrop kind={outdoorKind} />}
          {!fullCleared && <RegionalSetPieceLayer areaId={def.areaId} kind={outdoorKind} />}
          {!fullCleared && <ProceduralOutdoorLayer areaId={def.areaId} kind={outdoorKind} />}
        </>
      )}
      {debug.showZoneLabels && <ZoneLabel name={areaName} />}

      {!isNaturalOutdoor && !interior && def.buildings?.map((b, i) => (
        <EditablePlacement
          key={i}
          objKey={objKey(def.areaId, 'building', i)}
          basePosition={b.position}
          proxy={<ProxyBox size={[b.footprint?.[0] ?? 4, b.height ?? 4, b.footprint?.[1] ?? 4]} color="#f59e0b" />}
          editVisual={BUILDING_MODELS[theme.biomeType] ? <SceneGlbModel assetId={BUILDING_MODELS[theme.biomeType]} /> : undefined}
          render={(m) => (
            <ThemedBuilding
              position={m.position}
              theme={theme}
              footprint={b.footprint}
              height={b.height}
              label={debug.showZoneLabels ? b.label : undefined}
              showBounds={debug.showBuildingBounds}
            />
          )}
        />
      ))}

      {def.npcs?.map((p) => (
        <EditablePlacement
          key={p.npcId}
          objKey={objKey(def.areaId, 'npc', p.npcId)}
          basePosition={p.position}
          proxy={<ProxyBox size={[1, 2, 1]} color="#fbbf24" />}
          editVisual={(() => {
            const npc = SEED_NPCS.find((n) => n.id === p.npcId);
            return npc?.modelAssetId ? <YokaiGlbModel assetId={npc.modelAssetId} motion="idle" /> : undefined;
          })()}
          render={(m) => (
            <NpcPlaceholder npcId={p.npcId} position={m.position} color={p.color} questId={p.questId} />
          )}
        />
      ))}

      {def.passersby && <PasserbyRenderer areaId={def.areaId} passersby={def.passersby} />}

      {def.restPoints?.map((rp) => (
        <EditablePlacement
          key={rp.id}
          objKey={objKey(def.areaId, 'trigger', `rest_${rp.id}`)}
          basePosition={rp.position}
          proxy={<ProxyBox size={[1.2, 0.6, 1.2]} color="#34d399" />}
          editVisual={<mesh position={[0, 0.3, 0]}><boxGeometry args={[1.4, 0.5, 0.6]} /><meshStandardMaterial color="#92400e" /></mesh>}
          render={(m) => <RestPointInteractable def={{ ...rp, position: m.position }} />}
        />
      ))}

      {def.items?.map((p) => (
        <EditablePlacement
          key={p.itemId}
          objKey={objKey(def.areaId, 'item', p.itemId)}
          basePosition={p.position}
          proxy={<ProxyBox size={[0.7, 0.7, 0.7]} color="#34d399" />}
          editVisual={<mesh position={[0, 0.5, 0]}><sphereGeometry args={[0.35, 16, 16]} /><meshStandardMaterial color={p.color ?? '#34d399'} emissive={p.color ?? '#34d399'} emissiveIntensity={0.4} /></mesh>}
          render={(m) => <ItemPickup itemId={p.itemId} position={m.position} color={p.color} />}
        />
      ))}

      {/* Conditional yokai — skipped if condition evaluates false */}
      {def.yokai
        ?.filter((p) => !p.condition || evaluateCondition(p.condition))
        .map((p) => (
          <EditablePlacement
            key={p.yokaiId}
            objKey={objKey(def.areaId, 'npc', `yokai_${p.yokaiId}`)}
            basePosition={p.position}
            proxy={<ProxyBox size={[1, 1.6, 1]} color="#e879f9" />}
            editVisual={<YokaiRenderer yokaiId={p.yokaiId} purpose="field" colorOverride={p.color} labelOverride={p.name} />}
            render={(m) => (
              <YokaiPlaceholder yokaiId={p.yokaiId} name={p.name} position={m.position} color={p.color} />
            )}
          />
        ))}

      <YokaiSpawnSystem areaId={def.areaId} />

      {/* Phase 89: Editor yokai spawn rules (replaces the Phase C placed-yokai block). */}
      <EditableYokaiSpawnRenderer areaId={def.areaId} />

      {/* Phase 88: NPCs created in Editor Mode (placed/configured + dialogue). */}
      <EditableNPCRenderer areaId={def.areaId} />

      {/* Phase 6b: Edit-Mode gizmos for NPC movement (drag path/patrol waypoints; wander/guard rings). */}
      <NpcPathGizmoLayer areaId={def.areaId} />

      {/* Phase 91: Editor triggers (gates / exploration / events / activities / battles…). */}
      <EditableTriggerRenderer areaId={def.areaId} />

      {/* Phase 92: edit-mode markers for battle triggers that have a linked encounter. */}
      <BattleEncounterMarkerRenderer areaId={def.areaId} />

      {/* Phase 93: edit-mode arena point editing for the selected editor activity. */}
      <ActivityArenaEditRenderer areaId={def.areaId} />

      {/* Phase 101: quest markers for active editor quests (+ reachLocation sensors). */}
      <QuestMarkerRenderer areaId={def.areaId} />

      {/* Ported paths system: curve lines + draggable node gizmos (Edit Mode). */}
      <PathDebugLayer areaId={def.areaId} />

      {/* Ported paths surface/decor: GLB models tiled along the curve (both modes). */}
      <PathModelLayer areaId={def.areaId} />

      {/* Ported path followers: NPCs/vehicles driving the curve paths (play mode) + edit preview. */}
      <PathFollowerLayer areaId={def.areaId} />

      {/* Ported incident system: gizmo-movable spawn markers (Edit Mode). */}
      <IncidentMarkerEditLayer areaId={def.areaId} />

      {/* Ported traffic system: circulating vehicles, signals, crosswalks (+ road node gizmos in Edit Mode). */}
      <TrafficLayer areaId={def.areaId} />
      <RoadEditLayer areaId={def.areaId} />

      {/* Ported traffic-incident scenarios: spawned entities + scene markers for active staged incidents. */}
      <TrafficIncidentLayer areaId={def.areaId} />

      {/* Ported landmarks: per-area marker (stub pillar or GLB) with a gizmo in Edit Mode. */}
      <LandmarkLayer areaId={def.areaId} />

      {/* Ported collectibles: scattered primitive pickups feeding the resource→ability economy. */}
      <CollectibleLayer areaId={def.areaId} />

      {/* Phase 5c: boost-meter ground pickups (fill the meter → R super-boost). */}
      <PickupLayer areaId={def.areaId} />

      {/* Ported boost pads + surface zones (+ surface VFX). */}
      <BoostPadLayer areaId={def.areaId} />
      <SurfaceZoneLayer areaId={def.areaId} />
      <SurfaceFxLayer />

      {/* Ported collision objects: classified collidables → reaction-engine rules (Edit Mode gizmo). */}
      <CollisionTestLayer areaId={def.areaId} />

      {/* Ported portals (area travel) + standalone map-point markers. */}
      <PortalLayer areaId={def.areaId} />
      <MapPointLayer areaId={def.areaId} />

      {/* Ported layout presets: swappable arrangements of placed GLB models. */}
      <LayoutLayer areaId={def.areaId} />

      {/* Ported character roster: home-area NPCs (gizmo-movable in Edit Mode). */}
      <PoliNpcLayer areaId={def.areaId} />

      {/* Phase 96: physical quest boards (press E to open the Quest Board). */}
      {getQuestBoardsForArea(def.areaId).map((b) => (
        <QuestBoardInteractable key={b.id} board={b} />
      ))}

      {!cleared && def.doors?.map((p) => (
        <LockedDoor key={p.doorId} doorId={p.doorId} />
      ))}

      {def.encounters?.map((p, i) => (
        <EditablePlacement
          key={`enc-${i}`}
          objKey={objKey(def.areaId, 'trigger', `enc_${i}`)}
          basePosition={p.position}
          proxy={<ProxyBox size={[1.4, 1.4, 1.4]} color="#ef4444" />}
          editVisual={<SceneGlbModel assetId={MARKER_MODELS.encounter} />}
          render={(m) => <EncounterTrigger enemyId={p.enemyId} position={m.position} label={p.label} />}
        />
      ))}

      {def.bossEncounters?.map((p) => {
        const boss = SEED_BOSS_ENCOUNTERS.find((b) => b.id === p.bossEncounterId);
        if (!boss) return null;
        return (
          <EditablePlacement
            key={p.bossEncounterId}
            objKey={objKey(def.areaId, 'trigger', `boss_${p.bossEncounterId}`)}
            basePosition={p.position}
            proxy={<ProxyBox size={[2, 2, 2]} color="#b91c1c" />}
            editVisual={<SceneGlbModel assetId={MARKER_MODELS.boss} />}
            render={(m) => <BossEncounterTrigger boss={boss} position={m.position} />}
          />
        );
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
            <EditablePlacement
              objKey={objKey(def.areaId, 'trigger', `gate_${p.targetAreaId}`)}
              basePosition={pos}
              proxy={<ProxyBox size={[2, 3, 2]} color="#a78bfa" />}
              editVisual={<SceneGlbModel assetId={MARKER_MODELS.gate} />}
              render={(m) => (
                <ZoneGate
                  targetAreaId={p.targetAreaId}
                  label={p.label}
                  position={m.position}
                  isLocked={isGateLocked(p.targetAreaId)}
                />
              )}
            />
          </group>
        );
      })}

      {/* ── Phase 15: new world content renderers ── */}
      {!cleared && def.roads && <RoadRenderer roads={def.roads} />}

      {!interior && def.decorations && <DecorationRenderer areaId={def.areaId} decorations={def.decorations} />}

      {!cleared && !interior && def.rooms && <RoomRenderer rooms={def.rooms} />}

      {def.explorationPoints?.map((p) => (
        <EditablePlacement
          key={p.id}
          objKey={objKey(def.areaId, 'trigger', `exp_${p.id}`)}
          basePosition={p.position}
          proxy={<ProxyBox size={[1.2, 1.6, 1.2]} color="#fcd34d" />}
          editVisual={<SceneGlbModel assetId={MARKER_MODELS.exploration} />}
          render={(m) => <ExplorationPointTrigger point={{ ...p, position: m.position }} />}
        />
      ))}

      {!cleared && def.randomEvents && <RandomEventTriggerRenderer events={def.randomEvents} />}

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
