import React, { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Leva, useControls } from 'leva';
import { Scene } from './game/core/Scene';
import { BattleScene } from './game/core/BattleScene';
import { usePlayerStore } from './stores/playerStore';
import { InteractionPrompt } from './ui/InteractionPrompt';
import { DialogueBox } from './ui/DialogueBox';
import { QuestTracker } from './ui/QuestTracker'
import { CodexPanel } from './ui/CodexPanel';
import { Dock } from './ui/Dock';
import { HintsOverlay } from './ui/HintsOverlay';
import { useUiStore } from './stores/uiStore';
import { InteractionHandler } from './game/interaction/InteractionHandler';
import { BattleOverlay } from './ui/BattleOverlay';
import { useEncounterStore } from './stores/encounterStore';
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
import { DispatchPanel } from './ui/DispatchPanel';
import { DispatchResultToast } from './ui/DispatchResultToast';
import { BossStrategyPanel } from './ui/BossStrategyPanel';
import { YokaiManagerPanel } from './ui/YokaiManagerPanel';
import { ModelStudioPanel } from './ui/ModelStudioPanel';
import { YokaiInteractionPanel } from './ui/YokaiInteractionPanel';
import { FriendshipPanel } from './ui/FriendshipPanel';
import { RecruitmentResultToast } from './ui/RecruitmentResultToast';
import { useRecruitmentStore } from './stores/recruitmentStore';
import { useWorldDebug } from './game/debug/useWorldDebug';
import { TransitionOverlay } from './ui/TransitionOverlay';
import { MiniMapHUD } from './ui/MiniMapHUD';
import { LLMDebugPanel } from './ui/LLMDebugPanel';
import { LLMDialogueDraftPanel } from './ui/LLMDialogueDraftPanel';
import { LLMQuestDraftPanel } from './ui/LLMQuestDraftPanel';
import { LLMEventNarrator } from './game/llm/LLMEventNarrator';
import { LLMDispatchNarrator } from './game/llm/LLMDispatchNarrator';
import { LLMContentAssistantPanel } from './ui/LLMContentAssistantPanel';
import { GeneratedWorldPackDebugPanel } from './ui/GeneratedWorldPackDebugPanel';
import { LLMWorldPackGeneratorPanel } from './ui/LLMWorldPackGeneratorPanel';
import { GeneratedWorldPackPreviewScene } from './game/generation/preview/GeneratedWorldPackPreviewScene';
import { WorldPackPreviewHUD } from './ui/WorldPackPreviewHUD';
import { useWorldPreviewStore } from './stores/worldPreviewStore';

const isDeveloperToolsEnabled = import.meta.env.DEV;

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
  const isInEncounter = useEncounterStore((state) => state.isInEncounter);
  const isDialogueActive = useDialogueStore((state) => state.isActive);
  const interactingYokaiId = useRecruitmentStore((state) => state.interactingYokaiId);
  // Phase 51: sandbox preview swaps the whole scene for a generated-pack preview.
  const previewActive = useWorldPreviewStore((s) => s.draft !== null);

  useEffect(() => {
    const toggle = (id: import('./stores/uiStore').PanelId) => useUiStore.getState().togglePanel(id);
    const handleKeyDown = (e: KeyboardEvent) => {
      // Phase 45: Esc closes the active panel (website-style).
      if (e.code === 'Escape' && !e.repeat) {
        useUiStore.getState().closePanel();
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
      // [F] for dispatch — [D] is reserved for WASD strafe movement.
      if (e.code === 'KeyF' && !e.repeat && !isInEncounter) {
        toggle('dispatch');
      }
      if (e.code === 'KeyX' && !e.repeat && !isInEncounter) {
        toggle('boss');
      }
      if (isDeveloperToolsEnabled && e.code === 'F10' && !e.repeat && !isInEncounter) {
        toggle('devData');
      }
      if (isDeveloperToolsEnabled && e.code === 'F8' && !e.repeat && !isInEncounter) {
        toggle('spawnDebug');
      }
      if (isDeveloperToolsEnabled && e.code === 'F9' && !e.repeat && !isInEncounter) {
        toggle('modelStudio');
      }
      if (isDeveloperToolsEnabled && e.code === 'F4' && !e.repeat && !isInEncounter) {
        toggle('llmQuest');
      }
      if (isDeveloperToolsEnabled && e.code === 'F6' && !e.repeat && !isInEncounter) {
        toggle('llmDialogue');
      }
      if (isDeveloperToolsEnabled && e.code === 'F7' && !e.repeat && !isInEncounter) {
        toggle('llmDebug');
      }
      if (isDeveloperToolsEnabled && e.code === 'F5' && !e.repeat && !isInEncounter) {
        toggle('llmAssistant');
      }
      if (isDeveloperToolsEnabled && e.code === 'F3' && !e.repeat && !isInEncounter) {
        toggle('worldPackDebug');
      }
      if (isDeveloperToolsEnabled && e.code === 'F2' && !e.repeat && !isInEncounter) {
        toggle('worldPackGenerator');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isInEncounter]);
  
  return (
    <div className="w-full h-full relative bg-gray-900">
      <TransitionOverlay />
      <Leva collapsed />
      <DebugHUD />
      
      {/* Global Logic Handlers */}
      <InteractionHandler />
      <RandomEventSystem />
      <LLMEventNarrator />
      <LLMDispatchNarrator />
      <AmbientAudioController />
      
      {/* Persistent overworld HUD + dock — hidden during battle / dialogue / recruit / preview */}
      {!isInEncounter && !isDialogueActive && !interactingYokaiId && !previewActive && (
        <>
          {activePanel === null && (
            <>
              <InteractionPrompt />
              <QuestTracker />
              <WorldClockHUD />
              <MiniMapHUD />
            </>
          )}
          <Dock />
        </>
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
      <LevelUpNotification />
      <RandomEventToast />
      <EventLogPanel isOpen={activePanel === 'eventLog'} onClose={closePanel} />
      <SettingsPanel isOpen={activePanel === 'settings'} onClose={closePanel} />
      <YokaiRosterPanel isOpen={activePanel === 'roster'} onClose={closePanel} />
      <YokaiTeamPanel isOpen={activePanel === 'team'} onClose={closePanel} />
      <DispatchPanel isOpen={activePanel === 'dispatch'} onClose={closePanel} />
      <BossStrategyPanel isOpen={activePanel === 'boss'} onClose={closePanel} />
      <FriendshipPanel isOpen={activePanel === 'friendship'} onClose={closePanel} />
      <YokaiInteractionPanel />
      <RecruitmentResultToast />
      <YokaiLevelUpToast />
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

      <InventoryPanel isOpen={activePanel === 'inventory'} onClose={closePanel} />

      {/* Keybinding reference — default hidden, toggled from the dock */}
      <HintsOverlay />

      {/* Battle UI takes full precedence when active */}
      <BattleOverlay />

      {/* Phase 51: sandbox preview HUD (draft label, validation, overlay toggles, exit) */}
      {previewActive && <WorldPackPreviewHUD />}

      <Canvas shadows camera={{ position: [0, 5, 10], fov: 50 }}>
        {isInEncounter ? (
          <BattleScene />
        ) : previewActive ? (
          <GeneratedWorldPackPreviewScene />
        ) : (
          <Scene />
        )}
      </Canvas>
    </div>
  );
};

export default App;
