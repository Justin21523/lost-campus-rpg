import { useEffect } from 'react';
import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { useEditorQuestStore } from '../../stores/editorQuestStore';
import { useEditorPathStore } from '../../stores/editorPathStore';
import { useEditorTrafficScenarioStore } from '../../stores/editorTrafficScenarioStore';
import { syncEditorQuests } from '../quest/editorQuestToQuest';

// Phase 8b — backfill the courtyard vertical slice into players who already have (empty) editor localStorage
// from a prior session. Fresh installs get it from each store's load() seed; this catches the rest. Runs once.
// (The slice content is data-only in src/data/seed/courtyardSlice.ts.)
export const ContentSeedBoot = () => {
  useEffect(() => {
    useEditorNpcStore.getState().mergeMissingFromSeed();
    useEditorQuestStore.getState().mergeMissingFromSeed();
    useEditorPathStore.getState().mergeMissingFromSeed();
    useEditorTrafficScenarioStore.getState().mergeMissingFromSeed();
    // Register the (now-present) editor quests into the runtime quest store so the giver NPC can offer them.
    syncEditorQuests();
  }, []);
  return null;
};
