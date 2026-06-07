import { useEffect, useRef } from 'react';
import { useLLMSettingsStore } from '../../stores/llmSettingsStore';
import { generateAndApplyNextRegion } from './expandWorld';

// Phase C2 — when Director → Generation enables "auto-generate", this non-visual driver
// periodically generates and applies the next region (analyze → plan → generate → connect →
// validate → apply → design native yokai). Overlapping runs are guarded so a slow local
// model can't stack requests.
export const AutoGenerationDriver = () => {
  const autoGenerate = useLLMSettingsStore((s) => s.autoGenerate);
  const intervalSec = useLLMSettingsStore((s) => s.intervalSec);
  // Phase 97: global takeover also drives background world expansion.
  const takeover = useLLMSettingsStore((s) => s.takeover);
  const online = useLLMSettingsStore((s) => s.online);
  const runningRef = useRef(false);

  useEffect(() => {
    if (!autoGenerate && !(takeover && online)) return;
    let cancelled = false;
    const tick = async () => {
      if (runningRef.current) return;
      runningRef.current = true;
      try {
        const s = useLLMSettingsStore.getState();
        await generateAndApplyNextRegion({ populateYokai: s.populateYokai, yokaiLimit: s.yokaiLimit });
      } catch (e) {
        console.warn('[AutoGenerationDriver] generation failed', e);
      } finally {
        runningRef.current = false;
      }
    };
    const id = window.setInterval(() => { if (!cancelled) void tick(); }, Math.max(30, intervalSec) * 1000);
    return () => { cancelled = true; window.clearInterval(id); };
  }, [autoGenerate, intervalSec, takeover, online]);

  return null;
};
