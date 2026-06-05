import { useControls } from 'leva';

export interface WorldDebugControls {
  // Existing toggles (kept for back-compat with current renderers)
  showSpawnPoints: boolean;
  showRandomEvents: boolean;
  showRoomLabels: boolean;
  // Phase 23 environment visualization toggles
  showRoomBounds: boolean;
  showBuildingBounds: boolean;
  showZoneLabels: boolean;
  showTravelGates: boolean;
  showExplorationPoints: boolean;
  showLightingHelpers: boolean;
  showThemeColors: boolean;
  // Phase 25 outdoor terrain toggles
  showTerrainBounds: boolean;
  showRoads: boolean;
  showWaterAreas: boolean;
  showLandmarks: boolean;
  showOutdoorSpawns: boolean;
  showBiomeLabels: boolean;
  // Phase 28 interior prop toggles
  showPropLabels: boolean;
  showInteractableProps: boolean;
  showBlockingProps: boolean;
  // Phase 33 yokai renderer debug
  showYokaiDebug: boolean;
}

// Shared Leva hook — single source of truth for the "World Debug" folder.
// Leva merges controls with the same folder + key, so calling this from multiple
// components is safe and shows one entry per toggle.
export function useWorldDebug(): WorldDebugControls {
  return useControls('World Debug', {
    showSpawnPoints: false,
    showRandomEvents: false,
    showRoomLabels: true,
    showRoomBounds: true,
    showBuildingBounds: false,
    showZoneLabels: true,
    showTravelGates: false,
    showExplorationPoints: false,
    showLightingHelpers: false,
    showThemeColors: false,
    showTerrainBounds: false,
    showRoads: false,
    showWaterAreas: false,
    showLandmarks: true,
    showOutdoorSpawns: false,
    showBiomeLabels: false,
    showPropLabels: false,
    showInteractableProps: false,
    showBlockingProps: false,
    showYokaiDebug: false,
  }) as WorldDebugControls;
}
