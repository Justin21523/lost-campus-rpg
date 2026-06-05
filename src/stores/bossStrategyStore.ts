import { create } from 'zustand';
import type {
  ActiveWeakeningEffect,
  BossBattleModifiers,
  BossPreparationState,
  BossStrategyRecommendation,
  BossStrategySaveData,
  BossWeakeningKind,
} from '../types/boss';
import {
  BOSS_CLUE_EXPLORATION,
  ROLE_WEAKENING,
  SCOUT_ROLE,
  getBossProfile,
} from '../data/bossProfiles';
import { getYokaiDefinition } from '../data/yokaiDefinitions';
import { useYokaiRosterStore } from './yokaiRosterStore';
import { notifyYokaiQuestProgress } from '../game/quest/yokaiQuestTracker';

const CLAMP: Record<BossWeakeningKind, number> = {
  defenseDown: 0.6,
  attackDown: 0.5,
  hpDown: 0.4,
  playerDamageUp: 0.6,
  partySurvival: 0.5,
  blockSpecial: 1,
};

const emptyMods = (): BossBattleModifiers => ({
  defenseReductionPct: 0,
  attackReductionPct: 0,
  hpReductionPct: 0,
  playerDamageBonusPct: 0,
  partySurvivalPct: 0,
  specialBlocked: false,
});

const emptyPrep = (bossId: string): BossPreparationState => ({
  bossId,
  discoveredWeaknessIds: [],
  weakening: emptyMods(),
  appliedSourceIds: [],
});

const MOD_FIELD: Record<Exclude<BossWeakeningKind, 'blockSpecial'>, keyof BossBattleModifiers> = {
  defenseDown: 'defenseReductionPct',
  attackDown: 'attackReductionPct',
  hpDown: 'hpReductionPct',
  playerDamageUp: 'playerDamageBonusPct',
  partySurvival: 'partySurvivalPct',
};

const KIND_LABEL: Record<BossWeakeningKind, string> = {
  defenseDown: 'Defense down',
  attackDown: 'Attack down',
  hpDown: 'Health drained',
  playerDamageUp: 'Player damage up',
  partySurvival: 'Party survival up',
  blockSpecial: 'Special move blocked',
};

interface BossStrategyState {
  preparations: Record<string, BossPreparationState>;

  ensure: (bossId: string) => BossPreparationState;
  getPreparation: (bossId: string) => BossPreparationState | undefined;
  discoverWeakness: (bossId: string, weaknessId: string) => void;
  applyWeakening: (bossId: string, kind: BossWeakeningKind, magnitude: number, sourceId: string) => void;
  applyDispatchPrep: (bossId: string, instanceIds: string[], opts?: { baseDefenseDown?: number; sourceId?: string }) => void;
  applyExplorationClue: (pointId: string) => void;

  getBattleModifiers: (bossId: string) => BossBattleModifiers;
  getActiveEffects: (bossId: string) => ActiveWeakeningEffect[];
  getPreparationProgress: (bossId: string) => number;
  getRecommendation: (bossId: string) => BossStrategyRecommendation;

  getSaveData: () => BossStrategySaveData;
  loadSaveData: (data?: Partial<BossStrategySaveData>) => void;
  reset: () => void;
}

