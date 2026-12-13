// main.js — Dawnlight Angler. One day of fishing on a mountain lake:
// charge a cast, read the bobber, hook on the dive, then fight the fish
// against line tension. Spots, hours, baits and gear decide what bites;
// the log and shop show what the day was worth.

import { SPECIES, SPOTS, BAITS, GEAR, WEATHERS, CONTRACT_POOL, speciesById, pickSpecies, rollWeightKg, catchValueCoins, qualityOf, rarityOf } from './species-and-spots.js';
import { paletteAtHour, DAY_END_HOUR } from './day-cycle.js';
import { drawFish, fishMouthPoint } from './fish-painting.js';
import { VIEW, drawBackdrop, drawDockAndAngler, drawSpotDressing, drawFishingLine, drawBobber, drawRipple, drawSplashParticles } from './scene-painting.js';
import { castLanding, biteDelaySeconds, createFight, updateFight, fightFishPose } from './cast-and-reel.js';
import { drawHud, drawControlStrip, drawPromptBanner, drawBiteMark, drawCastPowerMeter, drawTensionMeter, drawCatchCard, drawLogPanel, drawShopPanel, drawHelpPanel, drawDaySummary, drawTitleCard } from './panels-log-shop.js';
import { ensureAudio, toggleMute, isMuted, lakeSounds, ambienceForHour } from './synth-audio.js';

const canvas = document.getElementById('lake-canvas');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(Number(params.get('seed') ?? (Math.random() * 1e9)) || 1);

const state = {
  mode: 'title', // title | idle | charging | flying | waiting | bite | reeling | caught
  panel: null, // log | shop | help | dayend
  t: 0,
  day: 1,
  hour: 6.1,
  coins: 60,
  dayCatches: 0,
  dayKg: 0,
  dayCoins: 0,
  bestToday: null,
  almanac: {},
  gearLevels: { rod: 0, line: 0, reel: 0, lantern: 0 },
  baitOwned: ['worm'],
  baitId: 'worm',
  spotId: 'reeds',
  power: 0,
  powerDir: 1,
  bobber: { x: 880, y: 560, depth: 0.6 },
  castFrom: { x: 0, y: 0 },
  flyT: 0,
  waitingFish: null,
  biteIn: 0,
  biteWindow: 0,
  biteElapsed: 0,
  nibbleAt: [],
  fight: null,
  catchCard: null,
  caughtAt: 0,
  message: null,
  holding: false,
  particles: [],
  ripples: [],
  regions: [],
  reelClickIn: 0,
  strainSoundIn: 0,
  shotPose: null,
  frozen: false,
  weatherId: 'mist',
  weatherUntilHour: 9,
  contracts: [],
  combo: 0,
  bestCombo: 0,
  perfectToday: 0,
  speciesToday: {},
  spotCatchesToday: {},
  lifetimeCatches: 0,
  biggestEver: null,
  savedDay: 1,
};
window.__dawnlight = state;

const spot = () => SPOTS.find((s) => s.id === state.spotId);
const bait = () => BAITS.find((b) => b.id === state.baitId);
const weather = () => WEATHERS.find((w) => w.id === state.weatherId) ?? WEATHERS[0];

function makeContracts(day) {
  const r = mulberry32(day * 7919 + 13);
  const pool = [...CONTRACT_POOL];
  const chosen = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    const idx = Math.floor(r() * pool.length);
    const def = pool.splice(idx, 1)[0];
    const target = def.targets[Math.min(def.targets.length - 1, Math.floor(r() * def.targets.length) + (day > 3 ? 1 : 0))];
    const spotDef = SPOTS[Math.floor(r() * SPOTS.length)];
    chosen.push({
      type: def.type, target, reward: def.reward, spotId: spotDef.id,
      label: def.label(target, spotDef.name), progress: 0, done: false,
    });
  }
  return chosen;
}

function contractProgress() {
  for (const c of state.contracts) {
    if (c.type === 'catches') c.progress = state.dayCatches;
    else if (c.type === 'coins') c.progress = state.dayCoins;
    else if (c.type === 'perfect') c.progress = state.perfectToday;
    else if (c.type === 'kg') c.progress = Math.floor(state.dayKg);
    else if (c.type === 'species') c.progress = Object.keys(state.speciesToday).length;
    else if (c.type === 'spot') c.progress = state.spotCatchesToday[c.spotId] ?? 0;
    if (!c.done && c.progress >= c.target) {
      c.done = true;
      say('Contract complete!', `${c.label} — +${c.reward} coins at day end`, 3);
      lakeSounds.catchChime(true);
    }
  }
}

