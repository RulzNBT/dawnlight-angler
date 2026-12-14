// synth-audio.js — all sound is synthesised with WebAudio: no audio files.
// The context starts on the first user gesture, as browsers require.

let ctx = null;
let master = null;
let muted = false;
let ambienceNodes = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.55;
  master.connect(ctx.destination);
  startLakeAmbience();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.55;
  return muted;
}

export function isMuted() {
  return muted;
}

function noiseBuffer(seconds) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function playNoise({ seconds = 0.3, from = 800, to = 300, gain = 0.2, type = 'bandpass', q = 1 }) {
  if (!ctx) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(seconds);
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), ctx.currentTime + seconds);
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  src.connect(filter).connect(g).connect(master);
  src.start();
}

function playTone({ freq = 440, to = null, seconds = 0.2, gain = 0.15, type = 'sine', delay = 0 }) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + seconds);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

export const lakeSounds = {
  castWhoosh() { playNoise({ seconds: 0.45, from: 500, to: 2400, gain: 0.12, q: 2.5 }); },
  bobberSplash(big = false) {
    playNoise({ seconds: big ? 0.5 : 0.28, from: 1400, to: 350, gain: big ? 0.3 : 0.16, type: 'lowpass' });
    playTone({ freq: 320, to: 140, seconds: 0.18, gain: 0.06 });
  },
  nibblePlip() { playTone({ freq: 720, to: 420, seconds: 0.09, gain: 0.07 }); },
  biteAlarm() {
    playTone({ freq: 980, seconds: 0.12, gain: 0.14, type: 'triangle' });
    playTone({ freq: 1320, seconds: 0.16, gain: 0.14, type: 'triangle', delay: 0.09 });
  },
  hookSet(perfect) {
    playNoise({ seconds: 0.18, from: 900, to: 2600, gain: 0.16, q: 3 });
    if (perfect) playTone({ freq: 1560, seconds: 0.25, gain: 0.1, type: 'triangle', delay: 0.05 });
  },
  reelClick() { playNoise({ seconds: 0.03, from: 3000, to: 2200, gain: 0.05, type: 'highpass' }); },
  lineStrain() { playTone({ freq: 190, to: 260, seconds: 0.22, gain: 0.05, type: 'sawtooth' }); },
  lineSnap() {
    playNoise({ seconds: 0.12, from: 4000, to: 800, gain: 0.22, type: 'highpass' });
    playTone({ freq: 1500, to: 300, seconds: 0.3, gain: 0.1 });
  },
  catchChime(rare) {
    const notes = rare ? [784, 988, 1175, 1568] : [659, 880, 1109];
    notes.forEach((f, i) => playTone({ freq: f, seconds: 0.5, gain: 0.11, type: 'triangle', delay: i * 0.09 }));
  },
  coinClink() {
    playTone({ freq: 2093, seconds: 0.14, gain: 0.06, type: 'triangle' });
    playTone({ freq: 2637, seconds: 0.2, gain: 0.05, type: 'triangle', delay: 0.06 });
  },
  buyThunk() { playTone({ freq: 220, to: 160, seconds: 0.16, gain: 0.14, type: 'triangle' }); },
  deniedBuzz() { playTone({ freq: 140, seconds: 0.18, gain: 0.08, type: 'square' }); },
  uiTick() { playTone({ freq: 880, seconds: 0.05, gain: 0.04, type: 'triangle' }); },
};

// Gentle water wash plus occasional birds by day, crickets by night. The
// caller tells it the hour; volumes crossfade inside.
function startLakeAmbience() {
  if (!ctx || ambienceNodes) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(4);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const g = ctx.createGain();
  g.gain.value = 0.035;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.13;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.016;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(master);
  src.start();
  lfo.start();
  ambienceNodes = { gain: g };
}

export function ambienceForHour(hour) {
  if (!ctx || muted) return;
  if (Math.random() < 0.004) {
    if (hour >= 6 && hour < 19) {
      // A two-note bird call somewhere in the pines.
      const base = 2200 + Math.random() * 900;
      playTone({ freq: base, to: base * 1.25, seconds: 0.11, gain: 0.025 });
      playTone({ freq: base * 1.1, to: base * 0.9, seconds: 0.13, gain: 0.02, delay: 0.14 });
    } else if (hour >= 19.5) {
      for (let i = 0; i < 4; i++) {
        playTone({ freq: 4300, seconds: 0.05, gain: 0.012, delay: i * 0.09 });
      }
    }
  }
}
