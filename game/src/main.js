// Reefwright — chart the reef, cast from the glass boat, stock the living
// aquarium. Main loop, state, input and the fishing screen HUD.
// Screens: fishing (side view) · chart (top-down) · aquarium · ledger.

import { W, H, clamp, lerp, mulberry32, roundRect, pill, text, chip } from './canvas-helpers.js';
import {
  SPECIES, speciesById, NODES, nodeById, sailCost, WEATHERS, BAITS,
  QUALITIES, QUALITY_COLORS, UPGRADES, makeOrders, tankCapacity, fuelCapacity,
} from './reef-data.js';
import { paintReefFish, fishMouth } from './fish-painting.js';
import { paintSkyAndIslets, paintWaterAndReef, paintGlassBoat, splash, SURFACE_Y } from './lagoon-painting.js';
import { paintChart } from './chart-painting.js';
import { paintAquarium, paintLedger, orderReady } from './aquarium-ledger-painting.js';
import { pickSpecies, rollWeight, rollQuality, createFight, stepFight } from './fight-simulation.js';
import { ensureAudio, toggleMute, isMuted, sfx } from './synth-audio.js';

const canvas = document.getElementById('reef-canvas');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');
let rng = mulberry32(seed * 1000 + 17);

const SAVE_KEY = 'reefwright-save-v1';

function freshState() {
  return {
    screen: 'fish',
    day: 1,
    clock: 8 * 60,
    coins: 120,
    dayStartCoins: 120,
    orderIncome: 0,
    spentToday: 0,
    nodeId: 'bay',
    selectedNodeId: 'crown',
    fuel: 6,
    fuelCap: 6,
    baitId: 'shrimp',
    gear: { rod: 0, line: 0, reel: 0, tank: 0, fuel: 0 },
    tank: [],
    orders: makeOrders(rng, 1),
    weatherByNode: rollWeather(),
    caughtToday: 0,
    totalCaught: 0,
    bestToday: null,
    almanac: {},
    phase: 'idle', // idle | charging | casting | waiting | bite | fight | caught | message
    power: 0,
    castT: 0,
    bobberX: 760,
    depth: 0.5,
    biteTimer: 0,
    biteWindow: 0,
    nibbles: 0,
    pendingSpecies: null,
    fight: null,
    hookGrade: 'GOOD',
    lastCatch: null,
    message: '',
    messageT: 0,
    banner: 'Hold SPACE to charge a cast · C opens the lagoon chart',
    help: false,
    reelTickT: 0,
  };
}

function rollWeather() {
  const map = {};
  NODES.forEach((n) => { map[n.id] = WEATHERS[Math.floor(rng() * WEATHERS.length)]; });
  return map;
}

let state = freshState();

function save() {
  if (shot) return;
  try {
    const { screen, phase, fight, pendingSpecies, ...keep } = state;
    localStorage.setItem(SAVE_KEY, JSON.stringify(keep));
  } catch { /* private mode: play on without saving */ }
}

function load() {
  if (shot) return;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const keep = JSON.parse(raw);
    state = { ...freshState(), ...keep, screen: 'fish', phase: 'idle', fight: null };
    state.banner = `Welcome back — Day ${state.day} on the lagoon. Hold SPACE to cast.`;
  } catch { /* corrupted save: start fresh */ }
}

