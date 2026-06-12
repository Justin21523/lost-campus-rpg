import { useWalletStore } from '../stores/walletStore';

// Phase 7d — coin balance (top-right). Reactive to walletStore; quest `currency` rewards grow it. Hidden when
// the player has never earned a coin so it doesn't clutter a fresh game.
export const CoinsHud = () => {
  const coins = useWalletStore((s) => s.coins);
  if (coins <= 0) return null;
  return (
    <div className="pointer-events-none absolute right-4 top-16 z-[60] flex select-none items-center gap-1 rounded-full border border-amber-500/40 bg-slate-900/80 px-3 py-1 text-sm font-bold text-amber-200 shadow-lg">
      <span>🪙</span><span className="tabular-nums">{coins}</span>
    </div>
  );
};
