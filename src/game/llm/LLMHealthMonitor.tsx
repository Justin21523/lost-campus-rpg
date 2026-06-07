import { useEffect } from 'react';
import { useLLMSettingsStore } from '../../stores/llmSettingsStore';
import { checkLLMHealth } from '../../services/llmService';

// Phase 97 — non-visual health monitor for LLM takeover mode. While takeover is enabled
// it polls the backend (~30s) and reflects reachability into llmSettings.online, which
// gates isLlmActive(). While takeover is off it does nothing and forces online=false so
// no subsystem accidentally treats the LLM as active.

const POLL_MS = 30000;

export function LLMHealthMonitor() {
  const takeover = useLLMSettingsStore((s) => s.takeover);

  useEffect(() => {
    if (!takeover) {
      useLLMSettingsStore.getState().setOnline(false);
      return;
    }
    let cancelled = false;
    const ping = async () => {
      try {
        const h = await checkLLMHealth();
        if (!cancelled) useLLMSettingsStore.getState().setOnline(!!h.available);
      } catch {
        if (!cancelled) useLLMSettingsStore.getState().setOnline(false);
      }
    };
    void ping(); // immediate check when takeover flips on
    const id = window.setInterval(() => { void ping(); }, POLL_MS);
    return () => { cancelled = true; window.clearInterval(id); };
  }, [takeover]);

  return null;
}
