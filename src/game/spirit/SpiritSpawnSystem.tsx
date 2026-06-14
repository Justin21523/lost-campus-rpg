import { useEffect, useMemo } from 'react';
import { getSpawnRulesForArea, SPIRIT_SPAWN_RULES } from '../../data/spawnRules';
import { SEED_SPIRITS } from '../../data/spirit';
import { getSpiritDefinition } from '../../data/spiritDefinitions';
import { useCodexStore } from '../../stores/codexStore';
import { useDailyQuestStore } from '../../stores/dailyQuestStore';
import { useFlagStore } from '../../stores/flagStore';
import { useProgressionStore } from '../../stores/progressionStore';
import { useQuestStore } from '../../stores/questStore';
import { useSpiritSpawnStore } from '../../stores/spiritSpawnStore';
import { useWorldClockStore } from '../../stores/worldClockStore';
import { useUiStore } from '../../stores/uiStore';
import { CullGate } from '../render/CullGate';
import type {
  SpiritSpawnRuleDef,
  SpiritSpawnTimeCondition,
  SpiritSpawnWeatherCondition,
} from '../../types/worldContent';
import { EncounterTrigger } from '../interaction/EncounterTrigger';
import { SpiritPlaceholder } from './SpiritPlaceholder';
import { getGeneratedSpawnRulesForArea } from '../generation/runtime/generatedRuntime';
import { EditablePlacement, ProxyBox } from '../edit/EditablePlacement';
import { objKey } from '../edit/sceneEditMerge';
import { SpiritRenderer } from './SpiritRenderer';

interface SpiritSpawnSystemProps {
  areaId: string;
}

function stableChance(ruleId: string): number {
  let hash = 2166136261;
  for (let index = 0; index < ruleId.length; index++) {
    hash ^= ruleId.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967296;
}

function ruleMatchesTime(rule: SpiritSpawnRuleDef, time: SpiritSpawnTimeCondition): boolean {
  return rule.timeCondition === 'any' || rule.timeCondition === time;
}

function ruleMatchesWeather(rule: SpiritSpawnRuleDef, weather: SpiritSpawnWeatherCondition): boolean {
  return rule.weatherCondition === 'any' || rule.weatherCondition === weather;
}

function getRuleSpiritName(rule: SpiritSpawnRuleDef): string {
  // Prefer the seed table, then the runtime registry (so LLM-designed spirit show
  // their real name instead of the spawn-rule placeholder), then the rule label.
  return (
    SEED_SPIRITS.find((spirit) => spirit.id === rule.spiritId)?.commonEnglishName ??
    getSpiritDefinition(rule.spiritId)?.commonEnglishName ??
    rule.name
  );
}

export const SpiritSpawnSystem = ({ areaId }: SpiritSpawnSystemProps) => {
  const flags = useFlagStore((state) => state.flags);
  const quests = useQuestStore((state) => state.quests);
  const level = useProgressionStore((state) => state.level);
  const activeRandomSpawnRuleIds = useSpiritSpawnStore((state) => state.activeRandomSpawnRuleIds);
  const rollRandomSpawnsForZone = useSpiritSpawnStore((state) => state.rollRandomSpawnsForZone);
  const unlockSpirit = useCodexStore((state) => state.unlockSpirit);
  const timeOfDay = useWorldClockStore((state) => state.timeOfDay);
  const weather = useWorldClockStore((state) => state.weather);
  const editMode = useUiStore((state) => state.editMode);

  // Phase 52: merge in spawn rules from any applied generated pack for this area.
  const areaRules = useMemo(
    () => [...getSpawnRulesForArea(areaId), ...getGeneratedSpawnRulesForArea(areaId)],
    [areaId],
  );

  useEffect(() => {
    rollRandomSpawnsForZone(areaId, SPIRIT_SPAWN_RULES);
  }, [areaId, rollRandomSpawnsForZone]);

  const renderableRules = areaRules.filter((rule) => {
    if ((rule.minPlayerLevel ?? 1) > level) return false;
    if (rule.requiredQuestId && quests[rule.requiredQuestId]?.status === 'NotStarted') return false;
    if (rule.requiredWorldFlag && flags[rule.requiredWorldFlag] !== true) return false;
    if (!ruleMatchesTime(rule, timeOfDay)) return false;
    if (!ruleMatchesWeather(rule, weather)) return false;
    if (rule.spawnType === 'random') return activeRandomSpawnRuleIds.includes(rule.id);
    return stableChance(rule.id) <= rule.spawnChance;
  });

  useEffect(() => {
    renderableRules
      .filter((rule) => rule.spawnType === 'hidden' || rule.spawnType === 'event')
      .forEach((rule) => {
        if (!useCodexStore.getState().isUnlocked(rule.spiritId)) {
          useDailyQuestStore.getState().recordTaskProgress('discoverSpirit');
        }
        unlockSpirit(rule.spiritId);
      });
  }, [renderableRules, unlockSpirit]);

  return (
    <>
      {renderableRules.map((rule) => {
        const name = getRuleSpiritName(rule);
        const placement = (rule.behaviorType === 'hostile' || rule.behaviorType === 'boss') ? (
          <EditablePlacement
            key={rule.id}
            objKey={objKey(areaId, 'trigger', `spawn_enc_${rule.id}`)}
            basePosition={rule.position}
            proxy={<ProxyBox size={[1.4, 1.6, 1.4]} color="#ef4444" />}
            editVisual={<SpiritRenderer spiritId={rule.spiritId} purpose="field" labelOverride={name} />}
            render={(m) => <EncounterTrigger enemyId={rule.spiritId} position={m.position} label={`Hostile ${name} [E]`} />}
          />
        ) : (
          <EditablePlacement
            key={rule.id}
            objKey={objKey(areaId, 'spirit', `spawn_${rule.id}`)}
            basePosition={rule.position}
            proxy={<ProxyBox size={[1, 1.6, 1]} color="#e879f9" />}
            editVisual={<SpiritRenderer spiritId={rule.spiritId} purpose="field" colorOverride={rule.color} labelOverride={name} />}
            render={(m) => <SpiritPlaceholder spiritId={rule.spiritId} name={name} position={m.position} color={rule.color} />}
          />
        );
        // In play, distance-cull + budget-gate each spawn so far-away spirit don't load their GLB
        // (the main "too many characters" cost). Edit mode shows them all.
        return editMode ? placement : (
          <CullGate key={rule.id} id={`spawn_${rule.id}`} position={rule.position}>{placement}</CullGate>
        );
      })}
    </>
  );
};
