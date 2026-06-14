import { Suspense, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { ClipboardList, Trash2, Download, AlertTriangle, Swords, Sparkles } from 'lucide-react';
import { PanelShell } from './PanelShell';
import { SpiritGlbModel } from '../game/spirit/SpiritGlbModel';
import { useGeneratedSpiritStore } from '../stores/generatedSpiritStore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

// Phase 57b — review / manage the LLM-designed spirit held in the runtime registry.
// These are all Speculative + needsReview; this panel is where you inspect, delete,
// or export them (e.g. to later promote into curated seed data).
export const GeneratedSpiritReviewPanel = ({ isOpen, onClose }: Props) => {
  const definitions = useGeneratedSpiritStore((s) => s.definitions);
  const codexProfiles = useGeneratedSpiritStore((s) => s.codexProfiles);
  const encounterLevels = useGeneratedSpiritStore((s) => s.encounterLevels);
  const behaviors = useGeneratedSpiritStore((s) => s.behaviors);
  const spawnSpiritMap = useGeneratedSpiritStore((s) => s.spawnSpiritMap);
  const removeSpirit = useGeneratedSpiritStore((s) => s.removeSpirit);
  const reset = useGeneratedSpiritStore((s) => s.reset);

  const list = useMemo(() => Object.values(definitions), [definitions]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = selectedId ? definitions[selectedId] : list[0];
  const activeId = selected?.id ?? null;

  const spawnCountFor = (defId: string) =>
    Object.values(spawnSpiritMap).filter((v) => v === defId).length;

  const exportJson = (data: unknown, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  const codex = selected ? codexProfiles[selected.codexProfileId] : undefined;
  const model = selected?.modelProfileId
    ? useGeneratedSpiritStore.getState().modelProfiles[selected.modelProfileId]
    : undefined;

  return (
    <PanelShell
      isOpen={isOpen}
      onClose={onClose}
      title="Generated Spirit Review"
      subtitle={`${list.length} LLM-designed spirit in the runtime registry — all Speculative, review before promoting`}
      accent="rose"
      size="xl"
      icon={<ClipboardList className="h-5 w-5 text-rose-300" />}
      bodyClassName="p-0"
      headerRight={
        list.length > 0 ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportJson(definitions, 'generated-spirit.json')}
              className="flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800/80 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" /> Export all
            </button>
            <button
              onClick={() => { if (confirm(`Delete all ${list.length} generated spirit? This cannot be undone.`)) { reset(); setSelectedId(null); } }}
              className="flex items-center gap-1.5 rounded-lg border border-red-700/50 bg-red-950/30 px-2.5 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-900/40"
            >
              <Trash2 className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        ) : undefined
      }
    >
      {list.length === 0 ? (
        <div className="flex h-72 flex-col items-center justify-center gap-2 text-center text-slate-400">
          <Sparkles className="h-8 w-8 text-slate-600" />
          <p className="text-sm font-medium">No generated spirit yet.</p>
          <p className="text-xs text-slate-500">Use the Spirit Designer or “Populate spirit” on a world pack to create some.</p>
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-[260px_1fr_300px]">
          {/* Left: list */}
          <div className="overflow-y-auto border-r border-slate-800">
            {list.map((def) => {
              const lvl = encounterLevels[def.id];
              const behavior = behaviors[def.id];
              const spawns = spawnCountFor(def.id);
              return (
                <button
                  key={def.id}
                  onClick={() => setSelectedId(def.id)}
                  className={`flex w-full items-center gap-2 border-b border-slate-800/60 px-3 py-2.5 text-left transition-colors ${
                    activeId === def.id ? 'bg-rose-500/15' : 'hover:bg-slate-800/50'
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-slate-100">{def.commonEnglishName}</span>
                    <span className="block truncate text-[11px] text-slate-400">
                      {def.tribeByGame.mainline} · {def.rarityTier} · Lv {lvl ?? '?'}
                    </span>
                  </span>
                  {behavior === 'hostile' ? (
                    <Swords className="h-3.5 w-3.5 shrink-0 text-red-400" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  )}
                  {spawns > 0 && (
                    <span className="shrink-0 rounded bg-slate-700 px-1.5 py-0.5 text-[10px] font-bold text-slate-200">{spawns}×</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Center: GLB preview */}
          <div className="relative min-h-0 bg-gradient-to-b from-slate-900 to-slate-950">
            {model?.modelAssetId ? (
              <Canvas shadows dpr={[1, 1.5]} gl={{ powerPreference: 'low-power', failIfMajorPerformanceCaveat: false }} camera={{ position: [0, 1.4, 4], fov: 45 }}>
                <ambientLight intensity={0.8} />
                <directionalLight position={[5, 8, 5]} intensity={1.3} castShadow />
                <gridHelper args={[10, 10, '#475569', '#1e293b']} />
                <Suspense fallback={null}>
                  <group position={[0, -1, 0]}>
                    <SpiritGlbModel key={model.modelAssetId} assetId={model.modelAssetId} motion="idle" />
                  </group>
                </Suspense>
                <OrbitControls makeDefault target={[0, 1, 0]} />
              </Canvas>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">No model asset.</div>
            )}
          </div>

          {/* Right: detail */}
          <div className="space-y-3 overflow-y-auto border-l border-slate-800 p-4">
            {selected && (
              <>
                <div>
                  <div className="text-lg font-bold text-slate-50">{selected.commonEnglishName}</div>
                  <div className="text-[11px] text-slate-400">
                    {selected.tribeByGame.mainline} · {selected.rankByGame.mainline} · {selected.rarityTier} · Lv {encounterLevels[selected.id] ?? '?'} ·{' '}
                    <span className={behaviors[selected.id] === 'hostile' ? 'text-red-300' : 'text-emerald-300'}>
                      {behaviors[selected.id] ?? 'friendly'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-amber-700/40 bg-amber-950/20 px-2.5 py-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span className="text-[11px] text-amber-200">Speculative · needs review before promoting to seed data.</span>
                </div>

                <div className="space-y-1 text-[11px] text-slate-300">
                  <div><span className="text-slate-500">Roles: </span>{selected.roles.join(', ') || '—'}</div>
                  <div><span className="text-slate-500">Skills: </span>{selected.skillIds.join(', ') || '—'}</div>
                  <div><span className="text-slate-500">Passives: </span>{selected.passiveAbilityIds.join(', ') || '—'}</div>
                  <div><span className="text-slate-500">Model: </span>{model?.modelAssetId ?? '—'}</div>
                  <div><span className="text-slate-500">In-world spawns: </span>{spawnCountFor(selected.id)}</div>
                </div>

                {codex && (
                  <p className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-[11px] leading-relaxed text-slate-300">
                    {codex.shortDescription}
                    <span className="mt-1 block text-slate-500">{codex.discoveryHint}</span>
                  </p>
                )}

                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => exportJson(selected, `${selected.id}.json`)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                  >
                    <Download className="h-3.5 w-3.5" /> Export
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete "${selected.commonEnglishName}"? Any in-world spawns lose their mapping.`)) {
                        removeSpirit(selected.id);
                        setSelectedId(null);
                      }
                    }}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-700/50 bg-red-950/30 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-900/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </PanelShell>
  );
};
