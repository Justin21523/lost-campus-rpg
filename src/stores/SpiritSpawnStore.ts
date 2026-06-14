import { create } from 'zustand';
import type { SpiritSpawnRuleDef } from '../types/worldContent';

interface SpiritSpawnState {
  activeRandomSpawnRuleIds: string[];
  rollRandomSpawnsForZone: (zoneId: string, rules: SpiritSpawnRuleDef[]) => void;
  forceSpawnRandomForZone: (zoneId: string, rules: SpiritSpawnRuleDef[]) => void;
  clearActiveRandomSpawns: () => void;
  isRandomSpawnActive: (ruleId: string) => boolean;
}

function getEligibleRandomRules(zoneId: string, rules: SpiritSpawnRuleDef[]): SpiritSpawnRuleDef[] {
  return rules.filter((rule) => rule.zoneId === zoneId && rule.spawnType === 'random');
}

export const useSpiritSpawnStore = create<SpiritSpawnState>((set, get) => ({
  activeRandomSpawnRuleIds: [],

  rollRandomSpawnsForZone: (zoneId, rules) =>
    set((state) => {
      const keptOtherZoneSpawns = state.activeRandomSpawnRuleIds.filter((ruleId) => {
        const rule = rules.find((entry) => entry.id === ruleId);
        return rule && rule.zoneId !== zoneId;
      });
      const nextZoneSpawns = getEligibleRandomRules(zoneId, rules)
        .filter((rule) => Math.random() <= rule.spawnChance)
        .map((rule) => rule.id);

      return {
        activeRandomSpawnRuleIds: [...new Set([...keptOtherZoneSpawns, ...nextZoneSpawns])],
      };
    }),

  forceSpawnRandomForZone: (zoneId, rules) =>
    set((state) => ({
      activeRandomSpawnRuleIds: [
        ...new Set([
          ...state.activeRandomSpawnRuleIds,
          ...getEligibleRandomRules(zoneId, rules).map((rule) => rule.id),
        ]),
      ],
    })),

  clearActiveRandomSpawns: () => set({ activeRandomSpawnRuleIds: [] }),

  isRandomSpawnActive: (ruleId) => get().activeRandomSpawnRuleIds.includes(ruleId),
}));
