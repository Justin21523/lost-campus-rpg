import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, useAnimations } from '@react-three/drei';
import { SkeletonUtils } from 'three-stdlib';
import type { Group } from 'three';
import { RotateCcw, Save, X } from 'lucide-react';
import { MODEL_ASSETS } from '../data/yokaiModelAssets';
import { resolveModelAsset, useModelStudioStore, type ModelAssetOverride } from '../stores/modelStudioStore';

interface ModelStudioPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const ASSET_IDS = Object.keys(MODEL_ASSETS);
const prettyId = (id: string) => id.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

interface Draft {
  scale: number;
  yOffset: number;
  rotationY: number;
  idleClip: number;
  walkClip: number;
}

function draftFor(assetId: string): Draft {
  const a = resolveModelAsset(assetId)!;
  return { scale: a.scale, yOffset: a.yOffset, rotationY: a.rotationY ?? 0, idleClip: a.idleClip, walkClip: a.walkClip };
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
    <group ref={ref} position={[0, draft.yOffset, 0]} rotation={[0, draft.rotationY, 0]} scale={draft.scale}>
      <primitive object={cloned} />
    </group>
  );
};

const Slider = ({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) => (
  <label className="block">
    <div className="mb-1 flex justify-between text-[11px] text-slate-400">
      <span>{label}</span>
      <span className="tabular-nums text-slate-200">{value.toFixed(2)}</span>
    </div>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} className="w-full accent-violet-500" />
  </label>
);

export const ModelStudioPanel = ({ isOpen, onClose }: ModelStudioPanelProps) => {
  const setOverride = useModelStudioStore((s) => s.setOverride);
  const resetOverride = useModelStudioStore((s) => s.resetOverride);

  const [selectedId, setSelectedId] = useState(ASSET_IDS[0]);
  const [draft, setDraft] = useState<Draft>(() => draftFor(ASSET_IDS[0]));
  const [clipIndex, setClipIndex] = useState(0);
  const [clipCount, setClipCount] = useState(0);

  // Re-init the draft when switching models (adjust-state-during-render pattern).
  const [prevId, setPrevId] = useState(selectedId);
  if (selectedId !== prevId) {
    setPrevId(selectedId);
    const d = draftFor(selectedId);
    setDraft(d);
    setClipIndex(d.idleClip);
  }

  if (!isOpen) return null;

  const patch = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }));
  const save = () => {
    const o: ModelAssetOverride = { scale: draft.scale, yOffset: draft.yOffset, rotationY: draft.rotationY, idleClip: draft.idleClip, walkClip: draft.walkClip };
    setOverride(selectedId, o);
  };
  const reset = () => { resetOverride(selectedId); setDraft(draftFor(selectedId)); };

  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md">
      <div className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-violet-700/50 bg-slate-950/97 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-violet-900/40 to-slate-900 px-5 py-3">
          <h2 className="text-lg font-bold text-slate-50">Model Studio <span className="text-xs font-normal text-slate-500">(dev — preview / animate / tune / save)</span></h2>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"><X size={20} /></button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[200px_1fr_280px]">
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
                <StudioPreview assetId={selectedId} draft={draft} clipIndex={clipIndex} onClipCount={setClipCount} />
              </Suspense>
              <OrbitControls makeDefault target={[0, 1, 0]} />
            </Canvas>
            <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded bg-black/60 px-3 py-1 text-[11px] text-slate-300">
              Drag to orbit · scroll to zoom · clip {clipCount > 0 ? `${clipIndex + 1}/${clipCount}` : '—'}
            </div>
          </div>

          {/* Right: controls */}
          <div className="min-h-0 space-y-4 overflow-y-auto border-l border-slate-800 p-4">
            <div className="text-sm font-bold text-slate-100">{prettyId(selectedId)}</div>

            <section className="space-y-3">
              <Slider label="Scale" value={draft.scale} min={0.05} max={5} step={0.05} onChange={(v) => patch({ scale: v })} />
              <Slider label="Y Offset" value={draft.yOffset} min={-3} max={3} step={0.05} onChange={(v) => patch({ yOffset: v })} />
              <Slider label="Rotation Y" value={draft.rotationY} min={-Math.PI} max={Math.PI} step={0.05} onChange={(v) => patch({ rotationY: v })} />
            </section>

            <section className="space-y-2 border-t border-slate-800 pt-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Animation Clip</div>
              <div className="flex items-center gap-2">
                <button onClick={() => setClipIndex((i) => (clipCount ? (i - 1 + clipCount) % clipCount : 0))} className="rounded border border-slate-700 bg-slate-800/60 px-3 py-1 text-sm text-slate-200 hover:bg-slate-800">◀</button>
                <span className="flex-1 text-center text-sm tabular-nums text-slate-200">{clipCount > 0 ? `#${clipIndex}` : '—'}</span>
                <button onClick={() => setClipIndex((i) => (clipCount ? (i + 1) % clipCount : 0))} className="rounded border border-slate-700 bg-slate-800/60 px-3 py-1 text-sm text-slate-200 hover:bg-slate-800">▶</button>
              </div>
              <div className="flex gap-2">
                <button onClick={() => patch({ idleClip: clipIndex })} className={`flex-1 rounded-md border px-2 py-1.5 text-xs ${draft.idleClip === clipIndex ? 'border-emerald-500/60 bg-emerald-600/15 text-emerald-200' : 'border-slate-700 bg-slate-800/60 text-slate-200 hover:bg-slate-800'}`}>Set Idle {draft.idleClip === clipIndex ? '✓' : ''}</button>
                <button onClick={() => patch({ walkClip: clipIndex })} className={`flex-1 rounded-md border px-2 py-1.5 text-xs ${draft.walkClip === clipIndex ? 'border-sky-500/60 bg-sky-600/15 text-sky-200' : 'border-slate-700 bg-slate-800/60 text-slate-200 hover:bg-slate-800'}`}>Set Walk {draft.walkClip === clipIndex ? '✓' : ''}</button>
              </div>
              <p className="text-[10px] text-slate-500">Idle = #{draft.idleClip} · Walk = #{draft.walkClip}</p>
            </section>

            <section className="flex gap-2 border-t border-slate-800 pt-3">
              <button onClick={save} className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-violet-600/50 bg-violet-600/20 px-3 py-2 text-sm font-semibold text-violet-100 hover:bg-violet-600/30">
                <Save className="h-4 w-4" /> Save
              </button>
              <button onClick={reset} className="flex items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800">
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
            </section>
            <p className="text-[10px] text-slate-600">Saved tuning persists to localStorage and is applied to in-game models immediately.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
