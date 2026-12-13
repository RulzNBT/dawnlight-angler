// Bright midday lagoon: sky, sand islets with palms, turquoise water you can
// see through, coral heads below, and the little glass-bottom boat.
// Noon sun, coral and sand throughout.

import { W, H, mulberry32, clamp } from './canvas-helpers.js';
import { paintReefFish } from './fish-painting.js';
import { speciesById } from './reef-data.js';

export const SURFACE_Y = 402;

function cloud(ctx, x, y, s, alpha = 0.95) {
  ctx.save();
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  [[0, 0, 46], [42, 6, 34], [-44, 8, 32], [8, -16, 36]].forEach(([dx, dy, r]) => {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y + dy * s, r * s, r * 0.52 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function palm(ctx, x, y, s, lean, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineCap = 'round';
  ctx.lineWidth = 9 * s;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(lean * 26 * s, -52 * s, lean * 52 * s, -96 * s);
  ctx.stroke();
  const tx = lean * 52 * s; const ty = -96 * s;
  ctx.strokeStyle = '#1d9e6b';
  ctx.lineWidth = 6 * s;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * (0.08 + i * 0.14) + (rng() - 0.5) * 0.15;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(
      tx + Math.cos(a) * 52 * s, ty + Math.sin(a) * 40 * s - 14 * s,
      tx + Math.cos(a) * 84 * s, ty + Math.sin(a) * 52 * s + 22 * s,
    );
    ctx.stroke();
  }
  ctx.fillStyle = '#6b4423';
  [[-7, 4], [6, 6]].forEach(([dx, dy]) => {
    ctx.beginPath(); ctx.arc(tx + dx * s, ty + dy * s, 6 * s, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

function islet(ctx, x, y, w, palms, seed) {
  const rng = mulberry32(seed);
  ctx.save();
  ctx.fillStyle = '#f6dfae';
  ctx.beginPath();
  ctx.ellipse(x, y, w, w * 0.16, 0, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(x + w * 0.6, y + 14, x, y + 16);
  ctx.quadraticCurveTo(x - w * 0.6, y + 14, x - w, y);
  ctx.fill();
  ctx.fillStyle = '#eed49a';
  ctx.beginPath();
  ctx.ellipse(x, y + 8, w * 0.92, w * 0.1, 0, 0, Math.PI);
  ctx.fill();
  for (let i = 0; i < palms; i++) {
    palm(ctx, x - w * 0.55 + (i * w * 1.1) / Math.max(1, palms - 1 || 1), y - 6, 0.72 + rng() * 0.3, i % 2 ? 1 : -1, rng);
  }
  ctx.restore();
}

export function paintSkyAndIslets(ctx, t, weatherId) {
  const sky = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  sky.addColorStop(0, '#38b6e8');
  sky.addColorStop(0.55, '#8fe3f5');
  sky.addColorStop(1, '#d9f7ee');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, SURFACE_Y + 2);
  // Noon sun with a soft halo, top right.
  const sun = ctx.createRadialGradient(1135, 92, 8, 1135, 92, 150);
  sun.addColorStop(0, 'rgba(255,246,190,0.95)');
  sun.addColorStop(0.35, 'rgba(255,236,150,0.55)');
  sun.addColorStop(1, 'rgba(255,236,150,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(960, 0, 320, 280);
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(1135, 92, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe66d';
  ctx.beginPath(); ctx.arc(1135, 92, 33, 0, Math.PI * 2); ctx.fill();

  cloud(ctx, 210 + Math.sin(t * 0.05) * 8, 92, 1.05);
  cloud(ctx, 560 + Math.sin(t * 0.04 + 2) * 10, 66, 0.8, 0.9);
  cloud(ctx, 880, 138, 0.65, 0.85);
  if (weatherId === 'showers') {
    cloud(ctx, 420, 110, 1.25, 0.92);
    ctx.strokeStyle = 'rgba(210,240,255,0.75)';
    ctx.lineWidth = 2.4;
    const rng = mulberry32(77);
    for (let i = 0; i < 70; i++) {
      const x = rng() * W;
      const y = ((rng() * H + t * 620) % H);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 26); ctx.stroke();
    }
  }
  // Distant birds.
  ctx.strokeStyle = 'rgba(20,70,95,0.75)';
  ctx.lineWidth = 2.6;
  [[330, 150], [382, 132], [700, 112]].forEach(([x, y], i) => {
    const flap = Math.sin(t * 5 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(x - 13, y + flap);
    ctx.quadraticCurveTo(x, y - 6, x + 13, y + flap);
    ctx.stroke();
  });
  islet(ctx, 118, SURFACE_Y - 2, 185, 3, 11);
  islet(ctx, 1185, SURFACE_Y - 4, 150, 2, 23);
  islet(ctx, 700, SURFACE_Y - 8, 92, 1, 37);
}

function coralCluster(ctx, x, y, s, seed) {
  const rng = mulberry32(seed);
  const colours = ['#ff7a59', '#ff5d8f', '#ffb703', '#c084fc', '#fb7185'];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Rock base.
  ctx.fillStyle = '#7d8b8f';
  ctx.beginPath();
  ctx.ellipse(0, 6, 74, 24, 0, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(40, 18, 0, 18);
  ctx.quadraticCurveTo(-44, 18, -74, 6);
  ctx.fill();
  ctx.fillStyle = '#93a5a8';
  ctx.beginPath(); ctx.ellipse(-18, -2, 40, 15, -0.15, Math.PI, Math.PI * 2); ctx.fill();
  // Branching staghorn.
  ctx.lineCap = 'round';
  for (let b = 0; b < 9; b++) {
    const bx = -52 + b * 13 + rng() * 6;
    const bh = 42 + rng() * 46;
    ctx.strokeStyle = colours[b % colours.length];
    ctx.lineWidth = 8 - rng() * 2.5;
    ctx.beginPath();
    ctx.moveTo(bx, 4);
    ctx.quadraticCurveTo(bx + (rng() - 0.5) * 22, -bh * 0.55, bx + (rng() - 0.5) * 34, -bh);
    ctx.stroke();
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(bx, -bh * 0.55);
    ctx.lineTo(bx + (rng() > 0.5 ? 17 : -17), -bh * 0.82);
    ctx.stroke();
  }
  // Brain coral + anemone dots.
  ctx.fillStyle = '#f4a261';
  ctx.beginPath(); ctx.ellipse(46, 2, 30, 19, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(146,64,14,0.55)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(46, 2, 26 - i * 6, 16 - i * 4, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
  }
  ctx.fillStyle = '#ff5d8f';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.arc(-58 + rng() * 30, -6 - rng() * 14, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function seaweed(ctx, x, y, hgt, t, seed) {
  const rng = mulberry32(seed);
  ctx.save();
  ctx.strokeStyle = '#15936b';
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = x + (rng() - 0.5) * 44;
    const sway = Math.sin(t * 1.4 + i + seed) * 12;
    ctx.lineWidth = 6 - i * 0.7;
    ctx.beginPath();
    ctx.moveTo(bx, y);
    ctx.bezierCurveTo(bx + sway, y - hgt * 0.4, bx - sway, y - hgt * 0.7, bx + sway * 1.4, y - hgt);
    ctx.stroke();
  }
  ctx.restore();
}

const SCHOOL = [
  ['anthias', 150, 560, 54], ['anthias', 205, 590, 46], ['damsel', 1120, 585, 50],
  ['tang', 1055, 620, 66], ['clown', 330, 625, 52], ['butterfly', 760, 600, 58],
  ['anthias', 820, 565, 44], ['damsel', 90, 615, 44],
];

export function paintWaterAndReef(ctx, t, nodeId) {
  const water = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  water.addColorStop(0, '#2fd4c4');
  water.addColorStop(0.35, '#17b6c9');
  water.addColorStop(0.75, '#0b84a5');
  water.addColorStop(1, '#075e86');
  ctx.fillStyle = water;
  ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);
  // Sun rays slanting through the water.
  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++) {
    const x = 90 + i * 210 + Math.sin(t * 0.3 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y);
    ctx.lineTo(x + 64, SURFACE_Y);
    ctx.lineTo(x + 170, H);
    ctx.lineTo(x + 60, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Sand floor with ripples.
  ctx.fillStyle = '#f2ddab';
  ctx.beginPath();
  ctx.moveTo(0, 672);
  for (let x = 0; x <= W; x += 80) ctx.quadraticCurveTo(x + 40, 660 + Math.sin(x * 0.02) * 5, x + 80, 672);
  ctx.lineTo(W, H); ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,150,80,0.45)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.ellipse(90 + i * 145, 692 + (i % 2) * 12, 52, 7, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  // Starfish on the sand.
  [[250, 696], [980, 702], [640, 708]].forEach(([x, y]) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#ff8a3d';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 6 : 15;
      ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r * 0.55);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  });
  coralCluster(ctx, 130, 668, 1.05, 5);
  coralCluster(ctx, 1150, 672, 1.2, 9);
  coralCluster(ctx, 700, 682, 0.72, 14);
  if (nodeId === 'crown' || nodeId === 'wall') coralCluster(ctx, 470, 686, 0.85, 21);
  if (nodeId === 'hole') {
    const hole = ctx.createRadialGradient(880, 640, 20, 880, 640, 230);
    hole.addColorStop(0, 'rgba(3,40,80,0.85)');
    hole.addColorStop(1, 'rgba(3,40,80,0)');
    ctx.fillStyle = hole;
    ctx.beginPath(); ctx.ellipse(880, 640, 240, 95, 0, 0, Math.PI * 2); ctx.fill();
  }
  seaweed(ctx, 330, 690, 96, t, 3);
  seaweed(ctx, 1010, 694, 82, t, 8);
  seaweed(ctx, 560, 696, 66, t, 13);
  // Background school drifting by.
  SCHOOL.forEach(([id, x, y, len], i) => {
    const drift = Math.sin(t * 0.22 + i * 1.7) * 26;
    paintReefFish(ctx, speciesById[id], x + drift, y + Math.sin(t * 1.3 + i) * 5, len, i % 2 ? -1 : 1, t + i, { alpha: 0.92 });
  });
  // Bubbles.
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1.8;
  const rng = mulberry32(41);
  for (let i = 0; i < 26; i++) {
    const bx = rng() * W;
    const by = H - ((rng() * 300 + t * (14 + rng() * 18)) % 300);
    ctx.beginPath(); ctx.arc(bx, by, 2 + rng() * 4, 0, Math.PI * 2); ctx.stroke();
  }
  // Surface sparkle line.
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE_Y + Math.sin(x * 0.045 + t * 2.4) * 2.6;
    ctx[x ? 'lineTo' : 'moveTo'](x, y);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 22; i++) {
    const x = (i * 173 + Math.sin(t * 2 + i) * 18 + W) % W;
    ctx.beginPath();
    ctx.ellipse(x, SURFACE_Y + 9 + (i % 3) * 7, 20, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The glass boat + angler. Returns the rod tip so the line can be tied on.
// bend: 0..1 rod bend while fighting. castAngle swings the rod on a cast.
export function paintGlassBoat(ctx, t, bend = 0, castSwing = 0) {
  const bob = Math.sin(t * 1.6) * 4;
  const bx = 415; const by = SURFACE_Y + bob;
  ctx.save();
  // Wake + hull shadow in the water.
  ctx.fillStyle = 'rgba(4,80,105,0.28)';
  ctx.beginPath(); ctx.ellipse(bx, by + 74, 205, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  [-1, 1].forEach((s) => {
    ctx.beginPath();
    ctx.ellipse(bx + s * 215, by + 16, 52 + Math.sin(t * 2.2) * 7, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  });
  // Glass hull: you can see the reef through it.
  const hull = new Path2D();
  hull.moveTo(bx - 198, by - 6);
  hull.quadraticCurveTo(bx - 168, by + 62, bx - 88, by + 76);
  hull.lineTo(bx + 96, by + 76);
  hull.quadraticCurveTo(bx + 178, by + 58, bx + 204, by - 14);
  hull.quadraticCurveTo(bx, by + 12, bx - 198, by - 6);
  const glass = ctx.createLinearGradient(0, by - 10, 0, by + 80);
  glass.addColorStop(0, 'rgba(190,245,255,0.55)');
  glass.addColorStop(1, 'rgba(70,190,220,0.38)');
  ctx.fillStyle = glass;
  ctx.fill(hull);
  ctx.strokeStyle = '#0b5e73';
  ctx.lineWidth = 5;
  ctx.stroke(hull);
  // Glass ribs + a fish visible through the hull.
  ctx.strokeStyle = 'rgba(11,94,115,0.55)';
  ctx.lineWidth = 3.4;
  [-120, -40, 42, 122].forEach((dx) => {
    ctx.beginPath();
    ctx.moveTo(bx + dx, by + 2);
    ctx.quadraticCurveTo(bx + dx * 0.92, by + 44, bx + dx * 0.8, by + 72);
    ctx.stroke();
  });
  paintReefFish(ctx, speciesById.tang, bx - 66, by + 46, 74, 1, t, { alpha: 0.85 });
  // Wooden rim and bench.
  ctx.strokeStyle = '#a1622d';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 202, by - 8);
  ctx.quadraticCurveTo(bx, by + 10, bx + 208, by - 16);
  ctx.stroke();
  ctx.fillStyle = '#c47f3a';
  ctx.fillRect(bx - 150, by - 20, 120, 12);
  // Bucket, tackle box and a coiled rope on deck.
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.moveTo(bx - 178, by - 44); ctx.lineTo(bx - 138, by - 44);
  ctx.lineTo(bx - 144, by - 10); ctx.lineTo(bx - 172, by - 10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bx - 178, by - 44, 40, 8);
  ctx.fillStyle = '#147d8a';
  ctx.fillRect(bx + 118, by - 38, 58, 30);
  ctx.fillStyle = '#0d5a66';
  ctx.fillRect(bx + 118, by - 38, 58, 9);
  ctx.fillStyle = '#ffd23d';
  ctx.fillRect(bx + 140, by - 30, 14, 8);
  ctx.strokeStyle = '#d9b380';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(bx + 78, by - 12, 26, 8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(bx + 78, by - 16, 18, 6, 0, 0, Math.PI * 2); ctx.stroke();

  // Angler: straw hat, coral shirt, teal shorts, bare feet on the bench.
  const ax = bx + 6; const ay = by - 8;
  ctx.strokeStyle = '#8a5a3b';
  ctx.lineCap = 'round';
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(ax - 4, ay - 62); ctx.lineTo(ax - 16, ay - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 14, ay - 62); ctx.lineTo(ax + 30, ay - 6); ctx.stroke();
  ctx.fillStyle = '#0e7490';
  ctx.beginPath();
  ctx.moveTo(ax - 22, ay - 96); ctx.lineTo(ax + 28, ay - 96);
  ctx.lineTo(ax + 34, ay - 56); ctx.lineTo(ax + 12, ay - 56);
  ctx.lineTo(ax + 4, ay - 74); ctx.lineTo(ax - 4, ay - 56); ctx.lineTo(ax - 24, ay - 56);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff6b4a';
  ctx.beginPath();
  ctx.moveTo(ax - 24, ay - 150);
  ctx.quadraticCurveTo(ax + 2, ay - 162, ax + 28, ay - 148);
  ctx.lineTo(ax + 30, ay - 94); ctx.lineTo(ax - 22, ay - 94);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd9a0';
  ctx.fillRect(ax - 22, ay - 112, 52, 9);
  // Head + hat + smile.
  ctx.fillStyle = '#a06a42';
  ctx.beginPath(); ctx.arc(ax + 4, ay - 172, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath(); ctx.arc(ax + 13, ay - 176, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(ax + 10, ay - 164, 7, 0.25, 1.5); ctx.stroke();
  ctx.fillStyle = '#f2d38a';
  ctx.beginPath(); ctx.ellipse(ax + 2, ay - 188, 40, 10, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + 2, ay - 194, 22, 13, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.fillRect(ax - 20, ay - 192, 44, 7);
  // Arms reaching to the rod grip.
  const gripX = ax + 62; const gripY = ay - 118;
  ctx.strokeStyle = '#a06a42';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(ax + 22, ay - 140); ctx.quadraticCurveTo(ax + 48, ay - 128, gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 16, ay - 132); ctx.quadraticCurveTo(ax + 40, ay - 108, gripX - 12, gripY + 16); ctx.stroke();
  ctx.fillStyle = '#ff6b4a';
  ctx.beginPath(); ctx.arc(ax + 24, ay - 140, 13, 0, Math.PI * 2); ctx.fill();

  // Rod: a tapered curve that bends toward the fish under load.
  const rodLen = 300;
  const baseAngle = -0.62 + castSwing * 0.9 + bend * 0.38;
  const tipX = gripX + Math.cos(baseAngle) * rodLen - bend * 66;
  const tipY = gripY + Math.sin(baseAngle) * rodLen + bend * 74;
  const midX = gripX + Math.cos(baseAngle) * rodLen * 0.55;
  const midY = gripY + Math.sin(baseAngle) * rodLen * 0.55 + bend * 16;
  ctx.strokeStyle = '#7c4a21';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(gripX - 26, gripY + 20); ctx.lineTo(gripX + 8, gripY - 4); ctx.stroke();
  ctx.strokeStyle = '#5b3a1a';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(gripX, gripY);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 16, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6d14';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 16, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return { tipX, tipY, gripX, gripY, boatX: bx, boatY: by };
}

export function splash(ctx, x, y, t, big = 1) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3.4;
  for (let i = 0; i < 3; i++) {
    const r = (16 + i * 17 + Math.sin(t * 6 + i) * 4) * big;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.5, r * 0.34, 0, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI * (0.12 + (i / 16) * 0.76);
    const d = (34 + ((i * 37) % 46) + Math.sin(t * 9 + i) * 7) * big;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d * 1.35, y + Math.sin(a) * d * 0.72, 3.6 * big, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function clamp01(v) { return clamp(v, 0, 1); }
