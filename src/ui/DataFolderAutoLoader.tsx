import { useEffect } from 'react';
import { autoLoadIfPermitted } from '../game/editor/dataFolder';

// Phase 102 — non-visual: on app start, silently load all editor overrides/settings from the
// previously-chosen data folder (when read permission is still granted), so the game reflects
// that folder's files on every launch.
export function DataFolderAutoLoader() {
  useEffect(() => { void autoLoadIfPermitted(); }, []);
  return null;
}
