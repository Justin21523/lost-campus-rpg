import { create } from 'zustand';
import type { SpiritAssignmentStatus } from '../types/spirit';
import type {
  SupportBonuses,
  TeamSlotType,
  TeamValidationResult,
  SpiritPartyPreset,
  SpiritTeam,
} from '../types/spiritTeam';
import { TEAM_CAPACITY, slotGroup } from '../types/spiritTeam';
import { useSpiritRosterStore } from './spiritRosterStore';
import { getSpiritDefinition } from '../data/spiritDefinitions';
import { getSpiritPassive } from '../data/spiritPassives';
import { notifySpiritQuestProgress } from '../game/quest/spiritQuestTracker';

export interface SpiritTeamSaveData {
  team: SpiritTeam;
  presets: SpiritPartyPreset[];
}

const emptyTeam = (): SpiritTeam => ({
  activeParty: Array.from({ length: TEAM_CAPACITY.activeParty }, () => null),
  companion: null,
  support: Array.from({ length: TEAM_CAPACITY.support }, () => null),
  dispatch: Array.from({ length: TEAM_CAPACITY.dispatch }, () => null),
  bossTeam: Array.from({ length: TEAM_CAPACITY.bossTeam }, () => null),
});

const normArr = (arr: (string | null)[] | undefined, len: number): (string | null)[] => {
  const out: (string | null)[] = Array.from({ length: len }, () => null);
  if (Array.isArray(arr)) for (let i = 0; i < len; i++) out[i] = typeof arr[i] === 'string' ? arr[i] : null;
  return out;
};

const ASSIGNED_TO: Record<TeamSlotType, SpiritAssignmentStatus['assignedTo']> = {
  activeParty: 'party',
  companion: 'companion',
  support: 'support',
  dispatch: 'dispatch',
  bossTeam: 'boss',
};

function clearFromGroup(team: SpiritTeam, group: ReturnType<typeof slotGroup>, id: string): SpiritTeam {
  if (group === 'field') {
    return {
      ...team,
      activeParty: team.activeParty.map((x) => (x === id ? null : x)),
      companion: team.companion === id ? null : team.companion,
      support: team.support.map((x) => (x === id ? null : x)),
    };
  }
  if (group === 'dispatch') return { ...team, dispatch: team.dispatch.map((x) => (x === id ? null : x)) };
  return { ...team, bossTeam: team.bossTeam.map((x) => (x === id ? null : x)) };
}

// Primary assignment of an instance (priority: field > dispatch > boss).
function primaryAssignment(team: SpiritTeam, id: string): { type: TeamSlotType; index: number } | null {
  const pi = team.activeParty.indexOf(id);
  if (pi >= 0) return { type: 'activeParty', index: pi };
  if (team.companion === id) return { type: 'companion', index: 0 };
  const si = team.support.indexOf(id);
  if (si >= 0) return { type: 'support', index: si };
  const di = team.dispatch.indexOf(id);
  if (di >= 0) return { type: 'dispatch', index: di };
  const bi = team.bossTeam.indexOf(id);
  if (bi >= 0) return { type: 'bossTeam', index: bi };
  return null;
}

interface TeamState {
  team: SpiritTeam;
  presets: SpiritPartyPreset[];

  assign: (type: TeamSlotType, index: number, instanceId: string) => void;
  assignToFirstFree: (type: TeamSlotType, instanceId: string) => void;
  unassign: (type: TeamSlotType, index: number) => void;
  setCompanion: (instanceId: string | null) => void;
  removeInstanceEverywhere: (instanceId: string) => void;

  getAssignment: (instanceId: string) => { type: TeamSlotType; index: number } | null;
  getSupportBonuses: () => SupportBonuses;
  validateTeam: () => TeamValidationResult;

  savePreset: (name: string) => void;
  applyPreset: (presetId: string) => void;
  deletePreset: (presetId: string) => void;

  getSaveData: () => SpiritTeamSaveData;
  loadSaveData: (data?: Partial<SpiritTeamSaveData>) => void;
  reset: () => void;
}

// Re-sync every roster instance's denormalized assignmentStatus from the team.
function syncAllAssignments(team: SpiritTeam): void {
  const roster = useSpiritRosterStore.getState();
  roster.instances.forEach((inst) => {
    const a = primaryAssignment(team, inst.instanceId);
    const status: SpiritAssignmentStatus = a
      ? { assignedTo: ASSIGNED_TO[a.type], slotIndex: a.index }
      : { assignedTo: 'none', slotIndex: null };
    if (
      inst.assignmentStatus.assignedTo !== status.assignedTo ||
      inst.assignmentStatus.slotIndex !== status.slotIndex
    ) {
      roster.setAssignmentStatus(inst.instanceId, status);
    }
  });
  // Phase 39: party/companion changes can satisfy useSpiritRole / bringCompanionSpirit.
  notifySpiritQuestProgress();
}

