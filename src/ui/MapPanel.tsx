import { useMemo, useState } from 'react';
import {
  Building2,
  CircleDot,
  Compass,
  Flag,
  Link2,
  Lock,
  MapPinned,
  Mountain,
  Navigation,
  Plane,
  Route,
  Search,
  ShoppingBag,
  Sparkles,
  Swords,
  Trees,
  Waves,
  X,
} from 'lucide-react';
import { usePlayerStore } from '../stores/playerStore';
import { useWorldStore } from '../stores/worldStore';
import { useQuestStore } from '../stores/questStore';
import { useInventoryStore } from '../stores/inventoryStore';
import { SEED_AREAS } from '../data/areas';
import { SEED_MAP_MARKERS } from '../data/mapMarkers';
import { AREA_CONTENT_DEFS } from '../data/areaDefs';
import { DEBUG_EXPLORATION_ENABLED } from '../game/debug/debugMode';

interface MapPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

type AreaGroup = 'Campus' | 'Town' | 'Forest' | 'Mountain' | 'Coast' | 'Highway' | 'Air';

const GROUP_STYLES: Record<
  AreaGroup,
  { icon: typeof Building2; ring: string; chip: string; dot: string; glow: string }
> = {
  Campus: { icon: Building2, ring: 'ring-sky-400/70', chip: 'from-sky-500/20 to-sky-500/5 text-sky-200 border-sky-500/40', dot: 'bg-sky-400', glow: 'shadow-sky-500/30' },
  Town: { icon: ShoppingBag, ring: 'ring-amber-400/70', chip: 'from-amber-500/20 to-amber-500/5 text-amber-200 border-amber-500/40', dot: 'bg-amber-400', glow: 'shadow-amber-500/30' },
  Forest: { icon: Trees, ring: 'ring-emerald-400/70', chip: 'from-emerald-500/20 to-emerald-500/5 text-emerald-200 border-emerald-500/40', dot: 'bg-emerald-400', glow: 'shadow-emerald-500/30' },
  Mountain: { icon: Mountain, ring: 'ring-stone-300/70', chip: 'from-stone-400/20 to-stone-400/5 text-stone-200 border-stone-400/40', dot: 'bg-stone-300', glow: 'shadow-stone-400/30' },
  Coast: { icon: Waves, ring: 'ring-cyan-400/70', chip: 'from-cyan-500/20 to-cyan-500/5 text-cyan-200 border-cyan-500/40', dot: 'bg-cyan-400', glow: 'shadow-cyan-500/30' },
  Highway: { icon: Route, ring: 'ring-zinc-300/70', chip: 'from-zinc-400/20 to-zinc-400/5 text-zinc-200 border-zinc-400/40', dot: 'bg-zinc-300', glow: 'shadow-zinc-400/30' },
  Air: { icon: Plane, ring: 'ring-indigo-400/70', chip: 'from-indigo-500/20 to-indigo-500/5 text-indigo-200 border-indigo-500/40', dot: 'bg-indigo-400', glow: 'shadow-indigo-500/30' },
};

const GROUP_ORDER: AreaGroup[] = ['Campus', 'Town', 'Forest', 'Mountain', 'Coast', 'Highway', 'Air'];

function getAreaGroup(areaId: string): AreaGroup {
  if (areaId.includes('airport') || areaId.includes('runway') || areaId.includes('terminal') || areaId.includes('sky') || areaId.includes('cloud')) return 'Air';
  if (areaId.includes('highway') || areaId.includes('roadside')) return 'Highway';
  if (areaId.includes('beach') || areaId.includes('harbor') || areaId.includes('offshore') || areaId.includes('sand') || areaId.includes('sea') || areaId.includes('island')) return 'Coast';
  if (areaId.includes('mountain') || areaId.includes('hill')) return 'Mountain';
  if (areaId.includes('forest') || areaId.includes('bamboo') || areaId.includes('grove') || areaId.includes('shrine')) return 'Forest';
  if (areaId.includes('residential') || areaId.includes('commercial') || areaId.includes('shopping') || areaId.includes('farm') || areaId.includes('meadow') || areaId.includes('alley') || areaId.includes('cafeteria')) return 'Town';
  return 'Campus';
}

function isAreaLocked(areaId: string): boolean {
  if (DEBUG_EXPLORATION_ENABLED) return false;
  const area = SEED_AREAS.find((a) => a.id === areaId);
  if (!area?.unlockCondition) return false;
  const { type, targetId } = area.unlockCondition;
  if (type === 'questCompleted') {
    return useQuestStore.getState().getQuestById(targetId)?.status !== 'Completed';
  }
  if (type === 'hasItem') {
    return !useInventoryStore.getState().hasItem(targetId);
  }
  return false;
}

