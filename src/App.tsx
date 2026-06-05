import React, { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Leva, useControls } from 'leva';
import { Scene } from './game/core/Scene';
import { BattleScene } from './game/core/BattleScene';
import { usePlayerStore } from './stores/playerStore';
import { InteractionPrompt } from './ui/InteractionPrompt';
import { DialogueBox } from './ui/DialogueBox';
import { QuestTracker } from './ui/QuestTracker'
import { CodexPanel } from './ui/CodexPanel';
import { SaveLoadHUD } from './ui/SaveLoadHUD';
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
  const [isCodexOpen, setIsCodexOpen] = useState(false);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false); // [NEW]
  const [isQuestPanelOpen, setIsQuestPanelOpen] = useState(false);
  const [isDailyQuestPanelOpen, setIsDailyQuestPanelOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isStatsPanelOpen, setIsStatsPanelOpen] = useState(false);
  const [isDeveloperDataPanelOpen, setIsDeveloperDataPanelOpen] = useState(false);
  const [isYokaiSpawnDebugOpen, setIsYokaiSpawnDebugOpen] = useState(false);
  const [isEventLogOpen, setIsEventLogOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRosterOpen, setIsRosterOpen] = useState(false);
  const [isTeamOpen, setIsTeamOpen] = useState(false);
  const [isDispatchOpen, setIsDispatchOpen] = useState(false);
  const [isBossStrategyOpen, setIsBossStrategyOpen] = useState(false);
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [isModelStudioOpen, setIsModelStudioOpen] = useState(false);
  const [isFriendshipOpen, setIsFriendshipOpen] = useState(false);
  const isInEncounter = useEncounterStore((state) => state.isInEncounter);
  const isDialogueActive = useDialogueStore((state) => state.isActive);
  const interactingYokaiId = useRecruitmentStore((state) => state.interactingYokaiId);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyC' && !e.repeat) {
        setIsCodexOpen(prev => !prev);
      }
      // [NEW] 'I' 鍵打開背包
      if (e.code === 'KeyI' && !e.repeat && !isInEncounter) {
        setIsInventoryOpen(prev => !prev);
      }
      if (e.code === 'KeyJ' && !e.repeat && !isInEncounter) {
        setIsQuestPanelOpen(prev => !prev);
      }
      if (e.code === 'KeyL' && !e.repeat && !isInEncounter) {
        setIsDailyQuestPanelOpen(prev => !prev);
      }
      if (e.code === 'KeyM' && !e.repeat && !isInEncounter) {
        setIsMapOpen(prev => !prev);
      }
      if (e.code === 'KeyP' && !e.repeat && !isInEncounter) {
        setIsStatsPanelOpen(prev => !prev);
      }
      if (e.code === 'KeyK' && !e.repeat && !isInEncounter) {
        setIsEventLogOpen(prev => !prev);
      }
      if (isDeveloperToolsEnabled && e.code === 'KeyT' && !e.repeat && !isInEncounter) {
        useWorldClockStore.getState().advanceTime();
      }
      if (isDeveloperToolsEnabled && e.code === 'KeyU' && !e.repeat && !isInEncounter) {
        useWorldClockStore.getState().cycleWeather();
      }
      if (isDeveloperToolsEnabled && e.code === 'KeyY' && !e.repeat && !isInEncounter) {
        setIsManagerOpen(prev => !prev);
      }
      if (e.code === 'KeyN' && !e.repeat && !isInEncounter) {
        useAudioStore.getState().toggleAudio();
      }
      if (e.code === 'KeyB' && !e.repeat && !isInEncounter) {
        useAudioStore.getState().toggleParticles();
      }
      if (e.code === 'KeyO' && !e.repeat && !isInEncounter) {
        setIsSettingsOpen(prev => !prev);
      }
      if (e.code === 'KeyG' && !e.repeat && !isInEncounter) {
        setIsRosterOpen(prev => !prev);
      }
      if (e.code === 'KeyH' && !e.repeat && !isInEncounter) {
        setIsFriendshipOpen(prev => !prev);
      }
      if (e.code === 'KeyV' && !e.repeat && !isInEncounter) {
        setIsTeamOpen(prev => !prev);
      }
      // [F] for dispatch — [D] is reserved for WASD strafe movement.
      if (e.code === 'KeyF' && !e.repeat && !isInEncounter) {
        setIsDispatchOpen(prev => !prev);
      }
      if (e.code === 'KeyX' && !e.repeat && !isInEncounter) {
        setIsBossStrategyOpen(prev => !prev);
      }
      if (isDeveloperToolsEnabled && e.code === 'F10' && !e.repeat && !isInEncounter) {
        setIsDeveloperDataPanelOpen(prev => !prev);
      }
      if (isDeveloperToolsEnabled && e.code === 'F8' && !e.repeat && !isInEncounter) {
        setIsYokaiSpawnDebugOpen(prev => !prev);
      }
      if (isDeveloperToolsEnabled && e.code === 'F9' && !e.repeat && !isInEncounter) {
        setIsModelStudioOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isInEncounter]);
  
  return (
    <div className="w-full h-full relative bg-gray-900">
      <Leva collapsed />
      <DebugHUD />
      
      {/* Global Logic Handlers */}
      <InteractionHandler />
      <RandomEventSystem />
      <AmbientAudioController />
      
      {/* Hide Overworld UI during encounter */}
      {!isInEncounter && !isDialogueActive && !isCodexOpen && !isInventoryOpen && !isQuestPanelOpen && !isDailyQuestPanelOpen && !isMapOpen && !isStatsPanelOpen && !isDeveloperDataPanelOpen && !isYokaiSpawnDebugOpen && !isEventLogOpen && !isSettingsOpen && !isRosterOpen && !isTeamOpen && !isDispatchOpen && !isBossStrategyOpen && !isManagerOpen && !isFriendshipOpen && !interactingYokaiId && (
        <>
          {/* Battle Overlay (conditionally rendered) */}
          <div className="absolute top-4 left-4 z-10 pointer-events-none">
            <h1 className="text-2xl font-bold text-white drop-shadow-md">Lost Yokai Campus RPG</h1>
            <p className="text-sm text-gray-300">Phase 6: Zone-Based World & Travel Gates</p>
            <p className="text-xs text-yellow-400 mt-1">
              [E] Interact · [C] Codex · [G] Yokai · [V] Team · [F] Dispatch · [X] Boss · [H] Friends ·[I] Items · [J] Quests · [L] Daily · [M] Map · [P] Stats · [K] Events · [N] Audio · [B] FX · [O] Settings
              {isDeveloperToolsEnabled ? ' · [T] Time · [U] Weather · [Y] Yokai Mgr · [F8] Spawns · [F9] Model Studio · [F10] Dev Data' : ''}
            </p>
          </div>
          <InteractionPrompt />
          <QuestTracker />
          <SaveLoadHUD />
          <WorldClockHUD />
        </>
      )}


      <DialogueBox />
      <CodexPanel isOpen={isCodexOpen} onClose={() => setIsCodexOpen(false)} />
      <QuestPanel isOpen={isQuestPanelOpen} onClose={() => setIsQuestPanelOpen(false)} />
      <DailyQuestPanel isOpen={isDailyQuestPanelOpen} onClose={() => setIsDailyQuestPanelOpen(false)} />
      <MapPanel isOpen={isMapOpen} onClose={() => setIsMapOpen(false)} />
      <StatsPanel isOpen={isStatsPanelOpen} onClose={() => setIsStatsPanelOpen(false)} />
      {isDeveloperToolsEnabled && (
        <DeveloperDataPanel
          isOpen={isDeveloperDataPanelOpen}
          onClose={() => setIsDeveloperDataPanelOpen(false)}
        />
      )}
      {isDeveloperToolsEnabled && (
        <YokaiSpawnDebugPanel
          isOpen={isYokaiSpawnDebugOpen}
          onClose={() => setIsYokaiSpawnDebugOpen(false)}
        />
      )}
      {isDeveloperToolsEnabled && (
        <ModelStudioPanel isOpen={isModelStudioOpen} onClose={() => setIsModelStudioOpen(false)} />
      )}
      <LevelUpNotification />
      <RandomEventToast />
      <EventLogPanel isOpen={isEventLogOpen} onClose={() => setIsEventLogOpen(false)} />
      <SettingsPanel isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <YokaiRosterPanel isOpen={isRosterOpen} onClose={() => setIsRosterOpen(false)} />
      <YokaiTeamPanel isOpen={isTeamOpen} onClose={() => setIsTeamOpen(false)} />
      <DispatchPanel isOpen={isDispatchOpen} onClose={() => setIsDispatchOpen(false)} />
      <BossStrategyPanel isOpen={isBossStrategyOpen} onClose={() => setIsBossStrategyOpen(false)} />
      <FriendshipPanel isOpen={isFriendshipOpen} onClose={() => setIsFriendshipOpen(false)} />
      <YokaiInteractionPanel />
      <RecruitmentResultToast />
      <YokaiLevelUpToast />
      <DispatchResultToast />
      {isDeveloperToolsEnabled && (
        <YokaiManagerPanel isOpen={isManagerOpen} onClose={() => setIsManagerOpen(false)} />
      )}
      
      {/* [NEW] 全域 Inventory Panel */}
      <InventoryPanel 
        isOpen={isInventoryOpen} 
        onClose={() => setIsInventoryOpen(false)} 
      />
      
      {/* Battle UI takes full precedence when active */}
      <BattleOverlay />

      <Canvas shadows camera={{ position: [0, 5, 10], fov: 50 }}>
        {isInEncounter ? <BattleScene /> : <Scene />}
      </Canvas>
    </div>
  );
};

export default App;
