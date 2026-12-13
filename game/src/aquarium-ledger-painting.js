// The living aquarium (your catch, swimming, plus visitor orders) and the
// end-of-day ledger with boat & tank upgrades. The tank visibly grows as
// the day's catch lands in it; orders turn fish into coins.

import { W, H, roundRect, pill, text, wrapText, mulberry32 } from './canvas-helpers.js';
import { speciesById, QUALITIES, QUALITY_COLORS, UPGRADES, tankCapacity } from './reef-data.js';
import { paintReefFish } from './fish-painting.js';

function tankInterior(ctx, x, y, w, h, t) {
  const water = ctx.createLinearGradient(0, y, 0, y + h);
  water.addColorStop(0, '#7fe7dc');
  water.addColorStop(0.5, '#22b8cf');
  water.addColorStop(1, '#0b7ea6');
  ctx.fillStyle = water;
  ctx.fillRect(x, y, w, h);
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 5; i++) {
    const rx = x + 60 + i * (w / 5);
    ctx.beginPath();
    ctx.moveTo(rx, y); ctx.lineTo(rx + 46, y);
    ctx.lineTo(rx + 130, y + h); ctx.lineTo(rx + 40, y + h);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // Sand, rocks, coral, plants.
  ctx.fillStyle = '#f2ddab';
  ctx.beginPath();
  ctx.moveTo(x, y + h - 46);
  for (let px = x; px <= x + w; px += 70) ctx.quadraticCurveTo(px + 35, y + h - 60, px + 70, y + h - 46);
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
  ctx.closePath(); ctx.fill();
  const rng = mulberry32(31);
  const colours = ['#ff7a59', '#ff5d8f', '#ffb703', '#c084fc'];
  for (let c = 0; c < 7; c++) {
    const cx = x + 60 + c * ((w - 120) / 6) + rng() * 30;
    const cy = y + h - 52;
    ctx.fillStyle = '#7d8b8f';
    ctx.beginPath(); ctx.ellipse(cx, cy + 8, 52, 18, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = colours[c % colours.length];
    ctx.lineCap = 'round';
    for (let b = 0; b < 6; b++) {
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(cx - 34 + b * 13, cy + 4);
      ctx.quadraticCurveTo(cx - 30 + b * 13, cy - 30, cx - 38 + b * 15 + rng() * 10, cy - 48 - rng() * 30);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = '#15936b';
  ctx.lineWidth = 6;
  for (let i = 0; i < 8; i++) {
    const px = x + 40 + i * ((w - 80) / 7);
    const sway = Math.sin(t * 1.5 + i * 1.3) * 10;
    ctx.beginPath();
    ctx.moveTo(px, y + h - 44);
    ctx.bezierCurveTo(px + sway, y + h - 110, px - sway, y + h - 150, px + sway * 1.5, y + h - 196);
    ctx.stroke();
  }
  // Bubbles from the filter corner.
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 18; i++) {
    const bx = x + w - 44 + Math.sin(t * 2 + i * 2.4) * 12;
    const by = y + h - 60 - ((i * 47 + t * 42) % (h - 130));
    ctx.beginPath(); ctx.arc(bx, by, 2.5 + (i % 4), 0, Math.PI * 2); ctx.stroke();
  }
}

// Deterministic swimming spots so the tank looks composed, not random soup.
const TANK_SPOTS = [
  [0.16, 0.3, 1], [0.34, 0.2, -1], [0.52, 0.34, 1], [0.7, 0.22, -1], [0.86, 0.36, 1],
  [0.24, 0.52, -1], [0.44, 0.58, 1], [0.62, 0.5, -1], [0.8, 0.6, 1], [0.12, 0.66, 1],
  [0.36, 0.76, -1], [0.56, 0.72, 1], [0.74, 0.8, -1], [0.9, 0.72, 1], [0.28, 0.38, 1],
  [0.66, 0.38, 1], [0.48, 0.44, -1], [0.2, 0.84, -1], [0.6, 0.88, 1], [0.84, 0.88, -1],
  [0.4, 0.3, 1], [0.76, 0.46, -1], [0.14, 0.46, -1], [0.92, 0.52, -1],
];

export function orderReady(state, order) {
  if (order.status !== 'open') return false;
  const have = state.tank.filter((f) => f.speciesId === order.speciesId && f.quality >= order.minQuality).length;
  return have >= order.count;
}

export function paintAquarium(ctx, state, t, buttons) {
  ctx.fillStyle = '#eaf6f3';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#d7ece7';
  ctx.fillRect(0, 636, W, 84);
  text(ctx, 'THE LIVING AQUARIUM', 36, 46, 38, '#083344', 'left', 800);
  text(ctx, `Day ${state.day} · every fish you land swims here until a visitor order claims it`,
    38, 82, 19.5, '#5b7a86', 'left', 700);
  const cap = tankCapacity(state.gear);
  pill(ctx, 880, 24, 172, 42, '#083344');
  text(ctx, `Tank ${state.tank.length} / ${cap}`, 966, 46, 21, '#ffffff', 'center', 800);
  pill(ctx, 1066, 24, 178, 42, '#f59e0b');
  text(ctx, `${state.coins} coins`, 1155, 46, 21, '#ffffff', 'center', 800);

  // The tank itself.
  const tx = 36; const ty = 108; const tw = 806; const th = 512;
  ctx.save();
  roundRect(ctx, tx, ty, tw, th, 26);
  ctx.clip();
  tankInterior(ctx, tx, ty, tw, th, t);
  state.tank.slice(0, TANK_SPOTS.length).forEach((fish, i) => {
    const [fx, fy, dir] = TANK_SPOTS[i];
    const sp = speciesById[fish.speciesId];
    const swim = Math.sin(t * 0.5 + i * 1.9) * 22 * dir;
    const len = 58 + Math.min(64, fish.kg * 26) + (sp.shape === 'seahorse' ? 16 : 0);
    paintReefFish(ctx, sp, tx + fx * tw + swim, ty + fy * th + Math.sin(t * 1.4 + i) * 6, len, dir, t + i * 0.7);
  });
  // Glass sheen.
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  ctx.beginPath();
  ctx.moveTo(tx + 90, ty); ctx.lineTo(tx + 250, ty); ctx.lineTo(tx + 90, ty + th); ctx.lineTo(tx - 30, ty + th);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  roundRect(ctx, tx, ty, tw, th, 26);
  ctx.strokeStyle = '#0b5e73';
  ctx.lineWidth = 7;
  ctx.stroke();
  // Species discovered ribbon on the tank.
  const discovered = Object.keys(state.almanac).filter((id) => state.almanac[id].count > 0).length;
  pill(ctx, tx + 18, ty + th - 52, 330, 38, 'rgba(8,51,68,0.88)');
  text(ctx, `${discovered} of 21 species discovered`, tx + 183, ty + th - 32, 18.5, '#ffffff', 'center', 700);

  // Visitor orders.
  const ox = 866; const oy = 108; const ow = 378;
  text(ctx, "TODAY'S VISITOR ORDERS", ox + 4, oy + 18, 21, '#083344', 'left', 800);
  state.orders.forEach((order, i) => {
    const sp = speciesById[order.speciesId];
    const y = oy + 44 + i * 118;
    const ready = orderReady(state, order);
    const done = order.status === 'done';
    roundRect(ctx, ox, y, ow, 104, 16);
    ctx.fillStyle = done ? '#dcfce7' : ready ? '#fff7e0' : '#ffffff';
    ctx.fill();
    ctx.strokeStyle = done ? '#22c55e' : ready ? '#f59e0b' : 'rgba(8,80,100,0.25)';
    ctx.lineWidth = ready || done ? 3.4 : 2;
    ctx.stroke();
    paintReefFish(ctx, sp, ox + 58, y + 50, sp.shape === 'seahorse' ? 58 : 84, 1, t + i);
    text(ctx, `${order.count} × ${sp.name}`, ox + 116, y + 32, 20, '#083344', 'left', 800);
    text(ctx, `${QUALITIES[order.minQuality]} quality or better`, ox + 116, y + 58, 16.5, '#5b7a86', 'left', 700);
    if (done) {
      pill(ctx, ox + 116, y + 74, 150, 30, '#22c55e');
      text(ctx, `Paid +${order.reward}`, ox + 191, y + 90, 17, '#ffffff', 'center', 800);
    } else if (ready) {
      roundRect(ctx, ox + 116, y + 72, 196, 32, 10);
      ctx.fillStyle = '#e4572e';
      ctx.fill();
      text(ctx, `Deliver · +${order.reward} coins`, ox + 214, y + 89, 17.5, '#ffffff', 'center', 800);
      buttons.push({ x: ox + 116, y: y + 72, w: 196, h: 32, action: 'deliver', index: i });
    } else {
      const have = state.tank.filter((f) => f.speciesId === order.speciesId && f.quality >= order.minQuality).length;
      pill(ctx, ox + 116, y + 74, 196, 30, '#e2e8f0');
      text(ctx, `In tank: ${have} of ${order.count} · ${order.reward}c`, ox + 214, y + 90, 16.5, '#475569', 'center', 800);
    }
  });
  pill(ctx, 300, 664, 680, 40, 'rgba(8,51,68,0.88)');
  text(ctx, 'Click Deliver on a ready order · C chart · F fishing · L ledger',
    640, 685, 18.5, '#ffffff', 'center', 700);
}

export function paintLedger(ctx, state, t, buttons) {
  // Warm boathouse wall behind the day's book.
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#fdf3d8');
  wall.addColorStop(1, '#f3dfae');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(180,140,70,0.3)';
  ctx.lineWidth = 2;
  for (let y = 70; y < H; y += 86) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  text(ctx, `DAY ${state.day} LEDGER`, 36, 48, 40, '#083344', 'left', 800);
  text(ctx, 'What the reef paid today — and what tomorrow\'s boat needs', 38, 86, 20, '#7a6238', 'left', 700);
  pill(ctx, 1052, 26, 192, 44, '#f59e0b');
  text(ctx, `${state.coins} coins`, 1148, 49, 22, '#ffffff', 'center', 800);

  // Left page: the day in numbers, one closed story.
  const lx = 36; const ly = 118; const lw = 560; const lh = 502;
  roundRect(ctx, lx, ly, lw, lh, 18);
  ctx.fillStyle = '#fffdf4';
  ctx.fill();
  ctx.strokeStyle = 'rgba(146,104,40,0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220,120,120,0.5)';
  ctx.beginPath(); ctx.moveTo(lx + 44, ly + 14); ctx.lineTo(lx + 44, ly + lh - 14); ctx.stroke();
  const rows = [
    ['Fish landed today', `${state.caughtToday}`],
    ['In the living tank', `${state.tank.length} / ${tankCapacity(state.gear)}`],
    ['Visitor orders paid', `${state.orders.filter((o) => o.status === 'done').length} of ${state.orders.length} · +${state.orderIncome}c`],
    ['Coins at sunrise', `${state.dayStartCoins}c`],
    ['Upgrades bought', state.spentToday ? `−${state.spentToday}c` : '—'],
    ['Coins now', `${state.coins}c`],
  ];
  rows.forEach(([label, value], i) => {
    const y = ly + 52 + i * 46;
    text(ctx, label, lx + 66, y, 21, '#33565f', 'left', 700);
    text(ctx, value, lx + lw - 30, y, 22, '#083344', 'right', 800);
    ctx.strokeStyle = 'rgba(160,180,190,0.4)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(lx + 60, y + 22); ctx.lineTo(lx + lw - 26, y + 22); ctx.stroke();
  });
  if (state.bestToday) {
    const sp = speciesById[state.bestToday.speciesId];
    text(ctx, 'Best catch of the day', lx + 66, ly + 348, 19, '#5b7a86', 'left', 800);
    paintReefFish(ctx, sp, lx + 140, ly + 408, 150, 1, t);
    text(ctx, sp.name, lx + 238, ly + 388, 24, '#083344', 'left', 800);
    text(ctx, `${state.bestToday.kg.toFixed(2)} kg · ${QUALITIES[state.bestToday.quality]} quality`,
      lx + 238, ly + 420, 19, QUALITY_COLORS[state.bestToday.quality], 'left', 800);
    const discovered = Object.keys(state.almanac).filter((id) => state.almanac[id].count > 0).length;
    text(ctx, `Species discovered: ${discovered} of 21`, lx + 66, ly + 472, 19, '#33565f', 'left', 700);
  }

  // Right: upgrades.
  const ux = 632; const uy = 118; const uw = 612;
  text(ctx, 'BOAT & TANK UPGRADES', ux + 4, uy + 20, 23, '#083344', 'left', 800);
  UPGRADES.forEach((up, i) => {
    const y = uy + 44 + i * 82;
    const lvl = state.gear[up.id];
    const maxed = lvl >= 3;
    const price = maxed ? null : up.prices[lvl];
    roundRect(ctx, ux, y, uw, 70, 14);
    ctx.fillStyle = 'rgba(255,253,244,0.96)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(146,104,40,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, up.name, ux + 22, y + 24, 21, '#083344', 'left', 800);
    text(ctx, up.note, ux + 22, y + 50, 16.5, '#5b7a86', 'left', 600);
    for (let p = 0; p < 3; p++) {
      ctx.beginPath();
      ctx.arc(ux + 392 + p * 30, y + 35, 10, 0, Math.PI * 2);
      ctx.fillStyle = p < lvl ? '#0e7490' : '#e2e8f0';
      ctx.fill();
      ctx.strokeStyle = 'rgba(8,80,100,0.4)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    roundRect(ctx, ux + uw - 132, y + 14, 112, 42, 12);
    ctx.fillStyle = maxed ? '#94a3b8' : state.coins >= price ? '#e4572e' : '#cbd5e1';
    ctx.fill();
    text(ctx, maxed ? 'MAX' : `${price}c`, ux + uw - 76, y + 36, 20, '#ffffff', 'center', 800);
    if (!maxed && state.coins >= price) {
      buttons.push({ x: ux + uw - 132, y: y + 14, w: 112, h: 42, action: 'buy', id: up.id });
    }
  });
  // Next day button.
  roundRect(ctx, ux, uy + 462, uw, 54, 16);
  ctx.fillStyle = '#0e7490';
  ctx.fill();
  text(ctx, `Sleep · start Day ${state.day + 1} with fresh orders and full fuel`,
    ux + uw / 2, uy + 490, 21, '#ffffff', 'center', 800);
  buttons.push({ x: ux, y: uy + 462, w: uw, h: 54, action: 'next-day' });
  pill(ctx, 330, 664, 620, 40, 'rgba(8,51,68,0.88)');
  text(ctx, 'Click an upgrade to buy · F fishing · C chart · A aquarium',
    640, 685, 18.5, '#ffffff', 'center', 700);
  wrapText(ctx, '', 0, 0, 10, 10, 10, '#000');
}