function markerIcon(type: string) {
  if (type === 'danger') return Swords;
  if (type === 'quest') return Flag;
  if (type === 'shop') return ShoppingBag;
  return CircleDot;
}

export const MapPanel = ({ isOpen, onClose }: MapPanelProps) => {
  const currentAreaId = usePlayerStore((s) => s.currentAreaId);
  const travelToArea = usePlayerStore((s) => s.travelToArea);
  const discoveredAreaIds = useWorldStore((s) => s.discoveredAreaIds);
  const discoverArea = useWorldStore((s) => s.discoverArea);
  const [selectedAreaId, setSelectedAreaId] = useState(currentAreaId);
  const [query, setQuery] = useState('');

  const groupedAreas = useMemo(
    () =>
      GROUP_ORDER.map((group) => ({
        group,
        areas: SEED_AREAS.filter((a) => getAreaGroup(a.id) === group),
      })).filter((entry) => entry.areas.length > 0),
    [],
  );

  if (!isOpen) return null;

  const selectedArea = SEED_AREAS.find((a) => a.id === selectedAreaId) ?? SEED_AREAS[0];
  const selectedGroup = getAreaGroup(selectedArea.id);
  const selectedStyle = GROUP_STYLES[selectedGroup];
  const SelectedIcon = selectedStyle.icon;
  const selectedMarkers = SEED_MAP_MARKERS.filter((m) => m.areaId === selectedArea.id);
  const selectedLocked = isAreaLocked(selectedArea.id);
  const selectedDiscovered = DEBUG_EXPLORATION_ENABLED || discoveredAreaIds.includes(selectedArea.id);
  const connectedSet = new Set(selectedArea.connectedAreas);
  const def = AREA_CONTENT_DEFS.find((d) => d.areaId === selectedArea.id);
  const q = query.trim().toLowerCase();

  const teleport = () => {
    if (!DEBUG_EXPLORATION_ENABLED && selectedLocked) return;
    travelToArea(selectedArea.id, selectedArea.spawnPoint);
    discoverArea(selectedArea.id);
    onClose();
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
      <div className="flex h-[86vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-950/95 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-indigo-900/40 via-slate-900 to-slate-900 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-500/15 ring-1 ring-yellow-400/40">
              <Compass className="h-6 w-6 text-yellow-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-50">World Map</h2>
              <p className="text-xs text-slate-400">
                {discoveredAreaIds.length} / {SEED_AREAS.length} discovered · all regions selectable
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search area…"
                className="w-48 rounded-lg border border-slate-700 bg-slate-900 py-1.5 pl-8 pr-2 text-sm text-slate-200 placeholder:text-slate-500 focus:border-yellow-500/60 focus:outline-none"
              />
            </div>
            <button
              onClick={onClose}
              type="button"
              aria-label="Close map"
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1">
          {/* Region board */}
          <div className="min-h-0 flex-1 overflow-auto p-4">
            <div className="flex gap-4">
              {groupedAreas.map(({ group, areas }) => {
                const style = GROUP_STYLES[group];
                const GroupIcon = style.icon;
                const visible = areas.filter((a) => !q || a.name.toLowerCase().includes(q));
                return (
                  <div key={group} className="w-[210px] shrink-0">
                    <div className={`mb-3 flex items-center justify-between rounded-lg border bg-gradient-to-b px-3 py-2 text-sm font-bold ${style.chip}`}>
                      <span className="flex items-center gap-2">
                        <GroupIcon className="h-4 w-4" /> {group}
                      </span>
                      <span className="text-xs opacity-70">{areas.length}</span>
                    </div>
                    <div className="space-y-2">
                      {visible.map((area) => {
                        const isCurrent = area.id === currentAreaId;
                        const isSelected = area.id === selectedArea.id;
                        const isConnected = connectedSet.has(area.id);
                        const locked = isAreaLocked(area.id);
                        const discovered = DEBUG_EXPLORATION_ENABLED || discoveredAreaIds.includes(area.id);
                        const g = GROUP_STYLES[getAreaGroup(area.id)];
                        return (
                          <button
                            key={area.id}
                            type="button"
                            onClick={() => setSelectedAreaId(area.id)}
                            className={`group w-full rounded-xl border bg-slate-900/70 px-3 py-2.5 text-left transition-all hover:-translate-y-0.5 hover:bg-slate-900 ${
                              isSelected
                                ? `border-yellow-400/80 bg-yellow-400/10 shadow-lg ${g.glow}`
                                : isConnected
                                  ? `border-transparent ring-1 ${g.ring}`
                                  : 'border-slate-800'
                            } ${locked ? 'opacity-60' : ''}`}
                          >
                            <div className="flex items-center gap-2">
                              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${g.dot}`} />
                              <span className="flex-1 truncate text-sm font-semibold text-slate-100">
                                {area.name}
                              </span>
                              {isCurrent && <Navigation className="h-3.5 w-3.5 shrink-0 text-yellow-300" />}
                              {locked && <Lock className="h-3.5 w-3.5 shrink-0 text-red-300" />}
                            </div>
                            <div className="mt-1 flex items-center gap-2 pl-[18px] text-[10px] text-slate-500">
                              <span>Lv {area.recommendedLevel ?? '?'}</span>
                              {!discovered && <span className="text-slate-600">· unseen</span>}
                              {isConnected && !isSelected && (
                                <span className="flex items-center gap-0.5 text-slate-400">
                                  <Link2 className="h-3 w-3" /> linked
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                      {visible.length === 0 && (
                        <p className="px-1 py-2 text-xs text-slate-600">No match</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Details */}
          <aside className="flex w-[330px] shrink-0 flex-col border-l border-slate-800 bg-slate-900/40">
            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              <div className={`mb-3 inline-flex items-center gap-2 rounded-lg border bg-gradient-to-b px-3 py-1.5 text-xs font-bold ${selectedStyle.chip}`}>
                <SelectedIcon className="h-4 w-4" /> {selectedGroup}
              </div>
              <h3 className="flex items-center gap-2 text-2xl font-bold text-slate-50">
                <MapPinned className="h-5 w-5 text-yellow-300" />
                {selectedArea.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{selectedArea.description}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                {selectedArea.id === currentAreaId && <span className="rounded-md border border-yellow-500/50 bg-yellow-500/10 px-2 py-1 text-xs text-yellow-200">You are here</span>}
                <span className="rounded-md border border-slate-700 bg-slate-800/60 px-2 py-1 text-xs text-slate-300">Lv {selectedArea.recommendedLevel ?? '?'}</span>
                {selectedLocked && <span className="rounded-md border border-red-500/50 bg-red-500/10 px-2 py-1 text-xs text-red-200">Locked</span>}
                <span className={`rounded-md border px-2 py-1 text-xs ${selectedDiscovered ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200' : 'border-slate-700 bg-slate-800/60 text-slate-400'}`}>
                  {selectedDiscovered ? 'Discovered' : 'Unseen'}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2">
                {[
                  { icon: Search, color: 'text-sky-400', label: 'Explore', val: def?.explorationPoints?.length ?? 0 },
                  { icon: Sparkles, color: 'text-amber-400', label: 'Events', val: def?.randomEvents?.length ?? 0 },
                  { icon: Swords, color: 'text-red-400', label: 'Combat', val: (def?.encounters?.length ?? 0) + (def?.bossEncounters?.length ?? 0) },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border border-slate-800 bg-slate-900/60 p-2 text-center">
                    <s.icon className={`mx-auto mb-1 h-4 w-4 ${s.color}`} />
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{s.label}</div>
                    <div className="text-lg font-bold text-slate-100">{s.val}</div>
                  </div>
                ))}
              </div>

              {selectedMarkers.length > 0 && (
                <div className="mt-5 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                  <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Points of Interest</div>
                  <div className="space-y-2">
                    {selectedMarkers.map((marker) => {
                      const Icon = markerIcon(marker.type);
                      return (
                        <div key={marker.id} className="flex items-center gap-2 text-sm text-slate-300">
                          <Icon className="h-4 w-4 text-yellow-300" /> {marker.label}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-5 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                  <Link2 className="h-3.5 w-3.5" /> Connections
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedArea.connectedAreas.map((id) => {
                    const g = GROUP_STYLES[getAreaGroup(id)];
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedAreaId(id)}
                        className={`rounded-lg border border-slate-700 bg-slate-800/60 px-2.5 py-1 text-xs text-slate-200 transition-colors hover:border-slate-500 hover:bg-slate-800`}
                      >
                        <span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${g.dot}`} />
                        {SEED_AREAS.find((a) => a.id === id)?.name ?? id}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 p-4">
              <button
                type="button"
                onClick={teleport}
                disabled={!DEBUG_EXPLORATION_ENABLED && selectedLocked}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-yellow-500/60 bg-gradient-to-b from-yellow-500/25 to-yellow-500/10 px-4 py-3 text-sm font-bold text-yellow-100 transition-colors hover:from-yellow-500/35 hover:to-yellow-500/20 disabled:cursor-not-allowed disabled:border-slate-700 disabled:from-slate-900 disabled:to-slate-900 disabled:text-slate-600"
              >
                <Navigation className="h-4 w-4" />
                {selectedArea.id === currentAreaId ? 'You are here' : selectedLocked ? 'Locked' : 'Travel here'}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
