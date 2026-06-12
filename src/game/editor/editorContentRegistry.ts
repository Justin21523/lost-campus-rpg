import { useSceneEditStore } from '../../stores/sceneEditStore';
import { useYokaiEditStore, type YokaiOverride } from '../../stores/yokaiEditStore';
import { useModelStudioStore, type ModelAssetOverride } from '../../stores/modelStudioStore';
import { useLLMSettingsStore, type LLMSettings } from '../../stores/llmSettingsStore';
import { useGeneratedContentStore, type GeneratedContentSaveData } from '../../stores/generatedContentStore';
import { useGeneratedYokaiStore, type PersistedShape as GeneratedYokaiData } from '../../stores/generatedYokaiStore';
import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { useEditorYokaiStore } from '../../stores/editorYokaiStore';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { useEditorEncounterStore } from '../../stores/editorEncounterStore';
import { useEditorActivityStore } from '../../stores/editorActivityStore';
import { useActivityAutoStore, type ActivityAutoConfig } from '../../stores/activityAutoStore';
import { useQuestDirectorStore, type QuestDirectorConfig } from '../../stores/questDirectorStore';
import { useEditorQuestStore } from '../../stores/editorQuestStore';
import { useEditorEnvironmentStore } from '../../stores/editorEnvironmentStore';
import { useEditorPathStore } from '../../stores/editorPathStore';
import { useEditorIncidentStore } from '../../stores/editorIncidentStore';
import { useEditorTrafficStore } from '../../stores/editorTrafficStore';
import { useEditorPathFollowerStore } from '../../stores/editorPathFollowerStore';
import { useEditorTrafficScenarioStore } from '../../stores/editorTrafficScenarioStore';
import { useEditorLandmarkStore } from '../../stores/editorLandmarkStore';
import { useEditorCollectibleStore } from '../../stores/editorCollectibleStore';
import { useEditorBoostPadStore } from '../../stores/editorBoostPadStore';
import { useEditorSurfaceStore } from '../../stores/editorSurfaceStore';
import { useEditorCollisionStore } from '../../stores/editorCollisionStore';
import { useEditorAnimationStore } from '../../stores/editorAnimationStore';
import { useEditorPortalStore } from '../../stores/editorPortalStore';
import { useEditorMapPointStore } from '../../stores/editorMapPointStore';
import { useEditorLayoutStore } from '../../stores/editorLayoutStore';
import { useEditorPoliCharacterStore } from '../../stores/editorPoliCharacterStore';
import { useEditorToolStore } from '../../stores/editorToolStore';
import { useEditorBoostStore, getBoostConfig } from '../../stores/editorBoostStore';
import { syncEditorQuests } from '../quest/editorQuestToQuest';

// Phase 85 — Editor Mode core architecture. A single registry describing every editable
// content domain (each backed by its own existing store) with serialize / deserialize /
// clear hooks. This is the foundation the unified project Export/Import builds on, and the
// extension point future editors (NPC / Quest / Trigger / Battle / Activity) register into.
// No source files are written — everything round-trips through the live stores + localStorage.

