import { useCallback, useEffect, useMemo, useState } from 'react';
import { useUiStore } from '../../stores/uiStore';
import { useSaveStore } from '../../stores/saveStore';
import { currentFolderName, supportsDataFolder } from '../../game/editor/dataFolder';
import { EDITOR_CONTENT_DOMAINS } from '../../game/editor/editorContentRegistry';
import { checkLLMHealth } from '../../services/llmService';
import { YOKAI_DEFINITIONS } from '../../data/yokaiDefinitions';
import { SEED_AREAS } from '../../data/areas';
import { usePlayerStore } from '../../stores/playerStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useCodexStore } from '../../stores/codexStore';
import { useQuestStore } from '../../stores/questStore';
import { useBattleStore } from '../../stores/battleStore';
import { useActivityStore } from '../../stores/activityStore';
import { useRandomEventStore } from '../../stores/randomEventStore';
import { useGeneratedContentStore } from '../../stores/generatedContentStore';
import { useGeneratedYokaiStore } from '../../stores/generatedYokaiStore';
import { useEditorEnvironmentStore } from '../../stores/editorEnvironmentStore';
import { resolveAreaEnvironment } from '../../game/environment/resolveAreaEnvironment';
import { TEXTURE_SETS } from '../../game/world/textureLibrary';
import { MATERIAL_SETS } from '../../game/world/gltfMaterial';

// Phase 97 — System Health Panel (Shift+F9, dev-only). A READ-ONLY integration dashboard that, on open,
// inspects every major game system through its store/data entry point and reports a status row:
// ok / warning / error / notConnected, plus the detected entry point, last error, and notes. Nothing
// here mutates game state except the explicit "safe quick-test" buttons (ping LLM, refresh slots,
// validate editor content). It is the headline deliverable of the Phase 97 integration audit.

type HealthStatus = 'ok' | 'warning' | 'error' | 'notConnected';

interface SystemRow {
  system: string;
  status: HealthStatus;
  entryPoint: string;     // where the system is wired (store / panel / hotkey)
  detail: string;         // human summary of the current live state
  lastError: string;      // most recent error, or '—'
}

const BADGE: Record<HealthStatus, { label: string; cls: string }> = {
  ok: { label: 'OK', cls: 'bg-emerald-600/30 text-emerald-200 border-emerald-600/50' },
  warning: { label: 'WARN', cls: 'bg-amber-600/30 text-amber-200 border-amber-600/50' },
  error: { label: 'ERROR', cls: 'bg-red-600/30 text-red-200 border-red-600/50' },
  notConnected: { label: 'N/C', cls: 'bg-slate-700/50 text-slate-300 border-slate-600/50' },
};

// Run a synchronous check and never let it throw — a failing probe becomes an ERROR row instead of
// crashing the whole panel.
function safe(system: string, entryPoint: string, fn: () => { status: HealthStatus; detail: string }): SystemRow {
  try {
    const r = fn();
    return { system, status: r.status, entryPoint, detail: r.detail, lastError: '—' };
  } catch (e) {
    return { system, status: 'error', entryPoint, detail: 'Probe threw.', lastError: e instanceof Error ? e.message : String(e) };
  }
}

