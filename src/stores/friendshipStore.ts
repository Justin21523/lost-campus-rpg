import { create } from 'zustand';
import type {
  FriendshipAction,
  YokaiDiscoveryStatus,
  YokaiFriendshipRank,
} from '../types/yokaiSocial';
import { BEFRIEND_LEVEL, FRIENDSHIP_GAINS, rankFromLevel } from '../types/yokaiSocial';
import { getYokaiDefinition } from '../data/yokaiDefinitions';
import { getYokaiFriendshipProfile } from '../data/yokaiFriendshipProfiles';
import { useInventoryStore } from './inventoryStore';
import { grantExpToYokaiByDefId } from '../game/yokai/grantPartyExp';
import { notifyYokaiQuestProgress } from '../game/quest/yokaiQuestTracker';

export interface FriendshipSaveData {
  discovery: Record<string, YokaiDiscoveryStatus>;
  friendship: Record<string, number>;
}

const STATUS_ORDER: YokaiDiscoveryStatus[] = ['undiscovered', 'seen', 'discovered', 'befriended', 'recruited'];
const statusIndex = (s: YokaiDiscoveryStatus): number => STATUS_ORDER.indexOf(s);
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

interface FriendshipState {
  discovery: Record<string, YokaiDiscoveryStatus>;
  friendship: Record<string, number>;

  markSeen: (id: string) => void;
  markDiscovered: (id: string) => void;
  markRecruited: (id: string) => void;
  addFriendship: (id: string, amount: number) => void;
  feed: (id: string, foodItemId: string) => FriendshipAction | null;

  getStatus: (id: string) => YokaiDiscoveryStatus;
  getLevel: (id: string) => number;
  getRank: (id: string) => YokaiFriendshipRank;

  getSaveData: () => FriendshipSaveData;
  loadSaveData: (data?: Partial<FriendshipSaveData>) => void;
  reset: () => void;
}

function bump(
  discovery: Record<string, YokaiDiscoveryStatus>,
  id: string,
  next: YokaiDiscoveryStatus,
): Record<string, YokaiDiscoveryStatus> {
  const current = discovery[id] ?? 'undiscovered';
  if (statusIndex(next) <= statusIndex(current)) return discovery;
  return { ...discovery, [id]: next };
}

export const useFriendshipStore = create<FriendshipState>((set, get) => ({
  discovery: {},
  friendship: {},

  markSeen: (id) => set((s) => ({ discovery: bump(s.discovery, id, 'seen') })),
  markDiscovered: (id) => { set((s) => ({ discovery: bump(s.discovery, id, 'discovered') })); notifyYokaiQuestProgress(); },
  markRecruited: (id) => { set((s) => ({ discovery: bump(s.discovery, id, 'recruited') })); notifyYokaiQuestProgress(); },

  addFriendship: (id, amount) => {
    set((s) => {
      const level = clamp((s.friendship[id] ?? 0) + amount, 0, 100);
      const friendship = { ...s.friendship, [id]: level };
      const discovery = level >= BEFRIEND_LEVEL ? bump(s.discovery, id, 'befriended') : s.discovery;
      return { friendship, discovery };
    });
    notifyYokaiQuestProgress(); // reachFriendshipLevel / discoverYokai objectives
  },

  feed: (id, foodItemId) => {
    const inv = useInventoryStore.getState();
    if (inv.getItemQuantity(foodItemId) <= 0) return null;
    const def = getYokaiDefinition(id);
    const profile = def ? getYokaiFriendshipProfile(def.friendshipProfileId) : undefined;
    const isFavorite = profile?.favoriteFoodIds.includes(foodItemId) ?? false;
    const isDisliked = profile?.dislikedFoodIds.includes(foodItemId) ?? false;
    const gains = profile?.foodGains ?? {
      favorite: FRIENDSHIP_GAINS.feedFavorite,
      neutral: FRIENDSHIP_GAINS.feedNeutral,
      disliked: FRIENDSHIP_GAINS.feedDisliked,
    };
    const delta = isFavorite ? gains.favorite : isDisliked ? gains.disliked : gains.neutral;
    inv.removeItem(foodItemId, 1);
    get().addFriendship(id, delta);
    // Phase 36: bonding also grants the owned yokai a little exp.
    grantExpToYokaiByDefId(id, 'friendship');
    return { type: 'feed', yokaiId: id, foodItemId, delta };
  },

  getStatus: (id) => get().discovery[id] ?? 'undiscovered',
  getLevel: (id) => get().friendship[id] ?? 0,
  getRank: (id) => rankFromLevel(get().friendship[id] ?? 0),

  getSaveData: () => {
    const { discovery, friendship } = get();
    return { discovery, friendship };
  },
  loadSaveData: (data) =>
    set({ discovery: data?.discovery ?? {}, friendship: data?.friendship ?? {} }),
  reset: () => set({ discovery: {}, friendship: {} }),
}));
