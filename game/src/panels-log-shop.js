// panels-log-shop.js — everything the angler reads: the slim HUD, cast power
// and line-tension meters, the catch card, the species almanac (the day's
// log), the tackle shop, help and the end-of-day summary. Text is large and
// high-contrast so a shrunk screenshot still reads at a glance.

import { SPECIES, GEAR, BAITS } from './species-and-spots.js';
import { drawFish } from './fish-painting.js';
import { roundRect } from './scene-painting.js';
import { clockLabel, phaseName, DAY_START_HOUR, DAY_END_HOUR } from './day-cycle.js';

const INK = '#22303c';
const PAPER = 'rgba(250,243,226,0.96)';
const WOOD = '#5c4630';
const GOLD = '#c9931e';

function panelBoard(ctx, x, y, w, h, title, subtitle) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,18,28,0.27)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = WOOD;
  roundRect(ctx, x - 10, y - 10, w + 20, h + 20, 18);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = PAPER;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(title, x + 30, y + 48);
  if (subtitle) {
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillStyle = '#46586a';
    ctx.fillText(subtitle, x + 30, y + 76);
  }
  ctx.restore();
}

function coinIcon(ctx, x, y, r = 10) {
  ctx.save();
  ctx.fillStyle = '#f2b234';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b97e10';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r - 2.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#8a5f08';
  ctx.font = `bold ${Math.round(r * 1.25)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('c', x, y + 1);
  ctx.restore();
}

function fishIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#2e7d9b';
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.bezierCurveTo(4, -8, -8, -8, -13, -2);
  ctx.lineTo(-19, -8);
  ctx.lineTo(-17, 0);
  ctx.lineTo(-19, 8);
  ctx.lineTo(-13, 2);
  ctx.bezierCurveTo(-8, 8, 4, 8, 14, 0);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(8, -2, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Slim top HUD: day arc with the sun's progress, coins, counted catch, spot
// and bait. It hugs the sky and never covers the water.
export function drawHud(ctx, s) {
  ctx.save();
  const bar = ctx.createLinearGradient(0, 0, 0, 74);
  bar.addColorStop(0, 'rgba(12,22,36,0.72)');
  bar.addColorStop(1, 'rgba(12,22,36,0)');
  ctx.fillStyle = bar;
  ctx.fillRect(0, 0, 1280, 78);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('Dawnlight Angler', 22, 38);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = 'rgba(253,246,227,0.85)';
  ctx.fillText(`Day ${s.day} · ${phaseName(s.hour)} ${clockLabel(s.hour)}`, 22, 62);

  // Day arc.
  const arcCx = 520, arcY = 62, arcRx = 132, arcRy = 40;
  ctx.strokeStyle = 'rgba(253,246,227,0.4)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(arcCx, arcY, arcRx, arcRy, 0, Math.PI, Math.PI * 2);
  ctx.stroke();
  const dayT = (s.hour - DAY_START_HOUR) / (DAY_END_HOUR - DAY_START_HOUR);
  const ang = Math.PI + dayT * Math.PI;
  const sx = arcCx + Math.cos(ang) * arcRx;
  const sy = arcY + Math.sin(ang) * arcRy;
  ctx.fillStyle = s.hour >= 19.75 ? '#e8ecf4' : '#ffd76a';
  ctx.shadowColor = '#ffd76a';
  ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;

  // Counted catch and coins: the day's worth, always on screen.
  const chip = (x, w) => {
    ctx.fillStyle = 'rgba(12,26,40,0.78)';
    roundRect(ctx, x, 14, w, 48, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(253,246,227,0.35)';
    ctx.lineWidth = 1.6;
    roundRect(ctx, x, 14, w, 48, 24);
    ctx.stroke();
  };
  chip(678, 182);
  fishIcon(ctx, 710, 38, 1.15);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(`${s.dayCatches} fish`, 738, 47);
  chip(874, 158);
  coinIcon(ctx, 904, 38, 12);
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(`${s.coins}`, 926, 47);

  ctx.textAlign = 'right';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillStyle = '#fdf6e3';
  ctx.fillText(`${s.spotName}`, 1258, 34);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = 'rgba(253,246,227,0.85)';
  ctx.fillText(`bait: ${s.baitName}${s.muted ? ' · muted' : ''}`, 1258, 58);
  ctx.restore();
}

// Bottom control strip; returns clickable regions for the caller.
export function drawControlStrip(ctx, s) {
  const labels = [
    { action: 'spot', id: 'reeds', text: '1 Reed Shallows' },
    { action: 'spot', id: 'channel', text: '2 Deep Channel' },
    { action: 'spot', id: 'lilies', text: '3 Lily Cove' },
    { action: 'bait', text: `B Bait: ${s.baitName}` },
    { action: 'log', text: 'L Log' },
    { action: 'shop', text: 'S Shop' },
    { action: 'help', text: 'H Help' },
  ];
  const regions = [];
  ctx.save();
  ctx.font = 'bold 16.5px Georgia, serif';
  let x = 18;
  const y = 672;
  for (const item of labels) {
    const w = ctx.measureText(item.text).width + 30;
    const active = (item.action === 'spot' && item.id === s.spotId);
    ctx.fillStyle = active ? 'rgba(201,147,30,0.92)' : 'rgba(12,26,40,0.72)';
    roundRect(ctx, x, y, w, 36, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(253,246,227,0.4)';
    ctx.lineWidth = 1.4;
    roundRect(ctx, x, y, w, 36, 18);
    ctx.stroke();
    ctx.fillStyle = '#fdf6e3';
    ctx.textAlign = 'center';
    ctx.fillText(item.text, x + w / 2, y + 24);
    regions.push({ x, y, w, h: 36, action: item.action, id: item.id });
    x += w + 10;
  }
  if (s.hint) {
    ctx.font = 'bold 16px Georgia, serif';
    const hintW = ctx.measureText(s.hint).width + 28;
    ctx.fillStyle = 'rgba(12,26,40,0.72)';
    roundRect(ctx, 1270 - hintW, y, hintW, 36, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(253,246,227,0.4)';
    ctx.lineWidth = 1.4;
    roundRect(ctx, 1270 - hintW, y, hintW, 36, 18);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fdf6e3';
    ctx.fillText(s.hint, 1256, y + 24);
  }
  ctx.restore();
  return regions;
}

export function drawPromptBanner(ctx, text, sub, colour = '#ffd76a') {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px Georgia, serif';
  const textW = ctx.measureText(text).width;
  ctx.font = '20px Georgia, serif';
  const subW = sub ? ctx.measureText(sub).width : 0;
  ctx.font = 'bold 44px Georgia, serif';
  const w = Math.min(980, Math.max(textW, subW) + 76);
  ctx.fillStyle = 'rgba(12,26,40,0.82)';
  roundRect(ctx, 640 - w / 2, 96, w, sub ? 96 : 68, 16);
  ctx.fill();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.4;
  roundRect(ctx, 640 - w / 2, 96, w, sub ? 96 : 68, 16);
  ctx.stroke();
  ctx.fillStyle = colour;
  ctx.fillText(text, 640, 142);
  if (sub) {
    ctx.font = '20px Georgia, serif';
    ctx.fillStyle = '#fdf6e3';
    ctx.fillText(sub, 640, 174);
  }
  ctx.restore();
}

// The bite mark: a big pulsing exclamation over the diving bobber.
export function drawBiteMark(ctx, x, y, t) {
  const pulse = 1 + Math.sin(t * 14) * 0.1;
  ctx.save();
  ctx.translate(x, y - 64);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#d94f38';
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#fdf6e3';
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, 15);
  ctx.restore();
}

// Cast power with the spot's sweet depth band marked: where the bobber lands
// decides which fish can find it.
export function drawCastPowerMeter(ctx, power, spot) {
  const x = 440, y = 596, w = 400, h = 30;
  ctx.save();
  ctx.fillStyle = 'rgba(12,26,40,0.85)';
  roundRect(ctx, x - 16, y - 44, w + 32, 92, 14);
  ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('CAST POWER', x, y - 16);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText('gold band = sweet depth', x + w, y - 16);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(242,178,52,0.55)';
  ctx.fillRect(x + spot.sweetMin * w, y, (spot.sweetMax - spot.sweetMin) * w, h);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fb069');
  grad.addColorStop(0.65, '#f2b234');
  grad.addColorStop(1, '#d94f38');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, Math.max(10, power * w), h, 8);
  ctx.fill();
  ctx.restore();
}

// Line tension during the fight: keep the needle in the green, ease off when
// the fish surges, and watch the strain bar — full strain snaps the line.
export function drawTensionMeter(ctx, s) {
  const x = 390, y = 566, w = 500, h = 34;
  ctx.save();
  ctx.fillStyle = 'rgba(12,26,40,0.86)';
  roundRect(ctx, x - 18, y - 52, w + 36, 128, 16);
  ctx.fill();
  ctx.strokeStyle = s.surging ? '#d94f38' : 'rgba(253,246,227,0.35)';
  ctx.lineWidth = s.surging ? 3.4 : 1.6;
  roundRect(ctx, x - 18, y - 52, w + 36, 128, 16);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 19.5px Georgia, serif';
  ctx.fillText(s.surging ? `${s.fishName} SURGES — ease off!` : `LINE TENSION · ${s.fishName}`, x, y - 20);
  ctx.textAlign = 'right';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillStyle = s.holding ? '#ffd76a' : 'rgba(253,246,227,0.8)';
  ctx.fillText(s.holding ? 'REELING' : 'hold SPACE / mouse to reel', x + w, y - 20);

  // Zones: slack grey, green working band, amber, red snap zone.
  const zones = [[0, 0.18, '#5d6b78'], [0.18, 0.62, '#58a05c'], [0.62, 0.82, '#e8a13a'], [0.82, 1, '#d94f38']];
  for (const [a, b, colour] of zones) {
    ctx.fillStyle = colour;
    ctx.fillRect(x + a * w, y, (b - a) * w, h);
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 7);
  ctx.stroke();
  const nx = x + Math.min(1, s.tension) * w;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(nx, y - 9);
  ctx.lineTo(nx - 10, y - 24);
  ctx.lineTo(nx + 10, y - 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(nx - 2.4, y - 4, 4.8, h + 8);

  // Fish stamina and line strain beneath.
  ctx.textAlign = 'left';
  ctx.font = 'bold 15.5px Georgia, serif';
  ctx.fillStyle = '#a8d4de';
  ctx.fillText('FISH STAMINA', x, y + h + 24);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x + 132, y + h + 10, 150, 15, 7);
  ctx.fill();
  ctx.fillStyle = '#4aa3c4';
  roundRect(ctx, x + 132, y + h + 10, Math.max(6, 150 * s.staminaLeft), 15, 7);
  ctx.fill();
  ctx.fillStyle = '#f0a08a';
  ctx.fillText('LINE STRAIN', x + 302, y + h + 24);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x + 404, y + h + 10, 96, 15, 7);
  ctx.fill();
  ctx.fillStyle = '#d94f38';
  roundRect(ctx, x + 404, y + h + 10, Math.max(0, 96 * s.strain), 15, 7);
  ctx.fill();
  ctx.restore();
}

export function drawCatchCard(ctx, c) {
  const x = 760, y = 150, w = 430, h = 252;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = PAPER;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(c.perfect ? 'PERFECT HOOK · CAUGHT!' : 'CAUGHT!', x + 26, y + 40);
  if (c.isRecord) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#d94f38';
    ctx.fillText('★ NEW RECORD', x + w - 26, y + 40);
    ctx.textAlign = 'left';
  }
  drawFish(ctx, c.species, x + w / 2, y + 108, 250, -0.06, false, { wiggle: c.wiggle, mouthOpen: true, glow: 0.8 });
  ctx.fillStyle = INK;
  ctx.font = 'bold 33px Georgia, serif';
  ctx.fillText(c.species.name, x + 26, y + 188);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#5d6b78';
  ctx.fillText(c.species.latin, x + 26, y + 214);
  ctx.textAlign = 'right';
  ctx.fillStyle = INK;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`${c.kg.toFixed(2)} kg`, x + w - 26, y + 188);
  coinIcon(ctx, x + w - 118, y + 208, 11);
  ctx.fillStyle = '#8a5f08';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText(`+${c.coins}`, x + w - 26, y + 217);
  ctx.restore();
}

// The almanac: every species, silhouettes until caught, with the day's worth.
export function drawLogPanel(ctx, s) {
  const x = 292, y = 70, w = 948, h = 580;
  panelBoard(ctx, x, y, w, h, 'Fishing Log & Almanac',
    `Day ${s.day} so far: ${s.dayCatches} fish · ${s.dayKg.toFixed(1)} kg · earned ${s.dayCoins} coins · best ${s.bestLabel}`);
  ctx.save();
  const cols = 3, cellW = (w - 48) / cols, cellH = 106;
  SPECIES.forEach((species, i) => {
    const cx = x + 24 + (i % cols) * cellW;
    const cy = y + 96 + Math.floor(i / cols) * cellH;
    const rec = s.almanac[species.id];
    ctx.fillStyle = rec ? 'rgba(201,147,30,0.13)' : 'rgba(34,48,60,0.06)';
    roundRect(ctx, cx + 3, cy, cellW - 10, cellH - 10, 10);
    ctx.fill();
    drawFish(ctx, species, cx + 64, cy + 48, 88, 0, false,
      rec ? { wiggle: 1.2, glow: 0.7 } : { silhouette: true });
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText(rec ? species.name : '???', cx + 128, cy + 34);
    ctx.font = '15.5px Georgia, serif';
    ctx.fillStyle = '#5d6b78';
    if (rec) {
      ctx.fillText(`lifetime ×${rec.count}`, cx + 128, cy + 58);
      ctx.fillText(`best ${rec.bestKg.toFixed(2)} kg · ${rec.totalCoins}c`, cx + 128, cy + 80);
    } else {
      ctx.fillText('not caught yet', cx + 128, cy + 58);
      ctx.fillText('try another spot or hour', cx + 128, cy + 80);
    }
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5d6b78';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Press L or Esc to return to the lake', x + w / 2, y + h - 18);
  ctx.restore();
}

// The tackle shop: gear that changes the cast and the fight, baits that
// change what bites, and the day's takings at the foot.
export function drawShopPanel(ctx, s) {
  const x = 452, y = 64, w = 798, h = 592;
  panelBoard(ctx, x, y, w, h, 'Tackle Shop',
    'Sell the day, buy a better cast. S or Esc to close.');
  ctx.save();
  coinIcon(ctx, x + w - 150, y + 40, 13);
  ctx.fillStyle = '#8a5f08';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${s.coins}`, x + w - 128, y + 51);

  const regions = [];
  const rowH = 86;
  GEAR.forEach((gear, i) => {
    const ry = y + 98 + i * rowH;
    const lvl = s.gearLevels[gear.id];
    const maxed = lvl >= 3;
    ctx.fillStyle = 'rgba(34,48,60,0.06)';
    roundRect(ctx, x + 20, ry, 438, rowH - 12, 10);
    ctx.fill();
    drawGearIcon(ctx, gear.icon, x + 56, ry + 37, lvl);
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(maxed ? gear.levels[3] : `→ ${gear.levels[lvl + 1]}`, x + 94, ry + 32);
    ctx.font = '16.5px Georgia, serif';
    ctx.fillStyle = '#5d6b78';
    ctx.fillText(maxed ? `${gear.effect(3)} · finest there is` : `${gear.levels[lvl]} · next: ${gear.effect(lvl + 1)}`, x + 94, ry + 58);
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p < lvl ? GOLD : 'rgba(34,48,60,0.2)';
      ctx.beginPath(); ctx.arc(x + 322 + p * 22, ry + 37, 7.5, 0, Math.PI * 2); ctx.fill();
    }
    if (!maxed) {
      const price = gear.prices[lvl + 1];
      const afford = s.coins >= price;
      ctx.fillStyle = afford ? '#58a05c' : 'rgba(34,48,60,0.35)';
      roundRect(ctx, x + 386, ry + 14, 62, 46, 10);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 19px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${price}c`, x + 417, ry + 44);
      regions.push({ x: x + 386, y: ry + 14, w: 62, h: 46, action: 'buy-gear', id: gear.id });
    } else {
      ctx.fillStyle = GOLD;
      ctx.font = 'bold 19px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('MAX', x + 417, ry + 44);
    }
  });

  // Baits column.
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText('Baits', x + 490, y + 126);
  BAITS.forEach((bait, i) => {
    const ry = y + 142 + i * 104;
    const owned = s.baitOwned.includes(bait.id);
    const active = s.baitId === bait.id;
    ctx.fillStyle = active ? 'rgba(201,147,30,0.2)' : 'rgba(34,48,60,0.06)';
    roundRect(ctx, x + 482, ry, 296, 92, 10);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 2.6;
      roundRect(ctx, x + 482, ry, 296, 92, 10);
      ctx.stroke();
    }
    drawBaitIcon(ctx, bait.id, x + 518, ry + 46);
    ctx.fillStyle = INK;
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText(bait.name, x + 552, ry + 34);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#5d6b78';
    wrapText(ctx, bait.note, x + 552, ry + 55, 146, 18);
    ctx.textAlign = 'center';
    if (!owned) {
      const afford = s.coins >= bait.price;
      ctx.fillStyle = afford ? '#58a05c' : 'rgba(34,48,60,0.35)';
      roundRect(ctx, x + 706, ry + 22, 62, 46, 10);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 19px Georgia, serif';
      ctx.fillText(`${bait.price}c`, x + 737, ry + 52);
      regions.push({ x: x + 706, y: ry + 22, w: 62, h: 46, action: 'buy-bait', id: bait.id });
    } else {
      ctx.fillStyle = active ? GOLD : '#58a05c';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText(active ? 'IN USE' : 'USE', x + 737, ry + 52);
      if (!active) regions.push({ x: x + 706, y: ry + 22, w: 62, h: 46, action: 'use-bait', id: bait.id });
    }
    ctx.textAlign = 'left';
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = '#5d6b78';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('Shopkeeper’s tip: lantern + glow grub = Lantern Eel country', x + 24, y + h - 112);
  ctx.fillText(`in the Deep Channel after 20:00. Almanac: ${s.speciesFound ?? 0} of ${SPECIES.length} species.`, x + 24, y + h - 86);

  // The day's worth, across the foot of the shop.
  const fy = y + h - 66;
  ctx.fillStyle = 'rgba(201,147,30,0.16)';
  roundRect(ctx, x + 20, fy, w - 40, 48, 10);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = 'bold 22.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Today's takings: ${s.dayCatches} fish · ${s.dayKg.toFixed(1)} kg · ${s.dayCoins} coins earned · best ${s.bestLabel}`,
    x + 38, fy + 32);
  ctx.restore();
  return regions;
}