// Build the synchronous system rows (LLM is async and patched in separately).
function buildRows(): SystemRow[] {
  const rows: SystemRow[] = [];

  rows.push(safe('Core (player/inventory/codex)', 'playerStore · inventoryStore · codexStore', () => {
    const area = usePlayerStore.getState().currentAreaId;
    const items = Object.keys(useInventoryStore.getState().items).length;
    const codex = useCodexStore.getState().unlockedYokaiIds.length;
    return { status: area ? 'ok' : 'warning', detail: `area=${area || '∅'} · ${items} item stacks · ${codex} codex unlocked` };
  }));

  rows.push(safe('World (areas/generated)', 'SEED_AREAS · generatedContentStore', () => {
    const seed = SEED_AREAS.length;
    const g = useGeneratedContentStore.getState();
    return { status: seed > 0 ? 'ok' : 'error', detail: `${seed} seed areas · ${g.drafts.length} drafts · ${g.appliedPackIds.length} applied packs` };
  }));

  rows.push(safe('Editor content (domains)', 'EDITOR_CONTENT_DOMAINS · F1 Editor Hub', () => {
    const lines = EDITOR_CONTENT_DOMAINS.map((d) => {
      try { return `${d.label}: ${d.summary()}`; } catch { return `${d.label}: error`; }
    });
    return { status: 'ok', detail: `${EDITOR_CONTENT_DOMAINS.length} domains — ${lines.join(' · ')}` };
  }));

  rows.push(safe('Yokai (definitions/generated)', 'YOKAI_DEFINITIONS · generatedYokaiStore', () => {
    const base = YOKAI_DEFINITIONS.length;
    const gen = Object.keys(useGeneratedYokaiStore.getState().definitions).length;
    return { status: base > 0 ? 'ok' : 'error', detail: `${base} base yokai · ${gen} designed` };
  }));

  rows.push(safe('Quest', 'questStore · KeyJ', () => {
    const quests = Object.keys(useQuestStore.getState().quests).length;
    return { status: quests > 0 ? 'ok' : 'warning', detail: `${quests} quests registered` };
  }));

  rows.push(safe('Battle', 'battleStore · Digit9 debug', () => {
    const st = useBattleStore.getState().state;
    return { status: 'ok', detail: `state=${st}` };
  }));

  rows.push(safe('Activity (mini-games)', 'activityStore · F11 / triggers', () => {
    const a = useActivityStore.getState().activeActivity;
    return { status: 'ok', detail: a ? `active: ${a.definitionId}` : 'idle (no active activity)' };
  }));

  rows.push(safe('Random Event', 'randomEventStore · InteractionHandler', () => {
    const r = useRandomEventStore.getState();
    return { status: 'ok', detail: `${r.eventLog.length} logged · ${r.firedOnceOnlyIds.length} once-only fired${r.activeToast ? ' · toast live' : ''}` };
  }));

  rows.push(safe('Save / Load', 'saveStore · Dock 💾 / data folder', () => {
    const s = useSaveStore.getState();
    const folder = supportsDataFolder() ? (currentFolderName() ?? 'not chosen') : 'unsupported';
    return { status: 'ok', detail: `${s.slots.length} slots · active=${s.activeSlotId ?? '∅'} · data folder: ${folder}` };
  }));

  rows.push(safe('Environment / Terrain', 'editorEnvironmentStore · 🌤 Environment tab', () => {
    const ee = useEditorEnvironmentStore.getState();
    const areaId = usePlayerStore.getState().currentAreaId;
    const env = resolveAreaEnvironment(areaId);
    const flags = [env.terrain.sculpt && 'sculpt', env.terrain.splat?.enabled && 'splat', env.pbrPatches.length > 0 && `${env.pbrPatches.length} patches`].filter(Boolean).join(' · ') || 'base';
    return {
      status: TEXTURE_SETS.length === 0 ? 'warning' : 'ok',
      detail: `${Object.keys(ee.overrides).length} areas tuned · default ${ee.defaultMode} · here: ${env.groundType} (${flags}) · ${TEXTURE_SETS.length} textures · ${MATERIAL_SETS.length} gltf materials`,
    };
  }));

  return rows;
}

