import type { Vec3 } from '../game/edit/sceneEditMerge';

// Phase 101 — NPC archetype. Drives the default role label, the stub color, and the palette.
export type NpcType =
  | 'guide'
  | 'researcher'
  | 'teacher'
  | 'student'
  | 'shopkeeper'
  | 'trainer'
  | 'questGiver'
  | 'guard'
  | 'traveler'
  | 'yokaiFriend'
  | 'mysterious'
  | 'activityHost';

export const NPC_TYPES: NpcType[] = [
  'guide', 'researcher', 'teacher', 'student', 'shopkeeper', 'trainer',
  'questGiver', 'guard', 'traveler', 'yokaiFriend', 'mysterious', 'activityHost',
];

export const NPC_TYPE_LABEL: Record<NpcType, string> = {
  guide: 'Guide',
  researcher: 'Researcher',
  teacher: 'Teacher',
  student: 'Student',
  shopkeeper: 'Shopkeeper',
  trainer: 'Trainer',
  questGiver: 'Quest Giver',
  guard: 'Guard',
  traveler: 'Traveler',
  yokaiFriend: 'Yokai Friend',
  mysterious: 'Mysterious',
  activityHost: 'Activity Host',
};

export const NPC_TYPE_COLOR: Record<NpcType, string> = {
  guide: '#38bdf8',
  researcher: '#a78bfa',
  teacher: '#f59e0b',
  student: '#fbbf24',
  shopkeeper: '#34d399',
  trainer: '#ef4444',
  questGiver: '#facc15',
  guard: '#94a3b8',
  traveler: '#fb923c',
  yokaiFriend: '#f472b6',
  mysterious: '#6366f1',
  activityHost: '#22d3ee',
};

// A sensible default role label per archetype (used when the role field is left blank).
export const NPC_TYPE_DEFAULT_ROLE: Record<NpcType, string> = {
  guide: 'Guide',
  researcher: 'Researcher',
  teacher: 'Teacher',
  student: 'Student',
  shopkeeper: 'Shopkeeper',
  trainer: 'Battle Trainer',
  questGiver: 'Quest Giver',
  guard: 'Guard',
  traveler: 'Traveler',
  yokaiFriend: 'Yokai Friend',
  mysterious: 'Mysterious Figure',
  activityHost: 'Activity Host',
};

// Phase 88 / Phase 101 — an NPC created in Editor Mode. Fully data-driven: placed/moved like any
// editable object, resolved into an NPCProfile at runtime by getNpcProfile so the existing
// interaction + dialogue pipeline treats it like a seed NPC. Persists to its own store
// (never source files); a linked dialogueTreeId points at a tree authored in the editor.
export interface EditorNpc {
  id: string;                    // stable, e.g. 'enpc_<rand>'
  code?: string;                 // Phase 101 — unique human-readable code (validation key)
  areaId: string;                // placement area (= zoneId)
  position: Vec3;                // base position (transform overrides via sceneEditStore)
  rotation?: Vec3;               // Phase 101 — explicit rotation (radians); gizmo override still applies
  scale?: number;                // Phase 101 — uniform scale
  displayName: string;
  npcType?: NpcType;             // Phase 101 — archetype (drives color + default role)
  role: string;
  description?: string;          // Phase 101 — editor note / flavor
  dialogueTreeId: string | null;
  relatedQuestIds: string[];
  startsQuestIds?: string[];     // Phase 101 — quests this NPC offers on interaction
  completesQuestIds?: string[];  // Phase 101 — quests this NPC accepts turn-in for
  relatedYokaiIds: string[];
  scheduleProfileId: string | null;
  behaviorProfileId?: string | null; // Phase 101 — reserved for future behavior wiring
  shopId?: string | null;        // Phase 101 — reserved for the shop/economy phase
  modelAssetId: string | null;   // when set, a GLB replaces the capsule stub
  animation?: string;            // Phase 102 — named animation clip for the GLB (idle/walk/…)
  interactionLabel: string;      // proximity prompt, e.g. 'Talk to Mina'
  color: string;
  tags: string[];
}

let npcCodeSeq = 0;
export function makeNpcCode(npcType: NpcType = 'student'): string {
  npcCodeSeq += 1;
  return `NPC_${npcType.toUpperCase()}_${Date.now().toString(36).slice(-4)}${npcCodeSeq}`;
}

export function createDefaultEditorNpc(id: string, areaId: string, position: Vec3): EditorNpc {
  const npcType: NpcType = 'student';
  return {
    id,
    code: makeNpcCode(npcType),
    areaId,
    position,
    rotation: [0, 0, 0],
    scale: 1,
    displayName: 'New NPC',
    npcType,
    role: '',
    description: '',
    dialogueTreeId: null,
    relatedQuestIds: [],
    startsQuestIds: [],
    completesQuestIds: [],
    relatedYokaiIds: [],
    scheduleProfileId: null,
    behaviorProfileId: null,
    shopId: null,
    modelAssetId: null,
    interactionLabel: 'Talk',
    color: NPC_TYPE_COLOR[npcType],
    tags: [],
  };
}
