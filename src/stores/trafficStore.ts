import { create } from 'zustand';
import { getEditorVehicles, getEditorSignals, getEditorRoadPath, isRoadClosed } from './editorTrafficStore';
import { getPathPosition, getPathHeading } from '../types/traffic';
import type { TrafficPhase } from '../types/traffic';

// Runtime traffic simulation: vehicle progress along road loops + signal phase cycling. Reads the EDITABLE
// traffic (editorTrafficStore) each tick, lazily seeding runtime state for any vehicle/signal it hasn't seen
// yet — so adding/editing traffic in the 🚦 tab applies live. Ported from the POLI kit fork with the incident/
// rescue/emergency-yield couplings removed (those land with the incident runtime); the emergency-yield flag is
// authored now but only consumed once that runtime exists.

interface TrafficState {
  vehicleProgress: Record<string, number>;
  signalTimers: Record<string, number>;
  signalPhases: Record<string, TrafficPhase>;

  tick: (dt: number) => void;
  getVehicleWorldPos: (vehicleId: string) => [number, number, number];
  getVehicleHeading: (vehicleId: string) => number;
  getSignalPhase: (signalId: string) => TrafficPhase;
}

function nextPhase(
  phase: TrafficPhase,
  timer: number,
  sig: { greenSeconds: number; yellowSeconds: number; redSeconds: number },
): { phase: TrafficPhase; timer: number } {
  if (phase === 'green' && timer >= sig.greenSeconds) return { phase: 'yellow', timer: 0 };
  if (phase === 'yellow' && timer >= sig.yellowSeconds) return { phase: 'red', timer: 0 };
  if (phase === 'red' && timer >= sig.redSeconds) return { phase: 'green', timer: 0 };
  return { phase, timer };
}

export const useTrafficStore = create<TrafficState>((set, get) => ({
  vehicleProgress: {},
  signalTimers: {},
  signalPhases: {},

  tick: (dt) => {
    const s = get();
    const vehicles = getEditorVehicles();
    const signals = getEditorSignals();
    const newTimers = { ...s.signalTimers };
    const newPhases = { ...s.signalPhases };
    const newProgress = { ...s.vehicleProgress };

    for (const sig of signals) {
      if (newTimers[sig.id] === undefined) { newTimers[sig.id] = sig.initialTimer; newPhases[sig.id] = sig.initialPhase; }
      newTimers[sig.id] += dt;
      const result = nextPhase(newPhases[sig.id], newTimers[sig.id], sig);
      newPhases[sig.id] = result.phase;
      if (result.timer !== newTimers[sig.id]) newTimers[sig.id] = result.timer;
    }

    for (const v of vehicles) {
      if (newProgress[v.id] === undefined) newProgress[v.id] = v.initialProgress;
      // Road closure → vehicles hold (a simple reroute: they don't advance along a closed road).
      if (isRoadClosed(v.pathId)) continue;
      const path = getEditorRoadPath(v.pathId);
      if (!path || path.totalLength === 0) continue;

      const signal = signals.find((sig) => sig.pathId === v.pathId);
      if (signal && newPhases[signal.id] !== 'green') {
        const ahead = (signal.progressOnPath - newProgress[v.id] + 1) % 1;
        if (ahead < 0.06) continue; // hold at stop line
      }

      newProgress[v.id] = (newProgress[v.id] + (v.speed * dt) / path.totalLength) % 1;
    }

    set({ vehicleProgress: newProgress, signalTimers: newTimers, signalPhases: newPhases });
  },

  getVehicleWorldPos: (vehicleId) => {
    const v = getEditorVehicles().find((d) => d.id === vehicleId);
    if (!v) return [0, 0, 0];
    const path = getEditorRoadPath(v.pathId);
    if (!path) return [0, 0, 0];
    return getPathPosition(path, get().vehicleProgress[vehicleId] ?? 0);
  },

  getVehicleHeading: (vehicleId) => {
    const v = getEditorVehicles().find((d) => d.id === vehicleId);
    if (!v) return 0;
    const path = getEditorRoadPath(v.pathId);
    if (!path) return 0;
    return getPathHeading(path, get().vehicleProgress[vehicleId] ?? 0);
  },

  getSignalPhase: (signalId) => get().signalPhases[signalId] ?? 'green',
}));
