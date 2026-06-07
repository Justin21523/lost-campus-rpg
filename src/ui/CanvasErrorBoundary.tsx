import { Component, type ReactNode } from 'react';
import { useGraphicsSettingsStore } from '../stores/graphicsSettingsStore';

// Phase 105 (perf) — catches a failure to create / a crash of the WebGL context (e.g.
// "Web page caused context loss and was blocked", or a GPU out-of-memory during mount). R3F
// throws this synchronously while committing the Canvas's layout effect, so a normal error
// boundary catches it. We then drop to the lightest quality preset (persisted) so the next load
// is far less likely to exhaust GPU memory, and show a Reload prompt instead of a blank crash.
interface State { failed: boolean }

export class CanvasErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(): void {
    try { useGraphicsSettingsStore.getState().setQuality('low'); } catch { /* ignore */ }
  }

  render(): ReactNode {
    if (this.state.failed) {
      return (
        <div className="pointer-events-auto absolute inset-0 z-[300] flex flex-col items-center justify-center gap-3 bg-slate-950 text-center text-slate-100">
          <p className="text-lg font-bold">Graphics stopped</p>
          <p className="max-w-md text-sm text-slate-300">
            The GPU ran out of memory or the browser blocked the WebGL context. Quality has been set
            to <span className="font-semibold text-emerald-300">Low</span> — reload to restart the
            renderer. If it keeps happening, close other GPU-heavy tabs.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-md border border-cyan-600 bg-cyan-600/30 px-4 py-1.5 text-sm font-semibold hover:bg-cyan-600/45"
          >Reload</button>
        </div>
      );
    }
    return this.props.children;
  }
}
