import { useAudioStore } from '../../stores/audioStore';

// Phase 103 — tiny procedural sound-effects engine (no audio files). Mirrors the WebAudio
// approach of ambientAudioEngine: a lazily-created AudioContext synthesises short tones for
// key moments. Gated by the session audio toggle, so it is silent unless the player enables
// audio (default off). Never throws — audio is purely cosmetic.

export type SfxName = 'hit' | 'heal' | 'levelup' | 'recruit' | 'evolve' | 'milestone' | 'victory' | 'uiConfirm'
  // Phase 10c — player-engine + world feedback.
  | 'collect' | 'portal' | 'ability' | 'super' | 'swap';

let ctx: AudioContext | null = null;
const SFX_GAIN = 0.18;

function context(): AudioContext | null {
  try {
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

// Play one note: oscillator with a quick attack/decay envelope, optional pitch sweep.
function note(c: AudioContext, at: number, freq: number, dur: number, type: OscillatorType, toFreq?: number, gain = SFX_GAIN): void {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (toFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(1, toFreq), at + dur);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(at);
  osc.stop(at + dur + 0.02);
}

// Recipe per sound. Each gets (context, startTime).
const RECIPES: Record<SfxName, (c: AudioContext, t: number) => void> = {
  hit: (c, t) => note(c, t, 200, 0.09, 'square', 90, 0.22),
  heal: (c, t) => note(c, t, 420, 0.22, 'sine', 720, 0.16),
  levelup: (c, t) => { note(c, t, 523, 0.12, 'triangle'); note(c, t + 0.1, 784, 0.18, 'triangle'); },
  recruit: (c, t) => { note(c, t, 523, 0.1, 'sine'); note(c, t + 0.06, 659, 0.1, 'sine'); note(c, t + 0.12, 784, 0.16, 'sine'); },
  evolve: (c, t) => { note(c, t, 300, 0.5, 'sawtooth', 1200, 0.14); note(c, t + 0.35, 1047, 0.25, 'sine', undefined, 0.12); },
  milestone: (c, t) => { note(c, t, 659, 0.1, 'triangle'); note(c, t + 0.1, 988, 0.2, 'triangle'); },
  victory: (c, t) => { note(c, t, 523, 0.14, 'square'); note(c, t + 0.14, 659, 0.14, 'square'); note(c, t + 0.28, 784, 0.14, 'square'); note(c, t + 0.42, 1047, 0.3, 'square'); },
  uiConfirm: (c, t) => note(c, t, 880, 0.05, 'sine', 1320, 0.12),
  // Phase 10c
  collect: (c, t) => note(c, t, 1175, 0.06, 'sine', 1568, 0.12),
  portal: (c, t) => { note(c, t, 392, 0.18, 'sine', 880, 0.12); note(c, t + 0.08, 587, 0.2, 'sine', undefined, 0.1); },
  ability: (c, t) => note(c, t, 660, 0.1, 'triangle', 1100, 0.14),
  super: (c, t) => { note(c, t, 440, 0.12, 'sawtooth', 1320, 0.14); note(c, t + 0.12, 880, 0.22, 'square', undefined, 0.12); },
  swap: (c, t) => note(c, t, 520, 0.08, 'sine', 780, 0.12),
};

export function playSfx(name: SfxName): void {
  if (!useAudioStore.getState().audioEnabled) return;
  const c = context();
  if (!c) return;
  try { RECIPES[name](c, c.currentTime); } catch { /* ignore */ }
}
