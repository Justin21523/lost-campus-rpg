import { useEffect } from 'react';
import { useTerrainBrushStore, SCULPT_TOOLS, type TerrainTool } from '../stores/terrainBrushStore';
import { usePlayerStore } from '../stores/playerStore';
import { useEditorEnvironmentStore } from '../stores/editorEnvironmentStore';
import { resolveAreaEnvironment } from '../game/environment/resolveAreaEnvironment';

// Phase 98d — single floating palette holding ALL terrain editing tools (sculpt / paint / select +
// brush params + region batch-apply), usable while the Editor Hub is closed (which otherwise covers
// the view). Shown in Edit Mode whenever the current area is a heightfield. Releasing the tool on
// unmount so leaving Edit Mode re-enables camera rotation.
const TOOL_LABEL: Record<string, string> = {
  raise: '⬆ Raise', lower: '⬇ Lower', smooth: '〰 Smooth', flatten: '▭ Flatten',
  noise: '▦ Noise', sharpen: '▲ Sharpen', terrace: '▤ Terrace', setLevel: '⊿ Level',
};

const tbtn = (active: boolean) => `rounded px-1.5 py-1 text-[10px] ${active ? 'bg-cyan-600/40 text-cyan-100' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`;

export const TerrainBrushHud = () => {
  const tool = useTerrainBrushStore((s) => s.tool);
  const radius = useTerrainBrushStore((s) => s.radius);
  const strength = useTerrainBrushStore((s) => s.strength);
  const terraceStep = useTerrainBrushStore((s) => s.terraceStep);
  const targetLevel = useTerrainBrushStore((s) => s.targetLevel);
  const paintLayer = useTerrainBrushStore((s) => s.paintLayer);
  const regions = useTerrainBrushStore((s) => s.regions);
  const b = useTerrainBrushStore.getState();

  const areaId = usePlayerStore((s) => s.currentAreaId);
  useEditorEnvironmentStore((s) => s.overrides);
  useEditorEnvironmentStore((s) => s.defaultMode);
  const env = resolveAreaEnvironment(areaId);
  const layerCount = (env.terrain.splat?.layers ?? []).length;

  // Leaving Edit Mode unmounts this palette → release the tool so the camera orbits normally again.
  useEffect(() => () => useTerrainBrushStore.getState().setTool('none'), []);

  if (env.isIndoor || env.groundType !== 'heightfield') return null;
  const showBrush = (SCULPT_TOOLS as TerrainTool[]).includes(tool) || tool === 'paint';

  return (
    <div className="pointer-events-auto absolute bottom-6 left-1/2 z-[60] w-[44rem] max-w-[94vw] -translate-x-1/2 space-y-1.5 rounded-xl border border-cyan-700/50 bg-slate-950/92 px-3 py-2 text-slate-200 shadow-2xl ring-1 ring-white/5">
      <div className="flex flex-wrap items-center gap-1">
        <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-cyan-300">Terrain</span>
        {SCULPT_TOOLS.map((tt) => (
          <button key={tt} onClick={() => b.setTool(tool === tt ? 'none' : tt)} className={tbtn(tool === tt)}>{TOOL_LABEL[tt] ?? tt}</button>
        ))}
        <button onClick={() => b.setTool(tool === 'paint' ? 'none' : 'paint')} className={tbtn(tool === 'paint')}>🖌 Paint</button>
        <button onClick={() => b.setTool(tool === 'select' ? 'none' : 'select')} className={tbtn(tool === 'select')}>▭ Select</button>
        {tool !== 'none' && <button onClick={() => b.setTool('none')} className="ml-auto rounded-md border border-emerald-700/50 bg-emerald-700/25 px-2.5 py-1 text-[10px] font-semibold text-emerald-100 hover:bg-emerald-700/35">✓ Done</button>}
      </div>

      {showBrush && (
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1 text-[11px] text-slate-400">Radius<input type="range" min={2} max={80} step={1} value={radius} onChange={(e) => b.setRadius(parseFloat(e.target.value))} className="w-28 accent-cyan-400" /><span className="w-6 text-right tabular-nums">{Math.round(radius)}</span></label>
          <label className="flex items-center gap-1 text-[11px] text-slate-400">Strength<input type="range" min={0.05} max={1} step={0.05} value={strength} onChange={(e) => b.setStrength(parseFloat(e.target.value))} className="w-24 accent-cyan-400" /></label>
          {tool === 'terrace' && <label className="flex items-center gap-1 text-[11px] text-slate-400">Step<input type="range" min={0.2} max={10} step={0.2} value={terraceStep} onChange={(e) => b.setTerraceStep(parseFloat(e.target.value))} className="w-20 accent-cyan-400" /></label>}
          {tool === 'setLevel' && <label className="flex items-center gap-1 text-[11px] text-slate-400">Y<input type="range" min={-20} max={20} step={0.5} value={targetLevel} onChange={(e) => b.setTargetLevel(parseFloat(e.target.value))} className="w-20 accent-cyan-400" /></label>}
          {tool === 'paint' && (
            <span className="flex items-center gap-1 text-[11px] text-slate-400">Layer
              {Array.from({ length: Math.max(1, layerCount) }).map((_, i) => (
                <button key={i} onClick={() => b.setPaintLayer(i)} className={tbtn(paintLayer === i)}>{i}</button>
              ))}
            </span>
          )}
          <span className="text-[10px] text-slate-500">left-drag the terrain</span>
        </div>
      )}

      {(tool === 'select' || regions.length > 0) && (
        <div className="flex flex-wrap items-center gap-1 border-t border-slate-700/60 pt-1">
          <span className="mr-1 text-[10px] text-slate-400">Selection ({regions.length}):</span>
          <button onClick={() => b.requestApply('raise')} className={tbtn(false)}>Raise</button>
          <button onClick={() => b.requestApply('lower')} className={tbtn(false)}>Lower</button>
          <button onClick={() => b.requestApply('flatten')} className={tbtn(false)}>Flatten</button>
          {layerCount > 0 && <span className="ml-1 text-[10px] text-slate-400">Fill:</span>}
          {layerCount > 0 && Array.from({ length: layerCount }).map((_, i) => (
            <button key={i} onClick={() => b.requestApply('fillLayer', i)} className={tbtn(false)}>{i}</button>
          ))}
          <button onClick={() => b.clearRegions()} className="ml-auto rounded px-2 py-0.5 text-[10px] text-red-300 hover:bg-red-700/30">Clear</button>
        </div>
      )}
    </div>
  );
};
