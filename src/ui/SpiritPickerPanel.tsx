import { Suspense, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stage } from '@react-three/drei';
import { SPIRIT_DEFINITIONS } from '../data/spiritDefinitions';
import { getSpiritModelProfile } from '../data/spiritModelProfiles';
import { MODEL_ASSETS } from '../data/spiritModelAssets';
import { SpiritGlbModel } from '../game/spirit/SpiritGlbModel';
import { SpiritStubSwatch } from './SpiritStubSwatch';
import { usePlayerSpiritStore } from '../stores/playerSpiritStore';

// Phase 106 — pick any spirit to play as. Lists every spirit with a cheap 2D swatch; the SELECTED one
// is shown in a single shared 3D preview Canvas (one context, not one per row). "Play as this"
// swaps the player's avatar model live.

interface Pickable { id: string; name: string; modelAssetId: string }

export const SpiritPickerPanel = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const currentSpiritId = usePlayerSpiritStore((s) => s.spiritId);
  const setPlayerSpirit = usePlayerSpiritStore((s) => s.setPlayerSpirit);
  const resetPlayerSpirit = usePlayerSpiritStore((s) => s.resetPlayerSpirit);

  const list = useMemo<Pickable[]>(() => (
    SPIRIT_DEFINITIONS
      .map((d) => ({ id: d.id, name: d.commonEnglishName || d.romajiName || d.id, modelAssetId: getSpiritModelProfile(d.modelProfileId)?.modelAssetId ?? '' }))
      .filter((y) => y.modelAssetId && MODEL_ASSETS[y.modelAssetId])
      .sort((a, b) => a.name.localeCompare(b.name))
  ), []);

  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(() => currentSpiritId ?? list[0]?.id ?? '');
  const selected = list.find((y) => y.id === selectedId) ?? list[0];
  const shown = query ? list.filter((y) => y.name.toLowerCase().includes(query.toLowerCase()) || y.id.includes(query)) : list;

  if (!isOpen) return null;

  return (
    <div className="pointer-events-auto absolute right-3 top-16 z-[80] flex max-h-[82vh] w-80 flex-col overflow-hidden rounded-2xl border border-fuchsia-700/50 bg-slate-950/97 text-slate-200 shadow-2xl">
      <div className="flex items-center gap-2 border-b border-slate-800 px-3 py-2">
        <span className="flex-1 text-sm font-bold text-fuchsia-100">👾 Play as Spirit</span>
        <button onClick={onClose} aria-label="Close" className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white">✕</button>
      </div>

      {/* Single shared 3D preview of the selected spirit */}
      <div className="relative h-48 shrink-0 border-b border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950">
        {selected && (
          <Canvas shadows dpr={[1, 1.5]} gl={{ powerPreference: 'low-power', failIfMajorPerformanceCaveat: false }} camera={{ position: [0, 1.2, 3.6], fov: 45 }}>
            <Suspense fallback={null}>
              <Stage intensity={0.5} environment={null} adjustCamera={false} shadows="contact">
                <group position={[0, -0.9, 0]}>
                  <SpiritGlbModel key={selected.modelAssetId} assetId={selected.modelAssetId} motion="idle" />
                </group>
              </Stage>
            </Suspense>
            <OrbitControls makeDefault enablePan={false} autoRotate autoRotateSpeed={1.6} target={[0, 0.6, 0]} minDistance={2} maxDistance={7} />
          </Canvas>
        )}
        <div className="pointer-events-none absolute bottom-1 left-0 right-0 text-center text-xs font-semibold text-fuchsia-100 drop-shadow">{selected?.name}</div>
      </div>

      <div className="flex items-center gap-2 px-3 py-2">
        <button
          onClick={() => selected && setPlayerSpirit(selected.id, selected.modelAssetId)}
          disabled={!selected || selected.id === currentSpiritId}
          className={`flex-1 rounded-md border px-3 py-1.5 text-sm font-bold ${selected && selected.id !== currentSpiritId ? 'border-fuchsia-500 bg-fuchsia-600/35 text-fuchsia-50 hover:bg-fuchsia-600/50' : 'cursor-not-allowed border-slate-700 bg-slate-800/40 text-slate-500'}`}
        >{selected && selected.id === currentSpiritId ? '✓ Currently playing' : `▶ Play as ${selected?.name ?? 'this'}`}</button>
        <button onClick={resetPlayerSpirit} title="Back to default avatar" className="rounded-md border border-slate-600 bg-slate-800/70 px-3 py-1.5 text-sm font-semibold text-slate-100 hover:bg-slate-700">↺ Default</button>
      </div>

      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search spirit…" className="mx-3 mb-1 rounded bg-slate-800 px-2 py-1 text-xs text-slate-100" />

      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {shown.map((y) => (
          <button
            key={y.id}
            onClick={() => setSelectedId(y.id)}
            className={`flex w-full items-center gap-2 rounded px-2 py-1 text-left text-xs hover:bg-slate-800/60 ${y.id === selectedId ? 'bg-fuchsia-700/25 ring-1 ring-fuchsia-500/50' : ''}`}
          >
            <SpiritStubSwatch spiritId={y.id} size={28} showStatus={false} />
            <span className="flex-1 truncate text-slate-100">{y.name}</span>
            {y.id === currentSpiritId && <span className="text-[10px] font-bold text-fuchsia-300">playing</span>}
          </button>
        ))}
        {shown.length === 0 && <p className="px-2 py-3 text-center text-xs text-slate-500">No matching spirit.</p>}
      </div>
    </div>
  );
};
