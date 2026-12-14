// main.js — Dawnlight Angler. One day of fishing on a mountain lake:
// charge a cast, pick a sonar stratum, read the bobber, hook on the dive,
// then fight the fish against line tension. Eight waters, hours, eight
// baits, three depth strata and gear decide what bites; the Festival Cup
// standings, log and shop show what the day was worth.

import { SPECIES, SPOTS, BAITS, GEAR, WEATHERS, CONTRACT_POOL, speciesById, pickSpecies, rollWeightKg, catchValueCoins, qualityOf, rarityOf } from './species-and-spots.js';
import { paletteAtHour, DAY_END_HOUR } from './day-cycle.js';
import { drawFish, fishMouthPoint } from './fish-painting.js';
import { VIEW, drawBackdrop, drawDockAndAngler, drawSpotDressing, drawForegroundReeds, drawStrataLabels, drawSnag, drawFishingLine, drawBobber, drawRipple, drawSplashParticles } from './scene-painting.js';
import { drawSonarGauge, nextStrata, strataById, layerOfSpecies } from './sonar-depth.js';
import { castLanding, biteDelaySeconds, createFight, updateFight, fightFishPose, nextSnag } from './cast-and-reel.js';
import { marketQuote, creelValue, topMovers } from './market-board.js';
import { drawHud, drawControlStrip, drawPromptBanner, drawBiteMark, drawCastPowerMeter, drawTensionMeter, drawCatchCard, drawLogPanel, drawShopPanel, drawHelpPanel, drawDaySummary, drawTitleCard } from './panels-log-shop.js';
import { ensureAudio, toggleMute, isMuted, lakeSounds, ambienceForHour } from './synth-audio.js';
import { RIVALS, createCup, applyCatchToCup, bossFor, cupLine, cupStandings, cupPrize, cupRank } from './festival-cup.js';
import { FESTIVAL_WEEK, festivalDay, weekLine, materialsForCatch, LURE_RECIPES, recipeById, craftLure, materialsLabel } from './festival-week.js';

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
  cup: createCup(1),
  bossToday: null,
  biggestEver: null,
  savedDay: 1,
  strataId: 'mid',
  logTab: 'ALL',
  layerToday: { surface: 0, mid: 0, deep: 0 },
  goldPlusToday: 0,
  rareToday: 0,
  bossLandedToday: 0,
  dawnToday: 0,
  nightToday: 0,
  bestComboToday: 0,
  creel: [], // landed fish held for the festival market: sell or hold
  materials: { scale: 0, fin: 0, glow: 0 }, // crafting stock from landed fish
  lure: null, // rigged crafted lure { id, charges } — a charge burns per cast
};
const steerKeys = new Set();
window.__dawnlight = state;

const spot = () => SPOTS.find((s) => s.id === state.spotId);
const bait = () => BAITS.find((b) => b.id === state.baitId);
const weather = () => WEATHERS.find((w) => w.id === state.weatherId) ?? WEATHERS[0];
const festival = () => festivalDay(state.day);
const lureRecipe = () => (state.lure ? recipeById(state.lure.id) : null);