function clockLabel() {
  const h = Math.floor(state.clock / 60);
  const m = state.clock % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function advanceClock(minutes) {
  state.clock += minutes;
  if (state.clock >= 18 * 60 + 30 && state.screen === 'fish' && state.phase === 'idle') {
    state.screen = 'ledger';
    state.banner = '';
    sfx.day();
  }
}

function say(message, seconds = 2.4) {
  state.message = message;
  state.messageT = seconds;
}

// ---------- actions ----------

function effectiveSailCost(toId) {
  const cost = sailCost(state.nodeId, toId);
  if (toId === 'bay' && state.fuel < cost) return 0; // harbour tow home
  return cost;
}

function sail(toId = state.selectedNodeId) {
  const cost = effectiveSailCost(toId);
  if (cost > state.fuel || toId === state.nodeId) { sfx.denied(); return false; }
  state.fuel -= cost;
  state.nodeId = toId;
  state.selectedNodeId = toId;
  state.screen = 'fish';
  state.phase = 'idle';
  advanceClock(35);
  say(`Anchored at ${nodeById[toId].name} · ${state.weatherByNode[toId].name}`, 3);
  sfx.sail();
  save();
  return true;
}

function deliverOrder(index) {
  const order = state.orders[index];
  if (!order || !orderReady(state, order)) { sfx.denied(); return false; }
  let need = order.count;
  state.tank = state.tank.filter((fish) => {
    if (need > 0 && fish.speciesId === order.speciesId && fish.quality >= order.minQuality) {
      need -= 1;
      return false;
    }
    return true;
  });
  order.status = 'done';
  state.coins += order.reward;
  state.orderIncome += order.reward;
  advanceClock(10);
  say(`Order delivered: +${order.reward} coins`, 3);
  sfx.coin();
  save();
  return true;
}

function buyUpgrade(id) {
  const up = UPGRADES.find((u) => u.id === id);
  const lvl = state.gear[id];
  if (!up || lvl >= 3 || state.coins < up.prices[lvl]) { sfx.denied(); return false; }
  state.coins -= up.prices[lvl];
  state.spentToday += up.prices[lvl];
  state.gear[id] += 1;
  state.fuelCap = fuelCapacity(state.gear);
  say(`${up.name} upgraded to level ${state.gear[id]}`, 2.6);
  sfx.buy();
  save();
  return true;
}

function nextDay() {
  state.day += 1;
  state.clock = 8 * 60;
  state.dayStartCoins = state.coins;
  state.orderIncome = 0;
  state.spentToday = 0;
  state.caughtToday = 0;
  state.bestToday = null;
  state.fuelCap = fuelCapacity(state.gear);
  state.fuel = state.fuelCap;
  state.orders = makeOrders(rng, state.day);
  state.weatherByNode = rollWeather();
  state.screen = 'chart';
  state.phase = 'idle';
  say(`Day ${state.day}: fresh visitor orders on the chart`, 3.4);
  sfx.day();
  save();
}

function beginCharge() {
  if (state.screen !== 'fish' || state.phase !== 'idle') return;
  ensureAudio();
  state.phase = 'charging';
  state.power = 0;
  state.banner = '';
}

function releaseCast() {
  if (state.phase !== 'charging') return;
  state.phase = 'casting';
  state.castT = 0;
  state.depth = 0.15 + state.power * 0.8;
  state.bobberX = 660 + state.power * 470;
  advanceClock(18);
  sfx.cast();
}

function startWaiting() {
  const weather = state.weatherByNode[state.nodeId];
  const bait = BAITS.find((b) => b.id === state.baitId);
  state.pendingSpecies = pickSpecies(rng, state.nodeId, state.depth, state.baitId);
  state.biteTimer = (2.6 + rng() * 3.4) / (weather.bite * bait.bite);
  state.nibbles = 0;
  state.phase = 'waiting';
  sfx.splash();
}

function hook() {
  if (state.phase !== 'bite') return;
  const sp = state.pendingSpecies;
  state.hookGrade = state.biteWindow > 0.45 ? 'PERFECT' : 'GOOD';
  const kg = rollWeight(rng, sp);
  state.fight = createFight(sp, kg, state.gear, state.weatherByNode[state.nodeId]);
  state.phase = 'fight';
  say(`${state.hookGrade} hook! ${sp.name} on the line`, 2);
  sfx.hook();
}

function landFish() {
  const fight = state.fight;
  const sp = speciesById[fight.speciesId];
  const quality = rollQuality(rng, state.hookGrade, fight.strain, fight.seconds);
  const fish = { speciesId: sp.id, kg: fight.kg, quality };
  state.caughtToday += 1;
  state.totalCaught += 1;
  const entry = state.almanac[sp.id] || { count: 0, bestKg: 0 };
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, fight.kg);
  state.almanac[sp.id] = entry;
  if (!state.bestToday || fight.kg > state.bestToday.kg) state.bestToday = fish;
  let note;
  if (state.tank.length < tankCapacity(state.gear)) {
    state.tank.push(fish);
    note = `Into the living aquarium · ${state.tank.length} / ${tankCapacity(state.gear)}`;
    const readyIdx = state.orders.findIndex((o) => orderReady(state, o));
    if (readyIdx >= 0) note += ' · a visitor order is ready!';
  } else {
    const coins = Math.round(sp.value * 0.5);
    state.coins += coins;
    note = `Tank full — released at the reef for ${coins} coins`;
  }
  state.lastCatch = { ...fish, note };
  state.phase = 'caught';
  state.messageT = 3.2;
  state.fight = null;
  sfx.caught();
  save();
}