const Badge = ({ status }: { status: HealthStatus }) => {
  const b = BADGE[status];
  return <span className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold ${b.cls}`}>{b.label}</span>;
};

export const SystemHealthPanel = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [rows, setRows] = useState<SystemRow[]>([]);
  const [llmRow, setLlmRow] = useState<SystemRow>({ system: 'LLM backend', status: 'notConnected', entryPoint: 'llmService · AI Tools (`)', detail: 'Not pinged yet — press "Ping LLM".', lastError: '—' });
  const [msg, setMsg] = useState<string | null>(null);
  const refreshSlots = useSaveStore((s) => s.refreshSlots);
  const setEditMode = useUiStore((s) => s.setEditMode);
  const toggleEditorHub = useUiStore((s) => s.toggleEditorHub);

  const recompute = useCallback(() => setRows(buildRows()), []);

  const pingLlm = useCallback(async () => {
    setLlmRow((r) => ({ ...r, detail: 'Pinging…' }));
    try {
      const h = await checkLLMHealth();
      setLlmRow({
        system: 'LLM backend',
        entryPoint: 'llmService · AI Tools (`)',
        status: h.available ? 'ok' : 'warning',
        detail: h.available
          ? `online · ${h.modelName} @ ${h.serverUrl}${h.latencyMs != null ? ` · ${h.latencyMs}ms` : ''} · 14 endpoints`
          : `offline / mock · ${h.serverUrl}`,
        lastError: h.error ?? '—',
      });
    } catch (e) {
      setLlmRow((r) => ({ ...r, status: 'error', detail: 'Health call threw.', lastError: e instanceof Error ? e.message : String(e) }));
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    recompute();
    void pingLlm();
  }, [isOpen, recompute, pingLlm]);

  const all = useMemo(() => [...rows, llmRow], [rows, llmRow]);
  const counts = useMemo(() => {
    const c: Record<HealthStatus, number> = { ok: 0, warning: 0, error: 0, notConnected: 0 };
    all.forEach((r) => { c[r.status] += 1; });
    return c;
  }, [all]);

  if (!isOpen) return null;

  const flash = (m: string) => { setMsg(m); window.setTimeout(() => setMsg(null), 2500); };

  // Safe quick-tests — none of these alter saves or scene data.
  const testSlots = () => { refreshSlots(); recompute(); flash(`Save slots refreshed (${useSaveStore.getState().slots.length}).`); };
  const testEditor = () => {
    const errors = EDITOR_CONTENT_DOMAINS.filter((d) => { try { d.summary(); return false; } catch { return true; } });
    recompute();
    flash(errors.length === 0 ? `All ${EDITOR_CONTENT_DOMAINS.length} editor domains summarised cleanly.` : `${errors.length} domain summaries threw.`);
  };
  const openHub = () => { setEditMode(true); toggleEditorHub(); onClose(); };

  return (
    <div className="pointer-events-auto absolute inset-0 z-[85] flex items-center justify-center bg-black/60 px-4">
      <div className="flex max-h-[88vh] w-[56rem] max-w-[96vw] flex-col rounded-2xl border border-cyan-700/50 bg-slate-950/97 p-5 text-slate-200 shadow-2xl">
        <div className="mb-3 flex items-center gap-3">
          <h3 className="flex-1 text-base font-bold text-cyan-100">🩺 System Health (⇧F9)</h3>
          <span className="text-[11px] text-slate-400">
            <span className="text-emerald-300">{counts.ok} ok</span> · <span className="text-amber-300">{counts.warning} warn</span> · <span className="text-red-300">{counts.error} err</span> · <span className="text-slate-400">{counts.notConnected} n/c</span>
          </span>
          <button onClick={onClose} aria-label="Close" className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white">✕</button>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          <button onClick={() => { recompute(); flash('Re-scanned all systems.'); }} className="rounded-md border border-cyan-700/50 bg-cyan-700/20 px-3 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-700/30">🔄 Re-scan</button>
          <button onClick={pingLlm} className="rounded-md border border-violet-700/50 bg-violet-700/20 px-3 py-1.5 text-xs font-semibold text-violet-100 hover:bg-violet-700/30">📡 Ping LLM</button>
          <button onClick={testSlots} className="rounded-md border border-blue-700/50 bg-blue-700/20 px-3 py-1.5 text-xs font-semibold text-blue-100 hover:bg-blue-700/30">💾 List save slots</button>
          <button onClick={testEditor} className="rounded-md border border-amber-700/50 bg-amber-700/20 px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-700/30">🧪 Validate editor content</button>
          <button onClick={openHub} className="rounded-md border border-emerald-700/50 bg-emerald-700/20 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-700/30">🛠 Open Editor Hub</button>
        </div>

        <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-slate-800">
          <table className="w-full border-collapse text-left text-[12px]">
            <thead className="sticky top-0 bg-slate-900/95 text-[10px] uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">System</th>
                <th className="px-3 py-2">Entry point</th>
                <th className="px-3 py-2">Detail</th>
                <th className="px-3 py-2">Last error</th>
              </tr>
            </thead>
            <tbody>
              {all.map((r) => (
                <tr key={r.system} className="border-t border-slate-800/70 align-top hover:bg-slate-900/40">
                  <td className="px-3 py-2"><Badge status={r.status} /></td>
                  <td className="px-3 py-2 font-semibold text-slate-100">{r.system}</td>
                  <td className="px-3 py-2 text-slate-400">{r.entryPoint}</td>
                  <td className="px-3 py-2 text-slate-300">{r.detail}</td>
                  <td className={`px-3 py-2 ${r.lastError === '—' ? 'text-slate-600' : 'text-red-300'}`}>{r.lastError}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {msg && <p className="mt-3 rounded bg-slate-900/70 px-2 py-1 text-center text-[12px] text-emerald-200">{msg}</p>}
        <p className="mt-3 text-[10px] leading-relaxed text-slate-600">Read-only integration dashboard (Phase 97). Status is computed from each system's live store/data entry point on open. Quick-tests are non-destructive — they never alter saves or scene data. "N/C" = not connected / not yet probed.</p>
      </div>
    </div>
  );
};
