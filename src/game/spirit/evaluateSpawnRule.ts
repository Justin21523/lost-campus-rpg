import type { EditorSpiritSpawnRule } from '../../types/editorSpirit';
import { useProgressionStore } from '../../stores/progressionStore';
import { useFlagStore } from '../../stores/flagStore';
import { useQuestStore } from '../../stores/questStore';
import { useWorldClockStore } from '../../stores/worldClockStore';

// Deterministic per-id chance (mirrors SpiritSpawnSystem.stableChance) so a rule's
// appearance is stable across renders and matches the inspector preview.
function stableChance(ruleId: string): number {
  let hash = 2166136261;
  for (let i = 0; i < ruleId.length; i++) {
    hash ^= ruleId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967296;
}

// Phase 89 — evaluate whether a spawn rule should appear right now. Mirrors the runtime
// gating in SpiritSpawnSystem (level / quest / flag / time / weather) + a deterministic
// chance roll. Used by the editor spawn renderer (play) and the inspector preview.
export function evaluateSpawnRule(rule: EditorSpiritSpawnRule): { active: boolean; reasons: string[] } {
  const level = useProgressionStore.getState().level;
  const flags = useFlagStore.getState().flags;
  const quests = useQuestStore.getState().quests;
  const { timeOfDay, weather } = useWorldClockStore.getState();

  const reasons: string[] = [];
  if ((rule.minPlayerLevel ?? 1) > level) reasons.push(`Requires level ${rule.minPlayerLevel}`);
  if (rule.requiredQuestId && quests[rule.requiredQuestId]?.status === 'NotStarted') reasons.push(`Requires quest ${rule.requiredQuestId}`);
  if (rule.requiredWorldFlag && flags[rule.requiredWorldFlag] !== true) reasons.push(`Requires flag ${rule.requiredWorldFlag}`);
  if (rule.timeCondition !== 'any' && rule.timeCondition !== timeOfDay) reasons.push(`Requires time ${rule.timeCondition}`);
  if (rule.weatherCondition !== 'any' && rule.weatherCondition !== weather) reasons.push(`Requires weather ${rule.weatherCondition}`);
  if (reasons.length === 0 && stableChance(rule.id) > rule.spawnChance) reasons.push(`Chance missed (${Math.round(rule.spawnChance * 100)}%)`);

  return { active: reasons.length === 0, reasons };
}
