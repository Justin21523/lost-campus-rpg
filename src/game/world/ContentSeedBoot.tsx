import { useEffect } from 'react';
import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { useEditorQuestStore } from '../../stores/editorQuestStore';
import { useEditorPathStore } from '../../stores/editorPathStore';
import { useEditorTrafficScenarioStore } from '../../stores/editorTrafficScenarioStore';
import { useEditorLandmarkStore } from '../../stores/editorLandmarkStore';
import { useEditorLayoutStore } from '../../stores/editorLayoutStore';
import { useEditorMapPointStore } from '../../stores/editorMapPointStore';
import { useEditorPortalStore } from '../../stores/editorPortalStore';
import { useEditorCollisionStore } from '../../stores/editorCollisionStore';
import { useEditorBoostPadStore } from '../../stores/editorBoostPadStore';
import { syncEditorQuests } from '../quest/editorQuestToQuest';
import { CAMPUS_LANDMARKS, CAMPUS_LAYOUT_PRESETS, CAMPUS_LAYOUT_ACTIVE } from '../../data/seed/campus/buildCampusVisuals';

// Phase 8b — backfill the courtyard vertical slice into players who already have (empty) editor localStorage
// from a prior session. Fresh installs get it from each store's load() seed; this catches the rest. Runs once.
// (The slice content is data-only in src/data/seed/courtyardSlice.ts.)
export const ContentSeedBoot = () => {
  useEffect(() => {
    useEditorNpcStore.getState().mergeMissingFromSeed();
    useEditorQuestStore.getState().mergeMissingFromSeed();
    useEditorPathStore.getState().mergeMissingFromSeed();
    useEditorTrafficScenarioStore.getState().mergeMissingFromSeed();
    // Phase 9c — landmarks (one-time `seeded` flag) + layout presets (per-area, idempotent).
    if (!useEditorLandmarkStore.getState().seeded) useEditorLandmarkStore.getState().markSeeded(CAMPUS_LANDMARKS);
    useEditorLayoutStore.getState().mergeMissingFromSeed(CAMPUS_LAYOUT_PRESETS, CAMPUS_LAYOUT_ACTIVE);
    // Phase 9d — map points + portals.
    useEditorMapPointStore.getState().mergeMissingFromSeed();
    useEditorPortalStore.getState().mergeMissingFromSeed();
    // Phase 10f — interactive props (collision objects + reaction rules).
    useEditorCollisionStore.getState().mergeMissingFromSeed();
    // Phase 10g — boost-pad dash trail.
    useEditorBoostPadStore.getState().mergeMissingFromSeed();
    // Register the (now-present) editor quests into the runtime quest store so the giver NPC can offer them.
    syncEditorQuests();
  }, []);
  return null;
};
