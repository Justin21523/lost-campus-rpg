import { useEffect, useRef } from 'react';
import { useActivityStore } from '../../../stores/activityStore';
import { useActivityDirectorStore } from '../../../stores/activityDirectorStore';
import { runActivityResultCommentary } from './activityDirector';
import { isLlmActive } from '../../../stores/llmSettingsStore';

// Phase 83 — non-visual watcher. When an activity resolves, generate display-only
// result commentary (from the suggestion templates / fallback). Never touches the
// engine, score, or rewards. Renders nothing.

export function ActivityDirectorController() {
  const status = useActivityStore((s) => s.activeActivity?.status ?? 'idle');
  const lastHandled = useRef<string>('');

  useEffect(() => {
    if (status === 'idle') {
      lastHandled.current = '';
      useActivityDirectorStore.getState().setResultCommentary(null);
      useActivityDirectorStore.getState().setIntroNarration(null);
      return;
    }
    if ((status === 'completed' || status === 'failed') && lastHandled.current !== status) {
      lastHandled.current = status;
      if (!useActivityDirectorStore.getState().enabled && !isLlmActive()) return;
      const result = useActivityStore.getState().activeActivity?.result;
      if (result) runActivityResultCommentary(result.outcome);
    }
  }, [status]);

  return null;
}
