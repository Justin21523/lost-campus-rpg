import { useTransitionStore } from '../stores/transitionStore';

export const TransitionOverlay = () => {
  const isTransitioning = useTransitionStore((s) => s.isTransitioning);
  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        backgroundColor: '#000',
        opacity: isTransitioning ? 1 : 0,
        transition: isTransitioning ? 'opacity 0.18s ease-in' : 'opacity 0.22s ease-out',
        zIndex: 200,
      }}
    />
  );
};
