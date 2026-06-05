import { Settings } from 'lucide-react';
import { DENSITIES, LAYER_KEYS, useAudioStore } from '../stores/audioStore';
import type { AmbientLayer } from '../stores/audioStore';
import { PanelShell } from './PanelShell';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const LAYER_LABEL: Record<AmbientLayer, string> = {
  day: '☀️ Day birds',
  night: '🦗 Night crickets',
  rain: '🌧️ Rain',
  fog: '🌫️ Wind / fog',
};

const TIME_SCALES = [0.5, 1, 2, 4];

const pct = (v: number): string => `${Math.round(v * 100)}%`;

interface SliderProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}

const Slider = ({ label, value, onChange, disabled }: SliderProps) => (
  <label className={`block ${disabled ? 'opacity-40' : ''}`}>
    <div className="flex justify-between text-sm mb-1">
      <span>{label}</span>
      <span className="tabular-nums text-gray-400">{pct(value)}</span>
    </div>
    <input
      type="range"
      min={0}
      max={1}
      step={0.05}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full accent-cyan-400"
    />
  </label>
);

export const SettingsPanel = ({ isOpen, onClose }: SettingsPanelProps) => {
  const {
    audioEnabled,
    volume,
    layerVolumes,
    particlesEnabled,
    particleDensity,
    timeScale,
    toggleAudio,
    setVolume,
    setLayerVolume,
    toggleParticles,
    setParticleDensity,
    setTimeScale,
  } = useAudioStore();

  return (
    <PanelShell isOpen={isOpen} onClose={onClose} title="Settings" accent="cyan" size="sm" icon={<Settings className="h-5 w-5" />}>
        <div className="text-white space-y-6">
          {/* ── Audio ── */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-cyan-400">Audio</h3>
              <button
                onClick={toggleAudio}
                className={`px-3 py-1 rounded-md text-sm font-semibold transition-colors ${
                  audioEnabled
                    ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                }`}
              >
                {audioEnabled ? '🔊 On' : '🔇 Off'}
              </button>
            </div>
            <Slider label="Master volume" value={volume} onChange={setVolume} disabled={!audioEnabled} />
            {LAYER_KEYS.map((layer) => (
              <Slider
                key={layer}
                label={LAYER_LABEL[layer]}
                value={layerVolumes[layer]}
                onChange={(v) => setLayerVolume(layer, v)}
                disabled={!audioEnabled}
              />
            ))}
          </section>

          {/* ── Particles ── */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-cyan-400">
                Particles
              </h3>
              <button
                onClick={toggleParticles}
                className={`px-3 py-1 rounded-md text-sm font-semibold transition-colors ${
                  particlesEnabled
                    ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                }`}
              >
                {particlesEnabled ? '✨ On' : '◦ Off'}
              </button>
            </div>
            <div className="flex gap-2">
              {DENSITIES.map((d) => (
                <button
                  key={d}
                  onClick={() => setParticleDensity(d)}
                  disabled={!particlesEnabled}
                  className={`flex-1 px-3 py-1.5 rounded-md text-sm capitalize transition-colors ${
                    particleDensity === d
                      ? 'bg-cyan-600 text-white'
                      : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                  } ${!particlesEnabled ? 'opacity-40' : ''}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </section>

          {/* ── Day/Night speed ── */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-cyan-400">
              Day / Night speed
            </h3>
            <div className="flex gap-2">
              {TIME_SCALES.map((s) => (
                <button
                  key={s}
                  onClick={() => setTimeScale(s)}
                  className={`flex-1 px-3 py-1.5 rounded-md text-sm transition-colors ${
                    timeScale === s
                      ? 'bg-cyan-600 text-white'
                      : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                  }`}
                >
                  {s}×
                </button>
              ))}
            </div>
          </section>

          <p className="text-xs text-gray-500 pt-2 border-t border-gray-800">
            Settings are saved automatically, separate from your game save.
          </p>
        </div>
    </PanelShell>
  );
};