function loseFish(kind) {
  const sp = speciesById[state.fight.speciesId];
  say(kind === 'snapped'
    ? `The line snapped — the ${sp.name} keeps the jig. Ease off during surges!`
    : `The ${sp.name} shook free and vanished into the reef.`, 3.2);
  state.fight = null;
  state.phase = 'message';
  state.messageT = 2.2;
  sfx.snap();
}

// ---------- update ----------

let holding = false;
let time = 0;

function update(dt) {
  time += dt;
  if (state.messageT > 0) state.messageT -= dt;
  if (state.phase === 'charging') {
    state.power = clamp(state.power + dt / 1.05, 0, 1);
  } else if (state.phase === 'casting') {
    state.castT += dt / 0.72;
    if (state.castT >= 1) startWaiting();
  } else if (state.phase === 'waiting') {
    state.biteTimer -= dt;
    const nibbleAt = [0.62, 0.34, 0.14];
    if (state.nibbles < 3 && state.biteTimer < nibbleAt[state.nibbles] * 4) {
      state.nibbles += 1;
      sfx.nibble();
    }
    if (state.biteTimer <= 0) {
      state.phase = 'bite';
      state.biteWindow = 0.9;
      sfx.bite();
    }
  } else if (state.phase === 'bite') {
    state.biteWindow -= dt;
    if (state.biteWindow <= 0) {
      say('Too slow — the fish stole the bait.', 2.2);
      state.phase = 'message';
      state.messageT = 1.6;
    }
  } else if (state.phase === 'fight' && state.fight) {
    const wasPhase = state.fight.phase;
    stepFight(state.fight, dt, holding);
    if (state.fight.phase === 'surge' && wasPhase !== 'surge') sfx.surge();
    if (holding) {
      state.reelTickT -= dt;
      if (state.reelTickT <= 0) { state.reelTickT = 0.14; sfx.reelTick(); }
    }
    if (state.fight.outcome === 'landed') landFish();
    else if (state.fight.outcome) loseFish(state.fight.outcome);
  } else if (state.phase === 'caught' || state.phase === 'message') {
    if (state.messageT <= 0) {
      state.phase = 'idle';
      if (state.clock >= 18 * 60 + 30) { state.screen = 'ledger'; sfx.day(); }
    }
  }
}

// ---------- fishing screen painting ----------

let buttons = [];

function paintHud() {
  // Title badge.
  pill(ctx, 24, 20, 252, 62, 'rgba(8,51,68,0.88)');
  text(ctx, 'REEFWRIGHT', 44, 44, 27, '#ffffff', 'left', 800);
  text(ctx, 'chart · cast · stock the aquarium', 44, 68, 14.5, '#a5e3f0', 'left', 700);
  let x = 292;
  x += chip(ctx, x, 22, 'Day', `${state.day} · ${clockLabel()}`, '#0e7490') + 10;
  x += chip(ctx, x, 22, 'Coins', `${state.coins}`, '#f59e0b') + 10;
  x += chip(ctx, x, 22, 'Caught today', `${state.caughtToday}`, '#e4572e') + 10;
  x += chip(ctx, x, 22, 'Tank', `${state.tank.length}/${tankCapacity(state.gear)}`, '#15936b') + 10;
  chip(ctx, x, 22, 'Fuel', `${state.fuel}/${state.fuelCap}`, '#7c3aed');
  // Node + weather plate.
  const node = nodeById[state.nodeId];
  const weather = state.weatherByNode[state.nodeId];
  ctx.font = '800 21px "Trebuchet MS", Verdana, sans-serif';
  const nameW = ctx.measureText(node.name).width;
  ctx.font = '700 17px "Trebuchet MS", Verdana, sans-serif';
  const weatherW = ctx.measureText(`· ${weather.name}`).width;
  pill(ctx, 24, 94, nameW + weatherW + 58, 44, 'rgba(255,255,255,0.92)', 'rgba(8,80,100,0.25)');
  text(ctx, node.name, 44, 117, 21, '#083344', 'left', 800);
  text(ctx, `· ${weather.name}`, 44 + nameW + 14, 117, 17, '#0e7490', 'left', 700);
}

