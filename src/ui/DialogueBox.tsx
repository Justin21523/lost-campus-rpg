import { useDialogueStore } from '../stores/dialogueStore';
import { SEED_DIALOGUES } from '../data/dialogues';

export const DialogueBox = () => {
  const { isActive, currentTreeId, currentNodeId, advanceDialogue, endDialogue } = useDialogueStore();

  if (!isActive || !currentTreeId || !currentNodeId) return null;

  const tree = SEED_DIALOGUES.find(t => t.id === currentTreeId);
  const node = tree?.nodes[currentNodeId];

  if (!node) return null;

  const handleClick = () => {
    if (node.nextNodeId) {
      advanceDialogue();
    } else {
      endDialogue();
    }
  };

  return (
    <div 
      className="absolute bottom-10 left-1/2 -translate-x-1/2 w-4/5 max-w-2xl bg-gray-900/90 text-white p-6 rounded-lg border-2 border-blue-500 shadow-2xl cursor-pointer"
      onClick={handleClick}
    >
      <h3 className="text-xl font-bold text-blue-400 mb-2">{node.speaker}</h3>
      <p className="text-lg leading-relaxed">{node.text}</p>
      <div className="text-right mt-4 text-sm text-gray-400 animate-bounce">
        {node.nextNodeId ? '▼ Click to continue' : '■ Click to close'}
      </div>
    </div>
  );
};