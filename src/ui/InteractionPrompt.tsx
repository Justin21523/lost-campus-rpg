import { useInteractionStore } from '../stores/interactionStore';

export const InteractionPrompt = () => {
  const { currentTargetId, actionLabel } = useInteractionStore();

  if (!currentTargetId) return null;

  return (
    <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-black/70 text-white px-6 py-3 rounded-lg border border-yellow-500 shadow-lg pointer-events-none animate-pulse">
      <span className="font-bold text-yellow-400">[E]</span> {actionLabel}
    </div>
  );
};