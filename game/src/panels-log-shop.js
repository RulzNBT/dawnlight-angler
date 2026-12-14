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
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillText(title, x + 30, y + 50);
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
  // One slim chip carries cup + contracts + combo — never repeated in
  // the banner below it.
  const chipParts = [s.cupLine, s.contractLine, s.combo > 1 ? `★ PERFECT ×${s.combo}` : null].filter(Boolean);
  if (chipParts.length) {
    const chipText = chipParts.join('   ·   ');
    ctx.font = 'bold 16.5px Georgia, serif';
    const cw = ctx.measureText(chipText).width + 32;
    ctx.fillStyle = 'rgba(20,26,18,0.82)';
    roundRect(ctx, 18, 70, cw, 32, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,106,0.75)';
    ctx.lineWidth = 1.6;
    roundRect(ctx, 18, 70, cw, 32, 16);
    ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText(chipText, 34, 92);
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
    roundRect(ctx, x, 14, w, 42, 21);
    ctx.fill();
    ctx.strokeStyle = 'rgba(253,246,227,0.35)';
    ctx.lineWidth = 1.6;
    roundRect(ctx, x, 14, w, 42, 21);
    ctx.stroke();
  };
  chip(640, 220);
  fishIcon(ctx, 668, 35, 1.15);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(s.creelCount ? `${s.dayCatches} fish · creel ${s.creelCount}` : `${s.dayCatches} fish`, 692, 44);
  chip(874, 158);
  coinIcon(ctx, 904, 35, 12);
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(`${s.coins}`, 926, 44);

  ctx.textAlign = 'right';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillStyle = '#fdf6e3';
  ctx.fillText(`${s.spotName}`, 1258, 34);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = 'rgba(253,246,227,0.85)';
  ctx.fillText(`bait: ${s.baitName}${s.lureLine ? ` + ${s.lureLine}` : ''}${s.muted ? ' · muted' : ''}`, 1258, 58);
  // Festival Week pill: which of the seven days, today's rule, Final countdown.
  if (s.weekLine) {
    ctx.font = 'bold 15.5px Georgia, serif';
    const ww = ctx.measureText(s.weekLine).width + 30;
    ctx.fillStyle = 'rgba(58,38,84,0.88)';
    roundRect(ctx, 1262 - ww, 68, ww, 32, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,170,255,0.8)';
    ctx.lineWidth = 1.6;
    roundRect(ctx, 1262 - ww, 68, ww, 32, 16);
    ctx.stroke();
    ctx.fillStyle = '#f3e2ff';
    ctx.fillText(s.weekLine, 1247, 90);
  }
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
    { action: 'log', text: 'L Log' },
    { action: 'shop', text: 'S Shop' },
    { action: 'help', text: 'H Help' },
  ];
  const regions = [];
  ctx.save();
  ctx.font = 'bold 17px Georgia, serif';
  let x = 12;
  const y = 676;
  for (const item of labels) {
    const w = ctx.measureText(item.text).width + 26;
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
  let titleSize = 30;
  ctx.font = `bold ${titleSize}px Georgia, serif`;
  while (ctx.measureText(text).width > 640 && titleSize > 22) {
    titleSize -= 2;
    ctx.font = `bold ${titleSize}px Georgia, serif`;
  }
  const textW = ctx.measureText(text).width;
  let subSize = 17.5;
  ctx.font = `${subSize}px Georgia, serif`;
  while (sub && ctx.measureText(sub).width > 680 && subSize > 13) {
    subSize -= 1;
    ctx.font = `${subSize}px Georgia, serif`;
  }
  const subW = sub ? ctx.measureText(sub).width : 0;
  ctx.font = `bold ${titleSize}px Georgia, serif`;
  const w = Math.min(736, Math.max(textW, subW) + 56);
  const y = 112, h = sub ? 64 : 48;
  ctx.fillStyle = 'rgba(12,26,40,0.84)';
  roundRect(ctx, 640 - w / 2, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.2;
  roundRect(ctx, 640 - w / 2, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = colour;
  ctx.fillText(text, 640, y + 32);
  if (sub) {
    ctx.font = `${subSize}px Georgia, serif`;
    ctx.fillStyle = '#fdf6e3';
    ctx.fillText(sub, 640, y + 55);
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

// The fight panel: line tension (keep the needle green, ease off on the
// surge) and the steering lane — the fish marker must be steered clear of
// the snag marker with A/D or the arrow keys before the fish is dragged
// past it. Returns clickable steer-button regions.
export function drawTensionMeter(ctx, s) {
  // Panel spans y-54 .. y+126: the stamina/strain row (baseline y+112,
  // bars ending y+114) keeps 12px of padding above the bottom edge, and
  // the panel bottom (656) clears the control strip at 676.
  const x = 96, y = 530, w = 500, h = 30;
  const regions = [];
  ctx.save();
  ctx.fillStyle = 'rgba(12,26,40,0.88)';
  roundRect(ctx, x - 18, y - 54, w + 36, 180, 16);
  ctx.fill();
  ctx.strokeStyle = s.surging ? '#d94f38' : 'rgba(253,246,227,0.35)';
  ctx.lineWidth = s.surging ? 3.4 : 1.6;
  roundRect(ctx, x - 18, y - 54, w + 36, 180, 16);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(s.surging ? `${s.fishName} SURGES — ease off!` : `LINE TENSION · ${s.fishName}`, x, y - 22);
  ctx.textAlign = 'right';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillStyle = s.holding ? '#ffd76a' : 'rgba(253,246,227,0.85)';
  ctx.fillText(s.surging ? `stamina ${Math.round(s.staminaLeft * 100)}%` : s.holding ? 'REELING' : 'hold SPACE to reel', x + w, y - 22);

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
  ctx.moveTo(nx, y - 8);
  ctx.lineTo(nx - 10, y - 22);
  ctx.lineTo(nx + 10, y - 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(nx - 2.4, y - 4, 4.8, h + 8);

  // Steering lane: fish marker, snag marker, danger band around the snag.
  const laneY = y + h + 34, laneH = 22;
  const laneX = (lane) => x + ((lane + 1) / 2) * w;
  ctx.textAlign = 'left';
  ctx.font = 'bold 17px Georgia, serif';
  const danger = s.snag && Math.abs((s.lane ?? 0) - s.snag.lane) < 0.38;
  ctx.fillStyle = danger ? '#ff9a80' : '#a8d4de';
  const steerLabel = !s.snag
    ? 'STEER ◀ A · D ▶ — lane clear, no snags left ✓'
    : danger
      ? `⚠ SNAG ${s.snag.kind} AHEAD — steer ${s.snag.lane > 0 ? '◀ LEFT (A)' : 'RIGHT (D) ▶'}!`
      : `STEER ◀ A · D ▶ — clear of the ${s.snag.kind} ✓`;
  ctx.fillText(steerLabel, x, laneY - 8);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, x, laneY, w, laneH, 11);
  ctx.fill();
  if (s.snag) {
    ctx.fillStyle = danger ? 'rgba(217,79,56,0.75)' : 'rgba(217,79,56,0.45)';
    const dx0 = laneX(Math.max(-1, s.snag.lane - 0.38));
    const dx1 = laneX(Math.min(1, s.snag.lane + 0.38));
    roundRect(ctx, dx0, laneY, dx1 - dx0, laneH, 11);
    ctx.fill();
    // Snag marker: a rock/log glyph on the lane.
    const sx = laneX(s.snag.lane);
    ctx.fillStyle = '#2c2118';
    ctx.beginPath();
    ctx.moveTo(sx - 13, laneY + laneH - 2);
    ctx.lineTo(sx - 6, laneY + 3);
    ctx.lineTo(sx + 4, laneY + 1);
    ctx.lineTo(sx + 13, laneY + laneH - 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', sx, laneY + 16);
  }
  // Fish marker on the lane.
  const fx = laneX(s.lane ?? 0);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(fx, laneY + laneH / 2, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.moveTo(fx + 6, laneY + laneH / 2);
  ctx.lineTo(fx - 5, laneY + laneH / 2 - 4.5);
  ctx.lineTo(fx - 5, laneY + laneH / 2 + 4.5);
  ctx.closePath(); ctx.fill();
  // Clickable steer buttons at the lane ends.
  for (const [action, bx, glyph] of [['steer-left', x - 2, '◀'], ['steer-right', x + w - 34, '▶']]) {
    ctx.fillStyle = (action === 'steer-left' && s.steer < 0) || (action === 'steer-right' && s.steer > 0)
      ? 'rgba(201,147,30,0.95)' : 'rgba(253,246,227,0.18)';
    roundRect(ctx, bx, laneY - 2, 36, laneH + 4, 9);
    ctx.fill();
    ctx.fillStyle = '#fdf6e3';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(glyph, bx + 18, laneY + 16);
    regions.push({ x: bx, y: laneY - 2, w: 36, h: laneH + 4, action });
  }

  // Fish stamina and line strain beneath.
  const barY = laneY + laneH + 26;
  ctx.textAlign = 'left';
  ctx.font = 'bold 15.5px Georgia, serif';
  ctx.fillStyle = '#a8d4de';
  ctx.fillText('FISH STAMINA', x, barY);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x + 132, barY - 13, 108, 15, 7);
  ctx.fill();
  ctx.fillStyle = '#4aa3c4';
  roundRect(ctx, x + 132, barY - 13, Math.max(6, 108 * s.staminaLeft), 15, 7);
  ctx.fill();
  ctx.fillStyle = '#f0a08a';
  ctx.fillText('LINE STRAIN', x + 258, barY);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x + 360, barY - 13, 140, 15, 7);
  ctx.fill();
  ctx.fillStyle = '#d94f38';
  roundRect(ctx, x + 360, barY - 13, Math.max(0, 140 * s.strain), 15, 7);
  ctx.fill();
  ctx.restore();
  return regions;
}

export function drawCatchCard(ctx, c) {
  const x = 760, y = 150, w = 430, h = 268;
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
  if (c.marketMult) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#46586a';
    ctx.font = 'bold 16.5px Georgia, serif';
    ctx.fillText(`in creel · market ×${c.marketMult.toFixed(2)} ${c.marketArrow ?? ''} · sell in shop (S)`, x + w - 26, y + h - 38);
  }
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
  const x = 604, y = 34, w = 652, h = 652;
  const found = Object.keys(s.almanac).length;
  panelBoard(ctx, x, y, w, h, `Fishing Log — ${found} of ${SPECIES.length} species`,
    `Day ${s.day}: ${s.dayCatches} fish · ${s.dayKg.toFixed(1)} kg · sold ${s.dayCoins}c · best today ${s.bestLabel}`);
  ctx.save();
  const regions = [];
  const tabs = ['ALL', 'COMMON', 'UNCOMMON', 'RARE', 'LEGENDARY'];
  const tabCounts = tabs.map((tab) => {
    const pool = tab === 'ALL' ? SPECIES : SPECIES.filter((sp) => rarityOf(sp) === tab);
    return `${tab} ${pool.filter((sp) => s.almanac[sp.id]).length}/${pool.length}`;
  });
  let tabX = x + 20;
  tabs.forEach((tab, i) => {
    ctx.font = 'bold 13.5px Georgia, serif';
    const tw = ctx.measureText(tabCounts[i]).width + 18;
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
  const cols = 2, cellW = (w - 40) / cols, cellH = 57;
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
    // Horizontal card: fish left, name and stats right, big enough to
    // read in a thumbnail. Scale by body depth so disc fish fit too.
    const iconLength = Math.min(104, 36 / (species.depth * 0.72));
    drawFish(ctx, species, cx + 58, cy + 20, iconLength, 0, false,
      rec ? { wiggle: 1.2, glow: 0.7, sparkle: species.legendary ? '#ffe98a' : null } : { silhouette: true });
    ctx.textAlign = 'left';
    ctx.fillStyle = rec ? INK : '#7d8a96';
    let nameSize = 21;
    ctx.font = `bold ${nameSize}px Georgia, serif`;
    while (ctx.measureText(species.name).width > cellW - 132 && nameSize > 15) {
      nameSize -= 1;
      ctx.font = `bold ${nameSize}px Georgia, serif`;
    }
    ctx.fillText(species.name, cx + 124, cy + 26);
    ctx.fillStyle = species.legendary ? '#5d5da8' : rare === 'RARE' ? '#b3543a' : '#7a6a4c';
    const stats = rec
      ? `${rare}${rec.crown ? ' ♛' : ''} ×${rec.count} · lifetime best ${rec.bestKg.toFixed(2)} kg · ${rec.totalCoins}c`
      : `${rare} · not caught yet`;
    let statsSize = 15;
    ctx.font = `bold ${statsSize}px Georgia, serif`;
    while (ctx.measureText(stats).width > cellW - 24 && statsSize > 11.5) {
      statsSize -= 0.5;
      ctx.font = `bold ${statsSize}px Georgia, serif`;
    }
    ctx.fillText(stats, cx + 14, cy + 48);
  });
  // Festival Week strip: seven days, today lit, Grand Final ringed.
  if (s.week?.length) {
    const wy = y + 130 + 6 * cellH + 4;
    const cellWeekW = (w - 40) / 7;
    s.week.forEach((f, i) => {
      const wx = x + 20 + i * cellWeekW;
      const today = f.day === s.festivalToday;
      const past = f.day < s.festivalToday;
      ctx.fillStyle = today ? '#c9931e' : f.day === 7 ? 'rgba(93,58,125,0.28)' : 'rgba(34,48,60,0.08)';
      roundRect(ctx, wx + 2, wy, cellWeekW - 4, 42, 9);
      ctx.fill();
      if (f.day === 7) {
        ctx.strokeStyle = '#5d3a7d'; ctx.lineWidth = 2;
        roundRect(ctx, wx + 2, wy, cellWeekW - 4, 42, 9); ctx.stroke();
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = today ? '#ffffff' : past ? '#7d8a96' : INK;
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(`${past ? '✓' : f.icon} Day ${f.day}`, wx + cellWeekW / 2, wy + 18);
      ctx.font = 'bold 11.5px Georgia, serif';
      ctx.fillText(f.name, wx + cellWeekW / 2, wy + 35);
    });
    ctx.textAlign = 'left';
  }
  if (s.contracts?.length) {
    const cy = y + 130 + 6 * cellH + 52;
    ctx.fillStyle = 'rgba(12,26,40,0.90)';
    roundRect(ctx, x + 20, cy, w - 40, 126, 11);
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
      ctx.font = 'bold 17px Georgia, serif';
      const top = s.cupRows.slice(0, 4).map((r) => `${r.rank}. ${r.name} ${r.points}${r.you ? ' (you)' : ''}`).join('  ');
      const rest = s.cupRows.slice(4).map((r) => `${r.rank}. ${r.name} ${r.points}${r.you ? ' (you)' : ''}`).join('  ');
      ctx.fillText(`★ CUP of 8  ${top}`, x + 36, cy + 70);
      ctx.font = '15.5px Georgia, serif';
      ctx.fillStyle = 'rgba(255,215,106,0.85)';
      ctx.fillText(`      ${rest}${s.recordsLine ? `  ·  ${s.recordsLine}` : ''}`, x + 36, cy + 92);
    }
    if (s.marketLine) {
      ctx.fillStyle = '#aef2e2';
      ctx.font = 'bold 16px Georgia, serif';
      let marketSize = 16;
      while (ctx.measureText(s.marketLine).width > w - 72 && marketSize > 12.5) {
        marketSize -= 0.5;
        ctx.font = `bold ${marketSize}px Georgia, serif`;
      }
      ctx.fillText(s.marketLine, x + 36, cy + 114);
    }
  }
  ctx.restore();
  return regions;
}

// The tackle shop as a slim side panel: gear and baits that change what
// bites, the festival market board (prices move hourly — sell the creel
// into a rise or hold), and the day's takings across the foot. The lake,
// angler and rival boats stay in frame on the left half.
export function drawShopPanel(ctx, s) {
  const x = 592, y = 34, w = 664, h = 652;
  panelBoard(ctx, x, y, w, h, 'Tackle Shop & Market',
    'Sell the creel, buy a better cast. S or Esc to close.');
  ctx.save();
  coinIcon(ctx, x + w - 150, y + 40, 13);
  ctx.fillStyle = '#8a5f08';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${s.coins}`, x + w - 128, y + 51);

  const regions = [];
  // Gear column (left).
  const rowH = 62;
  GEAR.forEach((gear, i) => {
    const ry = y + 92 + i * rowH;
    const lvl = s.gearLevels[gear.id];
    const maxed = lvl >= 3;
    ctx.fillStyle = 'rgba(34,48,60,0.06)';
    roundRect(ctx, x + 18, ry, 308, rowH - 10, 10);
    ctx.fill();
    drawGearIcon(ctx, gear.icon, x + 48, ry + 27, lvl);
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(maxed ? gear.levels[3] : `→ ${gear.levels[lvl + 1]}`, x + 82, ry + 25);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#5d6b78';
    ctx.fillText(maxed ? 'finest there is' : gear.effect(lvl + 1), x + 82, ry + 47);
    for (let pp = 0; pp < 3; pp++) {
      ctx.fillStyle = pp < lvl ? GOLD : 'rgba(34,48,60,0.2)';
      ctx.beginPath(); ctx.arc(x + 252 + pp * 20, ry + 20, 6.5, 0, Math.PI * 2); ctx.fill();
    }
    if (!maxed) {
      const price = gear.prices[lvl + 1];
      const afford = s.coins >= price;
      ctx.fillStyle = afford ? '#58a05c' : 'rgba(34,48,60,0.35)';
      roundRect(ctx, x + 252, ry + 26, 62, 28, 9);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${price}c`, x + 283, ry + 47);
      regions.push({ x: x + 252, y: ry + 26, w: 62, h: 28, action: 'buy-gear', id: gear.id });
    } else {
      ctx.fillStyle = GOLD;
      ctx.font = 'bold 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('MAX', x + 283, ry + 47);
    }
  });

  // Baits column (right): name big, price/use at the edge.
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('Baits — 8 to tempt them', x + 344, y + 110);
  BAITS.forEach((bait, i) => {
    const ry = y + 116 + i * 41;
    const owned = s.baitOwned.includes(bait.id);
    const active = s.baitId === bait.id;
    ctx.fillStyle = active ? 'rgba(201,147,30,0.2)' : 'rgba(34,48,60,0.06)';
    roundRect(ctx, x + 342, ry, 304, 37, 10);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 2.6;
      roundRect(ctx, x + 342, ry, 304, 37, 10);
      ctx.stroke();
    }
    drawBaitIcon(ctx, bait.id, x + 368, ry + 19);
    ctx.fillStyle = INK;
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(bait.name, x + 398, ry + 25);
    ctx.textAlign = 'center';
    if (!owned) {
      const afford = s.coins >= bait.price;
      ctx.fillStyle = afford ? '#58a05c' : 'rgba(34,48,60,0.35)';
      roundRect(ctx, x + 572, ry + 4, 62, 30, 9);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText(`${bait.price}c`, x + 603, ry + 26);
      regions.push({ x: x + 572, y: ry + 4, w: 62, h: 30, action: 'buy-bait', id: bait.id });
    } else {
      ctx.fillStyle = active ? GOLD : '#58a05c';
      ctx.font = 'bold 17px Georgia, serif';
      ctx.fillText(active ? 'IN USE' : 'USE', x + 603, ry + 26);
      if (!active) regions.push({ x: x + 572, y: ry + 4, w: 62, h: 30, action: 'use-bait', id: bait.id });
    }
    ctx.textAlign = 'left';
  });

  // Festival market board under the gear: hourly prices, sell or hold.
  const my = y + 348;
  ctx.fillStyle = 'rgba(12,26,40,0.92)';
  roundRect(ctx, x + 18, my, 308, 124, 11);
  ctx.fill();
  ctx.fillStyle = '#aef2e2';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('▲▼ FESTIVAL MARKET — hourly', x + 32, my + 28);
  (s.marketRows ?? []).forEach((row, i) => {
    const ry = my + 52 + i * 23;
    ctx.font = '16.5px Georgia, serif';
    ctx.fillStyle = '#fdf6e3';
    ctx.fillText(row.name, x + 32, ry);
    ctx.textAlign = 'right';
    ctx.font = 'bold 16.5px Georgia, serif';
    ctx.fillStyle = row.pct > 2 ? '#8fe388' : row.pct < -2 ? '#ff9a80' : '#fdf6e3';
    ctx.fillText(`×${row.mult.toFixed(2)} ${row.arrow}${Math.abs(row.pct)}%`, x + 312, ry);
    ctx.textAlign = 'left';
  });

  // Creel box under the baits: the sell/hold decision, priced live.
  const cy = y + 450;
  ctx.fillStyle = 'rgba(201,147,30,0.16)';
  roundRect(ctx, x + 342, cy, 304, 56, 11);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = 'bold 18.5px Georgia, serif';
  ctx.fillText(s.creelCount
    ? `Creel ${s.creelCount} fish · sell ${s.creelValue}c`
    : 'Creel empty — go catch something', x + 356, cy + 24);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#5d6b78';
  ctx.fillText(s.creelCount ? 'or hold: prices turn every hour' : 'prices turn every hour', x + 356, cy + 45);
  if (s.creelCount) {
    ctx.fillStyle = '#58a05c';
    roundRect(ctx, x + 566, cy + 10, 68, 38, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SELL', x + 600, cy + 35);
    ctx.textAlign = 'left';
    regions.push({ x: x + 566, y: cy + 10, w: 68, h: 38, action: 'sell-creel' });
  }

  // Cup + contracts due, one line each under the market board.
  ctx.fillStyle = '#8a5f08';
  ctx.font = 'bold 17.5px Georgia, serif';
  ctx.fillText(s.cupLine ?? '', x + 20, y + 492);
  ctx.fillStyle = '#46586a';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(s.ledgerLine ?? '', x + 20, y + 510);

  // Lure crafting bench: materials from landed fish become a rigged lure
  // with five charges. The week line rides on its header.
  if (s.recipes?.length) {
    const by = y + 518;
    ctx.fillStyle = 'rgba(58,38,84,0.92)';
    roundRect(ctx, x + 18, by, w - 36, 90, 11);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f3e2ff';
    ctx.font = 'bold 17.5px Georgia, serif';
    const mat = s.materials ?? { scale: 0, fin: 0, glow: 0 };
    ctx.fillText(`⚒ LURE CRAFTING — scale ×${mat.scale} · fin ×${mat.fin} · glow ×${mat.glow}`, x + 32, by + 24);
    ctx.textAlign = 'right';
    ctx.font = 'bold 13.5px Georgia, serif';
    ctx.fillStyle = '#e8aaff';
    ctx.fillText(s.weekLine ?? '', x + w - 32, by + 24);
    ctx.textAlign = 'left';
    const cardW = (w - 36 - 24) / 3;
    s.recipes.forEach((recipe, i) => {
      const cx = x + 30 + i * (cardW + 6);
      const rigged = s.lure?.id === recipe.id;
      const afford = Object.entries(recipe.cost).every(([k, n]) => (mat[k] ?? 0) >= n);
      ctx.fillStyle = rigged ? 'rgba(201,147,30,0.34)' : 'rgba(253,246,226,0.10)';
      roundRect(ctx, cx, by + 30, cardW, 54, 9);
      ctx.fill();
      if (rigged) {
        ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2.2;
        roundRect(ctx, cx, by + 30, cardW, 54, 9); ctx.stroke();
      }
      ctx.fillStyle = '#fdf6e3';
      ctx.font = 'bold 15.5px Georgia, serif';
      ctx.fillText(recipe.shortName ?? recipe.name, cx + 10, by + 48);
      ctx.font = '13px Georgia, serif';
      ctx.fillStyle = 'rgba(253,246,226,0.88)';
      const cost = Object.entries(recipe.cost).filter(([, n]) => n > 0)
        .map(([k, n]) => `${n} ${k}`).join(' + ');
      ctx.font = 'bold 12.5px Georgia, serif';
      ctx.fillStyle = '#ffd76a';
      ctx.fillText(cost, cx + 10, by + 64);
      ctx.font = '12.5px Georgia, serif';
      ctx.fillStyle = 'rgba(253,246,226,0.88)';
      ctx.fillText(recipe.short ?? recipe.effect, cx + 10, by + 79);
      ctx.textAlign = 'right';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillStyle = rigged ? '#ffd76a' : afford ? '#8fe388' : 'rgba(253,246,226,0.45)';
      ctx.fillText(rigged ? `RIGGED ×${s.lure.charges}` : afford ? 'CRAFT ▸' : 'need mats', cx + cardW - 10, by + 48);
      ctx.textAlign = 'left';
      if (!rigged && afford) {
        regions.push({ x: cx, y: by + 30, w: cardW, h: 54, action: 'craft-lure', id: recipe.id });
      }
    });
  }

  // The day's worth, across the foot of the shop.
  const fy = y + h - 24;
  ctx.fillStyle = INK;
  ctx.font = 'bold 19.5px Georgia, serif';
  ctx.fillText(`Today: ${s.dayCatches} fish · ${s.dayKg.toFixed(1)} kg · sold ${s.dayCoins}c · best today ${s.bestLabel}`,
    x + 20, fy);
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
  const x = 300, y = 72, w = 680, h = 576;
  panelBoard(ctx, x, y, w, h, 'How to fish', 'One day on the lake, dawn to lantern-light.');
  ctx.save();
  const lines = [
    ['Hold SPACE / mouse', 'charge the cast — release to throw'],
    ['Gold band', 'the spot’s sweet depth; land there for better fish'],
    ['Bobber dives + !', 'press at once: PERFECT beats merely good'],
    ['Hold to reel', 'keep tension in the green band'],
    ['Fish surges', 'it tilts and the line reddens — ease off or strain snaps it'],
    ['◀ A / D ▶ steer', 'steer the fish clear of rocks and logs — snags spike strain'],
    ['Creel + market', 'landed fish wait in the creel; prices turn hourly — sell or hold (S)'],
    ['1–8', 'eight waters: reeds to the obsidian shelf'],
    ['B', '8 baits: worm to pearl minnow'],
    ['D / sonar', 'pick SURFACE, MIDWATER or DEEP stratum; fish live in layers'],
    ['L / S / H / M', 'log & almanac, tackle shop, help, mute'],
    ['Weather + contracts', 'mist/rain/wind turn the bite; 3 of 24 contracts pay at day end'],
    ['Quality + combo', 'CROWN fish pay double; PERFECT streaks stack +10%'],
    ['Festival Cup', 'every catch scores vs 7 rivals in boats; 1st pays 300c'],
    ['Legendary boss', '5 bosses: spot + weather + bait + hour lined up, it commits'],
    ['Festival Week', '7-day arc: daily rule changes, day 7 Grand Final cup ×2'],
    ['Lure crafting', 'fish yield scale/fin/glow; craft 3 lures, 5 casts each (S)'],
  ];
  lines.forEach(([key, what], i) => {
    const ly = y + 108 + i * 33;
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
  ctx.fillText('48 species · 8 waters · 8 baits · 24 contracts · 7 rivals · 7-day Festival Week · lure crafting', 640, 272);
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
  ctx.fillText('Reel in the green · steer clear of snags · sell the creel into the market', 640, 364);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = '#ffd76a';
  const pulse = 0.75 + Math.sin(s.t * 3.2) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillText(s.savedDay > 1 || s.coins !== 60 ? `Press SPACE to continue — Day ${s.day}, ${s.coins} coins saved` : 'Press SPACE or click to begin', 640, 452);
  ctx.globalAlpha = 1;
  ctx.restore();
}
