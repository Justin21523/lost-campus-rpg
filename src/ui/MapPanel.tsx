import { X, Map } from 'lucide-react';
import { usePlayerStore } from '../stores/playerStore';
import { useWorldStore } from '../stores/worldStore';
import { useQuestStore } from '../stores/questStore';
import { useInventoryStore } from '../stores/inventoryStore';
import { SEED_AREAS } from '../data/areas';
import { DEBUG_EXPLORATION_ENABLED } from '../game/debug/debugMode';

interface MapPanelProps {
  isOpen: boolean;
  onClose: () => void;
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

export const MapPanel = ({ isOpen, onClose }: MapPanelProps) => {
  const currentAreaId = usePlayerStore((state) => state.currentAreaId);
  const travelToArea = usePlayerStore((state) => state.travelToArea);
  const discoveredAreaIds = useWorldStore((state) => state.discoveredAreaIds);
  const discoverArea = useWorldStore((state) => state.discoverArea);

  if (!isOpen) return null;

  const teleportToArea = (area: (typeof SEED_AREAS)[number]) => {
    if (!DEBUG_EXPLORATION_ENABLED && isAreaLocked(area.id)) return;
    travelToArea(area.id, area.spawnPoint);
    discoverArea(area.id);
    onClose();
  };

  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-yellow-600/50 rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-yellow-600/30">
          <h2 className="text-2xl font-bold text-yellow-400 flex items-center gap-2">
            <Map className="w-6 h-6" /> Campus Map
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Area list */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {SEED_AREAS.map((area) => {
            const discovered = DEBUG_EXPLORATION_ENABLED || discoveredAreaIds.includes(area.id);
            const isCurrent = area.id === currentAreaId;
            const locked = isAreaLocked(area.id);

            return (
              <button
                key={area.id}
                type="button"
                onClick={() => teleportToArea(area)}
                disabled={!DEBUG_EXPLORATION_ENABLED && locked}
                className={`rounded-lg p-4 border transition-all ${
                  isCurrent
                    ? 'bg-yellow-600/15 border-yellow-500/60'
                    : discovered
                    ? 'bg-gray-800/50 border-gray-700'
                    : 'bg-gray-800/20 border-gray-800'
                } w-full text-left hover:border-yellow-500/60 hover:bg-yellow-600/10 disabled:cursor-not-allowed disabled:hover:border-gray-800 disabled:hover:bg-gray-800/20`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    {discovered ? (
                      <>
                        <h3
                          className={`font-bold ${
                            isCurrent ? 'text-yellow-300' : 'text-gray-200'
                          }`}
                        >
                          {isCurrent && <span className="mr-1">📍</span>}
                          {area.name}
                          {isCurrent && (
                            <span className="ml-2 text-xs text-yellow-500 font-normal">
                              You are here
                            </span>
                          )}
                        </h3>
                        <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                          {area.description}
                        </p>
                        {area.connectedAreas.length > 0 && (
                          <p className="text-xs text-gray-600 mt-2">
                            Connects to:{' '}
                            {area.connectedAreas
                              .map((id) => SEED_AREAS.find((a) => a.id === id)?.name ?? id)
                              .join(', ')}
                          </p>
                        )}
                        {DEBUG_EXPLORATION_ENABLED && (
                          <p className="mt-3 text-xs font-bold text-yellow-400">
                            Click to teleport
                          </p>
                        )}
                      </>
                    ) : (
                      <>
                        <h3 className="font-bold text-gray-600">???</h3>
                        <p className="text-xs text-gray-700 mt-1">Undiscovered area</p>
                      </>
                    )}
                  </div>
                  {locked && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-red-900/40 border border-red-700 text-red-400 shrink-0 ml-2">
                      🔒 Locked
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="border-t border-yellow-600/20 px-4 py-3 text-xs text-gray-500">
          Press [M] to close · Click an area to teleport · Discovered: {discoveredAreaIds.length} / {SEED_AREAS.length}
        </div>
      </div>
    </div>
  );
};