function contractLine() {
  if (!state.contracts.length) return '';
  const done = state.contracts.filter((c) => c.done).length;
  const next = state.contracts.find((c) => !c.done);
  return next
    ? `Contracts ${done}/3 · ${next.label} ${Math.min(next.progress, next.target)}/${next.target}`
    : 'Contracts 3/3 ✓ all paid at day end';
}

function saveGame() {
  if (state.frozen) return;
  try {
    localStorage.setItem('dawnlight-angler-save-v2', JSON.stringify({
      day: state.day, coins: state.coins, almanac: state.almanac,
      gearLevels: state.gearLevels, baitOwned: state.baitOwned, baitId: state.baitId,
      lifetimeCatches: state.lifetimeCatches, biggestEver: state.biggestEver,
      bestCombo: state.bestCombo,
    }));
  } catch { /* private mode: the lake forgets, the game goes on */ }
}

function loadGame() {
  if (params.get('shot')) return;
  try {
    const raw = localStorage.getItem('dawnlight-angler-save-v2');
    if (!raw) return;
    const save = JSON.parse(raw);
    state.day = save.day ?? 1;
    state.savedDay = state.day;
    state.coins = save.coins ?? 60;
    state.almanac = save.almanac ?? {};
    state.gearLevels = save.gearLevels ?? state.gearLevels;
    state.baitOwned = save.baitOwned ?? ['worm'];
    state.baitId = save.baitId ?? 'worm';
    state.lifetimeCatches = save.lifetimeCatches ?? 0;
    state.biggestEver = save.biggestEver ?? null;
    state.bestCombo = save.bestCombo ?? 0;
  } catch { /* a corrupt save never sinks the boat */ }
}

const bestLabel = () => (state.bestToday
  ? `${state.bestToday.name} ${state.bestToday.kg.toFixed(2)} kg`
  : 'none yet');

function say(text, sub, seconds = 2.6) {
  state.message = { text, sub, until: state.t + seconds };
}

function splash(x, y, count, power = 1) {
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (rng() - 0.5) * 1.5;
    const v = (90 + rng() * 220) * power;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      r: 2 + rng() * 4.2, life: 0.75 + rng() * 0.5,
    });
  }
  state.ripples.push({ x, y: y + 4, r: 12, alpha: 0.85 });
  state.ripples.push({ x, y: y + 4, r: 4, alpha: 0.7 });
}

// ---------- actions ----------

function startCharging() {
  state.mode = 'charging';
  state.power = 0;
  state.powerDir = 1;
}

function releaseCast(rodTip) {
  const landing = castLanding(state.power, state.gearLevels.rod);
  state.bobber = { ...landing };
  state.castFrom = { ...rodTip };
  state.flyT = 0;
  state.mode = 'flying';
  state.hour = Math.min(DAY_END_HOUR, state.hour + 0.32);
  lakeSounds.castWhoosh();
}

function bobberLanded() {
  const s = spot();
  const inSweet = state.bobber.depth >= s.sweetMin && state.bobber.depth <= s.sweetMax;
  const species = pickSpecies(rng, state.spotId, state.hour, state.baitId, state.bobber.depth, state.gearLevels.lantern, state.weatherId);
  state.waitingFish = {
    species,
    x: state.bobber.x + 330,
    y: state.bobber.y + 52,
    size: 120 + Math.min(150, species.maxKg * 34),
  };
  state.biteIn = biteDelaySeconds(rng, state.baitId, state.hour, state.gearLevels.lantern, inSweet);
  state.nibbleAt = [state.biteIn * 0.45, state.biteIn * 0.75];
  state.mode = 'waiting';
  splash(state.bobber.x, state.bobber.y, 16, 0.7);
  lakeSounds.bobberSplash(false);
  if (inSweet) say('Sweet depth', `${s.name} · ${s.depthLabel} — something will find that`, 1.8);
}

function beginBite() {
  state.mode = 'bite';
  state.biteElapsed = 0;
  state.biteWindow = state.waitingFish.species.fight > 1 ? 0.82 : 0.98;
  splash(state.bobber.x, state.bobber.y, 22, 0.9);
  lakeSounds.biteAlarm();
}

