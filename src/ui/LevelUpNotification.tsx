import { useEffect } from 'react';
import { useProgressionStore } from '../stores/progressionStore';

export const LevelUpNotification = () => {
  const pendingLevelUp = useProgressionStore((state) => state.pendingLevelUp);
  const dismissLevelUp = useProgressionStore((state) => state.dismissLevelUp);

  useEffect(() => {
    if (pendingLevelUp === null) return;
    const timer = setTimeout(dismissLevelUp, 3000);
    return () => clearTimeout(timer);
  }, [pendingLevelUp, dismissLevelUp]);

  if (pendingLevelUp === null) return null;

  return (
    <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[70] pointer-events-none">
      <div className="bg-yellow-500 text-gray-900 font-bold text-lg px-6 py-3 rounded-xl shadow-2xl border-2 border-yellow-300 animate-in zoom-in duration-300 flex items-center gap-3">
        <span className="text-2xl">✦</span>
        <div>
          <p className="text-xs font-normal uppercase tracking-widest opacity-75">Level Up!</p>
          <p className="text-xl leading-tight">Level {pendingLevelUp}</p>
        </div>
        <span className="text-2xl">✦</span>
      </div>
    </div>
  );
};
