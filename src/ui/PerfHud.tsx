import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { create } from 'zustand';
import { useGraphicsSettingsStore } from '../stores/graphicsSettingsStore';
import { useUiStore } from '../stores/uiStore';

// Phase 105 (perf) — on-screen FPS / draw-call meter. `gl.info` is only reachable from inside the
// <Canvas>, so a lightweight probe samples it there (~2 Hz) into a tiny store, and the DOM overlay
// (a sibling of the Canvas) renders it. Both are gated by graphicsSettings.showPerfHud.

interface PerfStats {
  fps: number;
  calls: number;       // draw calls in the last frame
  triangles: number;
  geometries: number;
  textures: number;
  programs: number;
  set: (s: Partial<PerfStats>) => void;
}

const usePerfStatsStore = create<PerfStats>((set) => ({
  fps: 0, calls: 0, triangles: 0, geometries: 0, textures: 0, programs: 0,
  set: (s) => set(s),
}));

/** Mount INSIDE the <Canvas>. Samples renderer info ~twice a second. Renders nothing. */
export const PerfHudProbe = () => {
  const show = useGraphicsSettingsStore((s) => s.showPerfHud);
  const gl = useThree((s) => s.gl);
  const frames = useRef(0);
  const last = useRef(0);

  useFrame(() => {
    if (!show) return;
    const now = performance.now();
    if (last.current === 0) { last.current = now; return; }
    frames.current += 1;
    const elapsed = now - last.current;
    if (elapsed >= 500) {
      const info = gl.info;
      usePerfStatsStore.getState().set({
        fps: Math.round((frames.current * 1000) / elapsed),
        calls: info.render.calls,
        triangles: info.render.triangles,
        geometries: info.memory.geometries,
        textures: info.memory.textures,
        programs: info.programs?.length ?? 0,
      });
      frames.current = 0;
      last.current = now;
    }
  });

  return null;
};

const Row = ({ label, value, warn }: { label: string; value: number | string; warn?: boolean }) => (
  <div className="flex justify-between gap-3 tabular-nums">
    <span className="text-slate-400">{label}</span>
    <span className={warn ? 'font-bold text-amber-300' : 'text-slate-100'}>{value}</span>
  </div>
);

/** Mount OUTSIDE the <Canvas> (DOM overlay). */
export const PerfHud = () => {
  const show = useGraphicsSettingsStore((s) => s.showPerfHud);
  const editMode = useUiStore((s) => s.editMode);
  const stats = usePerfStatsStore();
  // Reset to zero when hidden so a re-open starts clean.
  useEffect(() => { if (!show) usePerfStatsStore.getState().set({ fps: 0, calls: 0, triangles: 0 }); }, [show]);
  if (!show) return null;
  // Sit where it won't cover other HUDs: bottom-left in play (the objective owns the top-left), and
  // top-left in edit mode (the play HUDs are hidden then, but the edit palette owns the left-middle).
  const corner = editMode ? 'left-3 top-3' : 'left-3 bottom-3';
  return (
    <div className={`pointer-events-none absolute ${corner} z-[90] w-40 rounded-lg border border-slate-700/60 bg-slate-950/85 px-2.5 py-1.5 font-mono text-[10px] leading-relaxed text-slate-200 shadow-lg`}>
      <Row label="FPS" value={stats.fps} warn={stats.fps > 0 && stats.fps < 30} />
      <Row label="draws" value={stats.calls} warn={stats.calls > 800} />
      <Row label="tris" value={stats.triangles.toLocaleString()} />
      <Row label="geom" value={stats.geometries} />
      <Row label="tex" value={stats.textures} warn={stats.textures > 256} />
      <Row label="prog" value={stats.programs} />
    </div>
  );
};
