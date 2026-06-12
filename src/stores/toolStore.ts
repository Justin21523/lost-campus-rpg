import { create } from 'zustand';
import { getEditorTool } from './editorToolStore';
import type { ToolId } from '../types/tool';

// Runtime tool unlock state (which authored tools — 🛠 Tools tab — the player has unlocked). Dialogue
// `unlockTool` effects unlock; `toolUnlocked` conditions read this. Persisted via saveStore. Ported TRIMMED
// from the POLI kit fork (Phase 7e): the rescue-specific equip/getActiveBonus/checkLevelUnlocks/jinTrust
// machinery is dropped — this fork only needs unlock + query.
interface ToolState {
  unlockedTools: ToolId[];
  unlockTool: (id: ToolId) => void;
  isUnlocked: (id: ToolId) => boolean;
  importState: (data: { unlocked?: ToolId[] }) => void;
  reset: () => void;
}

export const useToolStore = create<ToolState>((set, get) => ({
  unlockedTools: [],

  unlockTool: (id) => {
    if (!id || get().unlockedTools.includes(id)) return;
    // Skill-tree gate: every prerequisite tool must already be unlocked.
    const prereqs = getEditorTool(id)?.prerequisites ?? [];
    if (prereqs.length && !prereqs.every((p) => get().unlockedTools.includes(p as ToolId))) return;
    set((s) => ({ unlockedTools: [...s.unlockedTools, id] }));
  },

  isUnlocked: (id) => get().unlockedTools.includes(id),

  importState: (data) => set({ unlockedTools: Array.isArray(data.unlocked) ? data.unlocked : get().unlockedTools }),
  reset: () => set({ unlockedTools: [] }),
}));
