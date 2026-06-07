import { useEffect } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { disposeOnAreaChange } from '../render/disposeOnAreaChange';
import { SEED_AREAS } from '../../data/areas';
import { AREA_CONTENT_DEFS } from '../../data/areaDefs';
import { AreaRenderer } from './AreaRenderer';
import { useAppliedArea } from '../generation/runtime/generatedRuntime';
import { draftKind } from '../../types/generatedDraft';
import type { GeneratedWorldPackDraft } from '../../types/generatedWorld';
import type { IndoorLevelDraft } from '../../types/indoorLevel';
import type { OutdoorRegionDraft } from '../../types/outdoorRegion';
import { GeneratedRuntimeAreaRenderer } from '../generation/runtime/GeneratedRuntimeAreaRenderer';
import { IndoorLevelRuntimeRenderer } from '../generation/runtime/IndoorLevelRuntimeRenderer';
import { OutdoorRegionRuntimeRenderer } from '../generation/runtime/OutdoorRegionRuntimeRenderer';

export const Environment = () => {
  const currentAreaId = usePlayerStore((state) => state.currentAreaId);
  // Phase 105 (perf): free raw-file caches when the area changes (safe memory hygiene).
  useEffect(() => { disposeOnAreaChange(); }, [currentAreaId]);
  // Phase 52/53/54: applied generated content renders through kind-specific runtime renderers.
  const applied = useAppliedArea(currentAreaId);
  const def = AREA_CONTENT_DEFS.find((d) => d.areaId === currentAreaId);
  const area = SEED_AREAS.find((a) => a.id === currentAreaId);

  if (applied) {
    const { draft } = applied;
    const kind = draftKind(draft);
    if (kind === 'indoor') {
      return (
        <group key={currentAreaId}>
          <IndoorLevelRuntimeRenderer level={draft as IndoorLevelDraft} />
        </group>
      );
    }
    if (kind === 'outdoor') {
      const region = draft as OutdoorRegionDraft;
      const zone = region.zones.find((z) => z.id === currentAreaId);
      return (
        <group key={currentAreaId}>
          {zone && <OutdoorRegionRuntimeRenderer region={region} zone={zone} />}
        </group>
      );
    }
    const pack = draft as GeneratedWorldPackDraft;
    const zone = pack.zones.find((z) => z.id === currentAreaId);
    return (
      <group key={currentAreaId}>
        {zone && <GeneratedRuntimeAreaRenderer pack={pack} zone={zone} />}
      </group>
    );
  }

  return (
    <group key={currentAreaId}>
      {def && area && <AreaRenderer def={def} areaName={area.name} />}
    </group>
  );
};
