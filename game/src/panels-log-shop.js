// panels-log-shop.js — everything the angler reads: the slim HUD, cast power
// and line-tension meters, the catch card, the species almanac (the day's
// log), the tackle shop, help and the end-of-day summary. Panels sit to
// the side so the lake and angler stay in frame, and text is large and
// high-contrast so a shrunk screenshot still reads at a glance.

import { SPECIES, GEAR, BAITS, rarityOf } from './species-and-spots.js';
import { drawFish } from './fish-painting.js';
import { roundRect } from './scene-painting.js';
import { clockLabel, phaseName, DAY_START_HOUR, DAY_END_HOUR } from './day-cycle.js';

const INK = '#22303c';
const PAPER = 'rgba(250,243,226,0.96)';
const WOOD = '#5c4630';
const GOLD = '#c9931e';

function panelBoard(ctx, x, y, w, h, title, subtitle) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,18,28,0.13)';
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
    ctx.fillStyle = '#46586a';
    let subSize = 20;
    ctx.font = `bold ${subSize}px Georgia, serif`;
    while (ctx.measureText(subtitle).width > w - 56 && subSize > 13) {
      subSize -= 1;
      ctx.font = `bold ${subSize}px Georgia, serif`;
    }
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
  ctx.fillText(`Day ${s.day} · ${phaseName(s.hour)} ${clockLabel(s.hour)}${s.weather ? ` · ${s.weather.icon} ${s.weather.name}` : ''}`, 22, 62);
  if (s.contractLine) {
    ctx.font = 'bold 15.5px Georgia, serif';
    const cw = ctx.measureText(s.contractLine).width + 30;
    ctx.fillStyle = 'rgba(12,26,40,0.78)';
    roundRect(ctx, 18, 74, cw, 34, 17);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,106,0.55)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, 18, 74, cw, 34, 17);
    ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText(s.contractLine, 33, 97);
  }
  let chipY = s.contractLine ? 114 : 74;
  if (s.cupLine) {
    ctx.font = 'bold 15.5px Georgia, serif';
    const cw = ctx.measureText(s.cupLine).width + 30;
    ctx.fillStyle = 'rgba(46,32,8,0.82)';
    roundRect(ctx, 18, chipY, cw, 34, 17);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,106,0.8)';
    ctx.lineWidth = 1.6;
    roundRect(ctx, 18, chipY, cw, 34, 17);
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(s.cupLine, 33, chipY + 23);
    chipY += 40;
  }
  if (s.combo > 1) {
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillStyle = '#ffd76a';
    ctx.shadowColor = 'rgba(8,16,28,0.8)';
    ctx.shadowBlur = 6;
    ctx.fillText(`★ PERFECT ×${s.combo} combo`, 22, chipY + 18);
    ctx.shadowBlur = 0;
  }

  // Day arc.
  const arcCx = 520, arcY = 62, arcRx = 132, arcRy = 40;
  ctx.strokeStyle = 'rgba(253,246,227,0.4)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(arcCx, arcY, arcRx, arcRy, 0, Math.PI, Math.PI * 2);
  ctx.stroke();
  const dayT = s.hour >= 19.75 ? (s.hour - 19.75) / 3.2 : Math.max(0, Math.min(1, (s.hour - 5.5) / (20 - 5.5)));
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

