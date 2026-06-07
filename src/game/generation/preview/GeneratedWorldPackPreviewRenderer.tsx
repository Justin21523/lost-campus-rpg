import type { GeneratedWorldPackDraft } from '../../../types/generatedWorld';
import { GeneratedRenderContext } from './renderContext';
import { GeneratedZonePreviewRenderer } from './GeneratedZonePreviewRenderer';
import { GeneratedBuildingPreviewRenderer } from './GeneratedBuildingPreviewRenderer';
import { GeneratedRoomPreviewRenderer } from './GeneratedRoomPreviewRenderer';
import { GeneratedDecorationPreviewRenderer } from './GeneratedDecorationPreviewRenderer';
import { GeneratedNPCPreviewRenderer } from './GeneratedNPCPreviewRenderer';
import { GeneratedYokaiSpawnPreviewRenderer } from './GeneratedYokaiSpawnPreviewRenderer';
import { GeneratedQuestMarkerPreviewRenderer } from './GeneratedQuestMarkerPreviewRenderer';
import { GeneratedTravelGatePreviewRenderer } from './GeneratedTravelGatePreviewRenderer';
import { GeneratedEventTriggerPreviewRenderer } from './GeneratedEventTriggerPreviewRenderer';
import { EditableScenery } from '../../edit/EditableScenery';
import { objKey } from '../../edit/sceneEditMerge';
import { usePlayerStore } from '../../../stores/playerStore';

const ORIGIN: [number, number, number] = [0, 0, 0];

// Phase 51 — top-level orchestrator: maps every array on the draft to its
// dedicated preview renderer. Pure placeholders; never touches official data.
// Phase 52 — `runtime` mode reuses these renderers inside the live world: debug
// wireframes and overlay-gated markers are suppressed (rooms, yokai-spawn debug
// spheres and preview travel-gate torus are handled by the runtime renderer).
export const GeneratedWorldPackPreviewRenderer = ({
  draft,
  runtime = false,
}: {
  draft: GeneratedWorldPackDraft;
  runtime?: boolean;
}) => {
  const areaId = usePlayerStore((s) => s.currentAreaId);
  return (
    <GeneratedRenderContext.Provider value={{ runtime }}>
      <group>
        {draft.zones.map((zone) => (
          <GeneratedZonePreviewRenderer key={zone.id} zone={zone} draft={draft} />
        ))}

        {draft.buildings.map((building) => (
          <EditableScenery key={building.id} objKey={objKey(areaId, 'building', `gen_${building.id}`)} base={{ position: building.position, rotation: ORIGIN, scale: 1 }}>
            <GeneratedBuildingPreviewRenderer building={{ ...building, position: ORIGIN }} />
          </EditableScenery>
        ))}

        {!runtime &&
          draft.buildings.map((building) => (
            <GeneratedRoomPreviewRenderer
              key={`rooms_${building.id}`}
              building={building}
              rooms={draft.rooms.filter((r) => r.buildingId === building.id)}
            />
          ))}

        {draft.decorations.map((decoration) => (
          <EditableScenery key={decoration.id} objKey={objKey(areaId, 'decoration', `gen_${decoration.id}`)} base={{ position: decoration.position, rotation: ORIGIN, scale: 1 }}>
            <GeneratedDecorationPreviewRenderer decoration={{ ...decoration, position: ORIGIN }} />
          </EditableScenery>
        ))}

        {draft.npcs.map((npc) => (
          <EditableScenery key={npc.id} objKey={objKey(areaId, 'npc', `gen_${npc.id}`)} base={{ position: npc.position, rotation: ORIGIN, scale: 1 }}>
            <GeneratedNPCPreviewRenderer npc={{ ...npc, position: ORIGIN }} />
          </EditableScenery>
        ))}

        {!runtime &&
          draft.yokaiSpawns.map((spawn) => (
            <GeneratedYokaiSpawnPreviewRenderer key={spawn.id} spawn={spawn} draft={draft} />
          ))}

        <GeneratedQuestMarkerPreviewRenderer draft={draft} />

        {!runtime &&
          draft.travelGates.map((gate) => (
            <GeneratedTravelGatePreviewRenderer key={gate.id} gate={gate} />
          ))}

        {draft.randomEventTriggers.map((event) => (
          <GeneratedEventTriggerPreviewRenderer key={event.id} event={event} draft={draft} />
        ))}
      </group>
    </GeneratedRenderContext.Provider>
  );
};
