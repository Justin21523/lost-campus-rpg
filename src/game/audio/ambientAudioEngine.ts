// Procedural ambient audio — fully synthesized with the Web Audio API so the
// project needs no audio asset files. Four cross-fadeable layers:
//   rain  : broadband filtered noise
//   fog   : low, wind-like noise with a slow LFO swell
//   day   : bright mid-band "birdsong-ish" noise
//   night : sharp high-band "cricket-ish" noise
// A single noise source feeds all layers; each layer has its own gain that the
// controller ramps toward a target to cross-fade between time/weather states.

export type AmbientLayer = 'day' | 'night' | 'rain' | 'fog';
export type LayerTargets = Record<AmbientLayer, number>;

// Per-layer loudness scaling (perceived levels differ by band).
const BASE_GAIN: LayerTargets = { rain: 0.22, fog: 0.18, day: 0.05, night: 0.045 };
const RAMP = 0.9; // seconds — cross-fade time constant

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let source: AudioBufferSourceNode | null = null;
let lfo: OscillatorNode | null = null;
let layerGains: Record<AmbientLayer, GainNode> | null = null;

function makeNoiseBuffer(context: AudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function filter(
  context: AudioContext,
  type: BiquadFilterType,
  frequency: number,
  q: number,
): BiquadFilterNode {
  const node = context.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  return node;
}

export function isAudioRunning(): boolean {
  return ctx !== null;
}

export function startAudio(volume: number): void {
  if (ctx) {
    void ctx.resume();
    return;
  }
  const context = new AudioContext();
  ctx = context;

  master = context.createGain();
  master.gain.value = volume;
  master.connect(context.destination);

  source = context.createBufferSource();
  source.buffer = makeNoiseBuffer(context);
  source.loop = true;

  const make = (chain: AudioNode[]): GainNode => {
    const gain = context.createGain();
    gain.gain.value = 0;
    source!.connect(chain[0]);
    for (let i = 0; i < chain.length - 1; i++) chain[i].connect(chain[i + 1]);
    chain[chain.length - 1].connect(gain);
    return gain;
  };

  const rainGain = make([filter(context, 'lowpass', 2000, 0.7), filter(context, 'highpass', 400, 0.7)]);

  // Fog: low noise → base gain (cross-fade) → mod gain (wind swell) → master.
  const fogBase = make([filter(context, 'lowpass', 500, 0.5)]);
  const fogMod = context.createGain();
  fogMod.gain.value = 0.6;
  fogBase.connect(fogMod);
  lfo = context.createOscillator();
  lfo.frequency.value = 0.1;
  const lfoDepth = context.createGain();
  lfoDepth.gain.value = 0.4;
  lfo.connect(lfoDepth);
  lfoDepth.connect(fogMod.gain);
  lfo.start();

  const dayGain = make([filter(context, 'bandpass', 3000, 1)]);
  const nightGain = make([filter(context, 'bandpass', 5400, 9)]);

  rainGain.connect(master);
  fogMod.connect(master);
  dayGain.connect(master);
  nightGain.connect(master);

  layerGains = { rain: rainGain, fog: fogBase, day: dayGain, night: nightGain };

  source.start();
  void context.resume();
}

export function stopAudio(): void {
  if (!ctx) return;
  try {
    source?.stop();
    lfo?.stop();
  } catch {
    // already stopped
  }
  void ctx.close();
  ctx = null;
  master = null;
  source = null;
  lfo = null;
  layerGains = null;
}

export function setLayerTargets(targets: LayerTargets): void {
  if (!ctx || !layerGains) return;
  const now = ctx.currentTime;
  (Object.keys(targets) as AmbientLayer[]).forEach((key) => {
    layerGains![key].gain.setTargetAtTime(targets[key] * BASE_GAIN[key], now, RAMP);
  });
}

export function setMasterVolume(volume: number): void {
  if (!ctx || !master) return;
  master.gain.setTargetAtTime(volume, ctx.currentTime, 0.2);
}
