import { Heart, MessageCircle, Sparkles, UserPlus, X } from 'lucide-react';
import { useRecruitmentStore } from '../stores/recruitmentStore';
import { useFriendshipStore } from '../stores/friendshipStore';
import { useInventoryStore } from '../stores/inventoryStore';
import { getSpiritDefinition } from '../data/spiritDefinitions';
import { getSpiritFriendshipProfile } from '../data/spiritFriendshipProfiles';
import { getRecruitmentRule } from '../data/recruitmentRules';
import { getDiscoveryRule } from '../data/discoveryRules';
import { SEED_ITEMS } from '../data/items';
import { FRIENDSHIP_GAINS, rankFromLevel } from '../types/spiritSocial';
import { SpiritStubSwatch } from './SpiritStubSwatch';
import { autoSave } from '../game/save/autoSave';

const isDev = import.meta.env.DEV;
const FOOD_ITEM_IDS = ['item_chocolate_bar', 'item_bean_bun', 'item_rice_cracker_pack', 'item_herbal_tea', 'item_smooth_shell'];
const itemName = (id: string): string => SEED_ITEMS.find((i) => i.id === id)?.name ?? id;

export const SpiritInteractionPanel = () => {
  const spiritId = useRecruitmentStore((s) => s.interactingSpiritId);
  const close = useRecruitmentStore((s) => s.closeInteraction);
  const attemptRecruit = useRecruitmentStore((s) => s.attemptRecruit);
  const level = useFriendshipStore((s) => (spiritId ? s.friendship[spiritId] ?? 0 : 0));
  const status = useFriendshipStore((s) => (spiritId ? s.discovery[spiritId] ?? 'undiscovered' : 'undiscovered'));
  const items = useInventoryStore((s) => s.items);

  if (!spiritId) return null;

  const def = getSpiritDefinition(spiritId);
  const profile = def ? getSpiritFriendshipProfile(def.friendshipProfileId) : undefined;
  const rule = getRecruitmentRule(spiritId);
  const discovery = getDiscoveryRule(spiritId);
  const rank = rankFromLevel(level);
  const name = def?.commonEnglishName ?? spiritId;

  const ownedFood = FOOD_ITEM_IDS.filter((id) => (items[id] ?? 0) > 0);

  const talk = () => { useFriendshipStore.getState().addFriendship(spiritId, FRIENDSHIP_GAINS.talk); autoSave(); };
  const feed = (foodId: string) => { useFriendshipStore.getState().feed(spiritId, foodId); autoSave(); };
  const grantTestFood = () => {
    const fav = profile?.favoriteFoodIds[0] ?? FOOD_ITEM_IDS[0];
    useInventoryStore.getState().addItem(fav, 1);
  };

  const ruleSummary: string[] = [];
  if (rule) {
    ruleSummary.push(`Friendship ≥ ${rule.friendshipThreshold}`);
    rule.requiredQuestIds?.forEach((q) => ruleSummary.push(`Quest: ${q}`));
    rule.requiredItemIds?.forEach((i) => ruleSummary.push(`Item: ${itemName(i)}`));
    if (rule.requiredPlayerLevel) ruleSummary.push(`Player Lv ${rule.requiredPlayerLevel}`);
    if (rule.battleWinRequired) ruleSummary.push('Win a battle vs it');
    rule.specialConditionTags?.forEach((t) => ruleSummary.push(`Special: ${t}`));
  } else {
    ruleSummary.push('Friendship ≥ 40');
  }

  return (
    <div className="absolute inset-0 z-[65] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-pink-600/50 bg-slate-950/95 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-pink-900/40 to-slate-900 px-5 py-3">
          <div className="flex items-center gap-3">
            <SpiritStubSwatch spiritId={spiritId} size={44} />
            <div>
              <h2 className="text-lg font-bold text-slate-50">{name}</h2>
              <p className="text-xs capitalize text-slate-400">{status} · {rank}</p>
            </div>
          </div>
          <button onClick={close} aria-label="Close" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"><X size={20} /></button>
        </div>

        <div className="space-y-4 p-5">
          {/* Friendship bar */}
          <div>
            <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1"><Heart className="h-3.5 w-3.5 text-pink-400" /> Friendship</span>
              <span className="tabular-nums">{level}/100</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-gradient-to-r from-pink-500 to-rose-400 transition-all" style={{ width: `${level}%` }} />
            </div>
          </div>

          {discovery?.hint && <p className="text-xs italic text-slate-400">“{discovery.hint}”</p>}
          {profile && profile.favoriteFoodIds.length > 0 && (
            <p className="text-xs text-amber-300">★ Favorite food: {profile.favoriteFoodIds.map(itemName).join(', ')}</p>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            <button onClick={talk} className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-2 text-sm text-slate-100 hover:bg-slate-800">
              <MessageCircle className="h-4 w-4" /> Talk <span className="text-xs text-slate-400">+{FRIENDSHIP_GAINS.talk}</span>
            </button>
            {isDev && (
              <button onClick={grantTestFood} className="flex items-center gap-1.5 rounded-lg border border-violet-700/60 bg-violet-700/15 px-3 py-2 text-sm text-violet-200 hover:bg-violet-700/25">
                <Sparkles className="h-4 w-4" /> +test food
              </button>
            )}
          </div>

          {/* Feed */}
          <div>
            <div className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">Feed</div>
            {ownedFood.length === 0 ? (
              <p className="text-xs text-slate-600">No food in your bag. Pick some up{isDev ? ' or use “+test food”.' : '.'}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {ownedFood.map((fid) => {
                  const fav = profile?.favoriteFoodIds.includes(fid);
                  const dis = profile?.dislikedFoodIds.includes(fid);
                  return (
                    <button key={fid} onClick={() => feed(fid)} className={`rounded-lg border px-2.5 py-1.5 text-xs ${fav ? 'border-amber-500/60 bg-amber-500/10 text-amber-200' : dis ? 'border-red-500/50 bg-red-500/10 text-red-200' : 'border-slate-700 bg-slate-800/70 text-slate-200'} hover:brightness-110`}>
                      {fav ? '★ ' : dis ? '✕ ' : ''}{itemName(fid)} <span className="opacity-60">×{items[fid]}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recruit */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
            <div className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">Recruit requirements</div>
            <ul className="mb-2 text-xs text-slate-400">
              {ruleSummary.map((r, i) => <li key={i}>• {r}</li>)}
            </ul>
            <button onClick={() => attemptRecruit(spiritId)} className="flex w-full items-center justify-center gap-2 rounded-lg border border-pink-500/60 bg-gradient-to-b from-pink-500/25 to-pink-500/10 px-4 py-2.5 text-sm font-bold text-pink-100 hover:from-pink-500/35 hover:to-pink-500/20">
              <UserPlus className="h-4 w-4" /> Recruit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