// Three contracts dealt from the 24-contract board, never two of a type.
function makeContracts(day) {
  const r = mulberry32(day * 7919 + 13);
  const pool = [...CONTRACT_POOL];
  const chosen = [];
  const usedTypes = new Set();
  while (chosen.length < 3 && pool.length) {
    const idx = Math.floor(r() * pool.length);
    const def = pool.splice(idx, 1)[0];
    if (usedTypes.has(def.type)) continue;
    usedTypes.add(def.type);
    const spotDef = SPOTS[Math.floor(r() * SPOTS.length)];
    chosen.push({
      type: def.type, target: def.target, reward: def.reward,
      spotId: spotDef.id, layerId: def.layerId ?? null,
      label: def.type === 'spot' ? def.label(spotDef.name) : def.label(),
      progress: 0, done: false,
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
    else if (c.type === 'layer') c.progress = state.layerToday[c.layerId] ?? 0;
    else if (c.type === 'quality') c.progress = state.goldPlusToday;
    else if (c.type === 'combo') c.progress = state.bestComboToday;
    else if (c.type === 'rare') c.progress = state.rareToday;
    else if (c.type === 'boss') c.progress = state.bossLandedToday;
    else if (c.type === 'dawn') c.progress = state.dawnToday;
    else if (c.type === 'night') c.progress = state.nightToday;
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
    ? `Contracts ${done}/3 · ${Math.min(next.progress, next.target)}/${next.target}`
    : 'Contracts 3/3 ✓';
}

function saveGame() {
  if (state.frozen) return;
  try {
    localStorage.setItem('dawnlight-angler-save-v2', JSON.stringify({
      day: state.day, coins: state.coins, almanac: state.almanac,
      gearLevels: state.gearLevels, baitOwned: state.baitOwned, baitId: state.baitId,
      lifetimeCatches: state.lifetimeCatches, biggestEver: state.biggestEver,
      bestCombo: state.bestCombo, strataId: state.strataId, creel: state.creel,
      materials: state.materials, lure: state.lure,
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
    state.strataId = save.strataId ?? 'mid';
    state.creel = save.creel ?? [];
    state.materials = save.materials ?? { scale: 0, fin: 0, glow: 0 };
    state.lure = save.lure ?? null;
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
  const lure = lureRecipe();
  const rareBoost = lure && state.strataId === 'deep' ? lure.rareBoost : 1;
  let species = pickSpecies(rng, state.spotId, state.hour, state.baitId, state.bobber.depth, state.gearLevels.lantern, state.weatherId, state.strataId, rareBoost);
  if (state.lure) { // a charge burns on every cast that lands
    state.lure.charges -= 1;
    if (state.lure.charges <= 0) { say(`${lure.name} spent`, 'Craft another in the shop (S) from scales, fins and glow-sacs', 2.4); state.lure = null; }
  }
  // Festival Cup boss: when spot, weather, bait and hour all line up, the
  // legendary commits — once a day, and only if you read the conditions.
  const boss = bossFor(state.spotId, state.weatherId, state.baitId, state.hour);
  state.bossToday = null;
  if (boss && !state.cup.bossLanded[boss.speciesId] && rng() < festival().bossChance) {
    species = speciesById(boss.speciesId);
    state.bossToday = boss;
    say('Something legendary is circling…', boss.hint, 3);
  }
  state.waitingFish = {
    species,
    x: state.bobber.x + 330,
    y: state.bobber.y + 52,
    size: 120 + Math.min(150, species.maxKg * 34),
  };
  const homeLayer = layerOfSpecies(species) === state.strataId;
  state.biteIn = biteDelaySeconds(rng, state.baitId, state.hour, state.gearLevels.lantern, inSweet) * (homeLayer ? 0.8 : 1.25) * festival().biteMult * (lure?.biteMult ?? 1);
  state.nibbleAt = [state.biteIn * 0.45, state.biteIn * 0.75];
  state.mode = 'waiting';
  splash(state.bobber.x, state.bobber.y, 16, 0.7);
  lakeSounds.bobberSplash(false);
  if (inSweet) say('Sweet depth', `${s.name} · ${s.depthLabel} · sonar ${strataById(state.strataId).name} — something will find that`, 1.8);
}

function beginBite() {
  state.mode = 'bite';
  state.biteElapsed = 0;
  state.biteWindow = state.waitingFish.species.fight > 1 ? 0.82 : 0.98;
  splash(state.bobber.x, state.bobber.y, 22, 0.9);
  lakeSounds.biteAlarm();
}

function hookFish() {
  const perfect = state.biteElapsed <= (lureRecipe()?.perfectWindow ?? 0.32);
  const species = state.waitingFish.species;
  const kg = rollWeightKg(rng, species, perfect);
  state.fight = createFight(species, kg, perfect, state.bobber.depth);
  state.mode = 'reeling';
  splash(state.bobber.x, state.bobber.y, perfect ? 42 : 28, 1.15);
  lakeSounds.hookSet(perfect);
  say(state.bossToday ? `LEGENDARY BOSS — ${species.name}!` : perfect ? 'PERFECT HOOK!' : 'Hooked!',
    state.bossToday ? `Festival Cup boss · land it for the +${state.bossToday.bonus} bonus` : `${species.name} — keep the tension in the green`, 1.9);
}

function landFish() {
  const { species, kg, perfectHook } = state.fight;
  if (perfectHook) {
    state.combo += 1;
    state.perfectToday += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.bestComboToday = Math.max(state.bestComboToday, state.combo);
  } else {
    state.combo = 0;
  }
  const quality = qualityOf(species, kg);
  state.layerToday[layerOfSpecies(species)] += 1;
  if (quality.id === 'gold' || quality.id === 'crown') state.goldPlusToday += 1;
  if (rarityOf(species) === 'RARE' || species.legendary) state.rareToday += 1;
  if (state.hour < 8) state.dawnToday += 1;
  if (state.hour >= 20) state.nightToday += 1;
  const baseCoins = Math.round(catchValueCoins(species, kg, Math.max(0, state.combo - 1)) * (lureRecipe()?.valueMult ?? 1));
  const quote = marketQuote(species.id, state.day, state.hour);
  const coins = Math.round(baseCoins * quote.mult); // sell-now value in the creel
  const rec = state.almanac[species.id] ?? { count: 0, bestKg: 0, totalCoins: 0 };
  const isRecord = kg > rec.bestKg && rec.count > 0;
  const isNewSpecies = rec.count === 0;
  if (quality.id === 'crown') rec.crown = true;
  rec.count += 1;
  rec.bestKg = Math.max(rec.bestKg, kg);
  rec.totalCoins += baseCoins;
  state.almanac[species.id] = rec;
  state.creel.push({ speciesId: species.id, kg, baseCoins });
  state.dayCatches += 1;
  state.dayKg += kg;
  if (!state.bestToday || kg > state.bestToday.kg) state.bestToday = { name: species.name, kg };
  state.speciesToday[species.id] = true;
  state.spotCatchesToday[state.spotId] = (state.spotCatchesToday[state.spotId] ?? 0) + 1;
  state.lifetimeCatches += 1;
  if (!state.biggestEver || kg > state.biggestEver.kg) state.biggestEver = { name: species.name, kg };
  const bossBonus = state.bossToday?.speciesId === species.id ? state.bossToday.bonus : 0;
  if (bossBonus > 0) state.bossLandedToday += 1;
  const got = materialsForCatch(
    { rarity: rarityOf(species), qualityId: quality.id, layer: layerOfSpecies(species), hour: state.hour, legendary: species.legendary },
    festival().craftMult);
  for (const k of Object.keys(got)) state.materials[k] += got[k];
  const cupGain = applyCatchToCup(state.cup, species, kg, quality, perfectHook, bossBonus,
    festival().cupMult * (lureRecipe()?.cupMult ?? 1));
  state.bossToday = null;
  state.catchCard = { species, kg, coins, perfect: perfectHook, isRecord, quality, combo: state.combo, isNewSpecies, wiggle: 2, cupGain, cupRank: cupRank(state.cup), marketMult: quote.mult, marketArrow: quote.arrow };
  contractProgress();
  saveGame();
  if (isNewSpecies) say(`New species! ${species.name}`, `${rarityOf(species)} · ${species.blurb}`, 3.4);
  else if (species.legendary) say(`LEGENDARY! ${species.name}`, `${species.blurb} · Cup +${cupGain} pts · materials ${materialsLabel(state.materials)}`, 3.4);
  state.caughtAt = state.t;
  state.mode = 'caught';
  state.hour = Math.min(DAY_END_HOUR, state.hour + 0.18);
  splash(520, 512, 54, 1.5);
  lakeSounds.bobberSplash(true);
  lakeSounds.catchChime(coins >= 120);
  if (!isNewSpecies && !species.legendary) say(`${species.name} in the creel`, `market ×${quote.mult.toFixed(2)} ${quote.arrow} — sell now ${coins}c in the shop (S), or hold`, 2.6);
  setTimeout(() => lakeSounds.coinClink(), 420);
}

function loseFish(kind) {
  state.combo = 0;
  state.bossToday = null;
  const name = state.fight?.species.name ?? 'It';
  state.fight = null;
  state.mode = 'idle';
  if (kind === 'snapped') {
    lakeSounds.lineSnap();
    say('The line snapped!', `${name} was too much — ease off on surges, steer clear of snags`, 3);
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

function cycleStrata() {
  state.strataId = nextStrata(state.strataId);
  const strata = strataById(state.strataId);
  lakeSounds.uiTick();
  say(`Sonar stratum: ${strata.name} ${strata.metres}`, strata.note, 2.2);
  saveGame();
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

// Craft a lure from materials and rig it. One lure at a time; crafting
// over a rigged lure replaces it, so the choice of when matters.
function craftAndRig(id) {
  const recipe = recipeById(id);
  const made = craftLure(state.materials, recipe);
  if (!made) { lakeSounds.deniedBuzz(); return; }
  state.lure = made;
  lakeSounds.buyThunk();
  setTimeout(() => lakeSounds.coinClink(), 120);
  say(`${recipe.name} crafted & rigged`, `${recipe.effect} · ${recipe.charges} casts · materials left ${materialsLabel(state.materials)}`, 3);
  saveGame();
}

// Sell the whole creel at this hour's festival-market prices. Holding is
// the gamble: prices turn hourly, and the creel auto-sells at day end.
function sellCreel() {
  if (!state.creel.length) { lakeSounds.deniedBuzz(); return 0; }
  let total = 0;
  for (const entry of state.creel) {
    const value = Math.round(entry.baseCoins * marketQuote(entry.speciesId, state.day, state.hour).mult * festival().sellMult);
    total += value;
    const rec = state.almanac[entry.speciesId];
    if (rec) rec.totalCoins += value - entry.baseCoins; // market premium lands in the book
  }
  state.creel = [];
  state.coins += total;
  state.dayCoins += total;
  contractProgress();
  lakeSounds.buyThunk();
  setTimeout(() => lakeSounds.coinClink(), 120);
  say(`Creel sold — +${total} coins`, festival().sellMult > 1 ? 'Market Fair: +20% on every fish today' : 'Festival market prices turn every hour', 2.6);
  saveGame();
  return total;
}

function nextDay() {
  const closingSale = state.creel.length ? Math.round(creelValue(state.creel, state.day, state.hour) * festival().sellMult) : 0;
  if (closingSale) { state.coins += closingSale; state.dayCoins += closingSale; state.creel = []; }
  const contractPay = Math.round(state.contracts.filter((c) => c.done).reduce((a, c) => a + c.reward, 0) * festival().contractMult);
  const prize = cupPrize(state.cup) * festival().prizeMult;
  state.coins += contractPay + prize;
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
  state.layerToday = { surface: 0, mid: 0, deep: 0 };
  state.goldPlusToday = 0;
  state.rareToday = 0;
  state.bossLandedToday = 0;
  state.dawnToday = 0;
  state.nightToday = 0;
  state.bestComboToday = 0;
  state.contracts = makeContracts(state.day);
  state.cup = createCup(state.day);
  state.bossToday = null;
  state.weatherId = WEATHERS[Math.floor(rng() * WEATHERS.length)].id;
  state.weatherUntilHour = 9 + rng() * 3;
  state.panel = null;
  state.mode = 'idle';
  saveGame();
  say(`Day ${state.day} dawns — ${weather().name} · ${weekLine(state.day)}`,
    `${closingSale ? `Creel auto-sold +${closingSale}. ` : ''}${contractPay ? `Contracts paid +${contractPay}. ` : ''}${prize ? `Festival Cup prize +${prize} coins. ` : ''}${weather().note}`, 3.6);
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

const steerInput = () => (steerKeys.has('right') ? 1 : 0) - (steerKeys.has('left') ? 1 : 0);

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'a' || key === 'arrowleft') { steerKeys.add('left'); e.preventDefault(); return; }
  if (key === 'arrowright' || (key === 'd' && state.mode === 'reeling')) { steerKeys.add('right'); e.preventDefault(); return; }
  if (e.repeat) return;
  if (key === ' ' || key === 'enter') {
    e.preventDefault();
    press();
  } else if (key === '1') changeSpot('reeds');
  else if (key === '2') changeSpot('channel');
  else if (key === '3') changeSpot('lilies');
  else if (key === '4') changeSpot('falls');
  else if (key === '5') changeSpot('inlet');
  else if (key === '6') changeSpot('narrows');
  else if (key === '7') changeSpot('orchard');
  else if (key === '8') changeSpot('shelf');
  else if (key === 'd') cycleStrata();
  else if (key === 'b') cycleBait();
  else if (key === 'l') { ensureAudio(); state.panel = state.panel === 'log' ? null : 'log'; }
  else if (key === 's') { ensureAudio(); state.panel = state.panel === 'shop' ? null : 'shop'; }
  else if (key === 'h') { ensureAudio(); state.panel = state.panel === 'help' ? null : 'help'; }
  else if (key === 'm') { ensureAudio(); toggleMute(); }
  else if (key === 'escape') state.panel = null;
});
window.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  if (key === ' ') release();
  if (key === 'a' || key === 'arrowleft') steerKeys.delete('left');
  if (key === 'd' || key === 'arrowright') steerKeys.delete('right');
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
    else if (region.action === 'strata') { state.strataId = region.id; lakeSounds.uiTick(); saveGame(); }
    else if (region.action === 'log-tab') { state.logTab = region.id; lakeSounds.uiTick(); }
    else if (region.action === 'next-day') nextDay();
    else if (region.action === 'sell-creel') sellCreel();
    else if (region.action === 'craft-lure') craftAndRig(region.id);
    else if (region.action === 'steer-left') steerKeys.add('left');
    else if (region.action === 'steer-right') steerKeys.add('right');
    return;
  }
  press();
});
window.addEventListener('pointerup', () => { steerKeys.delete('left'); steerKeys.delete('right'); release(); });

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
    const events = updateFight(state.fight, dt, state.holding, state.gearLevels, rng, steerInput());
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
    if (events.snagHit && !events.snapped) {
      lakeSounds.lineStrain();
      say('Line dragged over a snag!', 'Strain spiked — steer ◀ A · D ▶ clear of the next one', 2.2);
    } else if (events.cleanPass) {
      say('Steered clear ✓', 'Clean pass — the fish tires faster', 1.6);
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
      flip ? 0.04 : -0.04, flip, { shadow: 0.17 + palette.dark * 0.06, wiggle: state.t * 4 + i * 2 });
  }
}

function render() {
  const palette = paletteAtHour(state.hour);
  drawBackdrop(ctx, palette, state.hour, state.t, state.spotId, state.gearLevels.lantern, state.weatherId, RIVALS);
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
      drawFish(ctx, fish.species, fish.x, fish.y, fish.size, -0.13, false,
        { shadow: state.mode === 'bite' ? 0.78 : 0.6, wiggle: state.t * 5, glow: glow });
      drawRipple(ctx, fish.x + fish.size * 0.52, state.bobber.y + 6, 30, 0.55);
    }
    const sunk = state.mode === 'bite';
    const bobY = state.bobber.y + (sunk ? 9 : Math.sin(state.t * 2.1) * 2.4);
    drawFishingLine(ctx, rodTip, { x: state.bobber.x, y: bobY - 14 }, sunk ? 0.72 : 0.22, state.t);
    drawBobber(ctx, state.bobber.x, state.bobber.y, state.t, sunk);
    if (state.mode === 'bite') drawBiteMark(ctx, state.bobber.x, state.bobber.y, state.t);
  } else if (state.mode === 'reeling' && state.fight) {
    const fight = state.fight;
    for (const snag of fight.snags ?? []) {
      const snagX = 452 + snag.at * (state.bobber.x - 452) + snag.lane * 66;
      const snagY = 540 + snag.at * 70;
      drawSnag(ctx, snagX, snagY, snag.kind, state.t,
        !snag.passed && fight.distance - snag.at < 0.2 && fight.distance > snag.at);
    }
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
  drawForegroundReeds(ctx, palette, state.t);
  // Name the cutaway bands; beside the side panels the labels move left
  // so they stay in the visible strip of lake.
  drawStrataLabels(ctx, palette, (state.panel === 'log' || state.panel === 'shop') ? 'left' : 'right');

  state.regions = [];
  if (state.mode !== 'title' && !state.panel) {
    drawHud(ctx, {
      day: state.day, hour: state.hour, coins: state.coins,
      dayCatches: state.dayCatches, spotName: spot().name,
      baitName: bait().name, muted: isMuted(),
      weather: weather(), contractLine: contractLine(), combo: state.combo, cupLine: cupLine(state.cup),
      creelCount: state.creel.length,
      weekLine: weekLine(state.day),
      lureLine: state.lure ? `${lureRecipe().name} ×${state.lure.charges} casts` : null,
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
      reeling: 'hold SPACE reel · ◀ A / D ▶ steer clear of snags',
      caught: 'click / SPACE — fish on',
    };
    state.regions = drawControlStrip(ctx, {
      spotId: state.spotId, baitName: bait().name, hint: state.mode === 'reeling' ? '' : (hints[state.mode] ?? ''),
    });
    if (state.mode !== 'reeling') {
      const blips = SPECIES.filter((sp) => (sp.spots[state.spotId] ?? 0) >= 3).slice(0, 9);
      state.regions = [...state.regions, ...drawSonarGauge(ctx, state.strataId, state.t, blips)];
    }
    if (state.mode === 'charging') drawCastPowerMeter(ctx, state.power, spot());
    if (state.mode === 'bite') {
      const biteQuote = state.waitingFish ? marketQuote(state.waitingFish.species.id, state.day, state.hour) : null;
      drawPromptBanner(ctx, 'BITE! Press SPACE — HOOK!',
        `${spot().name} · ${bait().name} · sonar ${strataById(state.strataId).name} · Week ${festival().day}/7 ${festival().name}${biteQuote ? ` · market ×${biteQuote.mult.toFixed(2)} ${biteQuote.arrow}` : ''}`, '#ff8a70');
    } else if (state.mode === 'reeling' && state.fight) {
      state.regions = [...state.regions, ...drawTensionMeter(ctx, {
        tension: state.fight.tension,
        strain: state.fight.strain,
        staminaLeft: state.fight.stamina,
        surging: state.fight.surging || state.fight.telegraph > 0,
        holding: state.holding,
        fishName: state.fight.species.name,
        lane: state.fight.lane ?? 0,
        steer: steerInput(),
        snag: nextSnag(state.fight),
      })];
    }
    if (state.mode === 'caught' && state.catchCard) {
      drawCatchCard(ctx, { ...state.catchCard, wiggle: state.t * 7 });
    }
    if (state.message && state.mode !== 'bite') {
      drawPromptBanner(ctx, state.message.text, state.message.sub);
    }
  }

  if (state.panel === 'log') {
    state.regions = drawLogPanel(ctx, {
      day: state.day, dayCatches: state.dayCatches, dayKg: state.dayKg,
      dayCoins: state.dayCoins, bestLabel: bestLabel(), almanac: state.almanac,
      contracts: state.contracts, logTab: state.logTab,
      cupRows: cupStandings(state.cup),
      week: FESTIVAL_WEEK, festivalToday: festival().day,
      materials: state.materials, lure: state.lure,
      recordsLine: state.biggestEver ? `biggest ever ${state.biggestEver.kg.toFixed(2)} kg · lifetime ${state.lifetimeCatches}` : '',
      marketLine: (() => {
        const medals = [
          Object.keys(state.cup.bossLanded ?? {}).length ? '★ boss' : '☆ boss',
          cupRank(state.cup) === 1 ? '★ cup leader' : '☆ cup leader',
          Object.keys(state.almanac).length >= 40 ? '★ 40 species' : '☆ 40 species',
        ].join(' · ');
        return `⚒ ${materialsLabel(state.materials)}${state.lure ? ` · ${lureRecipe().shortName} ×${state.lure.charges} rigged` : ''} · creel ${state.creel.length} = ${creelValue(state.creel, state.day, state.hour)}c · ${medals}`;
      })(),
    });
  } else if (state.panel === 'shop') {
    state.regions = drawShopPanel(ctx, {
      coins: state.coins, gearLevels: state.gearLevels,
      baitOwned: state.baitOwned, baitId: state.baitId,
      dayCatches: state.dayCatches, dayKg: state.dayKg,
      dayCoins: state.dayCoins, bestLabel: bestLabel(),
      speciesFound: Object.keys(state.almanac).length,
      cupLine: cupLine(state.cup),
      ledgerLine: `Contracts ${state.contracts.filter((c) => c.done).length}/3 · +${Math.round(state.contracts.filter((c) => c.done).reduce((a, c) => a + c.reward, 0) * festival().contractMult)}c due · cup prize ${cupPrize(state.cup) * festival().prizeMult}c · ${weather().icon} ${weather().name}`,
      weekLine: `Week ${festival().day}/7 ${festival().name} · Final in ${7 - festival().day}d`,
      materials: state.materials, lure: state.lure, recipes: LURE_RECIPES,
      marketRows: topMovers(SPECIES, state.day, state.hour, 4)
        .map((m) => ({ name: m.species.name, mult: m.mult, pct: m.pct, arrow: m.arrow })),
      creelCount: state.creel.length,
      creelValue: creelValue(state.creel, state.day, state.hour),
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
  // One closed, chronological day-5 Festival Cup story. Coins open at 180;
  // dayCoins is SOLD earnings — landed fish wait in the creel for the
  // hourly festival market, so creel fish are not in the coin totals.
  // 1 cover 06:09 Falls mist, MIDWATER: 4 fish, sold 132, coins 312,
  //   creel 1 held (Mossback, price down), Cup 2nd of 8 (612 vs Mara 648),
  //   Aurora Trout boss on the line steered clear of the rock snag;
  //   landing it is worth 756 base (150/kg x 3.10 x SILVER 1.25 x combo
  //   1.3) at market x1.50 and 368 cup points, flipping the standings.
  // 2 bite 17:40 Channel rain, DEEP: 8 fish, sold 1030, coins 1210,
  //   creel 2 held, Cup 1st 1089.
  // 3 log 18:30: 11 fish, sold 1146, coins 1326, creel 3 held, Cup 1st
  //   1192, 34 of 48 species, almanac counts sum to the lifetime 132.
  // 4 shop 21:10 Ember night: 13 fish, sold 1208, Moonthread Line bought
  //   for 560, coins 180+1208-560 = 828, creel 2 held at live prices,
  //   contracts +460c due (170+150+140), Cup 1st 1278.
  // Festival Week day 5/7 (Boss Watch, bosses commit 95%, Grand Final
  // day 7) in every shot. Materials/lure chronology: cover scale6 fin2
  // glow1 + Dawnwing rigged ×4 (this cast burned one) -> bite scale9
  // fin3 glow2, Dawnwing ×1 (3 casts since) -> log scale11 fin4 glow2,
  // Dawnwing ×1 -> shop: +2 fish (scale+1 glow+1), Golden Market Fly
  // crafted for 4 scale + 2 fin and rigged ×5, leaving scale8 fin2 glow3.
  state.day = 5;
  state.baitOwned = ['worm', 'spoon', 'glow', 'fly', 'roe', 'cricket', 'leech', 'pearl'];
  state.biggestEver = { name: 'Dusk Catfish', kg: 4.60 };
  state.bestCombo = 5;
  const almanac34 = [
    ['glass-minnow', 9, 0.24, 64], ['ember-perch', 9, 1.12, 286],
    ['petal-sunfish', 7, 0.74, 203], ['slate-trout', 5, 2.20, 438],
    ['mossback-carp', 5, 3.10, 402], ['bramble-pike', 4, 4.10, 684],
    ['dusk-catfish', 4, 4.60, 786], ['moon-carp', 3, 2.40, 604],
    ['copper-bream', 7, 1.90, 462], ['lantern-eel', 3, 1.80, 534],
    ['golden-koi', 2, 2.84, 741, true], ['kingfisher-bass', 6, 2.90, 918],
    ['fern-dace', 7, 0.62, 182], ['cobalt-chub', 4, 1.90, 384],
    ['silver-darter', 8, 0.48, 168], ['honey-gudgeon', 6, 0.90, 252],
    ['velvet-tench', 3, 2.80, 489], ['storm-bass', 3, 3.60, 657],
    ['mistral-whitefish', 1, 1.42, 96], ['aurora-trout', 2, 3.42, 1269],
    ['amber-roach', 4, 1.05, 168], ['quill-perch', 3, 1.42, 196],
    ['sable-pike', 1, 4.20, 269], ['orchard-carp', 3, 3.40, 332],
    ['cider-bream', 4, 1.70, 218], ['root-tench', 1, 2.90, 157],
    ['glasswing-trout', 1, 1.86, 142], ['comet-minnow', 5, 0.32, 54],
    ['indigo-perch', 2, 1.50, 168], ['saffron-chub', 2, 1.30, 104],
    ['thistle-sunfish', 2, 0.84, 78], ['pearl-darter', 3, 0.55, 96],
    ['garnet-roach', 2, 1.20, 112], ['crag-trout', 1, 1.64, 102],
  ];
  const contractsAt = (catches, coins, perfect) => ([
    { type: 'catches', label: 'Land 12 fish', target: 12, progress: catches, reward: 170, done: catches >= 12 },
    { type: 'coins', label: 'Earn 800 coins', target: 800, progress: coins, reward: 150, done: coins >= 800 },
    { type: 'perfect', label: '3 PERFECT hooks', target: 3, progress: perfect, reward: 140, done: perfect >= 3 },
  ]);
  const cupAt = (you, rivalPoints, bossLanded) => {
    state.cup = createCup(5);
    state.cup.you = you;
    rivalPoints.forEach((points, i) => { state.cup.rivals[i].points = points; });
    if (bossLanded) state.cup.bossLanded['aurora-trout'] = true;
  };
  if (name === 'cover') {
    state.t = 12.4;
    state.hour = 6.15;
    state.weatherId = 'mist';
    state.spotId = 'falls';
    state.baitId = 'fly';
    state.gearLevels = { rod: 2, line: 2, reel: 2, lantern: 3 };
    state.coins = 312;
    state.dayCatches = 4;
    state.dayKg = 4.6;
    state.dayCoins = 132;
    state.combo = 3;
    state.strataId = 'mid';
    state.lifetimeCatches = 125;
    state.bestToday = { name: 'Mossback Carp', kg: 1.90 };
    state.contracts = contractsAt(4, 132, 3);
    cupAt(612, [648, 574, 506, 468, 430, 392, 354], false);
    // Seven of today's later catches are not in the book yet at dawn:
    // almanac counts here sum to the lifetime 125, at the log to 132.
    const notYet = { 'aurora-trout': 1, 'kingfisher-bass': 5, 'copper-bream': 6, 'ember-perch': 8, 'fern-dace': 6, 'cobalt-chub': 3, 'storm-bass': 2 };
    seedAlmanac(almanac34.map(([id, c, b, t, cr]) => id === 'aurora-trout'
      ? [id, 1, b, 513]
      : [id, notYet[id] ?? c, b, t, cr]));
    state.creel = [{ speciesId: 'mossback-carp', kg: 1.90, baseCoins: 57 }];
    state.materials = { scale: 6, fin: 2, glow: 1 };
    state.lure = { id: 'dawnwing', charges: 4 };
    const trout = speciesById('aurora-trout');
    state.bossToday = bossFor('falls', 'mist', 'fly', 6.15);
    state.fight = createFight(trout, 3.10, true, 0.62);
    Object.assign(state.fight, {
      distance: 0.42, tension: 0.74, strain: 0.30, stamina: 0.45, telegraph: 0.4,
      lane: -0.55, steer: -1, cleanPasses: 1,
      snags: [
        { at: 0.52, lane: 0.62, kind: 'log', passed: true },
        { at: 0.30, lane: 0.58, kind: 'rock', passed: false },
      ],
    });
    state.bobber = { x: 940, y: 568, depth: 0.62 };
    state.shotPose = { x: 824, y: 330, angle: -0.28, length: 322, airborne: true, surfaceY: 548 };
    state.mode = 'reeling';
    state.holding = false;
    splash(824, 548, 72, 1.8);
    for (const p of state.particles) { p.x += p.vx * 0.32; p.y += p.vy * 0.32 + 34; }
    const auroraQuote = marketQuote('aurora-trout', 5, 6.15);
    say('LEGENDARY BOSS — Aurora Trout 3.10 kg',
      `Steered clear of the rock ◀ · market ×${auroraQuote.mult.toFixed(2)} ${auroraQuote.arrow} · land it: +368 Cup pts`, 999);
  } else if (name === 'bite') {
    state.t = 30.2;
    state.hour = 17.67;
    state.weatherId = 'rain';
    state.spotId = 'channel';
    state.baitId = 'spoon';
    state.gearLevels = { rod: 2, line: 2, reel: 2, lantern: 3 };
    state.coins = 1210;
    state.dayCatches = 8;
    state.dayKg = 10.9;
    state.dayCoins = 1030;
    state.combo = 2;
    state.strataId = 'deep';
    state.lifetimeCatches = 129;
    state.bestToday = { name: 'Aurora Trout', kg: 3.10 };
    state.contracts = contractsAt(8, 1030, 3);
    cupAt(1089, [731, 648, 572, 528, 484, 440, 396], true);
    seedAlmanac(almanac34);
    const bass = speciesById('storm-bass');
    state.creel = [{ speciesId: 'kingfisher-bass', kg: 2.40, baseCoins: 180 }, { speciesId: 'copper-bream', kg: 1.90, baseCoins: 95 }];
    state.materials = { scale: 9, fin: 3, glow: 2 };
    state.lure = { id: 'dawnwing', charges: 1 };
    state.waitingFish = { species: bass, x: 742, y: 596, size: 198 };
    state.bobber = { x: 884, y: 542, depth: 0.78 };
    state.mode = 'bite';
    splash(884, 542, 14, 0.8);
    for (const p of state.particles) { p.x += p.vx * 0.2; p.y += p.vy * 0.2 + 14; }
  } else if (name === 'log') {
    state.t = 44.0;
    state.hour = 18.5;
    state.weatherId = 'clear';
    state.spotId = 'falls';
    state.baitId = 'fly';
    state.gearLevels = { rod: 2, line: 2, reel: 2, lantern: 3 };
    state.coins = 1326;
    state.dayCatches = 11;
    state.dayKg = 14.8;
    state.dayCoins = 1146;
    state.strataId = 'mid';
    state.logTab = 'ALL';
    state.lifetimeCatches = 132;
    state.bestToday = { name: 'Aurora Trout', kg: 3.10 };
    state.contracts = contractsAt(11, 1146, 3);
    state.creel = [{ speciesId: 'storm-bass', kg: 2.80, baseCoins: 220 }, { speciesId: 'ember-perch', kg: 1.10, baseCoins: 80 }, { speciesId: 'fern-dace', kg: 0.60, baseCoins: 26 }];
    state.materials = { scale: 11, fin: 4, glow: 2 };
    state.lure = { id: 'dawnwing', charges: 1 };
    cupAt(1192, [814, 716, 632, 584, 536, 488, 440], true);
    seedAlmanac(almanac34);
    state.mode = 'idle';
    state.panel = 'log';
  } else if (name === 'shop') {
    state.t = 58.6;
    state.hour = 21.17;
    state.weatherId = 'clear';
    state.spotId = 'inlet';
    state.baitId = 'roe';
    state.gearLevels = { rod: 2, line: 3, reel: 2, lantern: 3 };
    state.coins = 828;
    state.dayCatches = 13;
    state.dayKg = 17.6;
    state.dayCoins = 1208;
    state.strataId = 'deep';
    state.lifetimeCatches = 134;
    state.bestToday = { name: 'Aurora Trout', kg: 3.10 };
    state.contracts = contractsAt(13, 1208, 3);
    state.creel = [{ speciesId: 'dusk-catfish', kg: 3.40, baseCoins: 210 }, { speciesId: 'golden-koi', kg: 2.20, baseCoins: 240 }];
    state.materials = { scale: 8, fin: 2, glow: 3 };
    state.lure = { id: 'goldfly', charges: 5 };
    cupAt(1278, [881, 772, 680, 628, 576, 524, 472], true);
    seedAlmanac(almanac34);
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
