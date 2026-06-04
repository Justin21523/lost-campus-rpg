import { useControls } from 'leva';

export interface WorldDebugControls {
  showSpawnPoints: boolean;
  showRandomEvents: boolean;
  showRoomLabels: boolean;
}

// Shared Leva hook — multiple components can call this safely.
// Leva merges controls with the same folder + key, so the panel shows one entry per toggle.
export function useWorldDebug(): WorldDebugControls {
  return useControls('World Debug', {
    showSpawnPoints: false,
    showRandomEvents: false,
    showRoomLabels: true,
  }) as WorldDebugControls;
}
