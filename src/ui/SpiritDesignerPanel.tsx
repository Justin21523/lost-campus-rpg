import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { PawPrint, Loader2, Sparkles, Check, XCircle } from 'lucide-react';
import { PanelShell } from './PanelShell';
import { SpiritGlbModel } from '../game/spirit/SpiritGlbModel';
import { requestSpiritDesign, registerDesign } from '../game/generation/spiritDesigner';
import { useGeneratedSpiritStore } from '../stores/generatedSpiritStore';
import type { GeneratedSpiritDesign } from '../types/generatedSpirit';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const BIOMES = ['campus', 'forest', 'mountain', 'coast', 'port', 'city', 'shrine', 'underground', 'sky'];
const TRIBES = ['', 'Brave', 'Tough', 'Mysterious', 'Charming', 'Heartful', 'Shady', 'Eerie', 'Slippery', 'Enma'];

function StatBars({ design }: { design: GeneratedSpiritDesign }) {
  const s = design.baseStats;
  const rows: [string, number, number][] = [
    ['HP', s.hp, 300], ['ATK', s.attack, 60], ['DEF', s.defense, 40],
    ['SPR', s.spirit, 40], ['SPD', s.speed, 40], ['LCK', s.luck, 30],
  ];
  return (
    <div className="space-y-1">
      {rows.map(([label, val, max]) => (
        <div key={label} className="flex items-center gap-2 text-[11px]">
          <span className="w-8 text-slate-400">{label}</span>
          <div className="h-2 flex-1 overflow-hidden rounded bg-slate-800">
            <div className="h-full bg-pink-500" style={{ width: `${Math.min(100, (val / max) * 100)}%` }} />
          </div>
          <span className="w-8 text-right tabular-nums text-slate-200">{val}</span>
        </div>
      ))}
    </div>
  );
}

export const SpiritDesignerPanel = ({ isOpen, onClose }: Props) => {
  const [nameHint, setNameHint] = useState('');
  const [biome, setBiome] = useState('forest');
  const [level, setLevel] = useState(5);
  const [tribeHint, setTribeHint] = useState('');
  const [designPrompt, setDesignPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [design, setDesign] = useState<GeneratedSpiritDesign | null>(null);
  const registered = useGeneratedSpiritStore((s) => (design ? !!s.definitions[design.id] : false));

  if (!isOpen) return null;

  const handleDesign = async () => {
    setBusy(true);
    setError(null);
    setDesign(null);
    try {
      const { design: d, error: err } = await requestSpiritDesign({
        nameHint: nameHint.trim() || 'an original campus spirit',
        biome,
        recommendedLevel: level,
        tribeHint: tribeHint || undefined,
        designPrompt: designPrompt.trim() || undefined,
      });
      if (!d) { setError(err ?? 'No spirit returned.'); return; }
      setDesign(d);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <PanelShell
      isOpen={isOpen}
      onClose={onClose}
      title="Spirit Designer"
      subtitle="Design a playable spirit — stats, skills, model, codex (registered at runtime)"
      accent="rose"
      size="xl"
      icon={<PawPrint className="h-5 w-5 text-pink-300" />}
      bodyClassName="p-0"
    >
      <div className="grid min-h-0 flex-1 grid-cols-[260px_1fr_280px]">
        {/* Left: form */}
        <div className="space-y-3 overflow-y-auto border-r border-slate-800 p-4">
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">Name hint</label>
            <input value={nameHint} onChange={(e) => setNameHint(e.target.value)} placeholder="e.g. Mistfox"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-pink-500 focus:outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">Biome</label>
            <select value={biome} onChange={(e) => setBiome(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-pink-500 focus:outline-none">
              {BIOMES.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">Level (1–50)</label>
            <input type="number" min={1} max={50} value={level} onChange={(e) => setLevel(Math.max(1, Math.min(50, Number(e.target.value))))}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-pink-500 focus:outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">Tribe hint (optional)</label>
            <select value={tribeHint} onChange={(e) => setTribeHint(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-pink-500 focus:outline-none">
              {TRIBES.map((t) => <option key={t} value={t}>{t || 'any'}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">Design notes (optional)</label>
            <textarea value={designPrompt} onChange={(e) => setDesignPrompt(e.target.value)} rows={3}
              className="w-full resize-none rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:border-pink-500 focus:outline-none" />
          </div>
          <button onClick={handleDesign} disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-pink-700 px-3 py-2 text-xs font-semibold text-white hover:bg-pink-600 disabled:opacity-50">
            {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Designing…</> : <><Sparkles className="h-4 w-4" /> Design Spirit</>}
          </button>
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-800/30 bg-red-950/20 px-2 py-1.5">
              <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
              <p className="text-[11px] text-red-300">{error}</p>
            </div>
          )}
        </div>

        {/* Center: 3D preview */}
        <div className="relative min-h-0 bg-gradient-to-b from-slate-900 to-slate-950">
          {design ? (
            <Canvas shadows dpr={[1, 1.5]} gl={{ powerPreference: 'low-power', failIfMajorPerformanceCaveat: false }} camera={{ position: [0, 1.4, 4], fov: 45 }}>
              <ambientLight intensity={0.8} />
              <directionalLight position={[5, 8, 5]} intensity={1.3} castShadow />
              <gridHelper args={[10, 10, '#475569', '#1e293b']} />
              <Suspense fallback={null}>
                <group position={[0, -1, 0]}>
                  <SpiritGlbModel key={design.modelAssetId} assetId={design.modelAssetId} motion="idle" />
                </group>
              </Suspense>
              <OrbitControls makeDefault target={[0, 1, 0]} />
            </Canvas>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-600">
              Design a spirit to preview its model.
            </div>
          )}
        </div>

        {/* Right: design details */}
        <div className="space-y-3 overflow-y-auto border-l border-slate-800 p-4">
          {design ? (
            <>
              <div>
                <div className="text-lg font-bold text-slate-50">{design.name}</div>
                <div className="text-[11px] text-slate-400">
                  {design.tribe} · {design.rank} · {design.rarityTier} · Lv {design.recommendedLevel} ·{' '}
                  <span className={design.behavior === 'hostile' ? 'text-red-300' : 'text-emerald-300'}>{design.behavior}</span>
                </div>
              </div>
              <StatBars design={design} />
              <div className="text-[11px] text-slate-300">
                <div><span className="text-slate-500">Roles: </span>{design.roles.join(', ')}</div>
                <div><span className="text-slate-500">Skills: </span>{design.skillIds.join(', ')}</div>
                <div><span className="text-slate-500">Passives: </span>{design.passiveAbilityIds.join(', ') || '—'}</div>
                <div><span className="text-slate-500">Model: </span>{design.modelAssetId}</div>
              </div>
              <p className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-[11px] leading-relaxed text-slate-300">
                {design.codex.shortDescription}
                <span className="mt-1 block text-slate-500">{design.codex.discoveryHint}</span>
              </p>
              <button onClick={() => design && registerDesign(design)} disabled={registered}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-600/50 bg-emerald-600/20 px-3 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-600/30 disabled:opacity-50">
                <Check className="h-4 w-4" /> {registered ? 'Registered ✓ (battle-ready)' : 'Approve & Register'}
              </button>
              <p className="text-[10px] text-slate-600">Registering adds it to the runtime spirit registry — fightable, recruitable, codex-complete, and persisted across reloads.</p>
            </>
          ) : (
            <p className="text-sm text-slate-600">No design yet.</p>
          )}
        </div>
      </div>
    </PanelShell>
  );
};
