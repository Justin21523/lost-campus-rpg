import type { HideAndSeekConfig } from '../types/activityHideSeek';
import { getEditorHideSeekConfig } from '../stores/editorActivityStore';

// Phase 80 — hide & seek configs. Targets sit at fixed world positions near the
// courtyard spawn ({x:0,y:1,z:0}) so the player can reach them on foot.

export const HIDE_SEEK_CONFIGS: Record<string, HideAndSeekConfig> = {
  hideseek_courtyard: {
    id: 'hideseek_courtyard',
    arenaConfigId: 'arena_courtyard_hideseek',
    durationSeconds: 90,
    targets: [
      { id: 'ht_1', name: 'Shy Wisp', position: { x: 9, y: 0, z: 4 } },
      { id: 'ht_2', name: 'Hidden Charm', position: { x: -8, y: 0, z: 10 } },
      { id: 'ht_3', name: 'Lurking Sprite', position: { x: 6, y: 0, z: 16 } },
      { id: 'ht_4', name: 'Secret Relic', position: { x: -5, y: 0, z: -6 } },
    ],
    hintRadius: 8,
    findRadius: 1.8,
    scoutDirectionEnabled: true,
    scorePerTarget: 25,
  },
};

export function getHideSeekConfig(id: string): HideAndSeekConfig | undefined {
  return HIDE_SEEK_CONFIGS[id] ?? getEditorHideSeekConfig(id);
}
