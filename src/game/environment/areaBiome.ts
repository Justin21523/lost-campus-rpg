import type { EnvironmentTheme } from '../../types/environment';
import { SEED_AREAS } from '../../data/areas';
import { getGeneratedAreas } from '../generation/runtime/generatedRuntime';
import { getEnvironmentTheme } from './environmentTheme';

// Phase 60 — an area's authored/generated biome (ambientTheme) takes precedence
// over id-keyword inference, so generated regions resolve to their real biome.
export function areaBiomeOverride(areaId: string): string | undefined {
  return (
    SEED_AREAS.find((a) => a.id === areaId)?.ambientTheme ??
    getGeneratedAreas().find((a) => a.id === areaId)?.ambientTheme
  );
}

export function resolveAreaTheme(areaId: string): EnvironmentTheme {
  return getEnvironmentTheme(areaId, areaBiomeOverride(areaId));
}
