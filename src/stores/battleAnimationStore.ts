import { create } from 'zustand';
import type { BattleAnimationEvent } from '../types/battleAnimation';

// Phase 72 — generic, battle-agnostic animation sequencer. Plays a queue of timed
// events; the event tagged `timing: 'apply'` triggers the registered gameplay
// callback (so the result lands mid-animation, not on click). When `enabled` is
// false (headless / tests) it applies instantly so the engine stays synchronous.

let timer: ReturnType<typeof setTimeout> | null = null;
let pendingApply: (() => void) | null = null;
let applied = false;

function runApplyOnce(): void {
  if (!applied && pendingApply) {
    applied = true;
    pendingApply();
  }
}

interface BattleAnimationState {
  queue: BattleAnimationEvent[];
  currentEvent: BattleAnimationEvent | null;
  isPlaying: boolean;
  enabled: boolean;

  setEnabled: (b: boolean) => void;
  enqueueEvents: (events: BattleAnimationEvent[], onApply?: () => void) => void;
  playNext: () => void;
  clearQueue: () => void;
  flush: () => void;
}

export const useBattleAnimationStore = create<BattleAnimationState>((set, get) => ({
  queue: [],
  currentEvent: null,
  isPlaying: false,
  enabled: false,

  setEnabled: (b) => set({ enabled: b }),

  enqueueEvents: (events, onApply) => {
    // Flush any previous batch so no gameplay result is dropped.
    if (timer) { clearTimeout(timer); timer = null; }
    runApplyOnce();
    pendingApply = onApply ?? null;
    applied = false;

    if (!get().enabled || events.length === 0) {
      set({ queue: [], currentEvent: null, isPlaying: false });
      runApplyOnce(); // instant (headless)
      return;
    }

    set({ queue: [...events], currentEvent: null, isPlaying: true });
    get().playNext();
  },

  playNext: () => {
    const { queue } = get();
    if (queue.length === 0) {
      runApplyOnce(); // safety: apply even if no 'apply' beat was present
      set({ currentEvent: null, isPlaying: false });
      return;
    }
    const [next, ...rest] = queue;
    set({ currentEvent: next, queue: rest });
    if (next.timing === 'apply') runApplyOnce();
    timer = setTimeout(() => { timer = null; get().playNext(); }, Math.max(0, next.durationMs));
  },

  clearQueue: () => {
    if (timer) { clearTimeout(timer); timer = null; }
    runApplyOnce();
    pendingApply = null;
    set({ queue: [], currentEvent: null, isPlaying: false });
  },

  flush: () => {
    if (timer) { clearTimeout(timer); timer = null; }
    runApplyOnce();
    pendingApply = null;
    set({ queue: [], currentEvent: null, isPlaying: false });
  },
}));