function paintNavButtons() {
  const items = [
    ['Chart  C', 'chart'], ['Aquarium  A', 'tank'], ['Ledger  L', 'ledger'],
  ];
  items.forEach(([label, screen], i) => {
    const x = 952 + i * 0; // stacked at right edge below HUD
    const y = 76 + i * 52;
    const bx = 1116;
    pill(ctx, bx, y, 140, 42, 'rgba(255,255,255,0.94)', 'rgba(8,80,100,0.3)');
    text(ctx, label, bx + 70, y + 22, 18, '#083344', 'center', 800);
    buttons.push({ x: bx, y, w: 140, h: 42, action: 'screen', screen });
    void x;
  });
}

function paintBaitBar() {
  text(ctx, 'BAIT', 36, 622, 15, '#ffffff', 'left', 800);
  BAITS.forEach((bait, i) => {
    const x = 24 + i * 150;
    const active = state.baitId === bait.id;
    pill(ctx, x, 638, 140, 44, active ? '#e4572e' : 'rgba(8,51,68,0.82)');
    text(ctx, `${i + 1} ${bait.name}`, x + 70, 661, 16.5, '#ffffff', 'center', 800);
    buttons.push({ x, y: 638, w: 140, h: 44, action: 'bait', id: bait.id });
  });
}

function paintPowerMeter() {
  const x = 520; const y = 648; const w = 420; const h = 30;
  pill(ctx, x - 14, y - 34, w + 28, 82, 'rgba(8,51,68,0.88)');
  text(ctx, 'CAST POWER → DEPTH', x + w / 2, y - 16, 16, '#a5e3f0', 'center', 800);
  roundRect(ctx, x, y, w, h, 15);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fe7dc');
  grad.addColorStop(0.55, '#22b8cf');
  grad.addColorStop(1, '#075e86');
  ctx.fillStyle = grad;
  ctx.fill();
  // Sweet band widens with the rod.
  const sweetW = 0.16 + state.gear.rod * 0.045;
  ctx.fillStyle = 'rgba(255,210,61,0.85)';
  ctx.fillRect(x + w * (0.52 - sweetW / 2), y, w * sweetW, h);
  const px = x + state.power * w;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#083344';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(px, y + h / 2, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  text(ctx, 'shallows', x + 44, y + h + 16, 14.5, '#ffffff', 'center', 700);
  text(ctx, 'reef', x + w * 0.52, y + h + 16, 14.5, '#ffd23d', 'center', 800);
  text(ctx, 'deep', x + w - 36, y + h + 16, 14.5, '#ffffff', 'center', 700);
}

function paintTensionBar(fight) {
  const x = 430; const y = 640; const w = 520; const h = 34;
  pill(ctx, x - 16, y - 40, w + 32, 96, 'rgba(8,51,68,0.9)');
  text(ctx, 'LINE TENSION — hold to reel in the green, release on a surge',
    x + w / 2, y - 20, 16.5, '#a5e3f0', 'center', 800);
  roundRect(ctx, x, y, w, h, 17);
  ctx.fillStyle = '#e2e8f0';
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x, y, w * 0.36, h);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(x + w * 0.36, y, w * 0.44, h);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + w * 0.8, y, w * 0.2, h);
  roundRect(ctx, x, y, w, h, 17);
  ctx.strokeStyle = 'rgba(8,51,68,0.6)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const px = x + clamp(fight.tension, 0, 100) / 100 * w;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#083344';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(px, y + h / 2, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  text(ctx, `${Math.round(fight.distance)} m`, x + w + 52, y + h / 2, 20, '#ffffff', 'center', 800);
  if (fight.strain > 4) {
    text(ctx, `line strain ${Math.round(fight.strain)}%`, x + w / 2, y + h + 18, 15.5, '#fca5a5', 'center', 800);
  }
}

function paintCaughtCard() {
  const fish = state.lastCatch;
  if (!fish) return;
  const sp = speciesById[fish.speciesId];
  const x = 742; const y = 196; const w = 452; const h = 252;
  roundRect(ctx, x, y, w, h, 22);
  ctx.fillStyle = 'rgba(255,253,244,0.97)';
  ctx.fill();
  ctx.strokeStyle = QUALITY_COLORS[fish.quality];
  ctx.lineWidth = 5;
  ctx.stroke();
  pill(ctx, x + 24, y + 22, 150, 36, QUALITY_COLORS[fish.quality]);
  text(ctx, `${QUALITIES[fish.quality].toUpperCase()} CATCH`, x + 99, y + 41, 17, '#ffffff', 'center', 800);
  text(ctx, `Caught today: ${state.caughtToday}`, x + w - 24, y + 41, 18, '#5b7a86', 'right', 800);
  paintReefFish(ctx, sp, x + 128, y + 128, 190, 1, time);
  text(ctx, sp.name, x + 238, y + 104, 27, '#083344', 'left', 800);
  text(ctx, `${fish.kg.toFixed(2)} kg · ${sp.rarity}`, x + 238, y + 138, 20, '#0e7490', 'left', 700);
  text(ctx, fish.note, x + 24, y + h - 34, 17.5, '#33565f', 'left', 700);
}

