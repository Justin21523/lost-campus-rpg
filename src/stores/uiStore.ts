import { create } from 'zustand';

// Phase 44 — central UI shell state. One main panel open at a time (modal),
// plus a default-off hints overlay. Replaces the scattered useState in App.tsx.
export type PanelId =
  | 'codex'
  | 'inventory'
  | 'quests'
  | 'daily'
  | 'map'
  | 'stats'
  | 'eventLog'
  | 'settings'
  | 'roster'
  | 'team'
  | 'dispatch'
  | 'boss'
  | 'friendship'
  // dev-only
  | 'manager'
  | 'spawnDebug'
  | 'modelStudio'
  | 'devData'
  | 'llmDebug'
  | 'llmDialogue'
  | 'llmQuest'
  | 'llmAssistant'
  | 'worldPackDebug'
  | 'worldPackGenerator';

interface UiState {
  activePanel: PanelId | null;
  hintsVisible: boolean;
  togglePanel: (id: PanelId) => void;
  openPanel: (id: PanelId) => void;
  closePanel: () => void;
  toggleHints: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  activePanel: null,
  hintsVisible: false,
  togglePanel: (id) => set((s) => ({ activePanel: s.activePanel === id ? null : id })),
  openPanel: (id) => set({ activePanel: id }),
  closePanel: () => set({ activePanel: null }),
  toggleHints: () => set((s) => ({ hintsVisible: !s.hintsVisible })),
}));
