import { useEffect } from 'react';
import { useCampaignStore } from '../../stores/campaignStore';
import { useQuestStore } from '../../stores/questStore';
import { useEncounterStore } from '../../stores/encounterStore';
import { useWorldStore } from '../../stores/worldStore';
import { useProgressionStore } from '../../stores/progressionStore';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';
import { useFlagStore } from '../../stores/flagStore';

// Phase 101 — non-visual driver. Re-evaluates the main-story spine whenever a progress
// signal changes (quests / bosses / areas / level / roster / flags), debounced into a
// microtask so a burst of updates triggers a single evaluation. Renders nothing.

export function CampaignController() {
  useEffect(() => {
    let queued = false;
    const evaluate = () => {
      if (queued) return;
      queued = true;
      queueMicrotask(() => {
        queued = false;
        useCampaignStore.getState().evaluateProgress();
      });
    };

    // Initial pass (covers a freshly loaded save).
    useCampaignStore.getState().evaluateProgress();

    const unsubs = [
      useQuestStore.subscribe(evaluate),
      useEncounterStore.subscribe(evaluate),
      useWorldStore.subscribe(evaluate),
      useProgressionStore.subscribe(evaluate),
      useYokaiRosterStore.subscribe(evaluate),
      useFlagStore.subscribe(evaluate),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  return null;
}
