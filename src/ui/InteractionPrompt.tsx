import { useInteractionStore } from '../stores/interactionStore';

export const InteractionPrompt = () => {
  const { currentTargetId, actionLabel } = useInteractionStore();

  if (!currentTargetId) return null;

  return (
    <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-slate-900/85 backdrop-blur-md text-yellow-50 px-6 py-3 rounded-lg border-2 border-yellow-400/90 shadow-xl pointer-events-none text-base font-medium">
      <span className="font-bold text-yellow-300 animate-pulse">[E]</span> {actionLabel}
    </div>
  );
};