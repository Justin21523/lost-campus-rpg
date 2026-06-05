import { useMemo } from 'react';
import type {
  GeneratedWorldPackDraft,
  GeneratedZoneDraft,
} from '../../../types/generatedWorld';
import { ZoneFloor } from '../../world/WorldPrimitives';
import { ZoneGate } from '../../world/ZoneGate';
import { YokaiSpawnSystem } from '../../yokai/YokaiSpawnSystem';
import { GeneratedWorldPackPreviewRenderer } from '../preview/GeneratedWorldPackPreviewRenderer';
import { gateOtherEnd } from './generatedConverters';

// Phase 52 — renders an APPLIED generated zone inside the live world. Reuses the
// Phase 51 preview renderers in `runtime` mode (no debug overlays), adds a flat
// ground, functional travel gates, and the real yokai spawn system for this zone.
export const GeneratedRuntimeAreaRenderer = ({
  pack,
  zone,
}: {
  pack: GeneratedWorldPackDraft;
  zone: GeneratedZoneDraft;
}) => {
  // Shallow per-zone sub-draft so the orchestrator only renders this zone.
  const zoneDraft = useMemo<GeneratedWorldPackDraft>(() => {
    const npcIds = new Set(pack.npcs.filter((n) => n.zoneId === zone.id).map((n) => n.id));
    const buildings = pack.buildings.filter((b) => b.zoneId === zone.id);
    const buildingIds = new Set(buildings.map((b) => b.id));
    return {
      ...pack,
      zones: [zone],
      buildings,
      rooms: pack.rooms.filter((r) => buildingIds.has(r.buildingId)),
      decorations: pack.decorations.filter((d) => d.zoneId === zone.id),
      npcs: pack.npcs.filter((n) => n.zoneId === zone.id),
      yokaiSpawns: pack.yokaiSpawns.filter((s) => s.zoneId === zone.id),
      explorationPoints: pack.explorationPoints.filter((e) => e.zoneId === zone.id),
      randomEventTriggers: pack.randomEventTriggers.filter((e) => e.zoneId === zone.id),
      questDrafts: pack.questDrafts.filter(
        (q) => q.startingNPCId && npcIds.has(q.startingNPCId),
      ),
      // Gates touching this zone in either direction (LLM orients them either way).
      travelGates: pack.travelGates.filter((g) => gateOtherEnd(g, zone.id) !== null),
    };
  }, [pack, zone]);

  return (
    <>
      <ZoneFloor color="#2f3540" size={1000} />

      <GeneratedWorldPackPreviewRenderer draft={zoneDraft} runtime />

      {/* Functional travel gates — target is the zone on the other side of the gate */}
      {zoneDraft.travelGates.map((gate) => (
        <ZoneGate
          key={gate.id}
          targetAreaId={gateOtherEnd(gate, zone.id) ?? gate.toZoneId}
          label={gate.label}
          position={gate.position}
        />
      ))}

      {/* Real spawn system (merges generated rules for this zone) */}
      <YokaiSpawnSystem areaId={zone.id} />
    </>
  );
};
