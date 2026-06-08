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
  | 'battleDeploy'
  | 'dispatch'
  | 'boss'
  | 'friendship'
  // dev-only
  | 'manager'
  | 'spawnDebug'
  | 'systemHealth'
  | 'modelStudio'
  | 'devData'
  | 'contentFiles'
  | 'llmDebug'
  | 'llmDialogue'
  | 'llmQuest'
  | 'llmAssistant'
  | 'worldPackDebug'
  | 'worldPackGenerator'
  | 'worldMemory'
  | 'campaignDirector'
  | 'yokaiDesigner'
  | 'generatedYokaiReview'
  | 'aiTools'
  | 'activity'
  | 'saveSlots'
  | 'mapExport'
  | 'graphics'
  | 'yokaiPicker';

interface UiState {
  activePanel: PanelId | null;
  hintsVisible: boolean;
  editMode: boolean; // Phase 89 — in-game Edit Mode (F1): free-pan camera + transform gizmos
  editorHubOpen: boolean; // Phase A — the tabbed Editor Hub (systems/debug editors)
  togglePanel: (id: PanelId) => void;
  openPanel: (id: PanelId) => void;
  closePanel: () => void;
  toggleHints: () => void;
  toggleEditMode: () => void;
  setEditMode: (on: boolean) => void;
  toggleEditorHub: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  activePanel: null,
  hintsVisible: false,
  editMode: false,
  editorHubOpen: false,
  togglePanel: (id) => set((s) => ({ activePanel: s.activePanel === id ? null : id })),
  openPanel: (id) => set({ activePanel: id }),
  closePanel: () => set({ activePanel: null }),
  toggleHints: () => set((s) => ({ hintsVisible: !s.hintsVisible })),
  toggleEditMode: () => set((s) => ({ editMode: !s.editMode })),
  setEditMode: (on) => set({ editMode: on }),
  toggleEditorHub: () => set((s) => ({ editorHubOpen: !s.editorHubOpen })),
}));
