import { useMemo, useState } from 'react';
import {
  Building2,
  CircleDot,
  Flag,
  Lock,
  Map,
  MapPin,
  Mountain,
  Navigation,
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

type AreaGroup = 'Campus' | 'Forest' | 'Mountain' | 'Town' | 'Coast' | 'Highway';

const GROUP_STYLES: Record<AreaGroup, { color: string; icon: typeof MapPin }> = {
  Campus: { color: 'border-sky-500/50 bg-sky-500/10 text-sky-200', icon: Building2 },
  Forest: { color: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200', icon: Trees },
  Mountain: { color: 'border-stone-400/50 bg-stone-400/10 text-stone-200', icon: Mountain },
  Town: { color: 'border-amber-500/50 bg-amber-500/10 text-amber-200', icon: ShoppingBag },
  Coast: { color: 'border-cyan-500/50 bg-cyan-500/10 text-cyan-200', icon: Waves },
  Highway: { color: 'border-zinc-400/50 bg-zinc-400/10 text-zinc-200', icon: Route },
};

const GROUP_ORDER: AreaGroup[] = ['Campus', 'Forest', 'Mountain', 'Town', 'Coast', 'Highway'];

function getAreaGroup(areaId: string): AreaGroup {
  if (areaId.includes('highway') || areaId.includes('roadside')) return 'Highway';
  if (areaId.includes('beach') || areaId.includes('harbor') || areaId.includes('offshore')) return 'Coast';
  if (areaId.includes('mountain') || areaId.includes('hill')) return 'Mountain';
  if (areaId.includes('forest') || areaId.includes('bamboo') || areaId.includes('grove') || areaId.includes('shrine')) return 'Forest';
  if (areaId.includes('residential') || areaId.includes('commercial') || areaId.includes('shopping') || areaId.includes('farm') || areaId.includes('meadow')) return 'Town';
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

function getAreaInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export const MapPanel = ({ isOpen, onClose }: MapPanelProps) => {
  const currentAreaId = usePlayerStore((state) => state.currentAreaId);
  const travelToArea = usePlayerStore((state) => state.travelToArea);
  const discoveredAreaIds = useWorldStore((state) => state.discoveredAreaIds);
  const discoverArea = useWorldStore((state) => state.discoverArea);
  const [selectedAreaId, setSelectedAreaId] = useState(currentAreaId);

  const selectedArea = SEED_AREAS.find((area) => area.id === selectedAreaId) ?? SEED_AREAS[0];
  const selectedGroup = getAreaGroup(selectedArea.id);
  const selectedGroupStyle = GROUP_STYLES[selectedGroup];
  const SelectedGroupIcon = selectedGroupStyle.icon;
  const selectedMarkers = SEED_MAP_MARKERS.filter((marker) => marker.areaId === selectedArea.id);
  const selectedLocked = isAreaLocked(selectedArea.id);
  const selectedDiscovered = DEBUG_EXPLORATION_ENABLED || discoveredAreaIds.includes(selectedArea.id);

  const mapBounds = useMemo(() => {
    const positions = SEED_AREAS.map((area) => area.mapPosition ?? { x: 0, y: 0 });
    const xs = positions.map((position) => position.x);
    const ys = positions.map((position) => position.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    return {
      minX,
      maxX,
      minY,
      maxY,
      width: Math.max(1, maxX - minX),
      height: Math.max(1, maxY - minY),
    };
  }, []);

  const groupedAreas = useMemo(() => {
    return GROUP_ORDER.map((group) => ({
      group,
      areas: SEED_AREAS.filter((area) => getAreaGroup(area.id) === group),
    })).filter((entry) => entry.areas.length > 0);
  }, []);

  if (!isOpen) return null;

  const teleportToArea = () => {
    if (!DEBUG_EXPLORATION_ENABLED && selectedLocked) return;
    travelToArea(selectedArea.id, selectedArea.spawnPoint);
    discoverArea(selectedArea.id);
    onClose();
  };

  return (
    <div className="absolute inset-0 bg-black/65 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-950 border border-slate-700 w-full max-w-5xl h-[82vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 border border-yellow-500/40 bg-yellow-500/10 flex items-center justify-center">
              <Map className="h-5 w-5 text-yellow-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-100">Regional Map</h2>
              <p className="text-xs text-slate-500">
                {discoveredAreaIds.length} / {SEED_AREAS.length} discovered
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:bg-slate-900 hover:text-white transition-colors"
            type="button"
            aria-label="Close map"
          >
            <X size={22} />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[260px_1fr_300px]">
          <div className="min-h-0 overflow-y-auto border-r border-slate-800 p-3">
            {groupedAreas.map(({ group, areas }) => {
              const style = GROUP_STYLES[group];
              const GroupIcon = style.icon;
              return (
                <section key={group} className="mb-4">
                  <div className={`mb-2 flex items-center justify-between gap-2 border px-2 py-1.5 text-xs font-bold ${style.color}`}>
                    <div className="flex items-center gap-2">
                    <GroupIcon className="h-4 w-4" />
                    <span>{group}</span>
                    </div>
                    <span>{areas.length}</span>
                  </div>
                  <div className="space-y-1">
                    {areas.map((area) => {
                      const isCurrent = area.id === currentAreaId;
                      const isSelected = area.id === selectedArea.id;
                      const locked = isAreaLocked(area.id);
                      const discovered = DEBUG_EXPLORATION_ENABLED || discoveredAreaIds.includes(area.id);
                      return (
                        <button
                          key={area.id}
                          type="button"
                          onClick={() => setSelectedAreaId(area.id)}
                          className={`w-full border px-3 py-2 text-left transition-colors ${
                            isSelected
                              ? 'border-yellow-500/70 bg-yellow-500/10 text-yellow-100'
                              : 'border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-600 hover:bg-slate-900'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-semibold">{discovered ? area.name : 'Undiscovered Area'}</span>
                            <div className="flex items-center gap-1 text-slate-500">
                              {isCurrent && <Navigation className="h-3.5 w-3.5 text-yellow-300" />}
                              {locked && <Lock className="h-3.5 w-3.5 text-red-300" />}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          <div className="relative overflow-hidden bg-slate-900">
            <div className="absolute inset-0 opacity-40">
              <div className="h-full w-full bg-[linear-gradient(to_right,rgba(148,163,184,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.12)_1px,transparent_1px)] bg-[size:42px_42px]" />
            </div>
            <div className="relative h-full p-5">
              {SEED_AREAS.map((area) => {
                const group = getAreaGroup(area.id);
                const style = GROUP_STYLES[group];
                const locked = isAreaLocked(area.id);
                const isCurrent = area.id === currentAreaId;
                const isSelected = area.id === selectedArea.id;
                const discovered = DEBUG_EXPLORATION_ENABLED || discoveredAreaIds.includes(area.id);
                const areaPosition = area.mapPosition ?? { x: 0, y: 0 };
                const x = 7 + ((areaPosition.x - mapBounds.minX) / mapBounds.width) * 86;
                const y = 8 + ((areaPosition.y - mapBounds.minY) / mapBounds.height) * 84;

                return (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => setSelectedAreaId(area.id)}
                    className={`absolute min-h-8 min-w-8 -translate-x-1/2 -translate-y-1/2 border px-1.5 py-1 transition-transform hover:z-20 hover:scale-110 ${
                      isSelected ? 'border-yellow-300 bg-yellow-400 text-slate-950' : style.color
                    } ${locked ? 'opacity-45' : ''}`}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    aria-label={area.name}
                    title={area.name}
                  >
                    <span className="flex items-center gap-1">
                      {isCurrent ? <Navigation className="h-3.5 w-3.5" /> : discovered ? <MapPin className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                      <span className="text-[10px] font-bold leading-none">{getAreaInitials(area.name)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <aside className="min-h-0 overflow-y-auto border-l border-slate-800 p-5">
            <div className={`mb-4 inline-flex items-center gap-2 border px-2.5 py-1.5 text-xs font-bold ${selectedGroupStyle.color}`}>
              <SelectedGroupIcon className="h-4 w-4" />
              {selectedGroup}
            </div>
            <h3 className="text-2xl font-bold text-slate-100">{selectedDiscovered ? selectedArea.name : 'Undiscovered Area'}</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {selectedDiscovered ? selectedArea.description : 'This location has not been recorded yet.'}
            </p>

            {selectedDiscovered && (
              <div className="mt-5 grid grid-cols-3 gap-2">
                <div className="border border-slate-800 bg-slate-900/40 p-2 text-center">
                  <Search className="mx-auto mb-1 h-4 w-4 text-sky-400" />
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Explore</div>
                  <div className="text-lg font-bold text-slate-200">
                    {AREA_CONTENT_DEFS.find((d) => d.areaId === selectedArea.id)?.explorationPoints?.length ?? 0}
                  </div>
                </div>
                <div className="border border-slate-800 bg-slate-900/40 p-2 text-center">
                  <Sparkles className="mx-auto mb-1 h-4 w-4 text-amber-400" />
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Events</div>
                  <div className="text-lg font-bold text-slate-200">
                    {AREA_CONTENT_DEFS.find((d) => d.areaId === selectedArea.id)?.randomEvents?.length ?? 0}
                  </div>
                </div>
                <div className="border border-slate-800 bg-slate-900/40 p-2 text-center">
                  <Swords className="mx-auto mb-1 h-4 w-4 text-red-400" />
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Combat</div>
                  <div className="text-lg font-bold text-slate-200">
                    {(() => {
                      const def = AREA_CONTENT_DEFS.find((d) => d.areaId === selectedArea.id);
                      return (def?.encounters?.length ?? 0) + (def?.bossEncounters?.length ?? 0);
                    })()}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5 space-y-3 text-sm">
              <div className="border border-slate-800 bg-slate-900/70 p-3">
                <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Status</div>
                <div className="flex flex-wrap gap-2">
                  {selectedArea.id === currentAreaId && <span className="border border-yellow-500/50 bg-yellow-500/10 px-2 py-1 text-xs text-yellow-200">Current</span>}
                  {selectedLocked && <span className="border border-red-500/50 bg-red-500/10 px-2 py-1 text-xs text-red-200">Locked</span>}
                  {selectedDiscovered && <span className="border border-emerald-500/50 bg-emerald-500/10 px-2 py-1 text-xs text-emerald-200">Discovered</span>}
                  {DEBUG_EXPLORATION_ENABLED && <span className="border border-sky-500/50 bg-sky-500/10 px-2 py-1 text-xs text-sky-200">Debug Travel</span>}
                </div>
              </div>

              <div className="border border-slate-800 bg-slate-900/70 p-3">
                <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Markers</div>
                <div className="space-y-2">
                  {selectedMarkers.length > 0 ? selectedMarkers.map((marker) => {
                    const MarkerIcon = markerIcon(marker.type);
                    return (
                      <div key={marker.id} className="flex items-center gap-2 text-slate-300">
                        <MarkerIcon className="h-4 w-4 text-yellow-300" />
                        <span>{marker.label}</span>
                      </div>
                    );
                  }) : <p className="text-slate-500">No marker recorded.</p>}
                </div>
              </div>

              <div className="border border-slate-800 bg-slate-900/70 p-3">
                <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Connections</div>
                <div className="space-y-1 text-slate-300">
                  {selectedArea.connectedAreas.map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedAreaId(id)}
                      className="block text-left text-sm text-slate-300 hover:text-yellow-200"
                    >
                      {SEED_AREAS.find((area) => area.id === id)?.name ?? id}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={teleportToArea}
              disabled={!DEBUG_EXPLORATION_ENABLED && selectedLocked}
              className="mt-5 flex w-full items-center justify-center gap-2 border border-yellow-500/60 bg-yellow-500/15 px-4 py-3 text-sm font-bold text-yellow-100 transition-colors hover:bg-yellow-500/25 disabled:cursor-not-allowed disabled:border-slate-700 disabled:bg-slate-900 disabled:text-slate-600"
            >
              <Navigation className="h-4 w-4" />
              Travel to Area
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
};