function paintFishing() {
  const weather = state.weatherByNode[state.nodeId];
  paintSkyAndIslets(ctx, time, weather.id);
  paintWaterAndReef(ctx, time, state.nodeId);

  const bend = state.phase === 'fight' && state.fight
    ? clamp(state.fight.tension / 100, 0, 1)
    : state.phase === 'charging' ? state.power * 0.35 : 0;
  const swing = state.phase === 'casting' ? Math.sin(state.castT * Math.PI) * -0.55 : 0;
  const boat = paintGlassBoat(ctx, time, bend, swing);

  // Line + bobber / fish by phase.
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 2.6;
  if (state.phase === 'casting') {
    const t = state.castT;
    const bx = lerp(boat.tipX, state.bobberX, t);
    const by = lerp(boat.tipY, SURFACE_Y + 4, t) - Math.sin(t * Math.PI) * 130;
    ctx.beginPath(); ctx.moveTo(boat.tipX, boat.tipY);
    ctx.quadraticCurveTo((boat.tipX + bx) / 2, Math.min(boat.tipY, by) - 40, bx, by);
    ctx.stroke();
    paintBobber(bx, by);
  } else if (state.phase === 'waiting' || state.phase === 'bite') {
    const dive = state.phase === 'bite' ? 17 : Math.sin(time * 3.2) * 3.5 + state.nibbles * 2;
    const bx = state.bobberX;
    const by = SURFACE_Y + 2 + dive;
    ctx.beginPath(); ctx.moveTo(boat.tipX, boat.tipY);
    ctx.quadraticCurveTo((boat.tipX + bx) / 2, SURFACE_Y - 66, bx, by - 8);
    ctx.stroke();
    // The approaching shadow, nose to the bait.
    const sp = state.pendingSpecies;
    if (sp) {
      const approach = state.phase === 'bite' ? 0 : clamp(1 - state.biteTimer / 5, 0, 1);
      const fx = bx + 190 - approach * 150;
      paintReefFish(ctx, sp, fx, SURFACE_Y + 74, 190, -1, time, { alpha: 0.55 });
    }
    paintBobber(bx, by);
    if (state.phase === 'bite') {
      splash(ctx, bx, SURFACE_Y + 4, time, 0.8);
      ctx.save();
      ctx.translate(bx + 6, SURFACE_Y - 92);
      ctx.rotate(Math.sin(time * 18) * 0.08);
      pill(ctx, -118, -34, 236, 62, '#e4572e');
      text(ctx, 'BITE!  PRESS SPACE', 0, -2, 24, '#ffffff', 'center', 800);
      ctx.restore();
    }
  } else if (state.phase === 'fight' && state.fight) {
    const fight = state.fight;
    const sp = speciesById[fight.speciesId];
    const fx = lerp(648, 1010, clamp(fight.distance / 100, 0, 1));
    const leap = Math.max(0, Math.sin(time * 2.1)) ** 2;
    const fy = SURFACE_Y + 88 - leap * 118;
    const angle = -0.34 + leap * 0.3 + Math.sin(time * 7) * 0.05;
    const len = clamp(150 + fight.kg * 62, 170, 390);
    const mouth = fishMouth(sp, fx, fy, len, -1, angle);
    ctx.strokeStyle = fight.tension > 80 ? '#fca5a5' : 'rgba(255,255,255,0.98)';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(boat.tipX, boat.tipY); ctx.lineTo(mouth.x, mouth.y); ctx.stroke();
    splash(ctx, fx, SURFACE_Y + 6, time, 1.15);
    paintReefFish(ctx, sp, fx, fy, len, -1, time, { angle });
    // Name plate over the fish.
    const label = `${sp.name} · ~${fight.kg.toFixed(1)} kg`;
    ctx.font = '800 20px "Trebuchet MS", Verdana, sans-serif';
    const lw = ctx.measureText(label).width + 36;
    pill(ctx, fx - lw / 2, fy - len * 0.34 - 44, lw, 40, 'rgba(8,51,68,0.9)');
    text(ctx, label, fx, fy - len * 0.34 - 23, 20, '#ffffff', 'center', 800);
    if (fight.phase === 'warn') {
      pill(ctx, 470, 150, 340, 48, '#f59e0b');
      text(ctx, 'SURGE INCOMING — EASE OFF!', 640, 175, 21, '#ffffff', 'center', 800);
    } else if (fight.phase === 'surge') {
      pill(ctx, 520, 150, 240, 48, '#dc2626');
      text(ctx, 'SURGING!', 640, 175, 24, '#ffffff', 'center', 800);
    }
  } else if (state.phase === 'idle' || state.phase === 'charging') {
    // Resting bobber by the boat.
    const bx = boat.tipX + 66;
    const by = SURFACE_Y + 4 + Math.sin(time * 2.6) * 3;
    ctx.beginPath(); ctx.moveTo(boat.tipX, boat.tipY);
    ctx.quadraticCurveTo(boat.tipX + 40, SURFACE_Y - 60, bx, by - 8);
    ctx.stroke();
    paintBobber(bx, by);
  }

  paintHud();
  paintNavButtons();
  if (state.phase !== 'fight') paintBaitBar();
  if (state.phase === 'charging') paintPowerMeter();
  if (state.phase === 'fight' && state.fight) paintTensionBar(state.fight);
  if (state.phase === 'caught') paintCaughtCard();

  if (state.banner && state.phase === 'idle') {
    pill(ctx, 340, 596, 600, 44, 'rgba(8,51,68,0.9)');
    text(ctx, state.banner, 640, 619, 19, '#ffffff', 'center', 700);
  } else if (state.phase === 'idle') {
    pill(ctx, 430, 596, 420, 44, 'rgba(8,51,68,0.85)');
    text(ctx, 'Hold SPACE to cast · C chart · A aquarium', 640, 619, 18.5, '#ffffff', 'center', 700);
  } else if (state.phase === 'waiting') {
    pill(ctx, 480, 596, 320, 44, 'rgba(8,51,68,0.85)');
    text(ctx, 'Watch the bobber…', 640, 619, 19, '#ffffff', 'center', 700);
  }
  if (state.message && state.messageT > 0 && state.phase !== 'caught') {
    ctx.font = '800 20px "Trebuchet MS", Verdana, sans-serif';
    const mw = ctx.measureText(state.message).width + 44;
    pill(ctx, 640 - mw / 2, 146, mw, 46, 'rgba(255,253,244,0.96)', 'rgba(8,80,100,0.35)');
    text(ctx, state.message, 640, 170, 20, '#083344', 'center', 800);
  }
}

