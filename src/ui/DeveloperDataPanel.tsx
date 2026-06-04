import { Database, Download, FileJson, Upload, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SEED_AREAS } from '../data/areas';
import { SEED_BOSS_ENCOUNTERS, SEED_ENCOUNTERS } from '../data/encounters';
import { SEED_ITEMS } from '../data/items';
import { SEED_NPCS } from '../data/npcs';
import { SEED_QUESTS } from '../data/quests';
import { SEED_YOKAI } from '../data/yokai';
import type { Area } from '../types/area';
import type { BossEncounter, EncounterRule } from '../types/encounter';
import type { Item } from '../types/item';
import type { NPCProfile } from '../types/npc';
import type { Quest } from '../types/quest';
import type { VerificationStatus } from '../types/source';
import type { Yokai } from '../types/yokai';

type DataCollectionKey = 'areas' | 'yokai' | 'npcs' | 'quests' | 'items' | 'encounters';

interface DeveloperEncounterPreview {
  id: string;
  displayName: string;
  description: string;
  verificationStatus: VerificationStatus | 'Not Set';
  adaptationNotes: string;
  sourceType: 'EncounterRule' | 'BossEncounter';
  raw: EncounterRule | BossEncounter;
}

interface DeveloperDataSnapshot {
  areas: Area[];
  yokai: Yokai[];
  npcs: NPCProfile[];
  quests: Quest[];
  items: Item[];
  encounters: DeveloperEncounterPreview[];
}

interface DeveloperDataPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const COLLECTIONS: Array<{ key: DataCollectionKey; label: string }> = [
  { key: 'areas', label: 'Areas' },
  { key: 'yokai', label: 'Yokai' },
  { key: 'npcs', label: 'NPCs' },
  { key: 'quests', label: 'Quests' },
  { key: 'items', label: 'Items' },
  { key: 'encounters', label: 'Encounters' },
];

const VERIFICATION_OPTIONS: Array<VerificationStatus | 'Not Set'> = [
  'Not Set',
  'Confirmed',
  'Likely',
  'Speculative',
  'Needs Verification',
];

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function createEncounterPreviews(): DeveloperEncounterPreview[] {
  const normalEncounters = SEED_ENCOUNTERS.map((encounter) => ({
    id: encounter.id,
    displayName: encounter.id,
    description: `${encounter.enemyYokaiId} in ${encounter.triggerAreaId}`,
    verificationStatus: 'Not Set' as const,
    adaptationNotes: encounter.isBoss ? 'Boss encounter rule.' : 'Standard encounter rule.',
    sourceType: 'EncounterRule' as const,
    raw: encounter,
  }));

  const bossEncounters = SEED_BOSS_ENCOUNTERS.map((boss) => ({
    id: boss.id,
    displayName: boss.displayName,
    description: `${boss.enemyYokaiId} unlocks ${boss.unlockAreaId}`,
    verificationStatus: 'Not Set' as const,
    adaptationNotes: 'Prototype boss encounter metadata.',
    sourceType: 'BossEncounter' as const,
    raw: boss,
  }));

  return [...normalEncounters, ...bossEncounters];
}

