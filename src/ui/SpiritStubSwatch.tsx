import { resolveSpiritVisual } from '../game/spirit/SpiritModelResolver';
import type { ResolvedModelType } from '../game/spirit/SpiritModelResolver';
import type { SpiritModelStatus } from '../types/spiritModel';

// Phase 33 — lightweight DOM preview of a spirit stub (no second Canvas).
// Shows the placeholder shape/color + a modelStatus dot. Used by Codex/Manager.

const statusDot: Record<SpiritModelStatus, string> = {
  stub: '#64748b',
  inProgress: '#f59e0b',
  ready: '#34d399',
  needsRigging: '#fb923c',
};

const shapeStyle = (modelType: ResolvedModelType): React.CSSProperties => {
  switch (modelType) {
    case 'capsule':
      return { borderRadius: '9999px', width: '55%', height: '80%' };
    case 'box':
      return { borderRadius: '4px', width: '70%', height: '70%' };
    case 'cone':
      return { clipPath: 'polygon(50% 0, 100% 100%, 0 100%)', width: '80%', height: '80%' };
    case 'customStub':
      return { clipPath: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)', width: '80%', height: '80%' };
    case 'sphere':
    default:
      return { borderRadius: '50%', width: '72%', height: '72%' };
  }
};

interface SpiritStubSwatchProps {
  spiritId: string;
  size?: number;
  showStatus?: boolean;
}

export const SpiritStubSwatch = ({ spiritId, size = 44, showStatus = true }: SpiritStubSwatchProps) => {
  const v = resolveSpiritVisual({ spiritId, purpose: 'codexPreview', tags: { isDiscovered: true } });
  return (
    <div
      className="relative flex shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/60"
      style={{ width: size, height: size }}
      title={`${v.label} · ${v.modelType} · ${v.modelStatus}`}
    >
      <div
        style={{
          ...shapeStyle(v.modelType),
          backgroundColor: v.color,
          opacity: Math.max(v.opacity, 0.6),
          boxShadow: v.emissiveIntensity > 0.4 ? `0 0 8px ${v.color}` : undefined,
        }}
      />
      {showStatus && (
        <span
          className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full ring-1 ring-black/40"
          style={{ backgroundColor: statusDot[v.modelStatus] }}
        />
      )}
    </div>
  );
};