function paintBobber(x, y) {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.arc(x, y, 13, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#083344';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#083344';
  ctx.beginPath(); ctx.moveTo(x, y - 13); ctx.lineTo(x, y - 26); ctx.stroke();
  ctx.fillStyle = '#ffd23d';
  ctx.beginPath(); ctx.arc(x, y - 29, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function paintHelp() {
  ctx.fillStyle = 'rgba(6,40,56,0.72)';
  ctx.fillRect(0, 0, W, H);
  const x = 290; const y = 92; const w = 700; const h = 536;
  roundRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = '#fffdf4';
  ctx.fill();
  text(ctx, 'HOW TO PLAY REEFWRIGHT', x + w / 2, y + 52, 32, '#083344', 'center', 800);
  const lines = [
    ['C — Lagoon chart', 'Pick the next reef. Fuel limits the day\'s route; each reef has its own fish and weather.'],
    ['Hold SPACE / mouse', 'Charge the cast. Power sets depth: shallows, reef band, or deep water.'],
    ['BITE! — press SPACE', 'Hook fast for a PERFECT hook and better quality.'],
    ['Hold to reel', 'Keep tension in the green. Release before a surge or the line strains and snaps.'],
    ['A — Living aquarium', 'Every landed fish swims in your tank. Deliver visitor orders for coins.'],
    ['L — Day ledger', 'See what the day paid and upgrade rod, line, reel, tank and fuel.'],
    ['1 / 2 / 3 — Bait', 'Shrimp for fast bites, squid for size, pearl jig for rare fish.'],
    ['M — Mute · H — Help', 'Progress saves in your browser between visits.'],
  ];
  lines.forEach(([head, body], i) => {
    const ly = y + 112 + i * 54;
    text(ctx, head, x + 44, ly, 20, '#e4572e', 'left', 800);
    text(ctx, body, x + 44, ly + 26, 17.5, '#33565f', 'left', 600);
  });
}

function draw() {
  buttons = [];
  if (state.screen === 'chart') paintChart(ctx, state, time, buttons);
  else if (state.screen === 'tank') paintAquarium(ctx, state, time, buttons);
  else if (state.screen === 'ledger') paintLedger(ctx, state, time, buttons);
  else paintFishing();
  if (state.help) paintHelp();
  if (isMuted()) {
    pill(ctx, 24, 664, 110, 38, 'rgba(8,51,68,0.85)');
    text(ctx, 'Muted · M', 79, 684, 16, '#ffffff', 'center', 700);
  }
}

// ---------- input ----------

function pressAction() {
  ensureAudio();
  if (state.screen !== 'fish') return;
  if (state.phase === 'idle') beginCharge();
  else if (state.phase === 'bite') hook();
  else if (state.phase === 'caught' || state.phase === 'message') state.messageT = 0;
}

function releaseAction() {
  if (state.screen !== 'fish') return;
  if (state.phase === 'charging') releaseCast();
}

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === ' ') { event.preventDefault(); holding = true; pressAction(); }
  else if (key === 'c') { state.screen = state.screen === 'chart' ? 'fish' : 'chart'; ensureAudio(); }
  else if (key === 'a') { state.screen = state.screen === 'tank' ? 'fish' : 'tank'; ensureAudio(); }
  else if (key === 'l') { state.screen = state.screen === 'ledger' ? 'fish' : 'ledger'; ensureAudio(); }
  else if (key === 'f' || key === 'escape') state.screen = 'fish';
  else if (key === 'm') toggleMute();
  else if (key === 'h') state.help = !state.help;
  else if (key === 'enter' && state.screen === 'chart') sail();
  else if (['1', '2', '3', '4'].includes(key)) {
    const idx = Number(key) - 1;
    if (state.screen === 'tank') deliverOrder(idx);
    else if (BAITS[idx]) state.baitId = BAITS[idx].id;
  } else if (state.screen === 'chart' && (key === 'arrowright' || key === 'arrowleft' || key === 'tab')) {
    event.preventDefault();
    const ids = NODES.map((n) => n.id);
    const cur = ids.indexOf(state.selectedNodeId);
    const next = (cur + (key === 'arrowleft' ? -1 : 1) + ids.length) % ids.length;
    state.selectedNodeId = ids[next];
  }
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ') { holding = false; releaseAction(); }
});

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const p = canvasPoint(event);
  const hit = [...buttons].reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) {
    if (hit.action === 'screen') state.screen = hit.screen;
    else if (hit.action === 'bait') state.baitId = hit.id;
    else if (hit.action === 'select-node') { state.selectedNodeId = hit.id; sfx.nibble(); }
    else if (hit.action === 'sail') sail();
    else if (hit.action === 'deliver') deliverOrder(hit.index);
    else if (hit.action === 'buy') buyUpgrade(hit.id);
    else if (hit.action === 'next-day') nextDay();
    return;
  }
  holding = true;
  pressAction();
});
window.addEventListener('pointerup', () => {
  if (holding) { holding = false; releaseAction(); }
});

