import { Heart, X } from 'lucide-react';
import { useFriendshipStore } from '../stores/friendshipStore';
import { useRecruitmentStore } from '../stores/recruitmentStore';
import { YOKAI_DEFINITIONS, getYokaiDefinition } from '../data/yokaiDefinitions';
import { rankFromLevel } from '../types/yokaiSocial';
import { YokaiStubSwatch } from './YokaiStubSwatch';

interface FriendshipPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FriendshipPanel = ({ isOpen, onClose }: FriendshipPanelProps) => {
  const discovery = useFriendshipStore((s) => s.discovery);
  const friendship = useFriendshipStore((s) => s.friendship);
  const openInteraction = useRecruitmentStore((s) => s.openInteraction);

  if (!isOpen) return null;

  const known = YOKAI_DEFINITIONS.filter((d) => {
    const st = discovery[d.id] ?? 'undiscovered';
    return st !== 'undiscovered';
  });

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md">
      <div className="flex h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-pink-700/50 bg-slate-950/95 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-pink-900/40 to-slate-900 px-6 py-4">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-pink-300" />
            <h2 className="text-xl font-bold text-slate-50">Friends</h2>
            <span className="ml-2 text-xs text-slate-500">{known.length} known</span>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"><X size={22} /></button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {known.length === 0 ? (
            <p className="py-10 text-center text-slate-500">No yokai met yet. Explore and observe yokai in the world.</p>
          ) : (
            <div className="space-y-2">
              {known.map((d) => {
                const lvl = friendship[d.id] ?? 0;
                const st = discovery[d.id] ?? 'seen';
                const rank = rankFromLevel(lvl);
                return (
                  <button
                    key={d.id}
                    onClick={() => openInteraction(d.id)}
                    className="flex w-full items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2.5 text-left hover:bg-slate-900"
                  >
                    <YokaiStubSwatch yokaiId={d.id} size={40} showStatus={false} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-semibold text-slate-100">{getYokaiDefinition(d.id)?.commonEnglishName ?? d.id}</span>
                        {st === 'recruited' && <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">recruited</span>}
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="capitalize">{rank}</span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                          <div className="h-full rounded-full bg-gradient-to-r from-pink-500 to-rose-400" style={{ width: `${lvl}%` }} />
                        </div>
                        <span className="tabular-nums">{lvl}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
