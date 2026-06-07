import { useEffect, useRef, useState } from 'react';
import { useSaveStore } from '../stores/saveStore';
import { SEED_AREAS } from '../data/areas';
import { supportsDataFolder, writeFileToFolder, readFileFromFolder } from '../game/editor/dataFolder';

// Phase 102 — multi-slot save / load panel. Lists every saved slot in a dropdown; the
// player can overwrite the chosen slot, save into a brand-new slot, load any slot, or
// delete one. Autosave keeps updating whichever slot is currently active.

const areaName = (id: string) => SEED_AREAS.find((a) => a.id === id)?.name ?? id;
const fmt = (iso: string) => { try { return new Date(iso).toLocaleString(); } catch { return iso; } };

export const SaveSlotsPanel = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const slots = useSaveStore((s) => s.slots);
  const activeSlotId = useSaveStore((s) => s.activeSlotId);
  const refreshSlots = useSaveStore((s) => s.refreshSlots);
  const saveToSlot = useSaveStore((s) => s.saveToSlot);
  const loadSlot = useSaveStore((s) => s.loadSlot);
  const deleteSlot = useSaveStore((s) => s.deleteSlot);
  const exportSlotJson = useSaveStore((s) => s.exportSlotJson);
  const importSaveJson = useSaveStore((s) => s.importSaveJson);

  const [picked, setPicked] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (isOpen) refreshSlots(); }, [isOpen, refreshSlots]);

  if (!isOpen) return null;
  // Derive the effective selection (no setState-in-effect): explicit pick → active → newest.
  const selectedId = picked ?? activeSlotId ?? slots[0]?.id ?? null;
  const setSelectedId = setPicked;
  const selected = slots.find((s) => s.id === selectedId) ?? null;
  const flash = (m: string) => { setMsg(m); window.setTimeout(() => setMsg(null), 2500); };

  // Export the selected slot as a downloadable JSON file.
  const exportSelected = () => {
    if (!selectedId || !selected) return;
    const json = exportSlotJson(selectedId);
    if (!json) { flash('This slot is empty.'); return; }
    const safeName = selected.name.replace(/[^\w-]+/g, '_');
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lost-yokai-save_${safeName}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash('Save file exported.');
  };

  // Save/load the selected slot into the shared data folder (File System Access).
  const saveToFolder = async () => {
    if (!selectedId) return;
    const json = exportSlotJson(selectedId);
    if (!json) { flash('This slot is empty.'); return; }
    try { await writeFileToFolder('lost-yokai-save.json', json); flash('💾 Save written to the data folder (lost-yokai-save.json).'); }
    catch (e) { flash(`❌ ${e instanceof Error ? e.message : String(e)}`); }
  };
  const loadFromFolder = async () => {
    try {
      const text = await readFileFromFolder('lost-yokai-save.json');
      if (!text) { flash('No lost-yokai-save.json in the data folder.'); return; }
      const id = importSaveJson(text, 'folder-save');
      if (id) { setSelectedId(id); flash('📥 Loaded save from the data folder (new slot).'); }
      else flash('Import failed: invalid or incompatible save.');
    } catch (e) { flash(`❌ ${e instanceof Error ? e.message : String(e)}`); }
  };

  // Import a save JSON file → a new slot.
  const importFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const id = importSaveJson(String(reader.result ?? ''), file.name.replace(/\.json$/i, ''));
      if (id) { setSelectedId(id); flash('Imported as a new slot.'); }
      else flash('Import failed: invalid file or incompatible version.');
    };
    reader.readAsText(file);
  };

  return (
    <div className="pointer-events-auto absolute inset-0 z-[82] flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md rounded-2xl border border-blue-700/50 bg-slate-950/97 p-5 text-slate-200 shadow-2xl">
        <div className="mb-3 flex items-center">
          <h3 className="flex-1 text-base font-bold text-blue-100">💾 Save / Load</h3>
          <button onClick={onClose} aria-label="Close" className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white">✕</button>
        </div>

        <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">Save Slots</label>
        <select
          value={selectedId ?? ''}
          onChange={(e) => setSelectedId(e.target.value || null)}
          className="mb-2 w-full rounded bg-slate-800 px-2 py-2 text-sm text-slate-100"
        >
          {slots.length === 0 && <option value="">(no saves yet)</option>}
          {slots.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} · Lv{s.level} · Ch.{s.chapter + 1} · {fmt(s.savedAt)}{s.id === activeSlotId ? ' ◀ current' : ''}
            </option>
          ))}
        </select>

        {selected && (
          <p className="mb-3 text-[11px] text-slate-500">{areaName(selected.areaId)} · saved {fmt(selected.savedAt)}</p>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => { const id = saveToSlot(); setSelectedId(id); flash('Saved to a new slot.'); }}
            className="rounded-md border border-emerald-700/50 bg-emerald-700/25 px-3 py-2 text-sm font-semibold text-emerald-100 hover:bg-emerald-700/35"
          >➕ Save to new slot</button>
          <button
            onClick={() => { if (selectedId) { saveToSlot(selectedId); flash('Slot overwritten.'); } }}
            disabled={!selectedId}
            className="rounded-md border border-blue-700/50 bg-blue-700/25 px-3 py-2 text-sm font-semibold text-blue-100 hover:bg-blue-700/35 disabled:opacity-40"
          >💾 Overwrite slot</button>
          <button
            onClick={() => { if (selectedId && loadSlot(selectedId)) { flash('Loaded.'); onClose(); } else flash('Load failed.'); }}
            disabled={!selectedId}
            className="rounded-md border border-amber-700/50 bg-amber-700/20 px-3 py-2 text-sm font-semibold text-amber-100 hover:bg-amber-700/30 disabled:opacity-40"
          >📂 Load slot</button>
          <button
            onClick={() => { if (selectedId) { deleteSlot(selectedId); setSelectedId(null); flash('Deleted.'); } }}
            disabled={!selectedId}
            className="rounded-md border border-red-700/50 bg-red-700/20 px-3 py-2 text-sm font-semibold text-red-100 hover:bg-red-700/30 disabled:opacity-40"
          >🗑️ Delete slot</button>
        </div>

        <div className="mt-2 flex gap-2">
          <button
            onClick={exportSelected}
            disabled={!selectedId}
            className="flex-1 rounded-md border border-slate-600 bg-slate-800/70 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-700 disabled:opacity-40"
          >⬇ Export save file</button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex-1 rounded-md border border-slate-600 bg-slate-800/70 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-700"
          >⬆ Import save file</button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) importFile(f); e.target.value = ''; }}
          />
        </div>

        {supportsDataFolder() && (
          <div className="mt-2 flex gap-2">
            <button onClick={saveToFolder} disabled={!selectedId} className="flex-1 rounded-md border border-emerald-700/50 bg-emerald-700/20 px-3 py-2 text-sm font-semibold text-emerald-100 hover:bg-emerald-700/30 disabled:opacity-40">💾 Save to data folder</button>
            <button onClick={loadFromFolder} className="flex-1 rounded-md border border-cyan-700/50 bg-cyan-700/20 px-3 py-2 text-sm font-semibold text-cyan-100 hover:bg-cyan-700/30">📥 Load from data folder</button>
          </div>
        )}

        {msg && <p className="mt-3 rounded bg-slate-900/70 px-2 py-1 text-center text-[12px] text-emerald-200">{msg}</p>}
        <p className="mt-3 text-[10px] leading-relaxed text-slate-600">"Save to new slot" creates a fresh record each time; after loading a slot, autosave updates that slot. "Export" downloads a rich, self-describing JSON (legend + summary + full save data) you can hand to ChatGPT / a local LLM to read, edit, add to, or overwrite. "Import" reads that file (or a bare save) into a new slot — auto-validated + version-migrated.</p>
      </div>
    </div>
  );
};