// ---------- screenshot staging ----------
// One closed Day-3 story across the four shots:
// cover fight 10:20 (6 caught, 412c, tank 14/24, fuel 4) → chart 11:05
// (parrotfish landed: 7 caught, tank 15) → aquarium 16:40 (11 caught,
// two orders paid, 532c, tank 17) → ledger 18:30 (12 caught, 3 of 4
// orders +355c, reel upgrade −180c, 292+355−180 = 467c, tank 17).

function stagedTank(ids) {
  const kgBy = { parrot: 2.84, seahorse: 0.12, tang: 0.9, grouper: 2.1, angel: 0.7 };
  return ids.map((id, i) => ({
    speciesId: id,
    kg: kgBy[id] || 0.3 + (i % 5) * 0.18,
    quality: id === 'seahorse' ? 2 : (i % 4 === 0 ? 1 : 0),
  }));
}

function stageShot(name) {
  rng = mulberry32(4242);
  state = freshState();
  state.day = 3;
  state.gear = { rod: 1, line: 1, reel: 1, tank: 1, fuel: 0 };
  state.fuelCap = 6;
  state.dayStartCoins = 292;
  state.banner = '';
  state.almanac = {};
  ['anthias', 'damsel', 'cardinal', 'clown', 'tang', 'butterfly', 'wrasse', 'surgeon',
    'parrot', 'grouper', 'angel', 'trevally', 'runner', 'queen', 'pipefish', 'seahorse',
  ].forEach((id, i) => { state.almanac[id] = { count: 2 + (i % 4), bestKg: 0.8 }; });
  state.orders = [
    { speciesId: 'anthias', count: 1, minQuality: 1, reward: 120, status: 'done' },
    { speciesId: 'tang', count: 2, minQuality: 1, reward: 120, status: 'open' },
    { speciesId: 'seahorse', count: 1, minQuality: 2, reward: 115, status: 'open' },
    { speciesId: 'clown', count: 2, minQuality: 0, reward: 90, status: 'open' },
  ];
  state.orderIncome = 120;
  const tank14 = ['anthias', 'damsel', 'clown', 'tang', 'tang', 'butterfly', 'cardinal',
    'wrasse', 'trevally', 'runner', 'queen', 'pipefish', 'seahorse', 'anthias'];
  // Tang pair must be Silver+ for the order to read ready later.
  const markTangSilver = (tank) => tank.forEach((f) => { if (f.speciesId === 'tang') f.quality = 1; });

  if (name === 'cover') {
    state.screen = 'fish';
    state.nodeId = 'crown';
    state.selectedNodeId = 'crown';
    state.clock = 10 * 60 + 20;
    state.coins = 412;
    state.caughtToday = 6;
    state.fuel = 4;
    state.baitId = 'squid';
    state.tank = stagedTank(tank14);
    markTangSilver(state.tank);
    state.weatherByNode.crown = WEATHERS[0];
    state.phase = 'fight';
    state.fight = createFight(speciesById.parrot, 2.84, state.gear, WEATHERS[0]);
    state.fight.distance = 62;
    state.fight.tension = 66;
    state.fight.phase = 'warn';
    state.fight.phaseT = 99;
    time = 2.35;
  } else if (name === 'chart') {
    state.screen = 'chart';
    state.nodeId = 'crown';
    state.selectedNodeId = 'grass';
    state.clock = 11 * 60 + 5;
    state.coins = 412;
    state.caughtToday = 7;
    state.fuel = 4;
    state.tank = stagedTank([...tank14, 'parrot']);
    markTangSilver(state.tank);
    state.weatherByNode.grass = WEATHERS[0];
    state.weatherByNode.crown = WEATHERS[1];
    time = 1.2;
  } else if (name === 'aquarium') {
    state.screen = 'tank';
    state.nodeId = 'grass';
    state.clock = 16 * 60 + 40;
    state.coins = 532;
    state.caughtToday = 11;
    state.fuel = 2;
    state.orders[1].status = 'done';
    state.orderIncome = 240;
    state.tank = stagedTank(['anthias', 'damsel', 'clown', 'butterfly', 'cardinal', 'wrasse',
      'trevally', 'runner', 'queen', 'pipefish', 'seahorse', 'anthias', 'parrot',
      'surgeon', 'angel', 'grouper', 'damsel']);
    time = 3.1;
  } else if (name === 'ledger') {
    state.screen = 'ledger';
    state.nodeId = 'bay';
    state.clock = 18 * 60 + 30;
    state.coins = 467;
    state.caughtToday = 12;
    state.fuel = 1;
    state.orders[1].status = 'done';
    state.orders[2].status = 'done';
    state.orderIncome = 355;
    state.spentToday = 180; // Brass Reel level 1 -> 2, price 180
    state.gear.reel = 2;
    state.bestToday = { speciesId: 'parrot', kg: 2.84, quality: 2 };
    state.tank = stagedTank(['anthias', 'damsel', 'clown', 'butterfly', 'cardinal', 'wrasse',
      'trevally', 'runner', 'queen', 'pipefish', 'anthias', 'parrot',
      'surgeon', 'angel', 'grouper', 'damsel', 'tang']);
    time = 0.8;
  }
}

load();
if (shot) stageShot(shot);

// Test hooks for headless verification (not used by the game itself).
window.__reef = {
  get state() { return state; },
  sail, deliverOrder, buyUpgrade, nextDay, beginCharge, releaseCast, hook,
  setHolding(v) { holding = v; },
  speciesCount: SPECIES.length,
  nodeCount: NODES.length,
};

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // Screenshot staging holds its moment: freeze the fight clock, keep water alive.
  if (!(shot && state.phase === 'fight')) update(dt);
  else time += dt * 0.35;
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