function hookFish() {
  const perfect = state.biteElapsed <= 0.32;
  const species = state.waitingFish.species;
  const kg = rollWeightKg(rng, species, perfect);
  state.fight = createFight(species, kg, perfect, state.bobber.depth);
  state.mode = 'reeling';
  splash(state.bobber.x, state.bobber.y, perfect ? 42 : 28, 1.15);
  lakeSounds.hookSet(perfect);
  say(perfect ? 'PERFECT HOOK!' : 'Hooked!', `${species.name} — keep the tension in the green`, 1.7);
}

function landFish() {
  const { species, kg, perfectHook } = state.fight;
  if (perfectHook) {
    state.combo += 1;
    state.perfectToday += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
  } else {
    state.combo = 0;
  }
  const quality = qualityOf(species, kg);
  const coins = catchValueCoins(species, kg, Math.max(0, state.combo - 1));
  const rec = state.almanac[species.id] ?? { count: 0, bestKg: 0, totalCoins: 0 };
  const isRecord = kg > rec.bestKg && rec.count > 0;
  const isNewSpecies = rec.count === 0;
  if (quality.id === 'crown') rec.crown = true;
  rec.count += 1;
  rec.bestKg = Math.max(rec.bestKg, kg);
  rec.totalCoins += coins;
  state.almanac[species.id] = rec;
  state.coins += coins;
  state.dayCatches += 1;
  state.dayKg += kg;
  state.dayCoins += coins;
  if (!state.bestToday || kg > state.bestToday.kg) state.bestToday = { name: species.name, kg };
  state.speciesToday[species.id] = true;
  state.spotCatchesToday[state.spotId] = (state.spotCatchesToday[state.spotId] ?? 0) + 1;
  state.lifetimeCatches += 1;
  if (!state.biggestEver || kg > state.biggestEver.kg) state.biggestEver = { name: species.name, kg };
  state.catchCard = { species, kg, coins, perfect: perfectHook, isRecord, quality, combo: state.combo, isNewSpecies, wiggle: 2 };
  contractProgress();
  saveGame();
  if (isNewSpecies) say(`New species! ${species.name}`, `${rarityOf(species)} · ${species.blurb}`, 3.4);
  else if (species.legendary) say(`LEGENDARY! ${species.name}`, species.blurb, 3.4);
  state.caughtAt = state.t;
  state.mode = 'caught';
  state.hour = Math.min(DAY_END_HOUR, state.hour + 0.18);
  splash(520, 512, 54, 1.5);
  lakeSounds.bobberSplash(true);
  lakeSounds.catchChime(coins >= 120);
  setTimeout(() => lakeSounds.coinClink(), 420);
}

function loseFish(kind) {
  state.combo = 0;
  const name = state.fight?.species.name ?? 'It';
  state.fight = null;
  state.mode = 'idle';
  if (kind === 'snapped') {
    lakeSounds.lineSnap();
    say('The line snapped!', `${name} was too much — ease off during surges, or buy stronger line`, 3);
  } else if (kind === 'escaped') {
    say('It ran out the spool…', `${name} took all the line. Reel more, rest less`, 3);
  } else {
    say('It slipped away…', 'Press the moment the bobber dives and the ! appears', 2.6);
  }
}

function changeSpot(id) {
  if (state.mode === 'reeling' || state.mode === 'bite') return;
  state.spotId = id;
  state.mode = 'idle';
  state.waitingFish = null;
  lakeSounds.uiTick();
  say(spot().name, spot().note, 2.4);
}

function cycleBait() {
  const owned = BAITS.filter((b) => state.baitOwned.includes(b.id));
  const i = owned.findIndex((b) => b.id === state.baitId);
  state.baitId = owned[(i + 1) % owned.length].id;
  lakeSounds.uiTick();
  say(`Bait: ${bait().name}`, bait().note, 2.2);
}

function buyGear(id) {
  const gear = GEAR.find((g) => g.id === id);
  const lvl = state.gearLevels[id];
  if (lvl >= 3) return;
  const price = gear.prices[lvl + 1];
  if (state.coins < price) { lakeSounds.deniedBuzz(); return; }
  state.coins -= price;
  state.gearLevels[id] = lvl + 1;
  lakeSounds.buyThunk();
  saveGame();
  setTimeout(() => lakeSounds.coinClink(), 120);
}

function buyBait(id) {
  const b = BAITS.find((x) => x.id === id);
  if (state.baitOwned.includes(id) || state.coins < b.price) { lakeSounds.deniedBuzz(); return; }
  state.coins -= b.price;
  state.baitOwned.push(id);
  state.baitId = id;
  lakeSounds.buyThunk();
  saveGame();
}

