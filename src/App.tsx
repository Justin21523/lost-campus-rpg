import React, { useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import type { RootState } from '@react-three/fiber';
import { Leva, useControls } from 'leva';
import { Scene } from './game/core/Scene';
import { BattleScene } from './game/core/BattleScene';
import { usePlayerStore } from './stores/playerStore';
import { InteractionPrompt } from './ui/InteractionPrompt';
import { DialogueBox } from './ui/DialogueBox';
import { QuestTracker } from './ui/QuestTracker'
import { CampaignObjectiveHUD } from './ui/CampaignObjectiveHUD';
import { CampaignEndingOverlay } from './ui/CampaignEndingOverlay';
import { CampaignMilestoneToast } from './ui/CampaignMilestoneToast';
import { CampaignController } from './game/campaign/CampaignController';
import { SaveSlotsPanel } from './ui/SaveLoadHUD';
import { MapExportPanel } from './ui/MapExportPanel';
import { ContentFilesPanel } from './ui/ContentFilesPanel';
import { DataFolderAutoLoader } from './ui/DataFolderAutoLoader';
import { GraphicsSettingsPanel } from './ui/GraphicsSettingsPanel';
import { YokaiPickerPanel } from './ui/YokaiPickerPanel';
import { PerfHud, PerfHudProbe } from './ui/PerfHud';
import { RenderTuner, AutoPerformanceMonitor } from './game/render/RenderTuner';
import { useGraphicsSettingsStore } from './stores/graphicsSettingsStore';
import { CanvasErrorBoundary } from './ui/CanvasErrorBoundary';
import { CodexPanel } from './ui/CodexPanel';
import { Dock } from './ui/Dock';
import { HintsOverlay } from './ui/HintsOverlay';
import { EditModeInspector } from './ui/EditModeInspector';
import { EditAssetPalette } from './ui/EditAssetPalette';
import { EditorHubPanel } from './ui/EditorHubPanel';
import { useUiStore } from './stores/uiStore';
import { useSceneEditStore } from './stores/sceneEditStore';
import { useWorldSelectStore } from './stores/worldSelectStore';
import { TrafficScenarioDirector } from './game/incident/TrafficScenarioDirector';
import { ReactionEngineBoot } from './game/collision/ReactionEngineBoot';
import { ReactionEventBridge } from './game/collision/ReactionEventBridge';
import { useTerrainHistoryStore } from './stores/terrainHistoryStore';
import { usePbrPatchEditStore } from './stores/pbrPatchEditStore';
import { useEditorEnvironmentStore } from './stores/editorEnvironmentStore';
import { InteractionHandler } from './game/interaction/InteractionHandler';
import { AutoGenerationDriver } from './game/generation/AutoGenerationDriver';
import { BattleOverlay } from './ui/BattleOverlay';
import { BattleHUD } from './ui/battle/BattleHUD';
import { BattleDeployPanel } from './ui/battle/BattleDeployPanel';
import { useEncounterStore } from './stores/encounterStore';
import { useBattleStore } from './stores/battleStore';
import { startDebugBattle, startBossDebugBattle } from './game/battle/startEncounterBattle';
import { BattleScene as BattleFieldScene } from './game/battle/BattleScene';
import { debugUnlockAll } from './game/debug/debugUnlockAll';
import { InventoryPanel } from './ui/InventoryPanel'; // [NEW]
import { QuestPanel } from './ui/QuestPanel';
import { MapPanel } from './ui/MapPanel';
import { StatsPanel } from './ui/StatsPanel';
import { LevelUpNotification } from './ui/LevelUpNotification';
import { useDialogueStore } from './stores/dialogueStore';
import { DailyQuestPanel } from './ui/DailyQuestPanel';
import { DeveloperDataPanel } from './ui/DeveloperDataPanel';
import { YokaiSpawnDebugPanel } from './ui/YokaiSpawnDebugPanel';
import { RandomEventSystem } from './game/world/RandomEventSystem';
import { RandomEventToast } from './ui/RandomEventToast';
import { EventLogPanel } from './ui/EventLogPanel';
import { WorldClockHUD } from './ui/WorldClockHUD';
import { useWorldClockStore } from './stores/worldClockStore';
import { AmbientAudioController } from './game/audio/AmbientAudioController';
import { useAudioStore } from './stores/audioStore';
import { SettingsPanel } from './ui/SettingsPanel';
import { YokaiRosterPanel } from './ui/YokaiRosterPanel';
import { YokaiTeamPanel } from './ui/YokaiTeamPanel';
import { YokaiLevelUpToast } from './ui/YokaiLevelUpToast';
import { YokaiEvolutionToast } from './ui/YokaiEvolutionToast';
import { DispatchPanel } from './ui/DispatchPanel';
import { DispatchResultToast } from './ui/DispatchResultToast';
import { BossStrategyPanel } from './ui/BossStrategyPanel';
import { YokaiManagerPanel } from './ui/YokaiManagerPanel';
import { ModelStudioPanel } from './ui/ModelStudioPanel';
import { SystemHealthPanel } from './ui/debug/SystemHealthPanel';
import { TerrainBrushHud } from './ui/TerrainBrushHud';
import { YokaiInteractionPanel } from './ui/YokaiInteractionPanel';
import { FriendshipPanel } from './ui/FriendshipPanel';
import { RecruitmentResultToast } from './ui/RecruitmentResultToast';
import { useRecruitmentStore } from './stores/recruitmentStore';
import { useWorldDebug } from './game/debug/useWorldDebug';
import { TransitionOverlay } from './ui/TransitionOverlay';
import { MiniMapHUD } from './ui/MiniMapHUD';
import { BoostMeterHud } from './ui/BoostMeterHud';
import { CoinsHud } from './ui/CoinsHud';
import { LLMDebugPanel } from './ui/LLMDebugPanel';
import { LLMDialogueDraftPanel } from './ui/LLMDialogueDraftPanel';
import { LLMQuestDraftPanel } from './ui/LLMQuestDraftPanel';
import { LLMEventNarrator } from './game/llm/LLMEventNarrator';
import { LLMDispatchNarrator } from './game/llm/LLMDispatchNarrator';
import { LLMContentAssistantPanel } from './ui/LLMContentAssistantPanel';
import { GeneratedWorldPackDebugPanel } from './ui/GeneratedWorldPackDebugPanel';
import { LLMWorldPackGeneratorPanel } from './ui/LLMWorldPackGeneratorPanel';
import { WorldMemoryPanel } from './ui/WorldMemoryPanel';
import { CampaignDirectorPanel } from './ui/CampaignDirectorPanel';
import { YokaiDesignerPanel } from './ui/YokaiDesignerPanel';
import { GeneratedYokaiReviewPanel } from './ui/GeneratedYokaiReviewPanel';
import { AiToolsPanel } from './ui/AiToolsPanel';
import { GeneratedWorldPackPreviewScene } from './game/generation/preview/GeneratedWorldPackPreviewScene';
import { WorldPackPreviewHUD } from './ui/WorldPackPreviewHUD';
import { useWorldPreviewStore } from './stores/worldPreviewStore';
import { ActivityHUD } from './ui/activity/ActivityHUD';
import { ActivityStartPanel } from './ui/activity/ActivityStartPanel';
import { ActivityResultPanel } from './ui/activity/ActivityResultPanel';
import { ActivityDebugPanel } from './ui/activity/ActivityDebugPanel';
import { RaceController } from './game/activity/RaceController';
import { EnemyRushController } from './game/activity/EnemyRushController';
import { openModelStudioWindow } from './studio/openStudioWindow';
import { ExplorationActivityController } from './game/activity/ExplorationActivityController';
import { SimpleActivityController } from './game/activity/SimpleActivityController';
import { DefenseZoneController } from './game/activity/DefenseZoneController';
import { ActivityDirectorController } from './game/activity/llm/ActivityDirectorController';
import { ActivityAutoTriggerController } from './game/activity/ActivityAutoTriggerController';
import { QuestDirectorController } from './game/quest/QuestDirectorController';
import { ContentSeedBoot } from './game/world/ContentSeedBoot';
import { LLMHealthMonitor } from './game/llm/LLMHealthMonitor';

// Phase 89 — dev tools (incl. in-game Edit Mode) are ON by default, in dev and in
// preview/prod builds, per the user's request to default into dev mode.
const isDeveloperToolsEnabled = true;

const DebugHUD = () => {
  const position = usePlayerStore((state) => state.position);
  const areaId = usePlayerStore((state) => state.currentAreaId);

  const [, setControls] = useControls('Player Status', () => ({
    X: { value: 0, editable: false },
    Y: { value: 0, editable: false },
    Z: { value: 0, editable: false },
    Area: { value: 'unknown', editable: false },
  }));

  // Pre-declare the World Debug folder so it appears in Leva before any renderer mounts
  useWorldDebug();

  useEffect(() => {
    if (position) {
      setControls({
        X: Number(position.x.toFixed(2)),
        Y: Number(position.y.toFixed(2)),
        Z: Number(position.z.toFixed(2)),
        Area: areaId,
      });
    }
  }, [position, areaId, setControls]);

  return null;
};

const App: React.FC = () => {
  // Phase 44: panel state centralised in the UI store; the dock is the primary nav.
  const activePanel = useUiStore((s) => s.activePanel);
  const closePanel = useUiStore((s) => s.closePanel);
  const editMode = useUiStore((s) => s.editMode);
  const editorHubOpen = useUiStore((s) => s.editorHubOpen);
  const editHints = useSceneEditStore((s) => s.panelHints);
  const isInEncounter = useEncounterStore((state) => state.isInEncounter);
  // Phase 67: the new battle core drives real encounters; hide overworld UI when active.
  const battleActive = useBattleStore((state) => state.state !== 'idle');
  // Dev-only: transient confirmation banner for the "unlock all" debug action.
  const [debugBanner, setDebugBanner] = useState<string | null>(null);
  const isDialogueActive = useDialogueStore((state) => state.isActive);
  const interactingYokaiId = useRecruitmentStore((state) => state.interactingYokaiId);
  // Phase 51: sandbox preview swaps the whole scene for a generated-pack preview.
  const previewActive = useWorldPreviewStore((s) => s.draft !== null);

  // Phase 105 (perf): drive the renderer from the active quality preset + recover from GPU
  // context loss (the "Web page caused context loss and was blocked" crash) instead of dying.
  const maxDpr = useGraphicsSettingsStore((s) => s.preset().maxDpr);
  const antialias = useGraphicsSettingsStore((s) => s.preset().antialias);
  const autoAdapt = useGraphicsSettingsStore((s) => s.auto);
  const [contextLost, setContextLost] = useState(false);
  // Instead of a hard pre-flight gate (which can give false negatives and stay stuck), we always try
  // to mount the Canvas and only flip this on if context CREATION actually fails — caught from R3F's
  // async throw via a global unhandledrejection/error listener below.
  const [creationFailed, setCreationFailed] = useState(false);
  useEffect(() => {
    const looksLikeWebglCreate = (msg: unknown) =>
      typeof msg === 'string' && /creating WebGL context|context could not be created|CONTEXT_LOST/i.test(msg);
    const onRej = (e: PromiseRejectionEvent) => {
      const m = (e.reason && (e.reason.message ?? e.reason)) as unknown;
      if (looksLikeWebglCreate(typeof m === 'string' ? m : String(m))) {
        setCreationFailed(true);
        useGraphicsSettingsStore.getState().setQuality('low');
      }
    };
    const onErr = (e: ErrorEvent) => { if (looksLikeWebglCreate(e.message)) { setCreationFailed(true); useGraphicsSettingsStore.getState().setQuality('low'); } };
    window.addEventListener('unhandledrejection', onRej);
    window.addEventListener('error', onErr);
    return () => { window.removeEventListener('unhandledrejection', onRej); window.removeEventListener('error', onErr); };
  }, []);
  // Escape hatch for an OOM loop: drop all editor placements (added GLB set-pieces / imports are the
  // usual VRAM hog) and reload light.
  const clearEditsAndReload = () => {
    try { useSceneEditStore.getState().resetAll(); } catch { /* ignore */ }
    useGraphicsSettingsStore.getState().setQuality('low');
    window.location.reload();
  };

  const onCanvasCreated = useCallback((state: RootState) => {
    const canvas = state.gl.domElement;
    canvas.addEventListener('webglcontextlost', (e) => {
      // preventDefault tells the browser we will recover → it restores the context instead of
      // leaving it permanently dead, which is what blocks all subsequent rendering.
      e.preventDefault();
      setContextLost(true);
    }, false);
    canvas.addEventListener('webglcontextrestored', () => setContextLost(false), false);
  }, []);

  useEffect(() => {
    const toggle = (id: import('./stores/uiStore').PanelId) => useUiStore.getState().togglePanel(id);
    const handleKeyDown = (e: KeyboardEvent) => {
      // Phase 87: while the game page is active, F1–F10 are OUR shortcuts — block
      // the browser defaults (F5 reload, F3 find, F1 help, F6 address bar, F7 caret…)
      // so they never fire. F11 (fullscreen) and F12 (devtools) are left to the
      // browser (F12 can't be prevented anyway). The studio window isn't affected.
      if (/^F([1-9]|10)$/.test(e.code)) {
        e.preventDefault();
      }
      // Phase 45: Esc closes the active panel (website-style).
      // Phase 89: in edit mode, Esc first deselects the picked object.
      if (e.code === 'Escape' && !e.repeat) {
        const editing = useUiStore.getState().editMode;
        const hasSel = useSceneEditStore.getState().selectedKey || useWorldSelectStore.getState().selectedKey;
        if (editing && hasSel) {
          // Clear BOTH selection systems (kit set-piece gizmo + DataBackedPlacement) so neither stays stuck.
          useSceneEditStore.getState().clearSelection();
          useWorldSelectStore.getState().select(null);
        } else {
          useUiStore.getState().closePanel();
        }
      }
      // Phase 89: F1 toggles the in-game Edit Mode (free-pan camera + transform gizmos).
      if (isDeveloperToolsEnabled && e.code === 'F1' && !e.repeat && !isInEncounter) {
        e.preventDefault();
        useUiStore.getState().toggleEditMode();
      }
      // Phase 89/90: while editing — W/E/R switch gizmo mode, Shift+D duplicate,
      // Delete hide, Ctrl+Z undo (Unity-style). Skip all normal gameplay/panel hotkeys.
      if (useUiStore.getState().editMode) {
        const tag = (document.activeElement?.tagName ?? '').toLowerCase();
        const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
        if (!e.repeat && !typing) {
          // PBR patch shortcuts take priority while a patch is selected (Delete / Shift+D / W / E).
          const patchSel = usePbrPatchEditStore.getState().selectedId;
          if (patchSel && !(e.code === 'KeyZ' && (e.ctrlKey || e.metaKey))) {
            const env = useEditorEnvironmentStore.getState();
            const pArea = usePlayerStore.getState().currentAreaId;
            const cur = env.overrides[pArea]?.pbrPatches ?? [];
            if (e.code === 'Delete' || e.code === 'Backspace') {
              e.preventDefault();
              env.setOverride(pArea, { pbrPatches: cur.filter((q) => q.id !== patchSel) });
              usePbrPatchEditStore.getState().select(null);
              return;
            }
            if (e.code === 'KeyD' && e.shiftKey) {
              e.preventDefault();
              const src = cur.find((q) => q.id === patchSel);
              if (src) {
                const id = `patch_${Date.now().toString(36)}`;
                env.setOverride(pArea, { pbrPatches: [...cur, { ...src, id, x: src.x + 10, z: src.z + 10 }] });
                usePbrPatchEditStore.getState().select(id);
              }
              return;
            }
            if (e.code === 'KeyW') { usePbrPatchEditStore.getState().setMode('translate'); return; }
            if (e.code === 'KeyE') { usePbrPatchEditStore.getState().setMode('rotate'); return; }
            if (e.code === 'KeyR') { usePbrPatchEditStore.getState().setMode('scale'); return; }
            if (e.code === 'Escape') { usePbrPatchEditStore.getState().select(null); return; }
          }
          if ((e.code === 'KeyZ' && e.shiftKey && (e.ctrlKey || e.metaKey)) || (e.code === 'KeyY' && (e.ctrlKey || e.metaKey))) {
            e.preventDefault();
            useTerrainHistoryStore.getState().redo(); // redo terrain edits
          } else if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            // Prefer undoing terrain sculpt/paint/region edits, else fall back to placement undo.
            if (!useTerrainHistoryStore.getState().undo()) useSceneEditStore.getState().undo();
          } else if (e.code === 'KeyD' && e.shiftKey) {
            e.preventDefault();
            useSceneEditStore.getState().duplicateSelected();
          } else if (e.code === 'KeyW') {
            useSceneEditStore.getState().setMode('translate');
          } else if (e.code === 'KeyE') {
            useSceneEditStore.getState().setMode('rotate');
          } else if (e.code === 'KeyR') {
            useSceneEditStore.getState().setMode('scale');
          } else if (e.code === 'Delete' || e.code === 'Backspace') {
            // A DataBackedPlacement (quest / encounter / activity / incident marker) selection deletes via its
            // own store; otherwise hide the kit-selected set-piece placement.
            const ws = useWorldSelectStore.getState();
            if (ws.selectedKey && ws.onDelete) { ws.onDelete(); ws.select(null); }
            else useSceneEditStore.getState().deleteSelected();
          }
        }
        return;
      }
      if (e.code === 'KeyC' && !e.repeat) {
        toggle('codex');
      }
      // [NEW] 'I' 鍵打開背包
      if (e.code === 'KeyI' && !e.repeat && !isInEncounter) {
        toggle('inventory');
      }
      if (e.code === 'KeyJ' && !e.repeat && !isInEncounter) {
        toggle('quests');
      }
      if (e.code === 'KeyL' && !e.repeat && !isInEncounter) {
        toggle('daily');
      }
      if (e.code === 'KeyM' && !e.repeat && !isInEncounter) {
        toggle('map');
      }
      if (e.code === 'KeyP' && !e.repeat && !isInEncounter) {
        toggle('stats');
      }
      if (e.code === 'KeyK' && !e.repeat && !isInEncounter) {
        toggle('eventLog');
      }
      if (e.code === 'KeyQ' && !e.repeat && !isInEncounter) {
        toggle('yokaiPicker'); // 👾 Play as Yokai
      }
      if (isDeveloperToolsEnabled && e.code === 'KeyT' && !e.repeat && !isInEncounter) {
        useWorldClockStore.getState().advanceTime();
      }
      if (isDeveloperToolsEnabled && e.code === 'KeyU' && !e.repeat && !isInEncounter) {
        useWorldClockStore.getState().cycleWeather();
      }
      if (isDeveloperToolsEnabled && e.code === 'KeyY' && !e.repeat && !isInEncounter) {
        toggle('manager');
      }
      if (e.code === 'KeyN' && !e.repeat && !isInEncounter) {
        useAudioStore.getState().toggleAudio();
      }
      if (e.code === 'KeyB' && !e.repeat && !isInEncounter) {
        useAudioStore.getState().toggleParticles();
      }
      if (e.code === 'KeyO' && !e.repeat && !isInEncounter) {
        toggle('settings');
      }
      if (e.code === 'KeyG' && !e.repeat && !isInEncounter) {
        toggle('roster');
      }
      if (e.code === 'KeyH' && !e.repeat && !isInEncounter) {
        toggle('friendship');
      }
      if (e.code === 'KeyV' && !e.repeat && !isInEncounter) {
        toggle('team');
      }
      if (e.code === 'KeyR' && !e.repeat && !isInEncounter) {
        toggle('battleDeploy');
      }
      // [F] for dispatch — [D] is reserved for WASD strafe movement.
      if (e.code === 'KeyF' && !e.repeat && !isInEncounter) {
        toggle('dispatch');
      }
      if (e.code === 'KeyX' && !e.repeat && !isInEncounter) {
        toggle('boss');
      }
      // Dev panels. preventDefault stops the browser hijacking F3 (find) / F5 (reload) etc.
      const devKey = (code: string, id: import('./stores/uiStore').PanelId) => {
        if (isDeveloperToolsEnabled && e.code === code && !e.repeat && !isInEncounter) {
          e.preventDefault();
          toggle(id);
        }
      };
      devKey('Backquote', 'aiTools');     // ` — AI Tools hub (all LLM tools)
      devKey('F2', 'worldPackGenerator');
      devKey('F3', 'llmAssistant');       // swapped off browser-find; was worldPackDebug
      devKey('F4', 'llmQuest');
      devKey('F5', 'worldPackDebug');     // swapped off browser-reload; was llmAssistant
      devKey('F6', 'llmDialogue');
      devKey('F7', 'llmDebug');
      devKey('F8', 'spawnDebug');
      devKey('F10', 'devData');
      // Phase 87: F9 opens the Blender-like Model Studio in its own window.
      // Phase 97: Shift+F9 opens the System Health dashboard (integration audit). Both dev-only.
      if (isDeveloperToolsEnabled && e.code === 'F9' && !e.repeat && !isInEncounter) {
        e.preventDefault();
        if (e.shiftKey) toggle('systemHealth');
        else openModelStudioWindow();
      }
      devKey('F11', 'activity'); // Phase 77: Random Activity debug panel
      // Phase 67/68: dev-only debug battles for the new battle core.
      if (isDeveloperToolsEnabled && e.code === 'Digit9' && !e.repeat && !isInEncounter) {
        e.preventDefault();
        startDebugBattle(['yokai_roughraff_placeholder', 'yokai_komasan_placeholder', 'yokai_jibanyan_placeholder']);
      }
      if (isDeveloperToolsEnabled && e.code === 'Digit8' && !e.repeat && !isInEncounter) {
        e.preventDefault();
        startBossDebugBattle();
      }
      // Testing: unlock everything (max level / all yokai / all quests / all areas).
      if (isDeveloperToolsEnabled && e.code === 'Digit0' && !e.repeat && !isInEncounter && useBattleStore.getState().state === 'idle') {
        e.preventDefault();
        const msg = debugUnlockAll();
        setDebugBanner(msg);
        window.setTimeout(() => setDebugBanner(null), 4000);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isInEncounter]);
  
  return (
    <div className="w-full h-full relative bg-gray-900">
      {debugBanner && (
        <div className="pointer-events-none absolute left-1/2 top-4 z-[80] -translate-x-1/2 rounded-xl bg-emerald-600/90 px-5 py-2 text-sm font-bold text-white shadow-2xl ring-1 ring-white/20">
          ✓ {debugBanner}
        </div>
      )}
      <TransitionOverlay />
      <Leva collapsed hidden={editMode} />
      <DebugHUD />
      
      {/* Global Logic Handlers */}
      <InteractionHandler />
      <TrafficScenarioDirector />
      <ReactionEngineBoot />
      <ReactionEventBridge />
      <AutoGenerationDriver />
      <RandomEventSystem />
      <CampaignController />
      <RaceController />
      <EnemyRushController />
      <ExplorationActivityController />
      <SimpleActivityController />
      <DefenseZoneController />
      <ActivityDirectorController />
      <ActivityAutoTriggerController />
      <QuestDirectorController />
      <ContentSeedBoot />
      <LLMHealthMonitor />
      <LLMEventNarrator />
      <LLMDispatchNarrator />
      <AmbientAudioController />
      
      {/* Persistent overworld HUD + dock — hidden during battle / dialogue / recruit / preview / edit */}
      {!isInEncounter && !battleActive && !isDialogueActive && !interactingYokaiId && !previewActive && !editMode && (
        <>
          {activePanel === null && (
            <>
              <InteractionPrompt />
              <CampaignObjectiveHUD />
              <QuestTracker />
              <WorldClockHUD />
              <MiniMapHUD />
              <BoostMeterHud />
              <CoinsHud />
            </>
          )}
          <Dock />
        </>
      )}

      {/* Phase 89: in-game Edit Mode — floating toggle + inspector (dev-only) */}
      {isDeveloperToolsEnabled && !isInEncounter && !battleActive && !isDialogueActive && !previewActive && (
        <button
          onClick={() => useUiStore.getState().toggleEditMode()}
          className={`pointer-events-auto absolute bottom-3 right-3 z-[70] rounded-lg px-3 py-1.5 text-xs font-bold shadow-lg ${editMode ? 'bg-violet-600 text-white' : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'}`}
          title="Toggle in-game Edit Mode (F1)"
        >
          ✎ {editMode ? 'Editing — exit (F1)' : 'Edit Mode (F1)'}
        </button>
      )}
      {isDeveloperToolsEnabled && editMode && (
        <button
          onClick={() => useUiStore.getState().toggleEditorHub()}
          className={`pointer-events-auto absolute bottom-3 right-44 z-[70] rounded-lg px-3 py-1.5 text-xs font-bold shadow-lg ${editorHubOpen ? 'bg-violet-600 text-white' : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'}`}
          title="Open the Editor Hub (systems + debug/sim)"
        >
          ⚙ Hub
        </button>
      )}
      {isDeveloperToolsEnabled && editMode && <EditAssetPalette />}
      {isDeveloperToolsEnabled && editMode && <TerrainBrushHud />}
      {isDeveloperToolsEnabled && editMode && <EditModeInspector />}
      {isDeveloperToolsEnabled && editMode && editorHubOpen && <EditorHubPanel />}
      {isDeveloperToolsEnabled && editMode && editHints && (
        <div className="pointer-events-none absolute left-1/2 top-3 z-[70] -translate-x-1/2 rounded-lg bg-slate-950/90 px-4 py-1.5 text-center text-[11px] text-slate-300 shadow-lg ring-1 ring-violet-700/40">
          Click to select · <b className="text-violet-200">W/E/R</b> move·rotate·scale · <b className="text-violet-200">Shift+D</b> duplicate · <b className="text-violet-200">Del</b> delete · <b className="text-violet-200">Ctrl+Z</b> undo · <b className="text-violet-200">Esc</b> deselect · <b className="text-violet-200">F1</b> exit
        </div>
      )}

      <DialogueBox />
      <CodexPanel isOpen={activePanel === 'codex'} onClose={closePanel} />
      <QuestPanel isOpen={activePanel === 'quests'} onClose={closePanel} />
      <DailyQuestPanel isOpen={activePanel === 'daily'} onClose={closePanel} />
      <MapPanel isOpen={activePanel === 'map'} onClose={closePanel} />
      <StatsPanel isOpen={activePanel === 'stats'} onClose={closePanel} />
      {isDeveloperToolsEnabled && (
        <DeveloperDataPanel isOpen={activePanel === 'devData'} onClose={closePanel} />
      )}
      {isDeveloperToolsEnabled && (
        <YokaiSpawnDebugPanel isOpen={activePanel === 'spawnDebug'} onClose={closePanel} />
      )}
      {isDeveloperToolsEnabled && (
        <ModelStudioPanel isOpen={activePanel === 'modelStudio'} onClose={closePanel} />
      )}
      {isDeveloperToolsEnabled && (
        <SystemHealthPanel isOpen={activePanel === 'systemHealth'} onClose={closePanel} />
      )}
      {isDeveloperToolsEnabled && activePanel === 'contentFiles' && <ContentFilesPanel />}
      <DataFolderAutoLoader />
      <LevelUpNotification />
      <RandomEventToast />
      <EventLogPanel isOpen={activePanel === 'eventLog'} onClose={closePanel} />
      <SettingsPanel isOpen={activePanel === 'settings'} onClose={closePanel} />
      <YokaiRosterPanel isOpen={activePanel === 'roster'} onClose={closePanel} />
      <YokaiTeamPanel isOpen={activePanel === 'team'} onClose={closePanel} />
      <BattleDeployPanel isOpen={activePanel === 'battleDeploy'} onClose={closePanel} />
      <DispatchPanel isOpen={activePanel === 'dispatch'} onClose={closePanel} />
      <BossStrategyPanel isOpen={activePanel === 'boss'} onClose={closePanel} />
      <FriendshipPanel isOpen={activePanel === 'friendship'} onClose={closePanel} />
      <YokaiInteractionPanel />
      <RecruitmentResultToast />
      <YokaiLevelUpToast />
      <YokaiEvolutionToast />
      <DispatchResultToast />
      {isDeveloperToolsEnabled && (
        <YokaiManagerPanel isOpen={activePanel === 'manager'} onClose={closePanel} />
      )}
      {isDeveloperToolsEnabled && (
        <LLMDebugPanel isOpen={activePanel === 'llmDebug'} onClose={closePanel} />
      )}
      {isDeveloperToolsEnabled && (
        <LLMDialogueDraftPanel isOpen={activePanel === 'llmDialogue'} onClose={closePanel} />
      )}
      {isDeveloperToolsEnabled && (
        <LLMQuestDraftPanel isOpen={activePanel === 'llmQuest'} onClose={closePanel} />
      )}
      {isDeveloperToolsEnabled && (
        <LLMContentAssistantPanel isOpen={activePanel === 'llmAssistant'} onClose={closePanel} />
      )}
      {isDeveloperToolsEnabled && (
        <GeneratedWorldPackDebugPanel isOpen={activePanel === 'worldPackDebug'} onClose={closePanel} />
      )}
      {isDeveloperToolsEnabled && (
        <LLMWorldPackGeneratorPanel isOpen={activePanel === 'worldPackGenerator'} onClose={closePanel} />
      )}
      {isDeveloperToolsEnabled && (
        <WorldMemoryPanel isOpen={activePanel === 'worldMemory'} onClose={closePanel} />
      )}
      {isDeveloperToolsEnabled && (
        <CampaignDirectorPanel isOpen={activePanel === 'campaignDirector'} onClose={closePanel} />
      )}
      {isDeveloperToolsEnabled && (
        <YokaiDesignerPanel isOpen={activePanel === 'yokaiDesigner'} onClose={closePanel} />
      )}
      {isDeveloperToolsEnabled && (
        <GeneratedYokaiReviewPanel isOpen={activePanel === 'generatedYokaiReview'} onClose={closePanel} />
      )}
      {isDeveloperToolsEnabled && (
        <AiToolsPanel isOpen={activePanel === 'aiTools'} onClose={closePanel} />
      )}

      <InventoryPanel isOpen={activePanel === 'inventory'} onClose={closePanel} />

      {/* Phase 77: Random Activity overlays — HUD + briefing + result, plus dev debug panel */}
      <ActivityHUD />
      <ActivityStartPanel />
      <ActivityResultPanel />
      {isDeveloperToolsEnabled && (
        <ActivityDebugPanel isOpen={activePanel === 'activity'} onClose={closePanel} />
      )}

      {/* Keybinding reference — default hidden, toggled from the dock */}
      <HintsOverlay />

      {/* Phase 101: main-story win celebration + chapter milestone toast */}
      <CampaignEndingOverlay />
      <CampaignMilestoneToast />

      {/* Phase 102: multi-slot save / load */}
      <SaveSlotsPanel isOpen={activePanel === 'saveSlots'} onClose={closePanel} />

      {/* Phase 104: map data export for AI level design */}
      {isDeveloperToolsEnabled && <MapExportPanel isOpen={activePanel === 'mapExport'} onClose={closePanel} />}

      {/* Phase 105 (perf): graphics quality panel + FPS/draw-call meter */}
      <GraphicsSettingsPanel isOpen={activePanel === 'graphics'} onClose={closePanel} />
      <PerfHud />

      {/* Phase 106: pick any yokai to play as (3D preview + live avatar swap) */}
      <YokaiPickerPanel isOpen={activePanel === 'yokaiPicker'} onClose={closePanel} />

      {/* Battle UI takes full precedence when active */}
      <BattleOverlay />
      {/* Phase 67: new battle-core HUD (drives real encounters) */}
      <BattleHUD />

      {/* Phase 51: sandbox preview HUD (draft label, validation, overlay toggles, exit) */}
      {previewActive && <WorldPackPreviewHUD />}

      {contextLost && (
        <div className="pointer-events-auto absolute inset-0 z-[200] flex flex-col items-center justify-center gap-3 bg-slate-950/80 text-center text-slate-100">
          <p className="text-lg font-bold">Graphics paused</p>
          <p className="max-w-sm text-sm text-slate-300">The GPU dropped the WebGL context (often from memory pressure). It should recover automatically; if not, reload, and try a lower quality in the Graphics panel.</p>
          <div className="flex gap-2">
            <button onClick={() => window.location.reload()} className="rounded-md border border-cyan-600 bg-cyan-600/30 px-4 py-1.5 text-sm font-semibold hover:bg-cyan-600/45">Reload</button>
            <button onClick={clearEditsAndReload} className="rounded-md border border-amber-600 bg-amber-600/25 px-4 py-1.5 text-sm font-semibold hover:bg-amber-600/40">Clear editor placements &amp; reload</button>
          </div>
        </div>
      )}

      <CanvasErrorBoundary>
        <Canvas
          shadows
          dpr={[1, maxDpr]}
          gl={{ powerPreference: 'high-performance', antialias, stencil: false, depth: true, failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: false }}
          camera={{ position: [0, 5, 10], fov: 50, near: 0.1, far: 1500 }}
          onCreated={onCanvasCreated}
          // Clicking empty space in Edit Mode deselects both gizmo systems so a gizmo never gets "stuck"
          // and the next object click always lands.
          onPointerMissed={() => {
            if (!useUiStore.getState().editMode) return;
            useSceneEditStore.getState().clearSelection();
            useWorldSelectStore.getState().select(null);
            usePbrPatchEditStore.getState().select(null);
          }}
        >
          <PerfHudProbe />
          <RenderTuner />
          {autoAdapt && <AutoPerformanceMonitor />}
          {battleActive ? (
            <BattleFieldScene />
          ) : isInEncounter ? (
            <BattleScene />
          ) : previewActive ? (
            <GeneratedWorldPackPreviewScene />
          ) : (
            <Scene />
          )}
        </Canvas>
      </CanvasErrorBoundary>

      {creationFailed && (
        <div className="absolute inset-0 z-[210] flex flex-col items-center justify-center gap-3 bg-slate-950 px-6 text-center text-slate-100">
          <p className="text-xl font-bold">WebGL / GPU is disabled in your browser</p>
          <p className="max-w-lg text-sm leading-relaxed text-slate-300">
            The browser is rendering in software — WebGL is off, so the 3D view can't start. Open
            <b> chrome://gpu</b> to confirm. To fix it:
          </p>
          <ul className="max-w-lg space-y-1 text-left text-[13px] text-slate-300">
            <li>1. <b>Settings → System →</b> turn ON “Use graphics acceleration when available”, then <b>Relaunch</b>.</li>
            <li>2. <b>chrome://flags →</b> set “Override software rendering list” to <b>Enabled</b>, then Relaunch.</li>
            <li>3. If you opened this inside VS Code's preview, open <b>http://localhost:3000 in a real Chrome/Edge window</b> instead.</li>
          </ul>
          <button onClick={() => window.location.reload()} className="rounded-md border border-cyan-600 bg-cyan-600/30 px-4 py-1.5 text-sm font-semibold hover:bg-cyan-600/45">Reload after enabling</button>
        </div>
      )}
    </div>
  );
};

export default App;