export const useBossStrategyStore = create<BossStrategyState>((set, get) => ({
  preparations: {},

  ensure: (bossId) => {
    const existing = get().preparations[bossId];
    if (existing) return existing;
    const prep = emptyPrep(bossId);
    set((s) => ({ preparations: { ...s.preparations, [bossId]: prep } }));
    return prep;
  },

  getPreparation: (bossId) => get().preparations[bossId],

  discoverWeakness: (bossId, weaknessId) => {
    const prep = get().ensure(bossId);
    if (prep.discoveredWeaknessIds.includes(weaknessId)) return;
    set((s) => ({
      preparations: {
        ...s.preparations,
        [bossId]: { ...prep, discoveredWeaknessIds: [...prep.discoveredWeaknessIds, weaknessId] },
      },
    }));
    notifyYokaiQuestProgress(); // unlockBossWeakness objectives
  },

  applyWeakening: (bossId, kind, magnitude, sourceId) => {
    const prep = get().ensure(bossId);
    if (prep.appliedSourceIds.includes(sourceId)) return;
    const weakening = { ...prep.weakening };
    if (kind === 'blockSpecial') {
      weakening.specialBlocked = true;
    } else {
      const field = MOD_FIELD[kind];
      const cur = weakening[field] as number;
      (weakening as Record<string, number | boolean>)[field] = Math.min(CLAMP[kind], cur + magnitude);
    }
    set((s) => ({
      preparations: {
        ...s.preparations,
        [bossId]: { ...prep, weakening, appliedSourceIds: [...prep.appliedSourceIds, sourceId] },
      },
    }));
  },

  applyDispatchPrep: (bossId, instanceIds, opts) => {
    const profile = getBossProfile(bossId);
    if (!profile) return;
    const roster = useYokaiRosterStore.getState();

    // Base task effect (e.g. clue defense-down).
    if (opts?.baseDefenseDown && opts.baseDefenseDown > 0) {
      get().applyWeakening(bossId, 'defenseDown', opts.baseDefenseDown, `${opts.sourceId ?? 'dispatch'}_base`);
    }

    instanceIds.forEach((id, idx) => {
      const inst = roster.getInstance(id);
      const roles = inst ? getYokaiDefinition(inst.yokaiId)?.roles ?? [] : [];
      const src = `${opts?.sourceId ?? 'dispatch'}_${id}_${idx}`;

      // Scout reveals the next undiscovered weakness.
      if (roles.includes(SCOUT_ROLE)) {
        const prep = get().ensure(bossId);
        const next = profile.weaknesses.find((w) => !prep.discoveredWeaknessIds.includes(w.id));
        if (next) get().discoverWeakness(bossId, next.id);
      }

      // Other roles contribute a numeric weakening (first matching role only).
      for (const role of roles) {
        const eff = ROLE_WEAKENING[role];
        if (eff) {
          get().applyWeakening(bossId, eff.kind, eff.magnitude, `${src}_${role}`);
          break;
        }
      }
    });
  },

  applyExplorationClue: (pointId) => {
    const clue = BOSS_CLUE_EXPLORATION[pointId];
    if (!clue) return;
    if (!getBossProfile(clue.bossId)) return;
    get().applyWeakening(clue.bossId, clue.kind, clue.magnitude, `clue_${pointId}`);
    if (clue.weaknessId) get().discoverWeakness(clue.bossId, clue.weaknessId);
  },

  getBattleModifiers: (bossId) => {
    const prep = get().preparations[bossId];
    const profile = getBossProfile(bossId);
    const mods = prep ? { ...prep.weakening } : emptyMods();
    // Discovered weaknesses add to the player's damage bonus.
    if (prep && profile) {
      const bonus = profile.weaknesses
        .filter((w) => prep.discoveredWeaknessIds.includes(w.id))
        .reduce((sum, w) => sum + w.damageBonusPct, 0);
      mods.playerDamageBonusPct = Math.min(CLAMP.playerDamageUp, mods.playerDamageBonusPct + bonus);
    }
    return mods;
  },

  getActiveEffects: (bossId) => {
    const prep = get().preparations[bossId];
    if (!prep) return [];
    const out: ActiveWeakeningEffect[] = [];
    const w = prep.weakening;
    if (w.defenseReductionPct > 0) out.push({ kind: 'defenseDown', magnitude: w.defenseReductionPct, label: KIND_LABEL.defenseDown, sourceId: 'agg' });
    if (w.attackReductionPct > 0) out.push({ kind: 'attackDown', magnitude: w.attackReductionPct, label: KIND_LABEL.attackDown, sourceId: 'agg' });
    if (w.hpReductionPct > 0) out.push({ kind: 'hpDown', magnitude: w.hpReductionPct, label: KIND_LABEL.hpDown, sourceId: 'agg' });
    if (w.playerDamageBonusPct > 0) out.push({ kind: 'playerDamageUp', magnitude: w.playerDamageBonusPct, label: KIND_LABEL.playerDamageUp, sourceId: 'agg' });
    if (w.partySurvivalPct > 0) out.push({ kind: 'partySurvival', magnitude: w.partySurvivalPct, label: KIND_LABEL.partySurvival, sourceId: 'agg' });
    if (w.specialBlocked) out.push({ kind: 'blockSpecial', magnitude: 1, label: KIND_LABEL.blockSpecial, sourceId: 'agg' });
    return out;
  },

  getPreparationProgress: (bossId) => {
    const prep = get().preparations[bossId];
    const profile = getBossProfile(bossId);
    if (!prep || !profile) return 0;
    return Math.min(1, prep.appliedSourceIds.length / Math.max(1, profile.maxPreparationSources));
  },

  getRecommendation: (bossId) => {
    const profile = getBossProfile(bossId);
    if (!profile) return { roles: [], tips: [] };
    const prep = get().preparations[bossId];
    const tips: string[] = [];
    const undiscovered = profile.weaknesses.filter((w) => !prep?.discoveredWeaknessIds.includes(w.id));
    if (undiscovered.length > 0) tips.push('Send a scout on "Find Clues About the First Boss" to reveal a weakness.');
    if (!prep || prep.weakening.defenseReductionPct === 0) tips.push('Investigate the "Archive Dust Clue" in the old library to lower its defense.');
    if (!prep || prep.weakening.playerDamageBonusPct === 0) tips.push('Dispatch a boss-killer to mark a vital point.');
    if (!prep || !prep.weakening.specialBlocked) tips.push('A guardian can learn to block its special move.');
    return { roles: profile.recommendedRoles, tips };
  },

  getSaveData: () => ({ preparations: get().preparations }),

  loadSaveData: (data) => {
    set({ preparations: data?.preparations && typeof data.preparations === 'object' ? data.preparations : {} });
  },

  reset: () => set({ preparations: {} }),
}));
