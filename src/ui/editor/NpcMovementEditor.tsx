import type { EditorNpc, NpcMovement, NpcPath, PathPoint, PathMode } from '../../types/editorNPC';
import { NPC_MOVEMENT, PATH_MODES } from '../../types/editorNPC';
import type { TimeOfDay } from '../../types/randomEvent';
import type { Vec3 } from '../../game/edit/sceneEditMerge';
import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { editorSpawn } from '../../stores/sceneEditStore';
import { Field, inp, lbl } from './triggerEditorShared';

// Phase 6b (POLI port) — NPC movement authoring (patrol / schedule / wander / paths / guard). Numeric Vec3
// rows with a "📍 here" button (camera-focus position); path waypoints are also draggable in 3D via
// NpcPathGizmoLayer. Keeps NPCInspector lean.

const SCHEDULE_PHASES: TimeOfDay[] = ['dawn', 'day', 'evening', 'night'];
const here = (): Vec3 => [Math.round(editorSpawn.x * 10) / 10, Math.round(editorSpawn.y * 10) / 10, Math.round(editorSpawn.z * 10) / 10];

const MiniVec3 = ({ value, onChange }: { value: Vec3; onChange: (v: Vec3) => void }) => (
  <div className="flex gap-1">
    {([0, 1, 2] as const).map((i) => (
      <input key={i} type="number" step={0.5} value={value[i]} onChange={(e) => { const v = [...value] as Vec3; v[i] = parseFloat(e.target.value) || 0; onChange(v); }} className={`w-16 ${inp}`} />
    ))}
  </div>
);

