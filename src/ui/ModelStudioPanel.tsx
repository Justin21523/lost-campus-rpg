import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, useAnimations } from '@react-three/drei';
import { SkeletonUtils } from 'three-stdlib';
import type { Group } from 'three';
import { Plus, RotateCcw, Save, Trash2, X } from 'lucide-react';
import { MODEL_ASSETS, type Vec3 } from '../data/yokaiModelAssets';
import { resolveModelAsset, useModelStudioStore } from '../stores/modelStudioStore';

interface ModelStudioPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const ASSET_IDS = Object.keys(MODEL_ASSETS);
const prettyId = (id: string) => id.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

interface Draft {
  scale: number;
  position: Vec3;
  rotation: Vec3;
  clips: Record<string, number>;
}

function draftFor(assetId: string): Draft {
  const a = resolveModelAsset(assetId)!;
  return { scale: a.scale, position: [...a.position], rotation: [...a.rotation], clips: { ...a.clips } };
}

// 3D preview (lives inside the studio's own Canvas).
const StudioPreview = ({
  assetId, draft, clipIndex, onClipCount,
}: { assetId: string; draft: Draft; clipIndex: number; onClipCount: (n: number) => void }) => {
  const asset = MODEL_ASSETS[assetId];
  const { scene, animations } = useGLTF(asset.path);
  const cloned = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const ref = useRef<Group>(null);
  const { actions, names } = useAnimations(animations, ref);

  useEffect(() => { onClipCount(names.length); }, [names, onClipCount]);
  useEffect(() => {
    const name = names[clipIndex] ?? names[0];
    const action = name ? actions[name] : undefined;
    action?.reset().fadeIn(0.2).play();
    return () => { action?.fadeOut(0.2); };
  }, [actions, names, clipIndex]);

  return (
    <group ref={ref} position={draft.position} rotation={draft.rotation} scale={draft.scale}>
      <primitive object={cloned} />
    </group>
  );
};

const Slider = ({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) => (
  <label className="block">
    <div className="mb-0.5 flex justify-between text-[11px] text-slate-400">
      <span>{label}</span>
      <span className="tabular-nums text-slate-200">{value.toFixed(2)}</span>
    </div>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} className="w-full accent-violet-500" />
  </label>
);

const PI = Math.PI;

