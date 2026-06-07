import { useEditorYokaiStore } from '../../stores/editorYokaiStore';
import { usePlayerStore } from '../../stores/playerStore';

// Phase 89 — places a new yokai spawn rule for `yokaiId` at the camera focus point in the
// current area, and reports its id so the editor can select it.
export const YokaiPlacementTool = ({ yokaiId, onPlaced }: { yokaiId: string; onPlaced?: (id: string) => void }) => {
  const addRule = useEditorYokaiStore((s) => s.addRule);
  const areaId = usePlayerStore((s) => s.currentAreaId);
  return (
    <button
      onClick={() => onPlaced?.(addRule(areaId, yokaiId))}
      disabled={!yokaiId}
      className="w-full rounded-md border border-emerald-700/50 bg-emerald-700/20 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-700/30 disabled:opacity-40"
    >
      ➕ Place spawn here
    </button>
  );
};