export const NpcMovementEditor = ({ npc }: { npc: EditorNpc }) => {
  const update = useEditorNpcStore((s) => s.updateNpc);
  const set = (patch: Partial<EditorNpc>) => update(npc.id, patch);
  const movement: NpcMovement = npc.movement ?? 'static';

  // ── patrol waypoints ──
  const wps = npc.patrolWaypoints ?? [];
  const setWps = (next: Vec3[]) => set({ patrolWaypoints: next });

  // ── paths ──
  const paths = npc.paths ?? [];
  const setPaths = (next: NpcPath[]) => set({ paths: next });
  const addPath = () => setPaths([...paths, { id: `path_${Date.now().toString(36)}`, name: `Path ${paths.length + 1}`, weight: 1, mode: 'loop', points: [{ pos: here() }] }]);
  const patchPath = (i: number, p: Partial<NpcPath>) => setPaths(paths.map((pp, k) => (k === i ? { ...pp, ...p } : pp)));
  const patchPoint = (pi: number, ki: number, p: Partial<PathPoint>) => patchPath(pi, { points: paths[pi].points.map((q, k) => (k === ki ? { ...q, ...p } : q)) });

  return (
    <div className="space-y-2">
      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Movement</div>
      <div className="grid grid-cols-3 gap-2">
        <Field label="mode">
          <select value={movement} onChange={(e) => set({ movement: e.target.value as NpcMovement })} className={inp}>
            {NPC_MOVEMENT.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </Field>
        <Field label="moveSpeed (u/s)"><input type="number" step={0.1} min={0} value={npc.moveSpeed ?? 1.6} onChange={(e) => set({ moveSpeed: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
        {movement === 'wander' && <Field label="wanderRadius"><input type="number" step={1} min={1} value={npc.wanderRadius ?? 12} onChange={(e) => set({ wanderRadius: parseFloat(e.target.value) || 1 })} className={inp} /></Field>}
        {movement === 'guard' && <Field label="guardLeash"><input type="number" step={1} min={1} value={npc.guardLeash ?? 10} onChange={(e) => set({ guardLeash: parseFloat(e.target.value) || 1 })} className={inp} /></Field>}
      </div>

      {movement === 'patrol' && (
        <div className="space-y-1 rounded border border-slate-700/60 bg-slate-900/40 p-2">
          <div className="flex items-center gap-2">
            <span className={lbl}>patrol waypoints · {wps.length}</span>
            <button onClick={() => setWps([...wps, here()])} className="rounded px-1 text-[10px] text-emerald-300 hover:bg-emerald-700/20">+ 📍 here</button>
          </div>
          {wps.map((w, i) => (
            <div key={i} className="flex items-center gap-1">
              <span className="w-5 font-mono text-[10px] text-slate-500">#{i + 1}</span>
              <MiniVec3 value={w} onChange={(v) => setWps(wps.map((x, k) => (k === i ? v : x)))} />
              <button onClick={() => setWps(wps.map((x, k) => (k === i ? here() : x)))} title="set to camera focus" className="rounded px-1 text-[10px] text-slate-400 hover:bg-slate-800">📍</button>
              <button onClick={() => setWps(wps.filter((_, k) => k !== i))} className="rounded px-1 text-[10px] text-red-300 hover:bg-red-700/30">✕</button>
            </div>
          ))}
          {wps.length < 2 && <p className="text-[10px] text-amber-300/80">Add at least 2 waypoints to patrol.</p>}
        </div>
      )}

      {movement === 'schedule' && (
        <div className="space-y-1 rounded border border-slate-700/60 bg-slate-900/40 p-2">
          <span className={lbl}>schedule positions (per time-of-day; blank = home)</span>
          {SCHEDULE_PHASES.map((ph) => {
            const v = npc.schedulePositions?.[ph];
            return (
              <div key={ph} className="flex items-center gap-1">
                <span className="w-14 text-[10px] text-slate-400">{ph}</span>
                <MiniVec3 value={v ?? npc.position} onChange={(nv) => set({ schedulePositions: { ...npc.schedulePositions, [ph]: nv } })} />
                <button onClick={() => set({ schedulePositions: { ...npc.schedulePositions, [ph]: here() } })} title="set to camera focus" className="rounded px-1 text-[10px] text-slate-400 hover:bg-slate-800">📍</button>
                {v && <button onClick={() => { const next = { ...npc.schedulePositions }; delete next[ph]; set({ schedulePositions: next }); }} className="rounded px-1 text-[10px] text-red-300 hover:bg-red-700/30">clear</button>}
              </div>
            );
          })}
        </div>
      )}

      {movement === 'paths' && (
        <div className="space-y-2 rounded border border-slate-700/60 bg-slate-900/40 p-2">
          <div className="flex items-center gap-2">
            <span className={lbl}>paths · {paths.length} (a random one by weight each trip)</span>
            <button onClick={addPath} className="rounded px-1 text-[10px] text-emerald-300 hover:bg-emerald-700/20">+ path</button>
          </div>
          {paths.map((path, pi) => (
            <div key={path.id} className="space-y-1 rounded border border-slate-700/50 bg-slate-900/50 p-1.5">
              <div className="flex items-center gap-1">
                <input value={path.name} onChange={(e) => patchPath(pi, { name: e.target.value })} className={`flex-1 ${inp}`} />
                <select value={path.mode} onChange={(e) => patchPath(pi, { mode: e.target.value as PathMode })} className={inp}>
                  {PATH_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
                <input type="number" step={0.5} min={0} title="weight" value={path.weight} onChange={(e) => patchPath(pi, { weight: parseFloat(e.target.value) || 0 })} className={`w-14 ${inp}`} />
                <button onClick={() => setPaths(paths.filter((_, k) => k !== pi))} className="rounded px-1 text-[10px] text-red-300 hover:bg-red-700/30">🗑</button>
              </div>
              {path.points.map((pt, ki) => (
                <div key={ki} className="flex items-center gap-1 pl-2">
                  <span className="w-5 font-mono text-[10px] text-slate-500">#{ki + 1}</span>
                  <MiniVec3 value={pt.pos} onChange={(v) => patchPoint(pi, ki, { pos: v })} />
                  <input type="number" step={0.2} placeholder="spd" title="segment speed" value={pt.speed ?? ''} onChange={(e) => patchPoint(pi, ki, { speed: e.target.value ? parseFloat(e.target.value) : undefined })} className={`w-12 ${inp}`} />
                  <input type="number" step={0.5} placeholder="wait" title="wait (s)" value={pt.wait ?? ''} onChange={(e) => patchPoint(pi, ki, { wait: e.target.value ? parseFloat(e.target.value) : undefined })} className={`w-12 ${inp}`} />
                  <button onClick={() => patchPath(pi, { points: path.points.filter((_, k) => k !== ki) })} className="rounded px-1 text-[10px] text-red-300 hover:bg-red-700/30">✕</button>
                </div>
              ))}
              <button onClick={() => patchPath(pi, { points: [...path.points, { pos: here() }] })} className="ml-2 rounded px-1 text-[10px] text-emerald-300 hover:bg-emerald-700/20">+ 📍 point</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
