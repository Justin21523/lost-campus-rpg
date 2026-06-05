import { create } from 'zustand';

export type AmbientLayer = 'day' | 'night' | 'rain' | 'fog';
export type ParticleDensity = 'low' | 'medium' | 'high';

interface PersistedSettings {
  volume: number;                         // master volume 0..1
  layerVolumes: Record<AmbientLayer, number>; // per-layer multipliers 0..1
  particlesEnabled: boolean;
  particleDensity: ParticleDensity;
  timeScale: number;                      // day/night speed multiplier (0.25..8)
}

interface AudioState extends PersistedSettings {
  audioEnabled: boolean; // session-only — needs a user gesture to start, never persisted

  toggleAudio: () => void;
  setVolume: (v: number) => void;
  setLayerVolume: (layer: AmbientLayer, v: number) => void;
  toggleParticles: () => void;
  setParticleDensity: (density: ParticleDensity) => void;
  setTimeScale: (scale: number) => void;
}

const STORAGE_KEY = 'lost-yokai-settings-v1';

const DEFAULTS: PersistedSettings = {
  volume: 0.5,
  layerVolumes: { day: 1, night: 1, rain: 1, fog: 1 },
  particlesEnabled: true,
  particleDensity: 'medium',
  timeScale: 1,
};

const clamp = (v: unknown, lo: number, hi: number, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback;

const LAYER_KEYS: AmbientLayer[] = ['day', 'night', 'rain', 'fog'];
const DENSITIES: ParticleDensity[] = ['low', 'medium', 'high'];

function loadSettings(): PersistedSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const p = JSON.parse(raw) as Partial<PersistedSettings>;
    const layers = (p.layerVolumes ?? {}) as Partial<Record<AmbientLayer, number>>;
    return {
      volume: clamp(p.volume, 0, 1, DEFAULTS.volume),
      layerVolumes: {
        day: clamp(layers.day, 0, 1, 1),
        night: clamp(layers.night, 0, 1, 1),
        rain: clamp(layers.rain, 0, 1, 1),
        fog: clamp(layers.fog, 0, 1, 1),
      },
      particlesEnabled:
        typeof p.particlesEnabled === 'boolean' ? p.particlesEnabled : DEFAULTS.particlesEnabled,
      particleDensity: DENSITIES.includes(p.particleDensity as ParticleDensity)
        ? (p.particleDensity as ParticleDensity)
        : DEFAULTS.particleDensity,
      timeScale: clamp(p.timeScale, 0.25, 8, DEFAULTS.timeScale),
    };
  } catch {
    return DEFAULTS;
  }
}

function persist(state: AudioState): void {
  const data: PersistedSettings = {
    volume: state.volume,
    layerVolumes: state.layerVolumes,
    particlesEnabled: state.particlesEnabled,
    particleDensity: state.particleDensity,
    timeScale: state.timeScale,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota / unavailable storage
  }
}

// Ambience & persisted settings store: owns the procedural-audio on/off + volumes,
// the optional particle layers + density, and the day/night speed multiplier.
// Everything except `audioEnabled` is persisted to its own localStorage key,
// separate from the game save.
export const useAudioStore = create<AudioState>((set) => ({
  ...loadSettings(),
  audioEnabled: false,

  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
  setVolume: (v) => set({ volume: clamp(v, 0, 1, 0.5) }),
  setLayerVolume: (layer, v) =>
    set((s) => ({ layerVolumes: { ...s.layerVolumes, [layer]: clamp(v, 0, 1, 1) } })),
  toggleParticles: () => set((s) => ({ particlesEnabled: !s.particlesEnabled })),
  setParticleDensity: (density) => set({ particleDensity: density }),
  setTimeScale: (scale) => set({ timeScale: clamp(scale, 0.25, 8, 1) }),
}));

// Persist whenever any setting changes (cheap; settings change infrequently).
useAudioStore.subscribe(persist);

export { LAYER_KEYS, DENSITIES };