export const ModelStudioPanel = ({ isOpen, onClose }: ModelStudioPanelProps) => {
  const setTransform = useModelStudioStore((s) => s.setTransform);
  const setClip = useModelStudioStore((s) => s.setClip);
  const removeClip = useModelStudioStore((s) => s.removeClip);
  const resetOverride = useModelStudioStore((s) => s.resetOverride);

  const [selectedId, setSelectedId] = useState(ASSET_IDS[0]);
  const [draft, setDraft] = useState<Draft>(() => draftFor(ASSET_IDS[0]));
  const [browseClip, setBrowseClip] = useState(0);
  const [clipCount, setClipCount] = useState(0);
  const [newName, setNewName] = useState('');

  // Re-init when switching models (adjust-state-during-render pattern).
  const [prevId, setPrevId] = useState(selectedId);
  if (selectedId !== prevId) {
    setPrevId(selectedId);
    setDraft(draftFor(selectedId));
    setBrowseClip(0);
    setNewName('');
  }

  if (!isOpen) return null;

  const setPos = (i: number, v: number) => setDraft((d) => { const position = [...d.position] as Vec3; position[i] = v; return { ...d, position }; });
  const setRot = (i: number, v: number) => setDraft((d) => { const rotation = [...d.rotation] as Vec3; rotation[i] = v; return { ...d, rotation }; });

  const assignClip = (name: string, index: number) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setDraft((d) => ({ ...d, clips: { ...d.clips, [trimmed]: index } }));
  };
  const removeClipDraft = (name: string) => setDraft((d) => {
    const clips = { ...d.clips }; delete clips[name]; return { ...d, clips };
  });

  const save = () => {
    setTransform(selectedId, { scale: draft.scale, position: draft.position, rotation: draft.rotation });
    // Persist the full clip map (set each; the store merges over base).
    Object.entries(draft.clips).forEach(([name, idx]) => setClip(selectedId, name, idx));
    // Remove base clip names the user deleted from the draft.
    Object.keys(MODEL_ASSETS[selectedId].clips).forEach((name) => {
      if (draft.clips[name] === undefined) removeClip(selectedId, name);
    });
  };
  const reset = () => { resetOverride(selectedId); setDraft(draftFor(selectedId)); setBrowseClip(0); };

  const clipEntries = Object.entries(draft.clips);

  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md">
      <div className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-violet-700/50 bg-slate-950/97 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-violet-900/40 to-slate-900 px-5 py-3">
          <h2 className="text-lg font-bold text-slate-50">Model Studio <span className="text-xs font-normal text-slate-500">(dev — transform + custom animations)</span></h2>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"><X size={20} /></button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[180px_1fr_300px]">
          {/* Left: asset list */}
          <div className="min-h-0 space-y-1 overflow-y-auto border-r border-slate-800 p-2">
            {ASSET_IDS.map((id) => (
              <button
                key={id}
                onClick={() => setSelectedId(id)}
                className={`w-full rounded-lg border px-3 py-2 text-left text-sm ${selectedId === id ? 'border-violet-400/70 bg-violet-500/10 text-violet-100' : 'border-slate-800 bg-slate-900/50 text-slate-300 hover:bg-slate-900'}`}
              >
                {prettyId(id)}
              </button>
            ))}
          </div>

          {/* Center: 3D preview */}
          <div className="relative min-h-0 bg-gradient-to-b from-slate-900 to-slate-950">
            <Canvas shadows camera={{ position: [0, 1.4, 4], fov: 45 }}>
              <ambientLight intensity={0.8} />
              <directionalLight position={[5, 8, 5]} intensity={1.3} castShadow />
              <gridHelper args={[10, 10, '#475569', '#1e293b']} />
              <Suspense fallback={null}>
                <StudioPreview assetId={selectedId} draft={draft} clipIndex={browseClip} onClipCount={setClipCount} />
              </Suspense>
              <OrbitControls makeDefault target={[0, 1, 0]} />
            </Canvas>
            <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded bg-black/60 px-3 py-1 text-[11px] text-slate-300">
              Drag to orbit · scroll to zoom · previewing clip {clipCount > 0 ? `#${browseClip} / ${clipCount}` : '—'}
            </div>
          </div>

          {/* Right: controls */}
          <div className="min-h-0 space-y-4 overflow-y-auto border-l border-slate-800 p-4">
            <div className="text-sm font-bold text-slate-100">{prettyId(selectedId)}</div>

            <section className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Position</div>
              <Slider label="X" value={draft.position[0]} min={-5} max={5} step={0.05} onChange={(v) => setPos(0, v)} />
              <Slider label="Y" value={draft.position[1]} min={-5} max={5} step={0.05} onChange={(v) => setPos(1, v)} />
              <Slider label="Z" value={draft.position[2]} min={-5} max={5} step={0.05} onChange={(v) => setPos(2, v)} />
            </section>

            <section className="space-y-2 border-t border-slate-800 pt-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Rotation (rad)</div>
              <Slider label="X" value={draft.rotation[0]} min={-PI} max={PI} step={0.05} onChange={(v) => setRot(0, v)} />
              <Slider label="Y" value={draft.rotation[1]} min={-PI} max={PI} step={0.05} onChange={(v) => setRot(1, v)} />
              <Slider label="Z" value={draft.rotation[2]} min={-PI} max={PI} step={0.05} onChange={(v) => setRot(2, v)} />
            </section>

            <section className="space-y-2 border-t border-slate-800 pt-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Scale</div>
              <Slider label="Uniform" value={draft.scale} min={0.05} max={5} step={0.05} onChange={(v) => setDraft((d) => ({ ...d, scale: v }))} />
            </section>

            <section className="space-y-2 border-t border-slate-800 pt-3">
              <div className="flex items-center justify-between">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Animation Clip</div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setBrowseClip((i) => (clipCount ? (i - 1 + clipCount) % clipCount : 0))} className="rounded border border-slate-700 bg-slate-800/60 px-2 py-0.5 text-sm text-slate-200 hover:bg-slate-800">◀</button>
                  <span className="w-12 text-center text-sm tabular-nums text-slate-200">#{browseClip}</span>
                  <button onClick={() => setBrowseClip((i) => (clipCount ? (i + 1) % clipCount : 0))} className="rounded border border-slate-700 bg-slate-800/60 px-2 py-0.5 text-sm text-slate-200 hover:bg-slate-800">▶</button>
                </div>
              </div>

              {/* Assignment list */}
              <div className="space-y-1.5">
                {clipEntries.length === 0 && <p className="text-[11px] text-slate-600">No animations assigned.</p>}
                {clipEntries.map(([name, idx]) => (
                  <div key={name} className="flex items-center gap-2 rounded-md border border-slate-800 bg-slate-900/60 px-2 py-1.5">
                    <span className="flex-1 truncate text-sm text-slate-200">{name}</span>
                    <button onClick={() => assignClip(name, (idx - 1 + Math.max(1, clipCount)) % Math.max(1, clipCount))} className="rounded border border-slate-700 px-1.5 text-xs text-slate-300 hover:bg-slate-800">◀</button>
                    <span className="w-8 text-center text-xs tabular-nums text-violet-300">#{idx}</span>
                    <button onClick={() => assignClip(name, (idx + 1) % Math.max(1, clipCount))} className="rounded border border-slate-700 px-1.5 text-xs text-slate-300 hover:bg-slate-800">▶</button>
                    <button onClick={() => assignClip(name, browseClip)} title="Set to currently previewed clip" className="rounded border border-violet-600/50 bg-violet-600/15 px-1.5 text-[10px] text-violet-200 hover:bg-violet-600/25">= #{browseClip}</button>
                    <button onClick={() => removeClipDraft(name)} aria-label="Remove" className="rounded p-1 text-slate-500 hover:text-red-300"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>

              {/* Add new assignment */}
              <div className="flex items-center gap-1.5 pt-1">
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="name (e.g. attack)"
                  className="min-w-0 flex-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200 placeholder:text-slate-500 focus:border-violet-500/60 focus:outline-none"
                />
                <button
                  onClick={() => { assignClip(newName, browseClip); setNewName(''); }}
                  disabled={!newName.trim()}
                  className="flex items-center gap-1 rounded-md border border-violet-600/50 bg-violet-600/20 px-2 py-1 text-xs font-semibold text-violet-100 hover:bg-violet-600/30 disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" /> #{browseClip}
                </button>
              </div>
              <p className="text-[10px] text-slate-600">Browse clips with ◀▶, then assign the current clip to a name (idle / walk / attack / hurt…).</p>
            </section>

            <section className="flex gap-2 border-t border-slate-800 pt-3">
              <button onClick={save} className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-violet-600/50 bg-violet-600/20 px-3 py-2 text-sm font-semibold text-violet-100 hover:bg-violet-600/30">
                <Save className="h-4 w-4" /> Save
              </button>
              <button onClick={reset} className="flex items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800">
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
            </section>
            <p className="text-[10px] text-slate-600">Saved tuning persists to localStorage and applies to in-game models immediately.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
