import { useEffect, useMemo } from 'react';
import { getSpawnRulesForArea, YOKAI_SPAWN_RULES } from '../../data/spawnRules';
import { SEED_YOKAI } from '../../data/yokai';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { useCodexStore } from '../../stores/codexStore';
import { useDailyQuestStore } from '../../stores/dailyQuestStore';
import { useFlagStore } from '../../stores/flagStore';
import { useProgressionStore } from '../../stores/progressionStore';
import { useQuestStore } from '../../stores/questStore';
import { useYokaiSpawnStore } from '../../stores/yokaiSpawnStore';
import { useWorldClockStore } from '../../stores/worldClockStore';
import { useUiStore } from '../../stores/uiStore';
import { CullGate } from '../render/CullGate';
import type {
  YokaiSpawnRuleDef,
  YokaiSpawnTimeCondition,
  YokaiSpawnWeatherCondition,
} from '../../types/worldContent';
import { EncounterTrigger } from '../interaction/EncounterTrigger';
import { YokaiPlaceholder } from './YokaiPlaceholder';
import { getGeneratedSpawnRulesForArea } from '../generation/runtime/generatedRuntime';
import { EditablePlacement, ProxyBox } from '../edit/EditablePlacement';
import { objKey } from '../edit/sceneEditMerge';
import { YokaiRenderer } from './YokaiRenderer';

interface YokaiSpawnSystemProps {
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

function ruleMatchesTime(rule: YokaiSpawnRuleDef, time: YokaiSpawnTimeCondition): boolean {
  return rule.timeCondition === 'any' || rule.timeCondition === time;
}

function ruleMatchesWeather(rule: YokaiSpawnRuleDef, weather: YokaiSpawnWeatherCondition): boolean {
  return rule.weatherCondition === 'any' || rule.weatherCondition === weather;
}

function getRuleYokaiName(rule: YokaiSpawnRuleDef): string {
  // Prefer the seed table, then the runtime registry (so LLM-designed yokai show
  // their real name instead of the spawn-rule placeholder), then the rule label.
  return (
    SEED_YOKAI.find((yokai) => yokai.id === rule.yokaiId)?.commonEnglishName ??
    getYokaiDefinition(rule.yokaiId)?.commonEnglishName ??
    rule.name
  );
}

export const YokaiSpawnSystem = ({ areaId }: YokaiSpawnSystemProps) => {
  const flags = useFlagStore((state) => state.flags);
  const quests = useQuestStore((state) => state.quests);
  const level = useProgressionStore((state) => state.level);
  const activeRandomSpawnRuleIds = useYokaiSpawnStore((state) => state.activeRandomSpawnRuleIds);
  const rollRandomSpawnsForZone = useYokaiSpawnStore((state) => state.rollRandomSpawnsForZone);
  const unlockYokai = useCodexStore((state) => state.unlockYokai);
  const timeOfDay = useWorldClockStore((state) => state.timeOfDay);
  const weather = useWorldClockStore((state) => state.weather);
  const editMode = useUiStore((state) => state.editMode);

  // Phase 52: merge in spawn rules from any applied generated pack for this area.
  const areaRules = useMemo(
    () => [...getSpawnRulesForArea(areaId), ...getGeneratedSpawnRulesForArea(areaId)],
    [areaId],
  );

  useEffect(() => {
    rollRandomSpawnsForZone(areaId, YOKAI_SPAWN_RULES);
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
        if (!useCodexStore.getState().isUnlocked(rule.yokaiId)) {
          useDailyQuestStore.getState().recordTaskProgress('discoverYokai');
        }
        unlockYokai(rule.yokaiId);
      });
  }, [renderableRules, unlockYokai]);

  return (
    <>
      {renderableRules.map((rule) => {
        const name = getRuleYokaiName(rule);
        const placement = (rule.behaviorType === 'hostile' || rule.behaviorType === 'boss') ? (
          <EditablePlacement
            key={rule.id}
            objKey={objKey(areaId, 'trigger', `spawn_enc_${rule.id}`)}
            basePosition={rule.position}
            proxy={<ProxyBox size={[1.4, 1.6, 1.4]} color="#ef4444" />}
            editVisual={<YokaiRenderer yokaiId={rule.yokaiId} purpose="field" labelOverride={name} />}
            render={(m) => <EncounterTrigger enemyId={rule.yokaiId} position={m.position} label={`Hostile ${name} [E]`} />}
          />
        ) : (
          <EditablePlacement
            key={rule.id}
            objKey={objKey(areaId, 'yokai', `spawn_${rule.id}`)}
            basePosition={rule.position}
            proxy={<ProxyBox size={[1, 1.6, 1]} color="#e879f9" />}
            editVisual={<YokaiRenderer yokaiId={rule.yokaiId} purpose="field" colorOverride={rule.color} labelOverride={name} />}
            render={(m) => <YokaiPlaceholder yokaiId={rule.yokaiId} name={name} position={m.position} color={rule.color} />}
          />
        );
        // In play, distance-cull + budget-gate each spawn so far-away yokai don't load their GLB
        // (the main "too many characters" cost). Edit mode shows them all.
        return editMode ? placement : (
          <CullGate key={rule.id} id={`spawn_${rule.id}`} position={rule.position}>{placement}</CullGate>
        );
      })}
    </>
  );
};
