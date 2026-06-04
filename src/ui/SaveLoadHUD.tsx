import { useSaveStore } from '../stores/saveStore';

export const SaveLoadHUD = () => {
  const { saveGame, loadGame, resetGame, lastSaved } = useSaveStore();

  return (
    <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-40">
      <div className="flex gap-2">
        <button 
          onClick={saveGame}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-lg transition-colors flex items-center gap-2"
        >
          💾 Save
        </button>
        <button 
          onClick={loadGame}
          className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-lg transition-colors flex items-center gap-2"
        >
          📂 Load
        </button>
        <button 
          onClick={resetGame}
          className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-lg transition-colors flex items-center gap-2"
        >
          🗑️ Reset
        </button>
      </div>
      {lastSaved && (
        <div className="text-xs text-gray-400 text-right bg-black/50 px-2 py-1 rounded">
          Last saved: {new Date(lastSaved).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
};