import { useEffect } from 'react';
import { LAYER_KEYS, useAudioStore } from '../../stores/audioStore';
import type { AmbientLayer } from '../../stores/audioStore';
import { useWorldClockStore } from '../../stores/worldClockStore';
import type { TimeOfDay } from '../../types/randomEvent';
import type { Weather } from '../../stores/worldClockStore';
import type { LayerTargets } from './ambientAudioEngine';
import { setLayerTargets, setMasterVolume, startAudio, stopAudio } from './ambientAudioEngine';

function computeTargets(time: TimeOfDay, weather: Weather): LayerTargets {
  return {
    day: time === 'day' ? 1 : time === 'dawn' ? 0.6 : 0,
    night: time === 'night' ? 1 : time === 'evening' ? 0.5 : 0,
    rain: weather === 'rain' ? 1 : 0,
    fog: weather === 'fog' ? 1 : 0,
  };
}

function applyLayerVolumes(
  targets: LayerTargets,
  volumes: Record<AmbientLayer, number>,
): LayerTargets {
  const out = { ...targets };
  LAYER_KEYS.forEach((key) => {
    out[key] *= volumes[key];
  });
  return out;
}

// Non-visual: starts/stops the procedural ambient audio and keeps its four
// layers cross-faded to the current time-of-day and weather.
export const AmbientAudioController = () => {
  const audioEnabled = useAudioStore((s) => s.audioEnabled);
  const volume = useAudioStore((s) => s.volume);
  const layerVolumes = useAudioStore((s) => s.layerVolumes);
  const timeOfDay = useWorldClockStore((s) => s.timeOfDay);
  const weather = useWorldClockStore((s) => s.weather);

  // Start/stop on toggle (start requires a user gesture, satisfied by the keypress).
  useEffect(() => {
    if (audioEnabled) {
      startAudio(volume);
      setLayerTargets(applyLayerVolumes(computeTargets(timeOfDay, weather), layerVolumes));
    } else {
      stopAudio();
    }
    // intentionally only re-run on the enable toggle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioEnabled]);

  useEffect(() => {
    if (audioEnabled) setMasterVolume(volume);
  }, [audioEnabled, volume]);

  useEffect(() => {
    if (audioEnabled) {
      setLayerTargets(applyLayerVolumes(computeTargets(timeOfDay, weather), layerVolumes));
    }
  }, [audioEnabled, timeOfDay, weather, layerVolumes]);

  useEffect(() => () => stopAudio(), []);

  return null;
};
