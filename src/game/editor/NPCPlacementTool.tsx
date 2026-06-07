import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { usePlayerStore } from '../../stores/playerStore';

// Phase 88 — places a new Editor NPC at the camera focus point (editorSpawn) in the
// current area and reports its id so the panel can select it for editing.
export const NPCPlacementTool = ({ onCreated }: { onCreated?: (id: string) => void }) => {
  const addNpc = useEditorNpcStore((s) => s.addNpc);
  const areaId = usePlayerStore((s) => s.currentAreaId);
  return (
    <button
      onClick={() => onCreated?.(addNpc(areaId))}
      className="w-full rounded-md border border-emerald-700/50 bg-emerald-700/20 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-700/30"
    >
      ➕ Create NPC here
    </button>
  );
};
