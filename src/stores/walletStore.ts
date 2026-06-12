import { create } from 'zustand';

// Simple coin wallet. Coins are awarded by quest `currency` rewards (and any future sink) and shown on the
// Coins HUD; spent by future shops. Ported from the POLI kit fork (Phase 7d). Session state — persisted via
// saveStore, not localStorage.
interface WalletState {
  coins: number;
  addCoins: (n: number) => void;
  spend: (n: number) => boolean; // deduct if affordable; returns false otherwise
  importState: (data: { coins?: number }) => void;
  reset: () => void;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  coins: 0,
  addCoins: (n) => { if (n > 0) set({ coins: get().coins + n }); },
  spend: (n) => { if (n <= 0) return true; if (get().coins < n) return false; set({ coins: get().coins - n }); return true; },
  importState: (data) => set({ coins: typeof data.coins === 'number' ? Math.max(0, data.coins) : get().coins }),
  reset: () => set({ coins: 0 }),
}));
