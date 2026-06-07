import { EDITOR_CONTENT_DOMAINS, exportDomainFile, importDomainFile } from './editorContentRegistry';

// Phase 102 — File System Access API "data folder": let the user pick a real folder (e.g. the
// project's src/data) once, then save/load every editor content domain (incl. Model Studio) as
// `lost-yokai-<domain>.json` files in it, so personal overrides/settings live in one folder and
// can be re-loaded. The chosen folder handle is persisted in IndexedDB so it survives reloads
// (the browser may re-ask for permission). Chromium browsers only (Brave/Chrome/Edge).

// Minimal typings for the parts of the API we use (not all in lib.dom yet).
type PermMode = 'read' | 'readwrite';
interface DirHandle {
  name: string;
  getFileHandle: (name: string, opts?: { create?: boolean }) => Promise<FileHandle>;
  queryPermission?: (opts: { mode: PermMode }) => Promise<PermissionState>;
  requestPermission?: (opts: { mode: PermMode }) => Promise<PermissionState>;
}
interface FileHandle {
  getFile: () => Promise<File>;
  createWritable: () => Promise<{ write: (data: string) => Promise<void>; close: () => Promise<void> }>;
}
type PickerWindow = Window & { showDirectoryPicker?: (opts?: { mode?: PermMode }) => Promise<DirHandle> };

export function supportsDataFolder(): boolean {
  return typeof window !== 'undefined' && typeof (window as PickerWindow).showDirectoryPicker === 'function';
}

// ── tiny IndexedDB key/value (for persisting the directory handle) ──
const DB = 'lost-yokai-fs';
const STORE = 'handles';
const KEY = 'dataFolder';
function openDb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function idbPut(val: unknown): Promise<void> {
  const db = await openDb();
  await new Promise<void>((res, rej) => { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(val, KEY); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
  db.close();
}
async function idbGet(): Promise<DirHandle | null> {
  const db = await openDb();
  const out = await new Promise<DirHandle | null>((res, rej) => { const tx = db.transaction(STORE, 'readonly'); const rq = tx.objectStore(STORE).get(KEY); rq.onsuccess = () => res((rq.result as DirHandle) ?? null); rq.onerror = () => rej(rq.error); });
  db.close();
  return out;
}

let dirHandle: DirHandle | null = null;
export function currentFolderName(): string | null { return dirHandle?.name ?? null; }
export function hasDataFolder(): boolean { return !!dirHandle; }

// Generic single-file write/read in the chosen folder (used by map export + saves). If no folder
// is chosen yet, prompts to pick one (a user gesture is required to call these).
export async function writeFileToFolder(name: string, text: string): Promise<void> {
  if (!dirHandle) await pickDataFolder();
  if (!dirHandle) throw new Error('No data folder chosen.');
  if (!(await ensurePermission(true))) throw new Error('Write permission denied.');
  const fh = await dirHandle.getFileHandle(name, { create: true });
  const w = await fh.createWritable();
  await w.write(text);
  await w.close();
}
export async function readFileFromFolder(name: string): Promise<string | null> {
  if (!dirHandle) await pickDataFolder();
  if (!dirHandle) throw new Error('No data folder chosen.');
  if (!(await ensurePermission(false))) throw new Error('Read permission denied.');
  try { const fh = await dirHandle.getFileHandle(name); const f = await fh.getFile(); return await f.text(); } catch { return null; }
}

// Restore a previously-chosen folder handle (call on startup).
export async function loadStoredFolder(): Promise<string | null> {
  try { dirHandle = await idbGet(); return dirHandle?.name ?? null; } catch { return null; }
}

export async function pickDataFolder(): Promise<string> {
  const w = window as PickerWindow;
  if (!w.showDirectoryPicker) throw new Error('This browser has no folder access — use Brave / Chrome / Edge.');
  const h = await w.showDirectoryPicker({ mode: 'readwrite' });
  dirHandle = h;
  try { await idbPut(h); } catch { /* ignore persistence failure */ }
  return h.name;
}

async function ensurePermission(write: boolean): Promise<boolean> {
  if (!dirHandle) return false;
  const opts = { mode: write ? 'readwrite' : 'read' as PermMode } as { mode: PermMode };
  if (dirHandle.queryPermission && (await dirHandle.queryPermission(opts)) === 'granted') return true;
  if (dirHandle.requestPermission) return (await dirHandle.requestPermission(opts)) === 'granted';
  return true;
}

// Write every domain to `lost-yokai-<id>.json` in the chosen folder.
export async function saveAllToFolder(): Promise<number> {
  if (!dirHandle) throw new Error('Pick a data folder first.');
  if (!(await ensurePermission(true))) throw new Error('Write permission denied.');
  let n = 0;
  for (const d of EDITOR_CONTENT_DOMAINS) {
    const file = exportDomainFile(d.id);
    if (!file) continue;
    const fh = await dirHandle.getFileHandle(`lost-yokai-${d.id}.json`, { create: true });
    const w = await fh.createWritable();
    await w.write(JSON.stringify(file, null, 2));
    await w.close();
    n += 1;
  }
  return n;
}

// Startup auto-load: if a folder was chosen before AND read permission is still granted, load
// all domain files silently so the game reflects the folder's data on every launch. When
// permission needs a prompt we skip (the user can press "Load all from folder" with a gesture).
export async function autoLoadIfPermitted(): Promise<{ applied: string[]; skipped: string[] } | null> {
  await loadStoredFolder();
  if (!dirHandle) return null;
  if (dirHandle.queryPermission) {
    const p = await dirHandle.queryPermission({ mode: 'read' });
    if (p !== 'granted') return null;
  }
  try { return await loadAllFromFolder(); } catch { return null; }
}

// Load every domain file present in the chosen folder.
export async function loadAllFromFolder(): Promise<{ applied: string[]; skipped: string[] }> {
  if (!dirHandle) throw new Error('Pick a data folder first.');
  if (!(await ensurePermission(false))) throw new Error('Read permission denied.');
  const applied: string[] = [];
  const skipped: string[] = [];
  for (const d of EDITOR_CONTENT_DOMAINS) {
    try {
      const fh = await dirHandle.getFileHandle(`lost-yokai-${d.id}.json`);
      const file = await fh.getFile();
      const parsed = JSON.parse(await file.text());
      const r = importDomainFile(parsed, d.id);
      (r.ok ? applied : skipped).push(d.id);
    } catch { skipped.push(d.id); }
  }
  return { applied, skipped };
}