function drawGearIcon(ctx, icon, x, y, lvl) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#5c4630';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  if (icon === 'rod') {
    ctx.beginPath();
    ctx.moveTo(-20, 20);
    ctx.quadraticCurveTo(2, -6, 24, -24);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(34,48,60,0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(24, -24);
    ctx.quadraticCurveTo(28, -4, 22, 12);
    ctx.stroke();
    ctx.fillStyle = '#d94f38';
    ctx.beginPath(); ctx.arc(22, 15, 4.6, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'line') {
    ctx.strokeStyle = '#8a6a48';
    ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(13, 13);
    ctx.quadraticCurveTo(26, 20, 24, 28);
    ctx.stroke();
  } else if (icon === 'reel') {
    ctx.fillStyle = '#c9a83c';
    ctx.beginPath(); ctx.arc(-2, 0, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a1e';
    ctx.beginPath(); ctx.arc(-2, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5c4630';
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(16, 14);
    ctx.stroke();
    ctx.fillStyle = '#5c4630';
    ctx.beginPath(); ctx.arc(18, 16, 5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#2e2a26';
    roundRect(ctx, -12, -20, 24, 36, 5);
    ctx.fill();
    ctx.fillStyle = lvl > 0 ? '#ffd76a' : '#8a94a0';
    roundRect(ctx, -8, -15, 16, 26, 4);
    ctx.fill();
    ctx.strokeStyle = '#2e2a26';
    ctx.beginPath();
    ctx.arc(0, -24, 8, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBaitIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'worm') {
    ctx.strokeStyle = '#c47a8a';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, 10);
    ctx.bezierCurveTo(-6, -12, 6, 12, 16, -8);
    ctx.stroke();
  } else if (id === 'spoon') {
    ctx.fillStyle = '#9fb4c4';
    ctx.beginPath();
    ctx.ellipse(0, 2, 11, 19, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#54687a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#e8f0f6';
    ctx.beginPath();
    ctx.ellipse(-3, -3, 5, 11, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d6b78';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(8, 20, 6, 0.4, 2.6);
    ctx.stroke();
  } else {
    ctx.shadowColor = '#a8e063';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#b8e986';
    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 11, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#7ab648';
    ctx.lineWidth = 2.2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 9 - 4, -8);
      ctx.lineTo(i * 9 + 2, 8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

export function drawHelpPanel(ctx) {
  const x = 300, y = 92, w = 680, h = 536;
  panelBoard(ctx, x, y, w, h, 'How to fish', 'One day on the lake, dawn to lantern-light.');
  ctx.save();
  const lines = [
    ['Hold SPACE / mouse', 'charge the cast — release to throw'],
    ['Gold band', 'the spot’s sweet depth; land there for better fish'],
    ['Bobber dives + !', 'press at once: PERFECT beats merely good'],
    ['Hold to reel', 'keep tension in the green band'],
    ['Fish surges', 'it tilts and the line reddens — ease off or strain snaps it'],
    ['1 · 2 · 3', 'Reed Shallows, Deep Channel, Lily Cove'],
    ['B', 'change bait — worm, spoon lure, glow grub'],
    ['L / S / H / M', 'log & almanac, tackle shop, help, mute'],
    ['Time matters', 'trout at dawn, catfish at dusk, eels by lantern'],
  ];
  lines.forEach(([key, what], i) => {
    const ly = y + 128 + i * 44;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8a5f08';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(key, x + 34, ly);
    ctx.fillStyle = INK;
    ctx.font = '18.5px Georgia, serif';
    ctx.fillText(what, x + 252, ly);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5d6b78';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Press H or Esc to return', x + w / 2, y + h - 22);
  ctx.restore();
}

export function drawDaySummary(ctx, s) {
  const x = 340, y = 120, w = 600, h = 470;
  panelBoard(ctx, x, y, w, h, `Day ${s.day} — the lake rests`,
    'Lantern out. Here is what the day was worth.');
  ctx.save();
  const rows = [
    ['Fish caught', `${s.dayCatches}`],
    ['Total weight', `${s.dayKg.toFixed(1)} kg`],
    ['Coins earned', `${s.dayCoins}`],
    ['Best catch', s.bestLabel],
    ['Species in almanac', `${s.speciesFound} of ${SPECIES.length}`],
    ['Coins in purse', `${s.coins}`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 138 + i * 46;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5d6b78';
    ctx.font = '20px Georgia, serif';
    ctx.fillText(label, x + 48, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = INK;
    ctx.font = 'bold 23px Georgia, serif';
    ctx.fillText(value, x + w - 48, ry);
  });
  ctx.fillStyle = '#58a05c';
  roundRect(ctx, x + w / 2 - 150, y + h - 76, 300, 52, 14);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Begin the next dawn →', x + w / 2, y + h - 42);
  ctx.restore();
  return [{ x: x + w / 2 - 150, y: y + h - 76, w: 300, h: 52, action: 'next-day' }];
}

export function drawTitleCard(ctx, s) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(8,16,28,0.65)';
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 86px Georgia, serif';
  ctx.fillText('Dawnlight Angler', 640, 196);
  ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText('One day of fishing on a mountain lake — dawn to lantern-light', 640, 242);
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(12,26,40,0.82)';
  roundRect(ctx, 390, 278, 500, 118, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.7)';
  ctx.lineWidth = 2;
  roundRect(ctx, 390, 278, 500, 118, 16);
  ctx.stroke();
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '21px Georgia, serif';
  ctx.fillText('Hold SPACE or mouse to cast · press when the bobber dives', 640, 322);
  ctx.fillText('Reel in the green · mind the surge · fill the almanac', 640, 354);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = '#ffd76a';
  const pulse = 0.75 + Math.sin(s.t * 3.2) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillText('Press SPACE or click to begin', 640, 452);
  ctx.globalAlpha = 1;
  ctx.restore();
}
