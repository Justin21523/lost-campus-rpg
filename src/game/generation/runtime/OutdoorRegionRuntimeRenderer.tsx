import { useMemo } from 'react';
import type { OutdoorRegionDraft } from '../../../types/outdoorRegion';
import type { GeneratedZoneDraft } from '../../../types/generatedWorld';
import { ZoneFloor } from '../../world/WorldPrimitives';
import { ZoneGate } from '../../world/ZoneGate';
import { YokaiSpawnSystem } from '../../yokai/YokaiSpawnSystem';
import { OutdoorRegionPreviewRenderer } from '../preview/outdoor/OutdoorRegionPreviewRenderer';
import { gateOtherEnd } from './generatedConverters';

// Phase 54 — renders an APPLIED outdoor region zone in the live world. Filters the
// region to the current zone, reuses the preview renderer in `runtime` mode, adds
// ground + functional travel gates + the real yokai spawn system.
export const OutdoorRegionRuntimeRenderer = ({
  region,
  zone,
}: {
  region: OutdoorRegionDraft;
  zone: GeneratedZoneDraft;
}) => {
  const zoneRegion = useMemo<OutdoorRegionDraft>(() => {
    const byZone = <T extends { zoneId: string }>(arr: T[]) => arr.filter((e) => e.zoneId === zone.id);
    return {
      ...region,
      zones: [zone],
      terrainPatches: byZone(region.terrainPatches),
      elevationAreas: byZone(region.elevationAreas),
      roads: byZone(region.roads),
      paths: byZone(region.paths),
      waterAreas: byZone(region.waterAreas),
      bridges: byZone(region.bridges),
      landmarks: byZone(region.landmarks),
      decorations: byZone(region.decorations),
      npcs: byZone(region.npcs),
      yokaiSpawns: byZone(region.yokaiSpawns),
      randomEventTriggers: byZone(region.randomEventTriggers),
      explorationPoints: byZone(region.explorationPoints),
      travelGates: region.travelGates.filter((g) => gateOtherEnd(g, zone.id) !== null),
    };
  }, [region, zone]);

  return (
    <>
      <ZoneFloor color="#2f3a2a" size={1000} />
      <OutdoorRegionPreviewRenderer region={zoneRegion} runtime />
      {zoneRegion.travelGates.map((g) => (
        <ZoneGate
          key={g.id}
          targetAreaId={gateOtherEnd(g, zone.id) ?? g.toZoneId}
          label={g.label}
          position={g.position}
        />
      ))}
      <YokaiSpawnSystem areaId={zone.id} />
    </>
  );
};
