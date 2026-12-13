// WebAudio synth: every sound is generated, nothing is loaded.
// Gentle lagoon ambience, cast whoosh, bite plip, reel clicks, coin chime.

let ctx = null;
let master = null;
let muted = false;
let ambienceTimer = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startAmbience();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, filterFreq, gain = 0.12, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

function startAmbience() {
  // Soft lapping water + an occasional gull, kept very quiet.
  const lap = () => {
    noiseBurst(1.4, 480 + Math.random() * 240, 0.035);
    if (Math.random() < 0.22) tone(1350, 0.32, 'sine', 0.03, 980, 0.4);
    ambienceTimer = setTimeout(lap, 2600 + Math.random() * 2600);
  };
  lap();
}

export const sfx = {
  cast() { noiseBurst(0.32, 1400, 0.1); tone(520, 0.22, 'sine', 0.05, 880); },
  splash() { noiseBurst(0.28, 900, 0.14); tone(300, 0.18, 'sine', 0.07, 140); },
  nibble() { tone(760, 0.09, 'sine', 0.08, 620); },
  bite() { tone(980, 0.14, 'triangle', 0.16, 1240); tone(1240, 0.16, 'triangle', 0.14, 1560, 0.1); },
  hook() { noiseBurst(0.16, 2000, 0.12); tone(660, 0.16, 'triangle', 0.14, 990); },
  reelTick() { tone(1900, 0.03, 'square', 0.025); },
  surge() { tone(220, 0.4, 'sawtooth', 0.06, 330); },
  snap() { noiseBurst(0.2, 2600, 0.16); tone(900, 0.3, 'sine', 0.1, 220); },
  caught() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.14, null, i * 0.1)); },
  coin() { tone(1319, 0.16, 'square', 0.07); tone(1760, 0.3, 'square', 0.07, null, 0.09); },
  sail() { noiseBurst(0.8, 600, 0.08); tone(392, 0.5, 'triangle', 0.08, 523, 0.15); },
  buy() { tone(880, 0.14, 'triangle', 0.12); tone(1175, 0.24, 'triangle', 0.12, null, 0.1); },
  denied() { tone(196, 0.22, 'triangle', 0.1, 165); },
  day() { [392, 523, 659].forEach((f, i) => tone(f, 0.42, 'triangle', 0.11, null, i * 0.14)); },
};