// Bottom control strip: eight waters, bait, log, shop, help. The hint
// floats above the strip so eight spots never crowd it out. Returns
// clickable regions for the caller.
export function drawControlStrip(ctx, s) {
  const labels = [
    { action: 'spot', id: 'reeds', text: '1 Reeds' },
    { action: 'spot', id: 'channel', text: '2 Channel' },
    { action: 'spot', id: 'lilies', text: '3 Lilies' },
    { action: 'spot', id: 'falls', text: '4 Falls' },
    { action: 'spot', id: 'inlet', text: '5 Inlet' },
    { action: 'spot', id: 'narrows', text: '6 Narrows' },
    { action: 'spot', id: 'orchard', text: '7 Orchard' },
    { action: 'spot', id: 'shelf', text: '8 Shelf' },
    { action: 'bait', text: `B ${s.baitName}` },
    { action: 'log', text: 'L Log' },
    { action: 'shop', text: 'S Shop' },
    { action: 'help', text: 'H Help' },
  ];
  const regions = [];
  ctx.save();
  ctx.font = 'bold 16.5px Georgia, serif';
  let x = 12;
  const y = 676;
  for (const item of labels) {
    const w = ctx.measureText(item.text).width + 24;
    const active = (item.action === 'spot' && item.id === s.spotId);
    ctx.fillStyle = active ? 'rgba(201,147,30,0.94)' : 'rgba(12,26,40,0.74)';
    roundRect(ctx, x, y, w, 34, 17);
    ctx.fill();
    ctx.strokeStyle = 'rgba(253,246,227,0.4)';
    ctx.lineWidth = 1.4;
    roundRect(ctx, x, y, w, 34, 17);
    ctx.stroke();
    ctx.fillStyle = '#fdf6e3';
    ctx.textAlign = 'center';
    ctx.fillText(item.text, x + w / 2, y + 23);
    regions.push({ x, y, w, h: 34, action: item.action, id: item.id });
    x += w + 7;
  }
  if (s.hint) {
    ctx.font = 'bold 16px Georgia, serif';
    const hintW = ctx.measureText(s.hint).width + 30;
    ctx.fillStyle = 'rgba(12,26,40,0.78)';
    roundRect(ctx, 1268 - hintW, y - 44, hintW, 34, 17);
    ctx.fill();
    ctx.strokeStyle = 'rgba(253,246,227,0.4)';
    ctx.lineWidth = 1.4;
    roundRect(ctx, 1268 - hintW, y - 44, hintW, 34, 17);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fdf6e3';
    ctx.fillText(s.hint, 1268 - hintW / 2, y - 21);
  }
  ctx.restore();
  return regions;
}