function createInitialSnapshot(): DeveloperDataSnapshot {
  return {
    areas: cloneData(SEED_AREAS),
    yokai: cloneData(SEED_YOKAI),
    npcs: cloneData(SEED_NPCS),
    quests: cloneData(SEED_QUESTS),
    items: cloneData(SEED_ITEMS),
    encounters: cloneData(createEncounterPreviews()),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function hasValidCollection(value: unknown): boolean {
  return Array.isArray(value) && value.every((entry) => isRecord(entry) && typeof entry.id === 'string');
}

function validateImportedSnapshot(value: unknown): value is DeveloperDataSnapshot {
  if (!isRecord(value)) return false;
  return COLLECTIONS.every(({ key }) => hasValidCollection(value[key]));
}

function getDisplayName(snapshot: DeveloperDataSnapshot, collection: DataCollectionKey, index: number): string {
  const item = snapshot[collection][index];
  if (collection === 'areas') return (item as Area).name;
  if (collection === 'yokai') return (item as Yokai).commonEnglishName;
  if (collection === 'npcs') return (item as NPCProfile).name;
  if (collection === 'quests') return (item as Quest).title;
  if (collection === 'items') return (item as Item).name;
  return (item as DeveloperEncounterPreview).displayName;
}

function getDescription(snapshot: DeveloperDataSnapshot, collection: DataCollectionKey, index: number): string {
  const item = snapshot[collection][index];
  if (collection === 'areas') return (item as Area).description;
  if (collection === 'npcs') return (item as NPCProfile).role;
  if (collection === 'quests') return (item as Quest).description;
  if (collection === 'items') return (item as Item).description;
  if (collection === 'encounters') return (item as DeveloperEncounterPreview).description;
  return '';
}

function getVerificationStatus(
  snapshot: DeveloperDataSnapshot,
  collection: DataCollectionKey,
  index: number
): VerificationStatus | 'Not Set' {
  const item = snapshot[collection][index];
  if (collection === 'yokai') return (item as Yokai).verificationStatus;
  if (collection === 'encounters') return (item as DeveloperEncounterPreview).verificationStatus;
  return 'Not Set';
}

function getAdaptationNotes(snapshot: DeveloperDataSnapshot, collection: DataCollectionKey, index: number): string {
  const item = snapshot[collection][index];
  if (collection === 'yokai') return (item as Yokai).adaptationNotes;
  if (collection === 'encounters') return (item as DeveloperEncounterPreview).adaptationNotes;
  return '';
}

export const DeveloperDataPanel = ({ isOpen, onClose }: DeveloperDataPanelProps) => {
  const [snapshot, setSnapshot] = useState<DeveloperDataSnapshot>(() => createInitialSnapshot());
  const [activeCollection, setActiveCollection] = useState<DataCollectionKey>('yokai');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [importText, setImportText] = useState('');
  const [statusMessage, setStatusMessage] = useState('Local debug copy loaded from seed data.');

  const selectedItems = snapshot[activeCollection];
  const selectedItem = selectedItems[selectedIndex] ?? null;
  const exportText = useMemo(() => JSON.stringify(snapshot, null, 2), [snapshot]);

  if (!isOpen) return null;

  const selectCollection = (collection: DataCollectionKey) => {
    setActiveCollection(collection);
    setSelectedIndex(0);
    setStatusMessage(`Viewing ${collection}.`);
  };

  const updateSelected = (updater: (draft: DeveloperDataSnapshot[DataCollectionKey][number]) => void) => {
    setSnapshot((current) => {
      const next = cloneData(current);
      const target = next[activeCollection][selectedIndex];
      if (target) updater(target);
      return next;
    });
  };

  const updateDisplayName = (value: string) => {
    updateSelected((item) => {
      if (activeCollection === 'areas') (item as Area).name = value;
      if (activeCollection === 'yokai') (item as Yokai).commonEnglishName = value;
      if (activeCollection === 'npcs') (item as NPCProfile).name = value;
      if (activeCollection === 'quests') (item as Quest).title = value;
      if (activeCollection === 'items') (item as Item).name = value;
      if (activeCollection === 'encounters') (item as DeveloperEncounterPreview).displayName = value;
    });
  };

  const updateDescription = (value: string) => {
    updateSelected((item) => {
      if (activeCollection === 'areas') (item as Area).description = value;
      if (activeCollection === 'npcs') (item as NPCProfile).role = value;
      if (activeCollection === 'quests') (item as Quest).description = value;
      if (activeCollection === 'items') (item as Item).description = value;
      if (activeCollection === 'encounters') (item as DeveloperEncounterPreview).description = value;
    });
  };

  const updateVerificationStatus = (value: VerificationStatus | 'Not Set') => {
    updateSelected((item) => {
      if (activeCollection === 'yokai' && value !== 'Not Set') {
        (item as Yokai).verificationStatus = value;
      }
      if (activeCollection === 'encounters') {
        (item as DeveloperEncounterPreview).verificationStatus = value;
      }
    });
  };

  const updateAdaptationNotes = (value: string) => {
    updateSelected((item) => {
      if (activeCollection === 'yokai') (item as Yokai).adaptationNotes = value;
      if (activeCollection === 'encounters') (item as DeveloperEncounterPreview).adaptationNotes = value;
    });
  };

  const exportJson = () => {
    navigator.clipboard
      .writeText(exportText)
      .then(() => setStatusMessage('Export JSON copied to clipboard.'))
      .catch(() => setStatusMessage('Clipboard copy failed. Use the preview text manually.'));
  };

  const importJson = () => {
    try {
      const parsed: unknown = JSON.parse(importText);
      if (!validateImportedSnapshot(parsed)) {
        setStatusMessage('Import failed: expected all collections with string ids.');
        return;
      }
      setSnapshot(cloneData(parsed));
      setSelectedIndex(0);
      setStatusMessage('Import applied to local debug copy.');
    } catch {
      setStatusMessage('Import failed: invalid JSON.');
    }
  };

  const resetLocalCopy = () => {
    setSnapshot(createInitialSnapshot());
    setSelectedIndex(0);
    setStatusMessage('Local debug copy reset from seed data.');
  };

  return (
    <div className="absolute inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 text-white backdrop-blur-sm">
      <div className="flex h-[88vh] w-full max-w-6xl flex-col rounded-lg border border-cyan-700/50 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-cyan-700/30 p-4">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-black text-cyan-200">
              <Database className="h-6 w-6" /> Developer Data Panel
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Development-only local editor. Changes stay in memory and exported JSON.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
            aria-label="Close developer data panel"
          >
            <X size={24} />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[12rem_18rem_1fr]">
          <aside className="border-r border-slate-800 p-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Collections</p>
            <div className="space-y-2">
              {COLLECTIONS.map((collection) => (
                <button
                  key={collection.key}
                  onClick={() => selectCollection(collection.key)}
                  className={`w-full rounded-md px-3 py-2 text-left text-sm font-bold transition-colors ${
                    activeCollection === collection.key
                      ? 'bg-cyan-700 text-white'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {collection.label}
                  <span className="float-right text-xs opacity-70">
                    {snapshot[collection.key].length}
                  </span>
                </button>
              ))}
            </div>
          </aside>

          <aside className="min-h-0 border-r border-slate-800 p-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              Records
            </p>
            <div className="h-full overflow-y-auto pr-1">
              {selectedItems.map((item, index) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedIndex(index)}
                  className={`mb-2 w-full rounded-md border px-3 py-2 text-left transition-colors ${
                    selectedIndex === index
                      ? 'border-cyan-500 bg-cyan-950/60'
                      : 'border-slate-800 bg-slate-900 hover:bg-slate-800'
                  }`}
                >
                  <p className="truncate text-sm font-bold">{getDisplayName(snapshot, activeCollection, index)}</p>
                  <p className="truncate text-xs text-slate-500">{item.id}</p>
                </button>
              ))}
            </div>
          </aside>

          <main className="min-h-0 overflow-y-auto p-4">
            {selectedItem && (
              <div className="space-y-4">
                <section className="rounded-lg border border-slate-800 bg-slate-900/70 p-4">
                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-cyan-400">
                        Editing local preview
                      </p>
                      <h3 className="mt-1 text-xl font-black">{selectedItem.id}</h3>
                    </div>
                    <span className="rounded border border-slate-700 px-2 py-1 text-xs text-slate-400">
                      {activeCollection}
                    </span>
                  </div>

                  <div className="grid gap-4">
                    <label className="grid gap-1">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Display name
                      </span>
                      <input
                        value={getDisplayName(snapshot, activeCollection, selectedIndex)}
                        onChange={(event) => updateDisplayName(event.target.value)}
                        className="rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
                      />
                    </label>

                    <label className="grid gap-1">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Description
                      </span>
                      <textarea
                        value={getDescription(snapshot, activeCollection, selectedIndex)}
                        onChange={(event) => updateDescription(event.target.value)}
                        disabled={activeCollection === 'yokai'}
                        rows={3}
                        className="rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
                      />
                    </label>

                    <label className="grid gap-1">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Verification status
                      </span>
                      <select
                        value={getVerificationStatus(snapshot, activeCollection, selectedIndex)}
                        onChange={(event) =>
                          updateVerificationStatus(event.target.value as VerificationStatus | 'Not Set')
                        }
                        disabled={activeCollection !== 'yokai' && activeCollection !== 'encounters'}
                        className="rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {VERIFICATION_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="grid gap-1">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Adaptation notes
                      </span>
                      <textarea
                        value={getAdaptationNotes(snapshot, activeCollection, selectedIndex)}
                        onChange={(event) => updateAdaptationNotes(event.target.value)}
                        disabled={activeCollection !== 'yokai' && activeCollection !== 'encounters'}
                        rows={4}
                        className="rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
                      />
                    </label>
                  </div>
                </section>

                <section className="grid gap-4 lg:grid-cols-2">
                  <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-slate-200">
                        <FileJson className="h-4 w-4" /> Export JSON
                      </h3>
                      <button
                        onClick={exportJson}
                        className="inline-flex items-center gap-2 rounded-md bg-cyan-700 px-3 py-2 text-xs font-bold text-white hover:bg-cyan-600"
                      >
                        <Download className="h-4 w-4" /> Copy
                      </button>
                    </div>
                    <textarea
                      readOnly
                      value={exportText}
                      rows={10}
                      className="w-full rounded-md border border-slate-800 bg-black/40 p-3 font-mono text-xs text-slate-300"
                    />
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-slate-200">
                        <Upload className="h-4 w-4" /> Import JSON
                      </h3>
                      <div className="flex gap-2">
                        <button
                          onClick={importJson}
                          className="rounded-md bg-green-700 px-3 py-2 text-xs font-bold text-white hover:bg-green-600"
                        >
                          Import
                        </button>
                        <button
                          onClick={resetLocalCopy}
                          className="rounded-md bg-slate-700 px-3 py-2 text-xs font-bold text-white hover:bg-slate-600"
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                    <textarea
                      value={importText}
                      onChange={(event) => setImportText(event.target.value)}
                      placeholder="Paste exported JSON here."
                      rows={10}
                      className="w-full rounded-md border border-slate-800 bg-black/40 p-3 font-mono text-xs text-slate-300 outline-none focus:border-green-600"
                    />
                    <p className="mt-3 rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-400">
                      {statusMessage}
                    </p>
                  </div>
                </section>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
