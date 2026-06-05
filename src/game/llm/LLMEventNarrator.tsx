import { useEffect, useRef } from 'react';
import { useRandomEventStore } from '../../stores/randomEventStore';
import { useWorldClockStore } from '../../stores/worldClockStore';
import { generateEventNarration } from '../../services/llmService';
import { RANDOM_EVENT_RULES } from '../../data/randomEvents';
import { SEED_AREAS } from '../../data/areas';
import type { RandomEventType, RandomEventRewards } from '../../types/randomEvent';

function getBiomeType(areaId: string): string {
  if (areaId.includes('library'))             return 'indoor/library';
  if (areaId.includes('cafeteria'))           return 'indoor/cafeteria';
  if (areaId.includes('rooftop'))             return 'outdoor/rooftop';
  if (areaId.includes('forest'))              return 'outdoor/forest';
  if (areaId.includes('shrine'))              return 'outdoor/shrine';
  if (areaId.includes('gymnasium') || areaId.includes('gym')) return 'indoor/gymnasium';
  if (areaId.includes('sports'))              return 'outdoor/sports';
  if (areaId.includes('underground'))         return 'indoor/underground';
  return 'campus';
}

function getToneFromEventType(type: RandomEventType): string {
  const map: Partial<Record<RandomEventType, string>> = {
    hostile_ambush:    'tense',
    mysterious_sound:  'eerie',
    shrine_clue:       'mysterious',
    friendly_yokai:    'warm',
    npc_request:       'friendly',
    pedestrian_rumor:  'casual',
    vending_machine:   'funny',
    lost_item:         'curious',
    classroom_object:  'curious',
  };
  return map[type] ?? 'atmospheric';
}

function getRewardSummary(rewards?: RandomEventRewards): string {
  if (!rewards) return 'none';
  const parts: string[] = [];
  if (rewards.itemId)          parts.push(`item: ${rewards.itemId}`);
  if (rewards.discoverYokaiId) parts.push(`yokai discovery: ${rewards.discoverYokaiId}`);
  if (rewards.startQuestId)    parts.push(`quest: ${rewards.startQuestId}`);
  if (rewards.spawnEnemyId)    parts.push(`enemy encounter: ${rewards.spawnEnemyId}`);
  return parts.length ? parts.join('; ') : 'none';
}

export const LLMEventNarrator = () => {
  const activeToast = useRandomEventStore((s) => s.activeToast);
  const narratedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!activeToast) return;
    const key = activeToast.firedAt;
    if (narratedRef.current.has(key)) return;
    narratedRef.current.add(key);

    const rule = RANDOM_EVENT_RULES.find((r) => r.id === activeToast.ruleId);
    const { timeOfDay, weather } = useWorldClockStore.getState();
    const areaLabel = SEED_AREAS.find((a) => a.id === activeToast.zoneId)?.name ?? activeToast.zoneId;

    generateEventNarration({
      eventId:       activeToast.ruleId,
      eventTitle:    activeToast.title,
      eventCategory: activeToast.eventType,
      areaId:        activeToast.zoneId,
      areaName:      areaLabel,
      biomeType:     getBiomeType(activeToast.zoneId),
      timeOfDay,
      weather,
      rewardSummary: getRewardSummary(rule?.rewards),
      tone:          getToneFromEventType(activeToast.eventType),
      maxLength:     120,
    })
      .then((result) => {
        useRandomEventStore.getState().setLLMNarration(key, {
          narration:    result.narration,
          shortToast:   result.shortToastText,
          logText:      result.eventLogText,
          followUpHint: result.suggestedFollowUpHint ?? '',
          metadata:     result.metadata,
        });
      })
      .catch(() => {
        // Silent fail — original description stays as fallback
      });
  }, [activeToast?.firedAt]);

  return null;
};
