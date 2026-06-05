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
  return (
    <GeneratedRenderContext.Provider value={{ runtime }}>
      <group>
        {draft.zones.map((zone) => (
          <GeneratedZonePreviewRenderer key={zone.id} zone={zone} draft={draft} />
        ))}

        {draft.buildings.map((building) => (
          <GeneratedBuildingPreviewRenderer key={building.id} building={building} />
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
          <GeneratedDecorationPreviewRenderer key={decoration.id} decoration={decoration} />
        ))}

        {draft.npcs.map((npc) => (
          <GeneratedNPCPreviewRenderer key={npc.id} npc={npc} />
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