export interface EditorContentDomain {
  id: string;
  label: string;
  serialize: () => unknown;            // current live state → plain JSON
  deserialize: (data: unknown) => void; // load JSON into the store (which then persists)
  clear: () => void;                   // reset this domain to empty / default
  summary: () => string;               // short status line for the UI
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object';

export const EDITOR_CONTENT_DOMAINS: EditorContentDomain[] = [
  {
    id: 'sceneEdit',
    label: 'Scene Edits',
    serialize: () => {
      const s = useSceneEditStore.getState();
      return { overrides: s.overrides, deleted: s.deleted, added: s.added, addedYokai: s.addedYokai };
    },
    deserialize: (data) => { if (isObj(data)) useSceneEditStore.getState().importPersist(data); },
    clear: () => useSceneEditStore.getState().resetAll(),
    summary: () => {
      const s = useSceneEditStore.getState();
      return `${Object.keys(s.overrides).length} edits · ${s.added.length} models · ${s.addedYokai.length} yokai · ${Object.keys(s.deleted).length} hidden`;
    },
  },
  {
    id: 'yokaiEdit',
    label: 'Yokai Attributes',
    serialize: () => ({ overrides: useYokaiEditStore.getState().overrides }),
    deserialize: (data) => {
      if (isObj(data) && isObj(data.overrides)) {
        useYokaiEditStore.setState({ overrides: data.overrides as Record<string, YokaiOverride> });
      }
    },
    clear: () => useYokaiEditStore.getState().resetAll(),
    summary: () => `${Object.keys(useYokaiEditStore.getState().overrides).length} yokai overridden`,
  },
  {
    id: 'modelStudio',
    label: 'Model Studio',
    serialize: () => ({ overrides: useModelStudioStore.getState().overrides }),
    deserialize: (data) => {
      if (isObj(data) && isObj(data.overrides)) {
        useModelStudioStore.setState({ overrides: data.overrides as Record<string, ModelAssetOverride> });
      }
    },
    clear: () => useModelStudioStore.getState().resetAll(),
    summary: () => `${Object.keys(useModelStudioStore.getState().overrides).length} models tuned`,
  },
  {
    id: 'llmSettings',
    label: 'LLM Settings',
    serialize: () => {
      const { baseUrl, autoGenerate, intervalSec, populateYokai, yokaiLimit, takeover } = useLLMSettingsStore.getState();
      return { baseUrl, autoGenerate, intervalSec, populateYokai, yokaiLimit, takeover } satisfies LLMSettings;
    },
    deserialize: (data) => {
      if (!isObj(data)) return;
      const p = data as Partial<LLMSettings>;
      useLLMSettingsStore.setState({
        ...(typeof p.baseUrl === 'string' ? { baseUrl: p.baseUrl } : {}),
        ...(typeof p.autoGenerate === 'boolean' ? { autoGenerate: p.autoGenerate } : {}),
        ...(typeof p.intervalSec === 'number' ? { intervalSec: p.intervalSec } : {}),
        ...(typeof p.populateYokai === 'boolean' ? { populateYokai: p.populateYokai } : {}),
        ...(typeof p.yokaiLimit === 'number' ? { yokaiLimit: p.yokaiLimit } : {}),
        ...(typeof p.takeover === 'boolean' ? { takeover: p.takeover } : {}),
      });
    },
    clear: () => useLLMSettingsStore.getState().reset(),
    summary: () => {
      const s = useLLMSettingsStore.getState();
      return `${s.baseUrl}${s.autoGenerate ? ` · auto/${s.intervalSec}s` : ''}`;
    },
  },
  {
    id: 'generatedContent',
    label: 'Generated World Packs',
    serialize: () => useGeneratedContentStore.getState().getSaveData(),
    deserialize: (data) => {
      if (isObj(data)) useGeneratedContentStore.getState().loadAppliedPacksFromSave(data as Partial<GeneratedContentSaveData>);
    },
    clear: () => useGeneratedContentStore.getState().reset(),
    summary: () => {
      const s = useGeneratedContentStore.getState();
      return `${s.approvedDrafts.length} approved · ${s.appliedPackIds.length} applied`;
    },
  },
  {
    id: 'generatedYokai',
    label: 'Generated Yokai',
    serialize: () => {
      const s = useGeneratedYokaiStore.getState();
      return {
        definitions: s.definitions,
        modelProfiles: s.modelProfiles,
        codexProfiles: s.codexProfiles,
        encounterLevels: s.encounterLevels,
        behaviors: s.behaviors,
        spawnYokaiMap: s.spawnYokaiMap,
      } satisfies GeneratedYokaiData;
    },
    deserialize: (data) => {
      if (isObj(data)) useGeneratedYokaiStore.getState().importState(data as Partial<GeneratedYokaiData>);
    },
    clear: () => useGeneratedYokaiStore.getState().reset(),
    summary: () => `${Object.keys(useGeneratedYokaiStore.getState().definitions).length} designed yokai`,
  },
  {
    id: 'editorNpc',
    label: 'NPCs & Dialogue',
    serialize: () => {
      const s = useEditorNpcStore.getState();
      return { addedNpcs: s.addedNpcs, dialogueTrees: s.dialogueTrees };
    },
    deserialize: (data) => { if (isObj(data)) useEditorNpcStore.getState().importState(data); },
    clear: () => useEditorNpcStore.getState().reset(),
    summary: () => {
      const s = useEditorNpcStore.getState();
      return `${s.addedNpcs.length} NPCs · ${Object.keys(s.dialogueTrees).length} dialogues`;
    },
  },
  {
    id: 'editorYokaiSpawn',
    label: 'Yokai Spawns',
    serialize: () => ({ rules: useEditorYokaiStore.getState().rules }),
    deserialize: (data) => { if (isObj(data)) useEditorYokaiStore.getState().importState(data); },
    clear: () => useEditorYokaiStore.getState().reset(),
    summary: () => `${useEditorYokaiStore.getState().rules.length} spawns`,
  },
  {
    id: 'editorTrigger',
    label: 'Triggers',
    serialize: () => { const s = useEditorTriggerStore.getState(); return { triggers: s.triggers, firedOnce: s.firedOnce }; },
    deserialize: (data) => { if (isObj(data)) useEditorTriggerStore.getState().importState(data); },
    clear: () => useEditorTriggerStore.getState().reset(),
    summary: () => `${useEditorTriggerStore.getState().triggers.length} triggers`,
  },
  {
    id: 'editorEncounter',
    label: 'Battle Encounters',
    serialize: () => ({ encounters: useEditorEncounterStore.getState().encounters }),
    deserialize: (data) => { if (isObj(data)) useEditorEncounterStore.getState().importState(data); },
    clear: () => useEditorEncounterStore.getState().reset(),
    summary: () => `${useEditorEncounterStore.getState().encounters.length} encounters`,
  },
  {
    id: 'editorQuest',
    label: 'Quests (authored)',
    serialize: () => ({ quests: useEditorQuestStore.getState().quests }),
    deserialize: (data) => { if (isObj(data)) { useEditorQuestStore.getState().importState(data); syncEditorQuests(); } },
    clear: () => useEditorQuestStore.getState().reset(),
    summary: () => `${useEditorQuestStore.getState().quests.length} authored quests`,
  },
  {
    id: 'editorActivity',
    label: 'Activities',
    serialize: () => ({ activities: useEditorActivityStore.getState().activities }),
    deserialize: (data) => { if (isObj(data)) useEditorActivityStore.getState().importState(data); },
    clear: () => useEditorActivityStore.getState().reset(),
    summary: () => `${useEditorActivityStore.getState().activities.length} activities`,
  },
  {
    id: 'activityAuto',
    label: 'Ambient Mini-games',
    serialize: () => {
      const s = useActivityAutoStore.getState();
      return { enabled: s.enabled, checkIntervalSec: s.checkIntervalSec, spawnChance: s.spawnChance, minGapSec: s.minGapSec, ambientTriggerTypes: s.ambientTriggerTypes } satisfies ActivityAutoConfig;
    },
    deserialize: (data) => {
      if (!isObj(data)) return;
      const p = data as Partial<ActivityAutoConfig>;
      const st = useActivityAutoStore.getState();
      if (typeof p.enabled === 'boolean') st.setEnabled(p.enabled);
      st.setConfig({
        ...(typeof p.checkIntervalSec === 'number' ? { checkIntervalSec: p.checkIntervalSec } : {}),
        ...(typeof p.spawnChance === 'number' ? { spawnChance: p.spawnChance } : {}),
        ...(typeof p.minGapSec === 'number' ? { minGapSec: p.minGapSec } : {}),
      });
      if (Array.isArray(p.ambientTriggerTypes)) useActivityAutoStore.setState({ ambientTriggerTypes: p.ambientTriggerTypes });
    },
    clear: () => useActivityAutoStore.getState().reset(),
    summary: () => {
      const s = useActivityAutoStore.getState();
      return s.enabled ? `auto · every ${s.checkIntervalSec}s · p=${s.spawnChance}` : 'off';
    },
  },
  {
    id: 'questDirector',
    label: 'Quest Director',
    serialize: () => {
      const s = useQuestDirectorStore.getState();
      return { enabled: s.enabled, targetAvailable: s.targetAvailable, maxActiveGenerated: s.maxActiveGenerated, checkIntervalSec: s.checkIntervalSec, useLLM: s.useLLM, levelWindow: s.levelWindow } satisfies QuestDirectorConfig;
    },
    deserialize: (data) => {
      if (!isObj(data)) return;
      const p = data as Partial<QuestDirectorConfig>;
      const st = useQuestDirectorStore.getState();
      if (typeof p.enabled === 'boolean') st.setEnabled(p.enabled);
      st.setConfig({
        ...(typeof p.targetAvailable === 'number' ? { targetAvailable: p.targetAvailable } : {}),
        ...(typeof p.maxActiveGenerated === 'number' ? { maxActiveGenerated: p.maxActiveGenerated } : {}),
        ...(typeof p.checkIntervalSec === 'number' ? { checkIntervalSec: p.checkIntervalSec } : {}),
        ...(typeof p.useLLM === 'boolean' ? { useLLM: p.useLLM } : {}),
        ...(typeof p.levelWindow === 'number' ? { levelWindow: p.levelWindow } : {}),
      });
    },
    clear: () => useQuestDirectorStore.getState().reset(),
    summary: () => {
      const s = useQuestDirectorStore.getState();
      return s.enabled ? `auto · keep ${s.targetAvailable} · ${s.useLLM ? 'LLM+tpl' : 'tpl'}` : 'off';
    },
  },
  {
    id: 'editorEnvironment',
    label: 'Environment / Sky',
    serialize: () => {
      const s = useEditorEnvironmentStore.getState();
      return { overrides: s.overrides, defaultMode: s.defaultMode };
    },
    deserialize: (data) => { if (isObj(data)) useEditorEnvironmentStore.getState().importState(data); },
    clear: () => useEditorEnvironmentStore.getState().reset(),
    summary: () => {
      const s = useEditorEnvironmentStore.getState();
      return `${Object.keys(s.overrides).length} areas tuned · default ${s.defaultMode}`;
    },
  },
  {
    id: 'editorPath',
    label: 'Paths',
    serialize: () => ({ paths: useEditorPathStore.getState().paths }),
    deserialize: (data) => { if (isObj(data)) useEditorPathStore.getState().importState(data as never); },
    clear: () => useEditorPathStore.getState().reset(),
    summary: () => `${useEditorPathStore.getState().paths.length} paths`,
  },
  {
    id: 'editorPathFollower',
    label: 'Path Followers',
    serialize: () => ({ followers: useEditorPathFollowerStore.getState().followers }),
    deserialize: (data) => { if (isObj(data)) useEditorPathFollowerStore.getState().importState(data as never); },
    clear: () => useEditorPathFollowerStore.getState().reset(),
    summary: () => `${useEditorPathFollowerStore.getState().followers.length} followers`,
  },
  {
    id: 'editorIncident',
    label: 'Incidents',
    serialize: () => ({ incidents: useEditorIncidentStore.getState().incidents }),
    deserialize: (data) => { if (isObj(data)) useEditorIncidentStore.getState().importState(data as never); },
    clear: () => useEditorIncidentStore.getState().reset(),
    summary: () => `${useEditorIncidentStore.getState().incidents.length} incidents`,
  },
  {
    id: 'editorTraffic',
    label: 'Traffic',
    serialize: () => {
      const s = useEditorTrafficStore.getState();
      return { vehicles: s.vehicles, signals: s.signals, roads: s.roads, crosswalks: s.crosswalks, emergencyYield: s.emergencyYield, vehicleIncidents: s.vehicleIncidents, vehicleIncidentEverySec: s.vehicleIncidentEverySec };
    },
    deserialize: (data) => { if (isObj(data)) useEditorTrafficStore.getState().importState(data as never); },
    clear: () => useEditorTrafficStore.getState().reset(),
    summary: () => {
      const s = useEditorTrafficStore.getState();
      return `${s.roads.length} roads · ${s.vehicles.length} vehicles · ${s.signals.length} signals · ${s.crosswalks.length} crosswalks`;
    },
  },
  {
    id: 'editorTrafficScenario',
    label: 'Traffic Scenarios',
    serialize: () => {
      const s = useEditorTrafficScenarioStore.getState();
      return { scenarios: s.scenarios, enabled: s.enabled, intervalSec: s.intervalSec, maxConcurrent: s.maxConcurrent };
    },
    deserialize: (data) => { if (isObj(data)) useEditorTrafficScenarioStore.getState().importState(data as never); },
    clear: () => useEditorTrafficScenarioStore.getState().reset(),
    summary: () => `${useEditorTrafficScenarioStore.getState().scenarios.length} scenarios`,
  },
  {
    id: 'editorLandmark',
    label: 'Landmarks',
    serialize: () => ({ landmarks: useEditorLandmarkStore.getState().landmarks }),
    deserialize: (data) => { if (isObj(data)) useEditorLandmarkStore.getState().importState(data as never); },
    clear: () => useEditorLandmarkStore.getState().reset(),
    summary: () => `${useEditorLandmarkStore.getState().landmarks.length} landmarks`,
  },
  {
    id: 'editorCollectible',
    label: 'Collectibles',
    serialize: () => {
      const s = useEditorCollectibleStore.getState();
      return { types: s.types, resources: s.resources };
    },
    deserialize: (data) => { if (isObj(data)) useEditorCollectibleStore.getState().importState(data as never); },
    clear: () => useEditorCollectibleStore.getState().reset(),
    summary: () => {
      const s = useEditorCollectibleStore.getState();
      return `${s.types.length} types · ${s.resources.length} resources`;
    },
  },
  {
    id: 'editorBoostPad',
    label: 'Boost Pads',
    serialize: () => ({ pads: useEditorBoostPadStore.getState().pads }),
    deserialize: (data) => { if (isObj(data)) useEditorBoostPadStore.getState().importState(data as never); },
    clear: () => useEditorBoostPadStore.getState().reset(),
    summary: () => `${useEditorBoostPadStore.getState().pads.length} boost pads`,
  },
  {
    id: 'editorSurface',
    label: 'Surfaces',
    serialize: () => {
      const s = useEditorSurfaceStore.getState();
      return { surfaces: s.surfaces, zones: s.zones };
    },
    deserialize: (data) => { if (isObj(data)) useEditorSurfaceStore.getState().importState(data as never); },
    clear: () => useEditorSurfaceStore.getState().reset(),
    summary: () => {
      const s = useEditorSurfaceStore.getState();
      return `${s.surfaces.length} surfaces · ${s.zones.length} zones`;
    },
  },
  {
    id: 'editorCollision',
    label: 'Collision Reactions',
    serialize: () => {
      const s = useEditorCollisionStore.getState();
      return { objects: s.objects, rules: s.rules };
    },
    deserialize: (data) => { if (isObj(data)) useEditorCollisionStore.getState().importState(data as never); },
    clear: () => useEditorCollisionStore.getState().reset(),
    summary: () => {
      const s = useEditorCollisionStore.getState();
      return `${s.objects.length} objects · ${s.rules.length} rules`;
    },
  },
  {
    id: 'editorAnimation',
    label: 'Animations',
    serialize: () => {
      const s = useEditorAnimationStore.getState();
      return { definitions: s.definitions, profiles: s.profiles };
    },
    deserialize: (data) => { if (isObj(data)) useEditorAnimationStore.getState().importState(data as never); },
    clear: () => useEditorAnimationStore.getState().reset(),
    summary: () => `${useEditorAnimationStore.getState().definitions.length} animations`,
  },
  {
    id: 'editorPortal',
    label: 'Portals',
    serialize: () => ({ portals: useEditorPortalStore.getState().portals }),
    deserialize: (data) => { if (isObj(data)) useEditorPortalStore.getState().importState(data as never); },
    clear: () => useEditorPortalStore.getState().reset(),
    summary: () => `${useEditorPortalStore.getState().portals.length} portals`,
  },
  {
    id: 'editorMapPoint',
    label: 'Map Points',
    serialize: () => ({ points: useEditorMapPointStore.getState().points }),
    deserialize: (data) => { if (isObj(data)) useEditorMapPointStore.getState().importState(data as never); },
    clear: () => useEditorMapPointStore.getState().reset(),
    summary: () => `${useEditorMapPointStore.getState().points.length} map points`,
  },
  {
    id: 'editorLayout',
    label: 'Layout',
    serialize: () => {
      const s = useEditorLayoutStore.getState();
      return { presets: s.presets, activePresetId: s.activePresetId };
    },
    deserialize: (data) => { if (isObj(data)) useEditorLayoutStore.getState().importState(data as never); },
    clear: () => useEditorLayoutStore.getState().reset(),
    summary: () => {
      const s = useEditorLayoutStore.getState();
      const n = Object.values(s.presets).reduce((a, list) => a + list.length, 0);
      return `${n} presets across ${Object.keys(s.presets).length} areas`;
    },
  },
  {
    id: 'editorPoliCharacter',
    label: 'Characters',
    serialize: () => ({ overrides: useEditorPoliCharacterStore.getState().overrides }),
    deserialize: (data) => { if (isObj(data)) useEditorPoliCharacterStore.getState().importState(data as never); },
    clear: () => useEditorPoliCharacterStore.getState().reset(),
    summary: () => `${Object.keys(useEditorPoliCharacterStore.getState().overrides).length} character overrides`,
  },
  {
    id: 'editorTool',
    label: 'Tools',
    serialize: () => {
      const s = useEditorToolStore.getState();
      return { tools: s.tools, upgrades: s.upgrades };
    },
    deserialize: (data) => { if (isObj(data)) useEditorToolStore.getState().importState(data as never); },
    clear: () => useEditorToolStore.getState().reset(),
    summary: () => `${useEditorToolStore.getState().tools.length} tools`,
  },
  {
    id: 'editorBoost',
    label: 'Boost Config',
    serialize: () => getBoostConfig(),
    deserialize: (data) => { if (isObj(data)) useEditorBoostStore.getState().importState(data as never); },
    clear: () => useEditorBoostStore.getState().reset(),
    summary: () => `boost meter max ${useEditorBoostStore.getState().meterMax}`,
  },
];

// ── Unified project file ────────────────────────────────────────────────────
export const EDITOR_PROJECT_KIND = 'lost-yokai-editor-project' as const;
export const EDITOR_PROJECT_VERSION = 1 as const;

export interface EditorProjectFile {
  kind: typeof EDITOR_PROJECT_KIND;
  version: typeof EDITOR_PROJECT_VERSION;
  exportedAt: string;
  domains: Record<string, unknown>;
}

// Snapshot every domain into a single portable project file.
export function exportEditorProject(): EditorProjectFile {
  const domains: Record<string, unknown> = {};
  for (const d of EDITOR_CONTENT_DOMAINS) {
    try { domains[d.id] = d.serialize(); } catch { /* skip a failing domain */ }
  }
  return { kind: EDITOR_PROJECT_KIND, version: EDITOR_PROJECT_VERSION, exportedAt: new Date().toISOString(), domains };
}

// Load a project file back into the live stores. Each domain is independent (one bad
// domain doesn't abort the rest); unknown / missing domains are skipped and reported.
export function importEditorProject(file: unknown, opts?: { only?: string[] }): { applied: string[]; skipped: string[] } {
  const applied: string[] = [];
  const skipped: string[] = [];
  if (!isObj(file) || file.kind !== EDITOR_PROJECT_KIND || !isObj(file.domains)) {
    return { applied, skipped: ['(invalid project file)'] };
  }
  const domains = file.domains as Record<string, unknown>;
  for (const d of EDITOR_CONTENT_DOMAINS) {
    if (opts?.only && !opts.only.includes(d.id)) continue;
    if (!(d.id in domains)) { skipped.push(d.id); continue; }
    try { d.deserialize(domains[d.id]); applied.push(d.id); }
    catch { skipped.push(d.id); }
  }
  return { applied, skipped };
}

// ── Per-domain single-file IO (Phase 101) ──────────────────────────────────
export const EDITOR_DOMAIN_KIND = 'lost-yokai-editor-domain' as const;

export interface EditorDomainFile {
  kind: typeof EDITOR_DOMAIN_KIND;
  domain: string;
  version: typeof EDITOR_PROJECT_VERSION;
  exportedAt: string;
  data: unknown;
}

export function getDomain(id: string): EditorContentDomain | undefined {
  return EDITOR_CONTENT_DOMAINS.find((d) => d.id === id);
}

// Serialize ONE domain into its own portable file (`lost-yokai-<id>.json`).
export function exportDomainFile(id: string): EditorDomainFile | null {
  const d = getDomain(id);
  if (!d) return null;
  return { kind: EDITOR_DOMAIN_KIND, domain: id, version: EDITOR_PROJECT_VERSION, exportedAt: new Date().toISOString(), data: d.serialize() };
}

// Load a single-domain file back into its store. Accepts either the wrapped
// EditorDomainFile or a bare serialized payload when `fallbackId` is provided.
export function importDomainFile(file: unknown, fallbackId?: string): { ok: boolean; domain?: string; error?: string } {
  if (isObj(file) && file.kind === EDITOR_DOMAIN_KIND && typeof file.domain === 'string') {
    const d = getDomain(file.domain);
    if (!d) return { ok: false, error: `unknown domain "${file.domain}"` };
    try { d.deserialize(file.data); return { ok: true, domain: file.domain }; }
    catch { return { ok: false, error: `failed to load "${file.domain}"` }; }
  }
  // Bare payload → use the explicitly chosen domain.
  if (fallbackId) {
    const d = getDomain(fallbackId);
    if (!d) return { ok: false, error: `unknown domain "${fallbackId}"` };
    try { d.deserialize(file); return { ok: true, domain: fallbackId }; }
    catch { return { ok: false, error: `failed to load "${fallbackId}"` }; }
  }
  return { ok: false, error: 'not a domain file (missing kind/domain)' };
}

// Reset some / all editor domains to their empty/default state.
export function clearEditorContent(only?: string[]): void {
  for (const d of EDITOR_CONTENT_DOMAINS) {
    if (only && !only.includes(d.id)) continue;
    try { d.clear(); } catch { /* ignore */ }
  }
}