export const useSpiritTeamStore = create<TeamState>((set, get) => ({
  team: emptyTeam(),
  presets: [],

  assign: (type, index, instanceId) => {
    if (index < 0 || index >= TEAM_CAPACITY[type]) return;
    if (!useSpiritRosterStore.getState().getInstance(instanceId)) return;
    set((s) => {
      let team = clearFromGroup(s.team, slotGroup(type), instanceId);
      if (type === 'companion') team = { ...team, companion: instanceId };
      else team = { ...team, [type]: team[type].map((x, i) => (i === index ? instanceId : x)) } as SpiritTeam;
      return { team };
    });
    syncAllAssignments(get().team);
  },

  assignToFirstFree: (type, instanceId) => {
    if (type === 'companion') { get().setCompanion(instanceId); return; }
    const slots = get().team[type] as (string | null)[];
    const free = slots.findIndex((x) => x === null);
    if (free >= 0) get().assign(type, free, instanceId);
  },

  unassign: (type, index) => {
    set((s) => {
      if (type === 'companion') return { team: { ...s.team, companion: null } };
      return { team: { ...s.team, [type]: s.team[type].map((x, i) => (i === index ? null : x)) } as SpiritTeam };
    });
    syncAllAssignments(get().team);
  },

  setCompanion: (instanceId) => {
    if (instanceId === null) { get().unassign('companion', 0); return; }
    get().assign('companion', 0, instanceId);
  },

  removeInstanceEverywhere: (instanceId) => {
    set((s) => {
      let team = clearFromGroup(s.team, 'field', instanceId);
      team = clearFromGroup(team, 'dispatch', instanceId);
      team = clearFromGroup(team, 'boss', instanceId);
      return { team };
    });
    syncAllAssignments(get().team);
  },

  getAssignment: (instanceId) => primaryAssignment(get().team, instanceId),

  getSupportBonuses: () => {
    const roster = useSpiritRosterStore.getState();
    const bonus: SupportBonuses = { explorationRangeBonus: 0, dropRateBonus: 0, friendshipGainBonus: 0 };
    get().team.support.forEach((id) => {
      if (!id) return;
      const inst = roster.getInstance(id);
      const def = inst ? getSpiritDefinition(inst.spiritId) : undefined;
      def?.passiveAbilityIds.forEach((pid) => {
        const p = getSpiritPassive(pid);
        if (!p) return;
        if (p.abilityType === 'detectExplorationPoint') bonus.explorationRangeBonus += 0.8;
        else if (p.abilityType === 'increasedDropRate') bonus.dropRateBonus += p.magnitude;
        else if (p.abilityType === 'improveFriendshipGain') bonus.friendshipGainBonus += p.magnitude;
      });
    });
    return bonus;
  },

  validateTeam: () => {
    const roster = useSpiritRosterStore.getState();
    const exists = (id: string | null) => id === null || !!roster.getInstance(id);
    set((s) => {
      const clean = (arr: (string | null)[]) => arr.map((id) => (exists(id) ? id : null));
      return {
        team: {
          activeParty: clean(s.team.activeParty),
          companion: exists(s.team.companion) ? s.team.companion : null,
          support: clean(s.team.support),
          dispatch: clean(s.team.dispatch),
          bossTeam: clean(s.team.bossTeam),
        },
      };
    });
    syncAllAssignments(get().team);
    return { valid: true, errors: [] };
  },

  savePreset: (name) =>
    set((s) => ({
      presets: [
        ...s.presets,
        {
          id: `preset_${Date.now().toString(36)}`,
          name,
          team: { activeParty: [...s.team.activeParty], companion: s.team.companion, support: [...s.team.support] },
        },
      ],
    })),

  applyPreset: (presetId) => {
    const preset = get().presets.find((p) => p.id === presetId);
    if (!preset) return;
    set((s) => ({
      team: {
        ...s.team,
        activeParty: normArr(preset.team.activeParty, TEAM_CAPACITY.activeParty),
        companion: preset.team.companion ?? null,
        support: normArr(preset.team.support, TEAM_CAPACITY.support),
      },
    }));
    get().validateTeam();
  },

  deletePreset: (presetId) => set((s) => ({ presets: s.presets.filter((p) => p.id !== presetId) })),

  getSaveData: () => ({ team: get().team, presets: get().presets }),

  loadSaveData: (data) => {
    const t = data?.team;
    set({
      team: {
        activeParty: normArr(t?.activeParty, TEAM_CAPACITY.activeParty),
        companion: typeof t?.companion === 'string' ? t.companion : null,
        support: normArr(t?.support, TEAM_CAPACITY.support),
        dispatch: normArr(t?.dispatch, TEAM_CAPACITY.dispatch),
        bossTeam: normArr(t?.bossTeam, TEAM_CAPACITY.bossTeam),
      },
      presets: Array.isArray(data?.presets) ? data!.presets : [],
    });
    get().validateTeam();
  },

  reset: () => set({ team: emptyTeam(), presets: [] }),
}));
