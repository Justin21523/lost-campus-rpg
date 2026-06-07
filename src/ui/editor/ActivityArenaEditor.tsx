import type { Vec3 } from '../../types/activity';
import type { ArenaPointField, EditorActivity, SelectedArenaPoint } from '../../types/editorActivity';
import { useEditorActivityStore } from '../../stores/editorActivityStore';

const inp = 'rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-100';
const SKIP = new Set(['id', 'arenaConfigId', 'trackId', 'checkpointIds']);
const isVec3 = (o: unknown): o is Vec3 => !!o && typeof o === 'object' && 'x' in (o as object) && 'y' in (o as object) && 'z' in (o as object);

// Generic editor for a config object's primitive + nested-number fields (skips Vec3 arrays —
// those are edited in the world via the gizmo).
const ConfigFields = ({ obj, onChange }: { obj: Record<string, unknown>; onChange: (o: Record<string, unknown>) => void }) => {
  const set = (k: string, val: unknown) => onChange({ ...obj, [k]: val });
  return (
    <div className="grid grid-cols-2 gap-1">
      {Object.entries(obj).map(([k, val]) => {
        if (SKIP.has(k)) return null;
        if (typeof val === 'number') return (
          <label key={k} className="flex items-center gap-1 text-[10px] text-slate-400"><span className="flex-1 truncate">{k}</span><input type="number" step="any" value={val} onChange={(e) => set(k, parseFloat(e.target.value) || 0)} className={`w-16 ${inp}`} /></label>
        );
        if (typeof val === 'boolean') return (
          <label key={k} className="flex items-center gap-1 text-[10px] text-slate-400"><input type="checkbox" checked={val} onChange={(e) => set(k, e.target.checked)} className="accent-violet-500" /><span className="truncate">{k}</span></label>
        );
        if (typeof val === 'string') return (
          <label key={k} className="col-span-2 flex items-center gap-1 text-[10px] text-slate-400"><span className="w-20 shrink-0 truncate">{k}</span><input value={val} onChange={(e) => set(k, e.target.value)} className={`flex-1 ${inp}`} /></label>
        );
        if (Array.isArray(val)) {
          if (val.every((x) => typeof x === 'string')) return (
            <label key={k} className="col-span-2 flex items-center gap-1 text-[10px] text-slate-400"><span className="w-20 shrink-0 truncate">{k}</span><input value={(val as string[]).join(', ')} onChange={(e) => set(k, e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} className={`flex-1 ${inp}`} /></label>
          );
          return <div key={k} className="col-span-2 text-[10px] text-slate-500">{k}: {val.length} point(s) (edit via world gizmo)</div>;
        }
        if (isVec3(val)) return <div key={k} className="col-span-2 text-[10px] text-slate-500">{k}: edit via world gizmo</div>;
        if (val && typeof val === 'object') {
          // spawnArea {center,radius}: radius editable here, center via gizmo
          return (
            <div key={k} className="col-span-2 rounded bg-slate-900/40 p-1">
              <div className="text-[10px] font-semibold text-violet-300">{k}</div>
              <ConfigFields obj={val as Record<string, unknown>} onChange={(o) => set(k, o)} />
            </div>
          );
        }
        return null;
      })}
    </div>
  );
};

export const ActivityArenaEditor = ({ ea, onChange }: { ea: EditorActivity; onChange: (patch: Partial<EditorActivity>) => void }) => {
  const selectedPoint = useEditorActivityStore((s) => s.selectedPoint);
  const selectPoint = useEditorActivityStore((s) => s.selectPoint);
  const addArenaPoint = useEditorActivityStore((s) => s.addArenaPoint);
  const removeArenaPoint = useEditorActivityStore((s) => s.removeArenaPoint);

  const a = ea.arena;
  const setArena = (patch: Partial<typeof a>) => onChange({ arena: { ...a, ...patch } });

  // Point groups available for this activity.
  const groups: { field: ArenaPointField; label: string; count: number; single?: boolean }[] = [
    { field: 'start', label: 'Start', count: a.startPositions.length },
    { field: 'finish', label: 'Finish', count: a.finishLinePosition ? 1 : 0, single: true },
    { field: 'checkpoint', label: 'Checkpoints', count: a.checkpointPositions.length },
    { field: 'itemSpawn', label: 'Item spawns', count: a.itemSpawnPoints.length },
    { field: 'enemySpawn', label: 'Enemy spawns', count: a.enemySpawnPoints.length },
    { field: 'boundsCenter', label: 'Bounds center', count: 1, single: true },
  ];
  if (ea.raceConfig) groups.push({ field: 'raceItemBox', label: 'Race item boxes', count: ea.raceConfig.itemBoxPositions.length });
  if (ea.rushConfig) groups.push({ field: 'rushSpawn', label: 'Rush spawns', count: ea.rushConfig.enemySpawnPoints.length });
  if (ea.defenseConfig) { groups.push({ field: 'defenseCore', label: 'Defense core', count: 1, single: true }); groups.push({ field: 'defenseSpawn', label: 'Defense spawns', count: ea.defenseConfig.spawnPoints.length }); }
  if (ea.collectionConfig) groups.push({ field: 'collectionCenter', label: 'Collection center', count: 1, single: true });
  if (ea.hideSeekConfig) groups.push({ field: 'hideTarget', label: 'Hide targets', count: ea.hideSeekConfig.targets.length });

  const isSel = (field: ArenaPointField, index: number) => selectedPoint?.field === field && selectedPoint?.index === index;
  const sel = (p: SelectedArenaPoint) => selectPoint(p);

  // The active type config (one of them), for the generic field editor.
  const configKey = ea.raceConfig ? 'raceConfig' : ea.rushConfig ? 'rushConfig' : ea.defenseConfig ? 'defenseConfig' : ea.collectionConfig ? 'collectionConfig' : ea.hideSeekConfig ? 'hideSeekConfig' : null;
  const config = configKey ? (ea[configKey] as unknown as Record<string, unknown>) : null;

  return (
    <div className="space-y-3 text-xs">
      <section>
        <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">Arena</div>
        <label className="mb-1 flex items-center gap-1 text-[10px] text-slate-400"><span className="w-14 shrink-0">label</span><input value={a.debugLabel} onChange={(e) => setArena({ debugLabel: e.target.value })} className={`flex-1 ${inp}`} /></label>
        <div className="flex items-center gap-1 text-[10px] text-slate-400">size
          {(['x', 'y', 'z'] as const).map((ax) => <input key={ax} type="number" step="any" value={a.bounds.size[ax]} onChange={(e) => setArena({ bounds: { ...a.bounds, size: { ...a.bounds.size, [ax]: parseFloat(e.target.value) || 0 } } })} className={`w-14 ${inp}`} />)}
        </div>
      </section>

      <section>
        <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">Spatial points (select → drag with world gizmo)</div>
        {groups.map((g) => (
          <div key={g.field} className="mb-1 rounded bg-slate-900/50 p-1.5">
            <div className="flex items-center gap-1">
              <span className="flex-1 text-[11px] text-slate-300">{g.label} · {g.count}</span>
              {!g.single && <button onClick={() => addArenaPoint(g.field)} className="rounded border border-emerald-700/50 bg-emerald-700/20 px-1.5 py-0.5 text-[10px] text-emerald-100 hover:bg-emerald-700/30">+</button>}
            </div>
            <div className="mt-0.5 flex flex-wrap gap-1">
              {Array.from({ length: g.count }).map((_, i) => (
                <span key={i} className="flex items-center gap-0.5">
                  <button onClick={() => sel({ field: g.field, index: i })} className={`rounded px-1.5 py-0.5 text-[10px] ${isSel(g.field, i) ? 'bg-sky-600/40 text-sky-100' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>#{i}</button>
                  {!g.single && <button onClick={() => removeArenaPoint(g.field, i)} className="rounded px-0.5 text-[10px] text-red-300 hover:bg-red-700/30">✕</button>}
                </span>
              ))}
            </div>
          </div>
        ))}
      </section>

      {config && configKey && (
        <section>
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">{configKey} (all fields)</div>
          <ConfigFields obj={config} onChange={(o) => onChange({ [configKey]: o } as Partial<EditorActivity>)} />
        </section>
      )}
    </div>
  );
};
