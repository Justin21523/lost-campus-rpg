// Phase 101 — speaker emotion for a node (drives portrait tint / future expressions).
export type DialogueEmotion =
  | 'neutral'
  | 'happy'
  | 'sad'
  | 'angry'
  | 'surprised'
  | 'worried'
  | 'thinking'
  | 'excited';

export interface DialogueNode {
  id: string;
  speaker: string;
  text: string;
  nextNodeId?: string | null;
  choices?: DialogueChoice[];
  // Phase 101 — node-level extensions (all optional, backward-compatible):
  emotion?: DialogueEmotion;          // portrait mood
  actions?: DialogueEffect[];         // effects fired once when the node is entered
  conditions?: DialogueCondition[];   // all must pass on entry, else jump to fallbackNodeId/end
  fallbackNodeId?: string | null;     // redirect target when conditions fail
}

export interface DialogueTree {
  id: string;
  rootNodeId: string;
  nodes: Record<string, DialogueNode>;
  // Phase 101 — opt-in: allow cycles back to a visited node without a validation error.
  allowLoop?: boolean;
  // Phase 6c (POLI port) — tree-level gate: when an NPC owns several trees, on interact the FIRST tree (in
  // the NPC's dialogueTreeIds order) whose condition passes is played (no condition = always eligible).
  condition?: DialogueCondition;
  label?: string; // editor label (e.g. "After rescue") — UI only
}

// Discriminated union — each condition type carries its own required fields
export type DialogueCondition =
  | { type: 'hasItem'; targetId: string }
  | { type: 'questInProgress'; targetId: string }
  | { type: 'questCompleted'; targetId: string }
  | { type: 'objectiveCompleted'; questId: string; objectiveId: string }
  | { type: 'doorUnlocked'; doorId: string }
  | { type: 'codexDiscovered'; yokaiId: string }
  | { type: 'worldFlagSet'; flag: string }
  // Phase 101 — new condition kinds.
  | { type: 'hasYokai'; yokaiId: string }
  | { type: 'friendshipLevel'; yokaiId: string; level: number }
  | { type: 'playerLevel'; level: number }
  // Phase 6d (POLI port) — wire to systems this fork now has (tools 5a, transform 5b).
  | { type: 'toolUnlocked'; toolId: string }
  | { type: 'activeCharIs'; charId: string }
  | { type: 'activeFormIs'; form: string }
  // Phase 10d — time/weather-reactive world (worldClockStore).
  | { type: 'timeOfDay'; phase: string }    // matches when the current phase is dawn/day/evening/night
  | { type: 'weather'; weather: string };   // matches the current weather (clear/cloudy/rain/…)

export type DialogueEffect =
  | { type: 'addItem'; itemId: string; quantity?: number }
  | { type: 'updateObjective'; questId: string; objectiveId: string }
  | { type: 'startQuest'; questId: string }
  | { type: 'discoverYokai'; yokaiId: string }
  | { type: 'setWorldFlag'; flag: string }
  | { type: 'completeQuest'; questId: string }
  // Phase 101 — new effect kinds.
  | { type: 'giveItem'; itemId: string; quantity?: number }
  | { type: 'completeObjective'; questId: string; objectiveId: string }
  | { type: 'increaseFriendship'; yokaiId: string; amount?: number }
  | { type: 'openShop'; shopId?: string }
  | { type: 'startActivity'; activityId: string }
  | { type: 'startBattle'; enemyId: string }
  | { type: 'closeDialogue' }
  // Phase 6d (POLI port) — wire to systems this fork now has (incidents 2/3d, tools 5a, transform 5b).
  | { type: 'startIncident'; incidentId: string }   // start a traffic-incident scenario by id
  | { type: 'spawnRandomIncident' }                 // director picks a weighted eligible scenario
  | { type: 'unlockTool'; toolId: string }          // flag-backed: tool_unlocked_<toolId>
  | { type: 'setForm'; form: string }               // vehicle ⇄ robot
  | { type: 'setActiveCharacter'; charId: string };

export interface DialogueChoice {
  id: string;
  text: string;
  nextNodeId: string | null;
  condition?: DialogueCondition;
  effect?: DialogueEffect;
}