function nextDay() {
  const contractPay = state.contracts.filter((c) => c.done).reduce((a, c) => a + c.reward, 0);
  state.coins += contractPay;
  state.day += 1;
  state.hour = 5.6;
  state.dayCatches = 0;
  state.dayKg = 0;
  state.dayCoins = 0;
  state.bestToday = null;
  state.perfectToday = 0;
  state.speciesToday = {};
  state.spotCatchesToday = {};
  state.combo = 0;
  state.contracts = makeContracts(state.day);
  state.weatherId = WEATHERS[Math.floor(rng() * WEATHERS.length)].id;
  state.weatherUntilHour = 9 + rng() * 3;
  state.panel = null;
  state.mode = 'idle';
  saveGame();
  say(`Day ${state.day} dawns — ${weather().name}`,
    `${contractPay ? `Contracts paid +${contractPay} coins. ` : ''}${weather().note}`, 3.4);
}

// ---------- input ----------

let lastRodTip = { x: 560, y: 210 };

function press() {
  ensureAudio();
  if (state.panel === 'dayend') { nextDay(); return; }
  if (state.panel) return;
  state.holding = true;
  if (state.mode === 'title') {
    state.mode = 'idle';
    say('Reed Shallows, first light', 'Hold SPACE or mouse to charge your cast', 3);
  } else if (state.mode === 'idle') {
    startCharging();
  } else if (state.mode === 'bite') {
    hookFish();
  } else if (state.mode === 'waiting') {
    state.mode = 'idle';
    state.waitingFish = null;
    say('Reeled in empty', 'Wait for the bobber to dive and the ! to appear', 2.2);
  } else if (state.mode === 'caught' && state.t - state.caughtAt > 0.7) {
    state.mode = 'idle';
    state.catchCard = null;
    state.fight = null;
  }
}

function release() {
  const wasHolding = state.holding;
  state.holding = false;
  if (wasHolding && state.mode === 'charging' && !state.panel) releaseCast(lastRodTip);
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  if (key === ' ' || key === 'enter') {
    e.preventDefault();
    press();
  } else if (key === '1') changeSpot('reeds');
  else if (key === '2') changeSpot('channel');
  else if (key === '3') changeSpot('lilies');
  else if (key === '4') changeSpot('falls');
  else if (key === '5') changeSpot('inlet');
  else if (key === 'b') cycleBait();
  else if (key === 'l') { ensureAudio(); state.panel = state.panel === 'log' ? null : 'log'; }
  else if (key === 's') { ensureAudio(); state.panel = state.panel === 'shop' ? null : 'shop'; }
  else if (key === 'h') { ensureAudio(); state.panel = state.panel === 'help' ? null : 'help'; }
  else if (key === 'm') { ensureAudio(); toggleMute(); }
  else if (key === 'escape') state.panel = null;
});
window.addEventListener('keyup', (e) => {
  if (e.key === ' ') release();
});

function canvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((e.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

canvas.addEventListener('pointerdown', (e) => {
  const p = canvasPoint(e);
  const region = state.regions.find((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
  ensureAudio();
  if (region) {
    if (region.action === 'spot') changeSpot(region.id);
    else if (region.action === 'bait') cycleBait();
    else if (region.action === 'log') state.panel = 'log';
    else if (region.action === 'shop') state.panel = 'shop';
    else if (region.action === 'help') state.panel = 'help';
    else if (region.action === 'buy-gear') buyGear(region.id);
    else if (region.action === 'buy-bait') buyBait(region.id);
    else if (region.action === 'use-bait') { state.baitId = region.id; lakeSounds.uiTick(); }
    else if (region.action === 'next-day') nextDay();
    return;
  }
  press();
});
window.addEventListener('pointerup', release);

// ---------- update ----------

function update(dt) {
  state.t += dt;
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 620 * dt;
    p.life -= dt * 1.15;
  }
  state.particles = state.particles.filter((p) => p.life > 0 && p.y < 730);
  for (const r of state.ripples) {
    r.r += dt * 74;
    r.alpha -= dt * 0.55;
  }
  state.ripples = state.ripples.filter((r) => r.alpha > 0);
  if (state.message && state.t > state.message.until) state.message = null;
  if (state.panel || state.mode === 'title') return;

  state.hour = Math.min(DAY_END_HOUR, state.hour + dt / 240);
  if (state.hour >= state.weatherUntilHour && state.hour < DAY_END_HOUR - 1) {
    const options = WEATHERS.filter((w) => w.id !== state.weatherId);
    state.weatherId = options[Math.floor(rng() * options.length)].id;
    state.weatherUntilHour = state.hour + 2.5 + rng() * 2;
    say(`Weather turns: ${weather().name}`, weather().note, 2.8);
  }
  ambienceForHour(state.hour);
  if (state.hour >= DAY_END_HOUR && (state.mode === 'idle' || state.mode === 'caught')) {
    state.panel = 'dayend';
    state.mode = 'idle';
    return;
  }

  if (state.mode === 'charging') {
    state.power += state.powerDir * dt * 0.82;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  } else if (state.mode === 'flying') {
    state.flyT += dt / 0.85;
    if (state.flyT >= 1) bobberLanded();
  } else if (state.mode === 'waiting') {
    const fish = state.waitingFish;
    const targetX = state.bobber.x + 96;
    fish.x += (targetX - fish.x) * Math.min(1, dt * 0.55);
    fish.y += ((state.bobber.y + 44) - fish.y) * Math.min(1, dt * 0.8);
    state.biteIn -= dt;
    if (state.nibbleAt.length && state.biteIn <= state.nibbleAt[0]) {
      state.nibbleAt.shift();
      state.ripples.push({ x: state.bobber.x, y: state.bobber.y + 4, r: 8, alpha: 0.8 });
      lakeSounds.nibblePlip();
    }
    if (state.biteIn <= 0) beginBite();
  } else if (state.mode === 'bite') {
    state.biteElapsed += dt;
    if (state.biteElapsed > state.biteWindow) {
      state.waitingFish = null;
      loseFish('missed');
    }
  } else if (state.mode === 'reeling') {
    const events = updateFight(state.fight, dt, state.holding, state.gearLevels, rng);
    if (events.telegraphStarted) lakeSounds.lineStrain();
    if (events.surgeStarted) {
      const pose = fightFishPose(state.fight, state.t, state.bobber.x);
      splash(pose.x, pose.surfaceY, 20, 0.9);
      lakeSounds.bobberSplash(false);
    }
    if (state.holding) {
      state.reelClickIn -= dt;
      if (state.reelClickIn <= 0) {
        lakeSounds.reelClick();
        state.reelClickIn = 0.09;
      }
    }
    if (state.fight.tension > 0.85) {
      state.strainSoundIn -= dt;
      if (state.strainSoundIn <= 0) {
        lakeSounds.lineStrain();
        state.strainSoundIn = 0.4;
      }
    }
    if (events.snapped) loseFish('snapped');
    else if (events.escaped) loseFish('escaped');
    else if (events.landed) landFish();
  }
}

// ---------- render ----------

function rodPose() {
  switch (state.mode) {
    case 'charging': return { rodAngle: -0.62 - state.power * 0.55, rodBend: 0.12 + state.power * 0.14, lean: -state.power * 0.35 };
    case 'flying': return { rodAngle: -0.28, rodBend: 0.06, lean: 0.45 };
    case 'waiting': return { rodAngle: -0.56, rodBend: 0.08, lean: 0.05 };
    case 'bite': return { rodAngle: -0.72, rodBend: 0.34, lean: 0.3 };
    case 'reeling': {
      const tension = state.fight?.tension ?? 0.4;
      return { rodAngle: -0.78, rodBend: 0.3 + tension * 0.62, lean: tension * 0.75 };
    }
    case 'caught': return { rodAngle: -0.92, rodBend: 0.22, lean: 0.25 };
    default: return { rodAngle: -0.62, rodBend: 0.05, lean: 0 };
  }
}

function ambientShadows(palette) {
  // Uncaught shadows cruising the shallows, so the water always feels alive.
  for (let i = 0; i < 3; i++) {
    const speed = 26 + i * 11;
    const span = 760;
    const x = 480 + ((state.t * speed + i * 300) % span);
    const flip = Math.floor((state.t * speed + i * 300) / span) % 2 === 1;
    const drawX = flip ? 480 + span - (x - 480) : x;
    const y = 560 + i * 46 + Math.sin(state.t * 0.9 + i * 2) * 7;
    drawFish(ctx, SPECIES[(i * 4 + 1) % SPECIES.length], drawX, y, 92 + i * 22,
      flip ? 0.04 : -0.04, flip, { shadow: 0.1 + palette.dark * 0.05, wiggle: state.t * 4 + i * 2 });
  }
}

function render() {
  const palette = paletteAtHour(state.hour);
  drawBackdrop(ctx, palette, state.hour, state.t, state.spotId, state.gearLevels.lantern, state.weatherId);
  ambientShadows(palette);

  const pose = rodPose();
  const { rodTip } = drawDockAndAngler(ctx, palette, state.t, {
    ...pose,
    spotName: spot().name,
    lanternLevel: state.gearLevels.lantern,
    bucketFish: state.dayCatches,
  });
  lastRodTip = rodTip;
  const glow = palette.dark;

  if (state.mode === 'idle' || state.mode === 'title' || state.mode === 'charging') {
    const hangX = rodTip.x + 8 + Math.sin(state.t * 1.8) * 5;
    const hangY = rodTip.y + 52;
    drawFishingLine(ctx, rodTip, { x: hangX, y: hangY }, 0.08, state.t);
    drawBobber(ctx, hangX, hangY + 8, state.t, false);
  } else if (state.mode === 'flying') {
    const t = Math.min(1, state.flyT);
    const x = state.castFrom.x + (state.bobber.x - state.castFrom.x) * t;
    const y = state.castFrom.y + (state.bobber.y - state.castFrom.y) * t - Math.sin(t * Math.PI) * 190;
    drawFishingLine(ctx, rodTip, { x, y }, 0.25, state.t);
    drawBobber(ctx, x, y, state.t, false);
  } else if (state.mode === 'waiting' || state.mode === 'bite') {
    const fish = state.waitingFish;
    if (fish) {
      // Nose toward the bobber: the shadow is closing on the bait.
      drawFish(ctx, fish.species, fish.x, fish.y, fish.size, -0.05, false,
        { shadow: state.mode === 'bite' ? 0.85 : 0.62, wiggle: state.t * 5, glow: glow });
    }
    const sunk = state.mode === 'bite';
    const bobY = state.bobber.y + (sunk ? 9 : Math.sin(state.t * 2.1) * 2.4);
    drawFishingLine(ctx, rodTip, { x: state.bobber.x, y: bobY - 14 }, sunk ? 0.72 : 0.22, state.t);
    drawBobber(ctx, state.bobber.x, state.bobber.y, state.t, sunk);
    if (state.mode === 'bite') drawBiteMark(ctx, state.bobber.x, state.bobber.y, state.t);
  } else if (state.mode === 'reeling' && state.fight) {
    const fight = state.fight;
    const fishPose = state.shotPose ?? fightFishPose(fight, state.t, state.bobber.x);
    const length = state.shotPose?.length ?? 130 + Math.min(120, fight.kg * 42);
    const mouth = fishMouthPoint(fight.species, fishPose.x, fishPose.y, length, fishPose.angle, true);
    drawFishingLine(ctx, rodTip, mouth, fight.tension, state.t);
    if (fishPose.airborne || state.shotPose) {
      drawRipple(ctx, fishPose.x, fishPose.surfaceY ?? 560, 54, 0.75);
      drawRipple(ctx, fishPose.x, (fishPose.surfaceY ?? 560) + 6, 92, 0.45);
    }
    drawFish(ctx, fight.species, fishPose.x, fishPose.y, length, fishPose.angle, true,
      { wiggle: state.t * 9, mouthOpen: true, glow: Math.max(glow, 0.35), sparkle: fight.species.legendary ? '#ffe98a' : null });
  } else if (state.mode === 'caught' && state.catchCard) {
    const leapY = 452 - Math.abs(Math.sin((state.t - state.caughtAt) * 2.6)) * 56;
    const fishX = 560;
    const length = 150 + Math.min(110, state.catchCard.kg * 40);
    const mouth = fishMouthPoint(state.catchCard.species, fishX, leapY, length, -0.55, true);
    drawFishingLine(ctx, rodTip, mouth, 0.55, state.t);
    drawRipple(ctx, fishX, 540, 66, 0.7);
    drawFish(ctx, state.catchCard.species, fishX, leapY, length, -0.55, true,
      { wiggle: state.t * 10, mouthOpen: true, glow: Math.max(glow, 0.4) });
  }

  for (const r of state.ripples) drawRipple(ctx, r.x, r.y, r.r, Math.max(0, r.alpha));
  drawSplashParticles(ctx, state.particles);
  drawSpotDressing(ctx, palette, state.t, state.spotId, 'front');

  state.regions = [];
  if (state.mode !== 'title' && !state.panel) {
    drawHud(ctx, {
      day: state.day, hour: state.hour, coins: state.coins,
      dayCatches: state.dayCatches, spotName: spot().name,
      baitName: bait().name, muted: isMuted(),
      weather: weather(), contractLine: contractLine(), combo: state.combo,
    });
  }

  if (state.mode === 'title') {
    drawTitleCard(ctx, state);
  } else if (!state.panel) {
    const hints = {
      idle: 'hold SPACE / mouse — cast',
      charging: 'release to throw!',
      flying: '',
      waiting: 'watch the bobber…',
      bite: 'NOW!',
      reeling: 'hold to reel · ease off on the surge',
      caught: 'click / SPACE — fish on',
    };
    state.regions = drawControlStrip(ctx, {
      spotId: state.spotId, baitName: bait().name, hint: hints[state.mode] ?? '',
    });
    if (state.mode === 'charging') drawCastPowerMeter(ctx, state.power, spot());
    if (state.mode === 'bite') {
      drawPromptBanner(ctx, 'BITE! Press SPACE — HOOK!', `${spot().name} · ${bait().name}`, '#ff8a70');
    } else if (state.mode === 'reeling' && state.fight) {
      drawTensionMeter(ctx, {
        tension: state.fight.tension,
        strain: state.fight.strain,
        staminaLeft: state.fight.stamina,
        surging: state.fight.surging || state.fight.telegraph > 0,
        holding: state.holding,
        fishName: state.fight.species.name,
      });
    }
    if (state.mode === 'caught' && state.catchCard) {
      drawCatchCard(ctx, { ...state.catchCard, wiggle: state.t * 7 });
    }
    if (state.message && state.mode !== 'bite') {
      drawPromptBanner(ctx, state.message.text, state.message.sub);
    }
  }

  if (state.panel === 'log') {
    drawLogPanel(ctx, {
      day: state.day, dayCatches: state.dayCatches, dayKg: state.dayKg,
      dayCoins: state.dayCoins, bestLabel: bestLabel(), almanac: state.almanac,
      contracts: state.contracts,
      recordsLine: state.biggestEver ? `biggest ever ${state.biggestEver.name} ${state.biggestEver.kg.toFixed(2)} kg · lifetime ${state.lifetimeCatches} fish` : '',
    });
  } else if (state.panel === 'shop') {
    state.regions = drawShopPanel(ctx, {
      coins: state.coins, gearLevels: state.gearLevels,
      baitOwned: state.baitOwned, baitId: state.baitId,
      dayCatches: state.dayCatches, dayKg: state.dayKg,
      dayCoins: state.dayCoins, bestLabel: bestLabel(),
      speciesFound: Object.keys(state.almanac).length,
      tipLine: `Forecast: ${weather().icon} ${weather().name} — ${weather().note}`,
    });
  } else if (state.panel === 'help') {
    drawHelpPanel(ctx);
  } else if (state.panel === 'dayend') {
    state.regions = drawDaySummary(ctx, {
      day: state.day, dayCatches: state.dayCatches, dayKg: state.dayKg,
      dayCoins: state.dayCoins, bestLabel: bestLabel(), coins: state.coins,
      speciesFound: Object.keys(state.almanac).length,
    });
  }
}

// ---------- screenshot staging ----------
// ?shot=cover|bite|log|shop&seed=1 arranges a real moment of the game —
// same state, same painters — and freezes it for the camera.

function stageShot(name) {
  state.frozen = true;
  const seedAlmanac = (entries) => {
    for (const [id, count, bestKg, totalCoins, crown] of entries) {
      state.almanac[id] = { count, bestKg, totalCoins, crown: !!crown };
    }
  };
  // One coherent day-5 story: lifetime almanac 19 of 24, gear rod/line/reel
  // level 2 and lantern maxed, all 5 baits owned by night. Coin balance
  // follows earn-minus-spend: cover 286; log 286+624-180 fly = 730;
  // bite 730+88 = 818; shop 818+88-240 roe = 666. Contracts pay at day end.
  state.day = 5;
  state.gearLevels = { rod: 2, line: 2, reel: 2, lantern: 3 };
  state.baitOwned = ['worm', 'spoon', 'glow', 'fly', 'roe'];
  state.lifetimeCatches = 87;
  state.biggestEver = { name: 'Old Granite Sturgeon', kg: 9.40 };
  state.bestCombo = 5;
  const almanac19 = [
    ['glass-minnow', 6, 0.24, 31], ['ember-perch', 7, 1.12, 171],
    ['petal-sunfish', 5, 0.74, 118], ['slate-trout', 4, 2.20, 342],
    ['mossback-carp', 4, 3.10, 301], ['bramble-pike', 3, 4.10, 512],
    ['dusk-catfish', 3, 4.60, 588], ['moon-carp', 2, 2.40, 402],
    ['copper-bream', 5, 1.90, 331], ['lantern-eel', 2, 1.80, 356],
    ['golden-koi', 2, 2.84, 741, true], ['kingfisher-bass', 4, 2.90, 612],
    ['fern-dace', 5, 0.62, 104], ['cobalt-chub', 3, 1.90, 288],
    ['silver-darter', 6, 0.48, 126], ['honey-gudgeon', 4, 0.90, 141],
    ['velvet-tench', 2, 2.80, 326], ['storm-bass', 2, 3.60, 438],
    ['aurora-trout', 1, 3.42, 513],
  ];
  const contractsAt = (catches, coins, perfect) => ([
    { type: 'catches', label: 'Land 12 fish', target: 12, progress: catches, reward: 120, done: catches >= 12 },
    { type: 'coins', label: 'Earn 800 coins', target: 800, progress: coins, reward: 150, done: coins >= 800 },
    { type: 'perfect', label: '3 PERFECT hooks', target: 3, progress: perfect, reward: 140, done: perfect >= 3 },
  ]);
  if (name === 'cover') {
    state.t = 12.4;
    state.hour = 6.15;
    state.weatherId = 'mist';
    state.spotId = 'lilies';
    state.baitId = 'worm';
    state.coins = 286;
    state.dayCatches = 4;
    state.dayKg = 5.9;
    state.dayCoins = 118;
    state.combo = 3;
    state.bestToday = { name: 'Mossback Carp', kg: 3.10 };
    state.contracts = contractsAt(4, 118, 3);
    seedAlmanac(almanac19);
    const koi = speciesById('golden-koi');
    state.fight = createFight(koi, 2.84, true, 0.62);
    Object.assign(state.fight, { distance: 0.42, tension: 0.68, strain: 0.22, stamina: 0.42 });
    state.bobber = { x: 940, y: 568, depth: 0.62 };
    state.shotPose = { x: 856, y: 348, angle: -0.38, length: 252, airborne: true, surfaceY: 548 };
    state.mode = 'reeling';
    state.holding = true;
    splash(856, 548, 54, 1.6);
    for (const p of state.particles) { p.x += p.vx * 0.32; p.y += p.vy * 0.32 + 34; }
    say('Golden Koi on the line!', 'Day 5 · 4 fish · 118 coins earned · mist over Lily Cove', 999);
  } else if (name === 'bite') {
    state.t = 30.2;
    state.hour = 18.65;
    state.weatherId = 'rain';
    state.spotId = 'channel';
    state.baitId = 'spoon';
    state.coins = 818;
    state.dayCatches = 12;
    state.dayKg = 18.2;
    state.dayCoins = 830;
    state.combo = 2;
    state.bestToday = { name: 'Aurora Trout', kg: 3.42 };
    state.contracts = contractsAt(12, 830, 3);
    seedAlmanac(almanac19);
    const bass = speciesById('storm-bass');
    state.waitingFish = { species: bass, x: 762, y: 592, size: 222 };
    state.bobber = { x: 884, y: 542, depth: 0.78 };
    state.mode = 'bite';
    splash(884, 542, 14, 0.8);
    for (const p of state.particles) { p.x += p.vx * 0.2; p.y += p.vy * 0.2 + 14; }
  } else if (name === 'log') {
    state.t = 44.0;
    state.hour = 11.2;
    state.weatherId = 'clear';
    state.spotId = 'falls';
    state.baitId = 'fly';
    state.coins = 730;
    state.dayCatches = 11;
    state.dayKg = 16.4;
    state.dayCoins = 742;
    state.bestToday = { name: 'Aurora Trout', kg: 3.42 };
    state.contracts = contractsAt(11, 742, 3);
    seedAlmanac(almanac19);
    state.mode = 'idle';
    state.panel = 'log';
  } else if (name === 'shop') {
    state.t = 58.6;
    state.hour = 20.6;
    state.weatherId = 'clear';
    state.spotId = 'inlet';
    state.baitId = 'roe';
    state.coins = 666;
    state.dayCatches = 13;
    state.dayKg = 19.1;
    state.dayCoins = 918;
    state.bestToday = { name: 'Aurora Trout', kg: 3.42 };
    state.contracts = contractsAt(13, 918, 3);
    seedAlmanac(almanac19);
    state.mode = 'idle';
    state.panel = 'shop';
  }
}

loadGame();
state.contracts = makeContracts(state.day);
const shot = params.get('shot');
if (shot) stageShot(shot);

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!state.frozen) update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