// A compact banner under the HUD: loud enough to read shrunk, small
// enough that the sky, mountains and fish stay the picture.
export function drawPromptBanner(ctx, text, sub, colour = '#ffd76a') {
  ctx.save();
  ctx.textAlign = 'center';
  let titleSize = 33;
  ctx.font = `bold ${titleSize}px Georgia, serif`;
  while (ctx.measureText(text).width > 720 && titleSize > 22) {
    titleSize -= 2;
    ctx.font = `bold ${titleSize}px Georgia, serif`;
  }
  const textW = ctx.measureText(text).width;
  let subSize = 18.5;
  ctx.font = `${subSize}px Georgia, serif`;
  while (sub && ctx.measureText(sub).width > 760 && subSize > 13) {
    subSize -= 1;
    ctx.font = `${subSize}px Georgia, serif`;
  }
  const subW = sub ? ctx.measureText(sub).width : 0;
  ctx.font = `bold ${titleSize}px Georgia, serif`;
  const w = Math.min(820, Math.max(textW, subW) + 56);
  const y = 84, h = sub ? 74 : 54;
  ctx.fillStyle = 'rgba(12,26,40,0.84)';
  roundRect(ctx, 640 - w / 2, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.2;
  roundRect(ctx, 640 - w / 2, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = colour;
  ctx.fillText(text, 640, y + 36);
  if (sub) {
    ctx.font = `${subSize}px Georgia, serif`;
    ctx.fillStyle = '#fdf6e3';
    ctx.fillText(sub, 640, y + 62);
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
  ctx.fillText(s.surging ? `stamina ${Math.round(s.staminaLeft*100)}%` : s.holding ? 'REELING' : 'hold SPACE to reel', x + w, y - 20);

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
  ctx.fillText(`${c.perfect ? 'PERFECT HOOK · CAUGHT!' : 'CAUGHT!'}${c.quality?.label ? ` · ${c.quality.label}` : ''}${c.combo > 1 ? ` · combo ×${c.combo}` : ''}`, x + 26, y + 40);
  if (c.isRecord) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#d94f38';
    ctx.fillText('★ NEW RECORD', x + w - 26, y + 40);
    ctx.textAlign = 'left';
  }
  drawFish(ctx, c.species, x + w / 2, y + 108, 250, -0.06, false,
    { wiggle: c.wiggle, mouthOpen: true, glow: 0.8, sparkle: c.species.legendary || c.quality?.id === 'crown' ? '#ffd76a' : null });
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
  if (c.cupGain) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8a5f08';
    ctx.font = 'bold 18px Georgia, serif';
    const ordinals = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
    ctx.fillText(`★ Festival Cup +${c.cupGain} pts · now ${ordinals[c.cupRank - 1] ?? c.cupRank} of 8`, x + 26, y + h - 14);
  }
  ctx.restore();
}

// The almanac as a side panel over the water: the lake and angler stay in
// frame on the left. Twelve big cards a page, rarity tabs across the top
// carrying the full 48-species count, caught fish first and rarest first.
// Uncaught species show their name and silhouette — a goal, not a blank.
const RARITY_RANK = { LEGENDARY: 4, RARE: 3, UNCOMMON: 2, COMMON: 1 };
export function drawLogPanel(ctx, s) {
  const x = 532, y = 34, w = 732, h = 652;
  const found = Object.keys(s.almanac).length;
  panelBoard(ctx, x, y, w, h, `Fishing Log — ${found} of ${SPECIES.length} species`,
    `Day ${s.day}: ${s.dayCatches} fish · ${s.dayKg.toFixed(1)} kg · earned ${s.dayCoins}c · best ${s.bestLabel}`);
  ctx.save();
  const regions = [];
  const tabs = ['ALL', 'COMMON', 'UNCOMMON', 'RARE', 'LEGENDARY'];
  const tabCounts = tabs.map((tab) => {
    const pool = tab === 'ALL' ? SPECIES : SPECIES.filter((sp) => rarityOf(sp) === tab);
    return `${tab} ${pool.filter((sp) => s.almanac[sp.id]).length}/${pool.length}`;
  });
  let tabX = x + 20;
  tabs.forEach((tab, i) => {
    ctx.font = 'bold 15.5px Georgia, serif';
    const tw = ctx.measureText(tabCounts[i]).width + 24;
    const active = (s.logTab ?? 'ALL') === tab;
    ctx.fillStyle = active ? GOLD : 'rgba(34,48,60,0.10)';
    roundRect(ctx, tabX, y + 88, tw, 32, 16);
    ctx.fill();
    ctx.fillStyle = active ? '#ffffff' : INK;
    ctx.textAlign = 'center';
    ctx.fillText(tabCounts[i], tabX + tw / 2, y + 110);
    regions.push({ x: tabX, y: y + 88, w: tw, h: 32, action: 'log-tab', id: tab });
    tabX += tw + 8;
  });
  const shown = SPECIES
    .filter((sp) => (s.logTab ?? 'ALL') === 'ALL' || rarityOf(sp) === s.logTab)
    .sort((a, b) => {
      const caughtDiff = (s.almanac[b.id] ? 1 : 0) - (s.almanac[a.id] ? 1 : 0);
      if (caughtDiff) return caughtDiff;
      return (RARITY_RANK[rarityOf(b)] - RARITY_RANK[rarityOf(a)]) || (b.coinsPerKg - a.coinsPerKg);
    })
    .slice(0, 12);
  const cols = 3, cellW = (w - 40) / cols, cellH = 100;
  shown.forEach((species, i) => {
    const cx = x + 20 + (i % cols) * cellW;
    const cy = y + 130 + Math.floor(i / cols) * cellH;
    const rec = s.almanac[species.id];
    const rare = rarityOf(species);
    ctx.fillStyle = species.legendary && rec ? 'rgba(93,93,168,0.20)'
      : rec ? 'rgba(201,147,30,0.13)' : 'rgba(34,48,60,0.06)';
    roundRect(ctx, cx + 3, cy, cellW - 8, cellH - 8, 9);
    ctx.fill();
    if (species.legendary) {
      ctx.strokeStyle = rec ? '#8a8ad8' : 'rgba(93,93,168,0.45)';
      ctx.lineWidth = 2;
      roundRect(ctx, cx + 3, cy, cellW - 8, cellH - 8, 9);
      ctx.stroke();
    }
    // Scale by body depth so disc fish fit their card like slim ones do.
    const iconLength = Math.min(122, 44 / species.depth);
    drawFish(ctx, species, cx + cellW / 2, cy + 24, iconLength, 0, false,
      rec ? { wiggle: 1.2, glow: 0.7, sparkle: species.legendary ? '#ffe98a' : null } : { silhouette: true });
    ctx.textAlign = 'center';
    ctx.fillStyle = rec ? INK : '#7d8a96';
    let nameSize = 20.5;
    ctx.font = `bold ${nameSize}px Georgia, serif`;
    while (ctx.measureText(species.name).width > cellW - 16 && nameSize > 14) {
      nameSize -= 1;
      ctx.font = `bold ${nameSize}px Georgia, serif`;
    }
    ctx.fillText(species.name, cx + cellW / 2, cy + 64);
    ctx.fillStyle = species.legendary ? '#5d5da8' : rare === 'RARE' ? '#b3543a' : '#7a6a4c';
    const stats = rec
      ? `${rare}${rec.crown ? ' ♛' : ''} ×${rec.count} · ${rec.bestKg.toFixed(2)} kg · ${rec.totalCoins}c`
      : `${rare} · not caught yet`;
    let statsSize = 15.5;
    ctx.font = `bold ${statsSize}px Georgia, serif`;
    while (ctx.measureText(stats).width > cellW - 14 && statsSize > 11.5) {
      statsSize -= 0.5;
      ctx.font = `bold ${statsSize}px Georgia, serif`;
    }
    ctx.fillText(stats, cx + cellW / 2, cy + 85);
  });
  if (s.contracts?.length) {
    const cy = y + 130 + 4 * cellH + 4;
    ctx.fillStyle = 'rgba(12,26,40,0.90)';
    roundRect(ctx, x + 20, cy, w - 40, 106, 11);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 16.5px Georgia, serif';
    ctx.fillText('TODAY’S CONTRACTS — 3 of the 24-contract board', x + 36, cy + 24);
    ctx.fillStyle = '#fdf6e3';
    let contractSize = 16;
    const contractText = s.contracts.map((c) => `${c.done ? '✓' : '○'} ${c.label} ${Math.min(c.progress, c.target)}/${c.target} (+${c.reward}c)`).join('   ');
    ctx.font = `${contractSize}px Georgia, serif`;
    while (ctx.measureText(contractText).width > w - 72 && contractSize > 12) {
      contractSize -= 0.5;
      ctx.font = `${contractSize}px Georgia, serif`;
    }
    ctx.fillText(contractText, x + 36, cy + 48);
    if (s.cupRows?.length) {
      ctx.fillStyle = '#ffd76a';
      ctx.font = 'bold 16.5px Georgia, serif';
      const top = s.cupRows.slice(0, 4).map((r) => `${r.rank}. ${r.name} ${r.points}${r.you ? ' (you)' : ''}`).join('   ');
      const rest = s.cupRows.slice(4).map((r) => `${r.rank}. ${r.name} ${r.points}${r.you ? ' (you)' : ''}`).join('   ');
      ctx.fillText(`★ FESTIVAL CUP of 8   ${top}`, x + 36, cy + 70);
      ctx.font = '15px Georgia, serif';
      ctx.fillStyle = 'rgba(255,215,106,0.82)';
      ctx.fillText(`        ${rest}${s.recordsLine ? `   ·   ${s.recordsLine}` : ''}`, x + 36, cy + 92);
    }
  }
  ctx.restore();
  return regions;
}

// The tackle shop as a side panel: gear that changes the cast and the
// fight, eight baits that change what bites, and the day's takings at
// the foot — with the lake and angler still in frame on the left.
export function drawShopPanel(ctx, s) {
  const x = 468, y = 34, w = 796, h = 652;
  panelBoard(ctx, x, y, w, h, 'Tackle Shop',
    'Sell the day, buy a better cast. S or Esc to close.');
  ctx.save();
  coinIcon(ctx, x + w - 150, y + 40, 13);
  ctx.fillStyle = '#8a5f08';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${s.coins}`, x + w - 128, y + 51);

  const regions = [];
  const rowH = 80;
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
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('Baits — 8 to tempt them', x + 490, y + 118);
  BAITS.forEach((bait, i) => {
    const ry = y + 126 + i * 54;
    const owned = s.baitOwned.includes(bait.id);
    const active = s.baitId === bait.id;
    ctx.fillStyle = active ? 'rgba(201,147,30,0.2)' : 'rgba(34,48,60,0.06)';
    roundRect(ctx, x + 482, ry, 296, 48, 10);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 2.6;
      roundRect(ctx, x + 482, ry, 296, 48, 10);
      ctx.stroke();
    }
    drawBaitIcon(ctx, bait.id, x + 512, ry + 24);
    ctx.fillStyle = INK;
    ctx.font = 'bold 18.5px Georgia, serif';
    ctx.fillText(bait.name, x + 542, ry + 21);
    ctx.font = '13.5px Georgia, serif';
    ctx.fillStyle = '#5d6b78';
    ctx.fillText(bait.note, x + 542, ry + 39);
    ctx.textAlign = 'center';
    if (!owned) {
      const afford = s.coins >= bait.price;
      ctx.fillStyle = afford ? '#58a05c' : 'rgba(34,48,60,0.35)';
      roundRect(ctx, x + 706, ry + 8, 62, 42, 10);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 19px Georgia, serif';
      ctx.fillText(`${bait.price}c`, x + 737, ry + 36);
      regions.push({ x: x + 706, y: ry + 8, w: 62, h: 42, action: 'buy-bait', id: bait.id });
    } else {
      ctx.fillStyle = active ? GOLD : '#58a05c';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText(active ? 'IN USE' : 'USE', x + 737, ry + 36);
      if (!active) regions.push({ x: x + 706, y: ry + 8, w: 62, h: 42, action: 'use-bait', id: bait.id });
    }
    ctx.textAlign = 'left';
  });

  // Under the gear column: cup, contracts due, forecast, almanac count.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8a5f08';
  ctx.font = 'bold 19.5px Georgia, serif';
  ctx.fillText(s.cupLine ?? `Almanac: ${s.speciesFound ?? 0} of ${SPECIES.length} species`, x + 24, y + 452);
  ctx.fillStyle = '#46586a';
  ctx.font = '17.5px Georgia, serif';
  wrapText(ctx, s.ledgerLine ?? (s.tipLine ?? ''), x + 24, y + 482, 430, 24);
  ctx.fillStyle = '#8a5f08';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(`Almanac ${s.speciesFound ?? 0} of ${SPECIES.length} species · 8 waters · sonar strata D`, x + 24, y + 552);

  // The day's worth, across the foot of the shop.
  const fy = y + h - 62;
  ctx.fillStyle = 'rgba(201,147,30,0.16)';
  roundRect(ctx, x + 20, fy, w - 40, 48, 10);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = 'bold 20.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Today: ${s.dayCatches} fish · ${s.dayKg.toFixed(1)} kg · ${s.dayCoins} earned · best ${s.bestLabel}`,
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
  } else if (id === 'fly') {
    ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 2.4; ctx.lineCap='round';
    ctx.beginPath(); ctx.arc(6, 8, 9, 0.4, 2.8); ctx.stroke();
    ctx.fillStyle = '#e87ab1';
    ctx.beginPath(); ctx.ellipse(-4, -4, 15, 7, -0.7, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = 'rgba(200,230,245,0.85)';
    ctx.beginPath(); ctx.ellipse(2, -12, 13, 5.5, -0.9, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#5c4630'; ctx.lineWidth = 1.6;
    for (let i=0;i<4;i++){ ctx.beginPath(); ctx.moveTo(-12+i*6,-1); ctx.lineTo(-16+i*6,9); ctx.stroke(); }
  } else if (id === 'cricket') {
    ctx.fillStyle = '#4c6e34';
    ctx.beginPath(); ctx.ellipse(0, 2, 16, 8, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6e9450';
    ctx.beginPath(); ctx.arc(13, -3, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#33491f'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (const [sx, sy, ex, ey] of [[-6, 6, -16, 16], [2, 8, -2, 18], [9, 6, 16, 15], [16, -8, 24, -18], [13, -9, 10, -20]]) {
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    }
    ctx.fillStyle = '#f2e8c8';
    ctx.beginPath(); ctx.ellipse(-3, -3, 12, 4.5, -0.35, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'leech') {
    ctx.strokeStyle = '#3c2c4e'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-15, 12);
    ctx.bezierCurveTo(-8, -12, 8, 12, 15, -10);
    ctx.stroke();
    ctx.strokeStyle = '#7d5ea8'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-13, 8);
    ctx.bezierCurveTo(-6, -12, 8, 8, 14, -8);
    ctx.stroke();
    ctx.fillStyle = '#e87ab1';
    ctx.beginPath(); ctx.arc(16, -12, 4.5, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'pearl') {
    const g = ctx.createRadialGradient(-5, -6, 2, 0, 0, 20);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#dceaf2'); g.addColorStop(1, '#a8b8d8');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(1, 1, 19, 10.5, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7d94b8'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = '#e87ab1';
    ctx.beginPath();
    ctx.moveTo(-16, 4); ctx.lineTo(-24, -6); ctx.lineTo(-23, 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#22303c';
    ctx.beginPath(); ctx.arc(12, -2, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.ellipse(-4, -5, 8, 3, -0.3, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'roe') {
    for (const [dx,dy,r] of [[-11,4,9],[0,-5,10],[11,5,9],[-2,9,8],[9,-8,7]]) {
      const g=ctx.createRadialGradient(dx-3,dy-3,1,dx,dy,r);
      g.addColorStop(0,'#ffd9a0'); g.addColorStop(1,'#d96a2a');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(dx,dy,r,0,Math.PI*2); ctx.fill();
    }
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
    ['1–8', 'eight waters: reeds to the obsidian shelf'],
    ['B', '8 baits: worm to pearl minnow'],
    ['D / sonar', 'pick SURFACE, MIDWATER or DEEP stratum; fish live in layers'],
    ['L / S / H / M', 'log & almanac, tackle shop, help, mute'],
    ['Weather + contracts', 'mist/rain/wind turn the bite; 3 of 24 contracts pay at day end'],
    ['Quality + combo', 'CROWN fish pay double; PERFECT streaks stack +10%'],
    ['Festival Cup', 'every catch scores vs 7 rivals in boats; 1st pays 300c'],
    ['Legendary boss', '5 bosses: spot + weather + bait + hour lined up, it commits'],
  ];
  lines.forEach(([key, what], i) => {
    const ly = y + 114 + i * 36.5;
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
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('48 species · 5 legendary bosses · Festival Cup vs 7 rivals · 8 waters · sonar strata', 640, 272);
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(12,26,40,0.82)';
  roundRect(ctx, 390, 292, 500, 104, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.7)';
  ctx.lineWidth = 2;
  roundRect(ctx, 390, 292, 500, 104, 16);
  ctx.stroke();
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '21px Georgia, serif';
  ctx.fillText('Hold SPACE or mouse to cast · press when the bobber dives', 640, 334);
  ctx.fillText('Reel in the green · mind the surge · fill the almanac', 640, 364);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = '#ffd76a';
  const pulse = 0.75 + Math.sin(s.t * 3.2) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillText(s.savedDay > 1 || s.coins !== 60 ? `Press SPACE to continue — Day ${s.day}, ${s.coins} coins saved` : 'Press SPACE or click to begin', 640, 452);
  ctx.globalAlpha = 1;
  ctx.restore();
}
