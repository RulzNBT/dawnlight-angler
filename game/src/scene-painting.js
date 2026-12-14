// scene-painting.js — the mountain lake itself, painted procedurally each
// frame: sky, peaks, pine shore, the far reflective water, and then the
// lake cut open — a cross-section diorama of the three sonar strata
// (SURFACE / MIDWATER / DEEP bands with their own fish, kelp, bubbles and
// rooted snags) so the depth decision is visible in the water itself.
// Festival bunting is strung over the dock and across the shore, the
// wooden dock and angler fish from it, and the seven Festival Cup rivals'
// boats work the horizon. Spot dressing changes with the chosen water so
// all eight spots — reeds, channel, lilies, falls, inlet, pine narrows,
// drowned orchard, obsidian shelf — read as eight different places.

import { sunPosition } from './day-cycle.js';

export const VIEW = { width: 1280, height: 720, horizonY: 398, dockY: 486, anglerX: 288 };

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

export function drawBackdrop(ctx, palette, hour, t, spotId, lanternLevel, weatherId = 'clear', rivals = []) {
  const { width: W, horizonY } = VIEW;
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(0.55, palette.skyMid);
  sky.addColorStop(1, palette.horizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizonY + 2);

  drawStars(ctx, palette, t);
  const sun = sunPosition(hour, W, horizonY);
  drawSunOrMoon(ctx, palette, sun);
  drawClouds(ctx, palette, t);
  // Three painterly ranges: pale far peaks, mid ridge, dark near shore hills.
  drawMountainRange(ctx, palette.far, horizonY, 104, 3, 0.7);
  drawMountainRange(ctx, palette.far, horizonY, 140, 7, 0.55);
  drawMountainRange(ctx, palette.near, horizonY, 182, 13, 0.3);
  // Mist bands drifting between the ranges.
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const mx = ((hash(i + 700) * 1500 + t * (5 + i * 2)) % 1660) - 190;
    const my = horizonY - 96 + i * 26;
    const g = ctx.createRadialGradient(mx, my, 0, mx, my, 340);
    g.addColorStop(0, 'rgba(240,246,250,0.20)');
    g.addColorStop(1, 'rgba(240,246,250,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(mx, my, 340, 20, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  drawPineShore(ctx, palette, t);
  drawWater(ctx, palette, hour, t, sun);
  drawMountainReflection(ctx, palette, t);
  drawRivalBoats(ctx, palette, t, rivals);
  drawSpotDressing(ctx, palette, t, spotId, 'back');
  if (palette.dark > 0.35) drawFireflies(ctx, t, palette.dark);
  drawBirds(ctx, palette, t, hour);
  drawWeather(ctx, palette, t, weatherId);
  // Gentle vignette so the lake centre holds the eye.
  const vig = ctx.createRadialGradient(640, 380, 420, 640, 380, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4,10,18,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  return sun;
}

function drawStars(ctx, palette, t) {
  if (palette.stars <= 0.02) return;
  ctx.save();
  for (let i = 0; i < 130; i++) {
    const x = hash(i * 3 + 1) * VIEW.width;
    const y = hash(i * 3 + 2) * 300;
    const tw = 0.55 + 0.45 * Math.sin(t * 1.7 + i * 2.3);
    ctx.globalAlpha = palette.stars * tw * (1 - y / 380);
    ctx.fillStyle = '#f4f7ff';
    const r = hash(i * 3 + 3) < 0.12 ? 2 : 1.2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawSunOrMoon(ctx, palette, sun) {
  ctx.save();
  const glowR = sun.moon ? 90 : 190;
  const glow = ctx.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, glowR);
  glow.addColorStop(0, sun.moon ? 'rgba(220,228,248,0.5)' : 'rgba(255,190,90,0.55)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sun.x - glowR, sun.y - glowR, glowR * 2, glowR * 2);
  ctx.fillStyle = palette.sun;
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, sun.moon ? 26 : 38, 0, Math.PI * 2);
  ctx.fill();
  if (sun.moon) {
    ctx.fillStyle = palette.skyMid;
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(sun.x + 13, sun.y - 7, 22, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawClouds(ctx, palette, t) {
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const speed = 4 + hash(i + 40) * 5;
    const x = ((hash(i + 41) * 1500 + t * speed) % 1560) - 140;
    const y = 42 + hash(i + 42) * 150;
    const s = 0.7 + hash(i + 43) * 0.9;
    ctx.globalAlpha = 0.09 - palette.dark * 0.04;
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy, r] of [[0, 0, 46], [42, 6, 34], [-44, 8, 32], [14, -14, 30]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y + dy * s, r * s * 1.5, r * s * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawMountainRange(ctx, colour, horizonY, baseHeight, seed, snowAlpha) {
  const { width: W } = VIEW;
  const peaks = [];
  for (let i = 0; i <= 8; i++) {
    peaks.push({
      x: (i / 8) * W + (hash(seed + i) - 0.5) * 90,
      y: horizonY - baseHeight * (0.45 + hash(seed + i * 2) * 0.75),
    });
  }
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(-20, horizonY + 2);
  for (const p of peaks) {
    ctx.lineTo(p.x, p.y);
    ctx.lineTo(p.x + 92, horizonY - baseHeight * 0.34);
  }
  ctx.lineTo(W + 20, horizonY + 2);
  ctx.closePath();
  ctx.fill();
  // Lit and shadowed facets, so peaks read as rock, not paper triangles.
  ctx.save();
  for (const p of peaks) {
    ctx.fillStyle = 'rgba(255,235,200,0.13)';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 92, horizonY - baseHeight * 0.34);
    ctx.lineTo(p.x + 18, horizonY - baseHeight * 0.30);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(8,16,30,0.20)';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - 74, horizonY - baseHeight * 0.30);
    ctx.lineTo(p.x + 8, horizonY - baseHeight * 0.34);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 1.6;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.moveTo(p.x - 10 - r * 14, p.y + 42 + r * 30);
      ctx.lineTo(p.x + 26 + r * 12, p.y + 66 + r * 30);
      ctx.stroke();
    }
  }
  ctx.restore();
  // Snow caps on the tallest peaks.
  ctx.save();
  ctx.globalAlpha = snowAlpha;
  ctx.fillStyle = '#eef4fa';
  for (const p of peaks) {
    if (p.y > horizonY - baseHeight * 0.85) continue;
    ctx.beginPath();
    ctx.moveTo(p.x - 26, p.y + 34);
    ctx.lineTo(p.x, p.y);
    ctx.lineTo(p.x + 26, p.y + 34);
    ctx.lineTo(p.x + 9, p.y + 24);
    ctx.lineTo(p.x - 2, p.y + 32);
    ctx.lineTo(p.x - 12, p.y + 22);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawPineShore(ctx, palette, t) {
  const { width: W, horizonY } = VIEW;
  ctx.fillStyle = palette.forest;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 2);
  for (let x = 0; x <= W; x += 64) {
    ctx.lineTo(x, horizonY - 14 - hash(x) * 16);
  }
  ctx.lineTo(W, horizonY + 2);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 90; i++) {
    const x = hash(i * 5 + 90) * W;
    const h = 34 + hash(i * 5 + 91) * 58;
    const base = horizonY + 2;
    const sway = Math.sin(t * 0.7 + i) * 1.2;
    ctx.beginPath();
    ctx.moveTo(x - h * 0.24, base);
    ctx.lineTo(x + sway, base - h);
    ctx.lineTo(x + h * 0.24, base);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - h * 0.17, base - h * 0.34);
    ctx.lineTo(x + sway * 1.4, base - h * 1.14);
    ctx.lineTo(x + h * 0.17, base - h * 0.34);
    ctx.closePath();
    ctx.fill();
  }
  // Sunlit pine tips on the near shore.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,230,180,0.35)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 46; i++) {
    const x = hash(i * 7 + 950) * W;
    const h = 40 + hash(i * 7 + 951) * 52;
    ctx.beginPath();
    ctx.moveTo(x, horizonY + 2 - h);
    ctx.lineTo(x - h * 0.16, horizonY + 2 - h * 0.55);
    ctx.stroke();
  }
  ctx.restore();
  // Shore mist.
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = palette.horizon;
  for (let i = 0; i < 5; i++) {
    const x = ((hash(i + 200) * 1400 + t * 7) % 1500) - 110;
    ctx.beginPath();
    ctx.ellipse(x, horizonY - 16 - i * 3, 190, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// The cutaway geometry: the foreground lake is sliced open along a
// waterline that slopes with the painting's perspective (498 at the dock
// shore, 538 at the right edge). Three strata bands hang below it, each
// 64-70px deep, matching the sonar gauge's SURFACE / MIDWATER / DEEP.
export const cutTopY = (x) => 498 + (x / VIEW.width) * 40;
const bandTopY = (band, x) => cutTopY(x) + [0, 64, 134][band];

function lerpRgb(day, night, dark) {
  const c = day.map((v, i) => Math.round(v + (night[i] - v) * dark));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function bandPolygon(ctx, band) {
  const { width: W, height: H } = VIEW;
  const top = (x) => bandTopY(band, x);
  const bottom = band === 2 ? () => H : (x) => bandTopY(band + 1, x);
  ctx.beginPath();
  ctx.moveTo(0, top(0));
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, top(x) + Math.sin(x * 0.02 + band * 2.1) * 2.2);
  ctx.lineTo(W, bottom(W));
  for (let x = W; x >= 0; x -= 64) ctx.lineTo(x, bottom(x) + (band === 2 ? 0 : Math.sin(x * 0.02 + (band + 1) * 2.1) * 2.2));
  ctx.closePath();
}

// A strata resident: flat silhouette, fork tail, one pale eye. Dark
// against the lit surface, near-black with a rim of light in the deep.
function drawSilhouetteFish(ctx, x, y, len, flip, colour, alpha, wiggle, glowEye) {
  const h = len * 0.3;
  const wig = Math.sin(wiggle) * len * 0.045;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  // Fork tail.
  ctx.beginPath();
  ctx.moveTo(-len * 0.34, wig * 0.5);
  ctx.quadraticCurveTo(-len * 0.5, -h * 0.42 + wig, -len * 0.58, -h * 0.72 + wig);
  ctx.quadraticCurveTo(-len * 0.46, -h * 0.1 + wig, -len * 0.44, wig * 0.6);
  ctx.quadraticCurveTo(-len * 0.46, h * 0.14 + wig, -len * 0.58, h * 0.72 + wig);
  ctx.quadraticCurveTo(-len * 0.5, h * 0.42 + wig, -len * 0.34, wig * 0.5);
  ctx.closePath(); ctx.fill();
  // Body: wedge snout, deep shoulder, narrow peduncle.
  ctx.beginPath();
  ctx.moveTo(len * 0.52, 0);
  ctx.bezierCurveTo(len * 0.4, -h * 0.44, len * 0.12, -h * 0.58, -len * 0.12, -h * 0.46);
  ctx.bezierCurveTo(-len * 0.26, -h * 0.36, -len * 0.34, -h * 0.14 + wig * 0.4, -len * 0.36, wig * 0.5);
  ctx.bezierCurveTo(-len * 0.26, h * 0.3, -len * 0.08, h * 0.52, len * 0.14, h * 0.5);
  ctx.bezierCurveTo(len * 0.34, h * 0.46, len * 0.48, h * 0.2, len * 0.52, 0);
  ctx.closePath(); ctx.fill();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(len * 0.14, -h * 0.48);
  ctx.quadraticCurveTo(-len * 0.04, -h * 0.86, -len * 0.2, -h * 0.42);
  ctx.closePath(); ctx.fill();
  if (glowEye) {
    ctx.globalAlpha = Math.min(1, alpha + 0.45);
    ctx.strokeStyle = 'rgba(168,216,234,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(len * 0.44, -h * 0.18);
    ctx.bezierCurveTo(len * 0.3, -h * 0.46, len * 0.02, -h * 0.56, -len * 0.18, -h * 0.42);
    ctx.stroke();
    ctx.fillStyle = '#ffe98a';
    ctx.shadowColor = '#ffe98a';
    ctx.shadowBlur = 9;
    ctx.beginPath(); ctx.arc(len * 0.38, -h * 0.14, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  } else {
    ctx.globalAlpha = alpha * 0.85;
    ctx.fillStyle = '#eaf6fb';
    ctx.beginPath(); ctx.arc(len * 0.38, -h * 0.14, Math.max(1.8, len * 0.026), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawWater(ctx, palette, hour, t, sun) {
  const { width: W, height: H, horizonY } = VIEW;
  const dark = palette.dark;

  // Far water: the reflective surface from the pine shore down to the
  // cutaway waterline. Rival boats and the falls live on this layer.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.lineTo(W, horizonY);
  ctx.lineTo(W, cutTopY(W));
  ctx.lineTo(0, cutTopY(0));
  ctx.closePath();
  ctx.clip();
  const water = ctx.createLinearGradient(0, horizonY, 0, cutTopY(W));
  water.addColorStop(0, palette.waterTop);
  water.addColorStop(0.35, palette.waterDeep);
  water.addColorStop(1, palette.waterDeep);
  ctx.fillStyle = water;
  ctx.fillRect(0, horizonY, W, cutTopY(W) - horizonY);

  // Sun glitter path.
  const pathWidth = sun.moon ? 70 : 150;
  for (let i = 0; i < 70; i++) {
    const y = horizonY + 8 + hash(i * 7 + 300) * 118;
    const spread = pathWidth * (0.35 + (y - horizonY) / 140);
    const x = sun.x + (hash(i * 7 + 301) - 0.5) * spread * 2 + Math.sin(t * 1.4 + i * 2.1) * 7;
    const len = 12 + hash(i * 7 + 302) * 42 * (0.4 + (y - horizonY) / 140);
    ctx.globalAlpha = (sun.moon ? 0.35 : 0.5) * (0.4 + hash(i * 7 + 303) * 0.6);
    ctx.fillStyle = palette.sun;
    ctx.beginPath();
    ctx.ellipse(x, y, len / 2, 2.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Slow wave lines and sparkle flecks on the far surface.
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 4; row++) {
    const y = horizonY + 24 + row * 30;
    ctx.globalAlpha = 0.1 + row * 0.02;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const yy = y + Math.sin(x * 0.012 + t * 0.9 + row * 1.7) * 2.6;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 80; i++) {
    const y = horizonY + 10 + hash(i * 11 + 800) * 118;
    const x = hash(i * 11 + 801) * W + Math.sin(t * 1.8 + i * 2.7) * 6;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + i * 1.9));
    ctx.globalAlpha = 0.34 * tw * (sun.moon ? 0.7 : 1);
    ctx.fillStyle = '#fff6da';
    ctx.beginPath();
    ctx.ellipse(x, y, 3 + hash(i * 11 + 802) * 9, 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // ---- The cutaway: three strata bands below the waterline. ----
  const bandColours = [
    [[96, 186, 190], [36, 96, 118], [58, 142, 160], [24, 72, 96]],
    [[44, 112, 142], [18, 58, 86], [30, 86, 118], [13, 44, 70]],
    [[18, 58, 94], [9, 32, 58], [9, 34, 62], [5, 18, 38]],
  ];
  for (let band = 0; band < 3; band++) {
    const [dayTop, nightTop, dayBot, nightBot] = bandColours[band];
    const g = ctx.createLinearGradient(0, bandTopY(band, 0), 0, bandTopY(band, W) + 76);
    g.addColorStop(0, lerpRgb(dayTop, nightTop, dark));
    g.addColorStop(1, lerpRgb(dayBot, nightBot, dark));
    ctx.fillStyle = g;
    bandPolygon(ctx, band);
    ctx.fill();
  }

  ctx.save();
  // Clip everything underwater to the cutaway slice.
  ctx.beginPath();
  ctx.moveTo(0, cutTopY(0));
  ctx.lineTo(W, cutTopY(W));
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.clip();

  // Light shafts slanting down from the waterline.
  ctx.fillStyle = `rgba(255,244,200,${0.1 - dark * 0.055})`;
  for (let i = 0; i < 5; i++) {
    const x = 520 + i * 168 + Math.sin(t * 0.4 + i * 1.7) * 14;
    ctx.beginPath();
    ctx.moveTo(x, cutTopY(x));
    ctx.lineTo(x + 54, cutTopY(x + 54));
    ctx.lineTo(x + 118, H);
    ctx.lineTo(x + 30, H);
    ctx.closePath();
    ctx.fill();
  }

  // Kelp rooted in the lake bed, blades reaching up through the bands.
  for (let i = 0; i < 21; i++) {
    const x = i < 5 ? 44 + hash(i * 9 + 430) * 360 : 452 + hash(i * 9 + 400) * 800;
    const hgt = 108 + hash(i * 9 + 401) * 118;
    const sway = Math.sin(t * 0.9 + i * 1.6) * 11;
    for (let blade = 0; blade < 3; blade++) {
      const bx = x + (blade - 1) * 7;
      const bh = hgt * (0.72 + blade * 0.16);
      ctx.strokeStyle = `rgba(${34 + blade * 12},${118 + blade * 16},${84 + blade * 10},${0.4 - dark * 0.13})`;
      ctx.lineWidth = 3.9 - blade * 0.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, H + 4);
      ctx.bezierCurveTo(bx + sway * 0.5, H - bh * 0.4, bx - sway * 0.7, H - bh * 0.74, bx + sway, H - bh);
      ctx.stroke();
      // Leaf beads along the tallest blade.
      if (blade === 2) {
        ctx.fillStyle = `rgba(74,152,104,${0.55 - dark * 0.2})`;
        for (let leaf = 1; leaf <= 3; leaf++) {
          const ly = H - bh * (0.34 + leaf * 0.2);
          const lx = bx + sway * (leaf * 0.24) + (leaf % 2 ? 8 : -8);
          ctx.beginPath();
          ctx.ellipse(lx, ly, 8.5, 3.6, leaf % 2 ? 0.6 : -0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // Lake bed: dark silt, stones, a few shells catching the light.
  ctx.fillStyle = `rgba(6,18,28,${0.62 + dark * 0.2})`;
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, H - 13 - hash(x + 500) * 17);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 16; i++) {
    const x = hash(i * 13 + 520) * W;
    const r = 9 + hash(i * 13 + 521) * 17;
    ctx.fillStyle = `rgba(70,88,102,${0.75 - dark * 0.3})`;
    ctx.beginPath();
    ctx.ellipse(x, H - 9 - hash(i * 13 + 522) * 8, r, r * 0.42, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  // Strata residents, each band with its own silhouettes. They cruise
  // the full width (left fish show beside the log/shop panels) and wrap.
  const swim = (seed, speed, span, from) => {
    const raw = ((seed + t * speed) % span + span) % span;
    const flip = Math.floor((seed + t * speed) / span) % 2 === 1;
    return { x: flip ? from + span - raw : from + raw, flip };
  };
  const residents = [
    // [band, seed, speed, span, from, len, laneOffset, alpha, colour, glow]
    [0, 120, 21, 880, 430, 88, 30, 0.68, '#0d2c40', false],
    [0, 560, 27, 880, 430, 66, 44, 0.6, '#123a4e', false],
    [0, 240, 16, 520, 30, 74, 32, 0.66, '#0d2c40', false],
    [1, 380, 15, 880, 430, 120, 98, 0.72, '#081e30', false],
    [1, 760, 19, 880, 430, 92, 112, 0.62, '#0a2638', false],
    [1, 90, 13, 520, 30, 96, 100, 0.68, '#081e30', false],
    [2, 520, 10, 760, 540, 144, 150, 0.74, '#04101e', true],
    [2, 180, 9, 520, 30, 108, 152, 0.7, '#04101e', true],
  ];
  for (const [band, seed, speed, span, from, len, lane, alpha, colour, glow] of residents) {
    const { x, flip } = swim(seed, speed, span, from);
    const y = cutTopY(x) + lane + Math.sin(t * 0.8 + seed) * 4;
    drawSilhouetteFish(ctx, x, y, len, flip, colour, alpha, t * 4.4 + seed, glow);
  }
  // A minnow school glittering in the surface band.
  const school = swim(300, 30, 880, 430);
  for (let i = 0; i < 14; i++) {
    const dx = (hash(i * 7 + 610) - 0.5) * 150;
    const dy = (hash(i * 7 + 611) - 0.5) * 30;
    const x = school.x + (school.flip ? -dx : dx);
    drawSilhouetteFish(ctx, x, cutTopY(x) + 26 + dy + Math.sin(t * 3 + i * 2.2) * 2.4,
      26 + hash(i * 7 + 612) * 10, school.flip, '#0d2c40', 0.62, t * 7 + i * 1.9, false);
  }

  // Bubble columns rising from the bed and the kelp roots.
  ctx.strokeStyle = 'rgba(234,246,251,0.5)';
  for (let i = 0; i < 30; i++) {
    const x = 40 + hash(i * 11 + 640) * 1210 + Math.sin(t * 1.6 + i * 2.4) * 4;
    const rise = (hash(i * 11 + 641) * 230 + t * (17 + hash(i * 11 + 642) * 15)) % 230;
    const y = H - 16 - rise;
    if (y < cutTopY(x) + 14) continue;
    ctx.globalAlpha = 0.22 + 0.3 * (rise / 230);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x, y, 2 + hash(i * 11 + 643) * 3.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(x - 1.2, y - 1.4, 1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // Band boundaries: dashed survey lines, and the bright cut waterline
  // with foam flecks where the slice meets the far surface.
  ctx.save();
  ctx.strokeStyle = 'rgba(234,246,251,0.38)';
  ctx.lineWidth = 2;
  ctx.setLineDash([11, 9]);
  for (const band of [1, 2]) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const y = bandTopY(band, x) + Math.sin(x * 0.02 + band * 2.1) * 2.2;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(255,250,230,0.9)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = 0; x <= W; x += 24) {
    const y = cutTopY(x) + Math.sin(x * 0.03 + t * 1.6) * 2.4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,252,240,0.75)';
  for (let i = 0; i < 42; i++) {
    const x = hash(i * 7 + 660) * W + Math.sin(t * 1.2 + i * 2.6) * 5;
    ctx.beginPath();
    ctx.ellipse(x, cutTopY(x) + 3 + hash(i * 7 + 661) * 5, 5 + hash(i * 7 + 662) * 9, 1.9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Strata labels riding inside their bands — right edge while fishing,
// left of the side panels while the log or shop is open, so the depth
// map is named in every scene without covering a panel.
export function drawStrataLabels(ctx, palette, side) {
  const labels = [
    ['SURFACE · 0–3 m', '#dff3f7', 32],
    ['MIDWATER · 3–9 m', '#bfe0ee', 84],
    ['DEEP · 9–14 m', '#9fc6e8', 160],
  ];
  ctx.save();
  ctx.font = 'bold 14.5px Georgia, serif';
  for (const [text, colour, lane] of labels) {
    const w = ctx.measureText(text).width + 22;
    const x = side === 'left' ? 428 : 1176 - w;
    const y = cutTopY(x + w / 2) + lane - 12;
    ctx.fillStyle = 'rgba(8,20,32,0.66)';
    roundRect(ctx, x, y, w, 24, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(234,246,251,0.35)';
    ctx.lineWidth = 1.2;
    roundRect(ctx, x, y, w, 24, 12);
    ctx.stroke();
    ctx.fillStyle = colour;
    ctx.textAlign = 'center';
    ctx.fillText(text, x + w / 2, y + 16.5);
  }
  ctx.restore();
}

function drawMountainReflection(ctx, palette, t) {
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = palette.near;
  for (let i = 0; i < 8; i++) {
    const x = (i / 8) * VIEW.width + (hash(13 + i) - 0.5) * 90;
    const wob = Math.sin(t * 0.8 + i * 2) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 92 + wob, VIEW.horizonY + 4);
    ctx.lineTo(x + wob, VIEW.horizonY + 58 + hash(i + 77) * 24);
    ctx.lineTo(x + 92 + wob, VIEW.horizonY + 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// The seven Festival Cup rivals, fishing their own boats along the far
// shore: hull, seated angler, rod, and a coloured pennant per rival. They
// bob and cast while you do, so the cup is visible in every scene.
function drawRivalBoats(ctx, palette, t, rivals) {
  if (!rivals.length) return;
  ctx.save();
  rivals.forEach((rival, i) => {
    const x = 520 + i * 108 + Math.sin(t * 0.22 + i * 1.9) * 7;
    const y = 424 + (i % 3) * 13 + Math.sin(t * 1.1 + i * 2.3) * 2.2;
    const s = 0.86 + (i % 3) * 0.17;
    const hullColours = ['#6b3a2a', '#2e4a5e', '#5c5a2e', '#4a2e4e', '#7a4a1e', '#274435', '#5e2e35'];
    const hullLen = 30 + (i % 3) * 7;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.globalAlpha = 0.92;
    // Reflection smear.
    ctx.fillStyle = 'rgba(10,24,38,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 13, 34, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    // Hull.
    ctx.fillStyle = palette.dark > 0.5 ? '#241c14' : hullColours[i % hullColours.length];
    ctx.beginPath();
    ctx.moveTo(-hullLen, 0); ctx.lineTo(hullLen, 0); ctx.lineTo(hullLen - 9, 13); ctx.lineTo(-hullLen + 9, 13);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = rival.flag;
    ctx.fillRect(-hullLen, -3, hullLen * 2, 4);
    // Seated angler with hat, rod arcing over the water.
    const lean = Math.sin(t * 0.9 + i * 2.7) * 2;
    ctx.fillStyle = palette.dark > 0.5 ? '#22262e' : '#37424e';
    ctx.beginPath(); ctx.ellipse(-4 + lean, -13, 8, 12, 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b58c';
    ctx.beginPath(); ctx.arc(-2 + lean, -28, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rival.flag;
    if (i % 3 === 0) { ctx.beginPath(); ctx.ellipse(-2 + lean, -32, 11, 3.2, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (i % 3 === 1) { ctx.beginPath(); ctx.arc(-2 + lean, -31, 6.5, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(2 + lean, -32, 9, 2.6); }
    else { ctx.beginPath(); ctx.moveTo(-9 + lean, -26); ctx.quadraticCurveTo(-2 + lean, -40, 5 + lean, -26); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = 'rgba(30,24,18,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2 + lean, -18);
    ctx.quadraticCurveTo(24, -34, 44, -30 + Math.sin(t * 1.7 + i) * 3);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(244,248,252,0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(44, -30 + Math.sin(t * 1.7 + i) * 3);
    ctx.lineTo(48, 4);
    ctx.stroke();
    // Pennant on the stern post.
    ctx.strokeStyle = '#2c2118';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-30, -34); ctx.stroke();
    ctx.fillStyle = rival.flag;
    ctx.beginPath();
    ctx.moveTo(-30, -34);
    ctx.lineTo(-30 + 22 + Math.sin(t * 3 + i * 2) * 2.5, -28);
    ctx.lineTo(-30, -22);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  });
  ctx.restore();
}

// Dark foreground reeds framing the bottom corners, so the lake has depth
// in front of the dock as well as behind it.
export function drawForegroundReeds(ctx, palette, t) {
  ctx.save();
  for (const side of [0, 1]) {
    for (let i = 0; i < 15; i++) {
      const baseX = side === 0 ? hash(i * 13 + 2100) * 150 - 18 : 1130 + hash(i * 13 + 2200) * 168;
      const h = 92 + hash(i * 13 + 2101) * 128;
      const sway = Math.sin(t * 0.8 + i * 1.4 + side * 3) * 7;
      ctx.strokeStyle = palette.dark > 0.4 ? 'rgba(8,22,18,0.92)' : 'rgba(24,54,38,0.88)';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(baseX, 724);
      ctx.quadraticCurveTo(baseX + sway * 0.35, 724 - h * 0.6, baseX + sway, 724 - h);
      ctx.stroke();
      if (i % 4 === 0) {
        ctx.fillStyle = palette.dark > 0.4 ? 'rgba(26,18,10,0.95)' : 'rgba(84,58,32,0.95)';
        ctx.beginPath();
        ctx.ellipse(baseX + sway, 724 - h - 13, 5.5, 19, sway * 0.012, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawWeather(ctx, palette, t, weatherId) {
  ctx.save();
  if (weatherId === 'rain') {
    ctx.strokeStyle = 'rgba(200,225,245,0.5)';
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    for (let i = 0; i < 150; i++) {
      const x = (hash(i * 3 + 1100) * 1400 + t * 190) % 1360 - 40;
      const y = (hash(i * 3 + 1101) * 760 + t * 620) % 760 - 20;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 24); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(220,240,252,0.4)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 42; i++) {
      const x = 430 + hash(i * 7 + 1200) * 820;
      const y = 438 + hash(i * 7 + 1201) * 88;
      const r = 4 + ((t * 26 + i * 7) % 17);
      ctx.globalAlpha = 0.45 * (1 - r / 21);
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(28,42,60,0.20)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  } else if (weatherId === 'mist') {
    for (let i = 0; i < 9; i++) {
      const x = ((hash(i + 1300) * 1500 + t * (9 + i * 2)) % 1660) - 190;
      const y = 210 + i * 42 + Math.sin(t * 0.4 + i) * 7;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 300);
      g.addColorStop(0, 'rgba(238,244,248,0.38)');
      g.addColorStop(1, 'rgba(238,244,248,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(x, y, 300, 34, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (weatherId === 'wind') {
    ctx.strokeStyle = 'rgba(240,248,252,0.38)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const x = ((hash(i + 1400) * 1500 + t * 260) % 1560) - 140;
      const y = 120 + hash(i + 1401) * 430;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 44, y - 7, x + 92, y + Math.sin(t * 3 + i) * 4);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawSpotDressing(ctx, palette, t, spotId, layer) {
  if (spotId === 'reeds') drawReeds(ctx, palette, t, layer);
  else if (spotId === 'lilies') drawLilyPads(ctx, palette, t, layer);
  else if (spotId === 'falls') drawFalls(ctx, palette, t, layer);
  else if (spotId === 'inlet') drawInlet(ctx, palette, t, layer);
  else if (spotId === 'narrows') drawPineNarrows(ctx, palette, t, layer);
  else if (spotId === 'orchard') drawDrownedOrchard(ctx, palette, t, layer);
  else if (spotId === 'shelf') drawObsidianShelf(ctx, palette, t, layer);
  else drawChannelMarks(ctx, palette, t, layer);
}

// Pine Narrows: drowned trunks standing in the water, shade and ambush.
function drawPineNarrows(ctx, palette, t, layer) {
  ctx.save();
  if (layer === 'back') {
    for (let i = 0; i < 9; i++) {
      const x = 560 + i * 82 + hash(i + 2300) * 34;
      const top = 300 + hash(i + 2301) * 66;
      const lean = (hash(i + 2302) - 0.5) * 22;
      ctx.strokeStyle = palette.dark > 0.5 ? '#1c1712' : '#4a3826';
      ctx.lineWidth = 11 - (i % 3) * 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, 560);
      ctx.quadraticCurveTo(x + lean * 0.4, (top + 560) / 2, x + lean, top);
      ctx.stroke();
      ctx.lineWidth = 4.5;
      for (let b = 0; b < 3; b++) {
        const by = top + 26 + b * 34;
        const dir = b % 2 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(x + lean * (1 - b * 0.22), by);
        ctx.quadraticCurveTo(x + lean + dir * 30, by - 12, x + lean + dir * 48, by - 26);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.20)';
      ctx.beginPath();
      ctx.ellipse(x, cutTopY(x) + 4 + Math.sin(t * 1.2 + i) * 2, 27, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = palette.dark > 0.5 ? 'rgba(10,26,22,0.5)' : 'rgba(30,70,52,0.34)';
    ctx.beginPath(); ctx.ellipse(920, 520, 380, 90, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    drawReeds(ctx, palette, t, 'front');
  }
  ctx.restore();
}

// Drowned Orchard: apple crowns breaking the surface, fruit bobbing.
function drawDrownedOrchard(ctx, palette, t, layer) {
  ctx.save();
  if (layer === 'back') {
    for (let i = 0; i < 7; i++) {
      const x = 580 + i * 104 + hash(i + 2400) * 40;
      const y = 472 + (i % 3) * 30;
      const r = 44 + hash(i + 2401) * 26;
      ctx.strokeStyle = palette.dark > 0.5 ? '#241a12' : '#54402c';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(x, y + 58);
      ctx.quadraticCurveTo(x + 8, y + 18, x, y - r * 0.4);
      ctx.stroke();
      for (let c = 0; c < 6; c++) {
        const cx = x + (hash(i * 7 + c + 2410) - 0.5) * r * 1.5;
        const cy = y - r * 0.42 + (hash(i * 7 + c + 2420) - 0.5) * r * 0.7 + Math.sin(t * 0.9 + i + c) * 2;
        ctx.fillStyle = palette.dark > 0.5 ? 'rgba(22,48,34,0.94)' : 'rgba(58,110,66,0.94)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 0.46, r * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let a = 0; a < 7; a++) {
        const ax = x + (hash(i * 11 + a + 2430) - 0.5) * r * 1.6;
        const ay = y - r * 0.4 + (hash(i * 11 + a + 2440) - 0.4) * r * 0.8;
        ctx.fillStyle = '#d94f38';
        ctx.beginPath(); ctx.arc(ax, ay, 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath(); ctx.arc(ax - 1.6, ay - 1.8, 1.7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.ellipse(x, y + 34 + Math.sin(t * 1.1 + i) * 2, r * 0.95, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Fallen apples drifting on the surface.
    for (let i = 0; i < 12; i++) {
      const x = 540 + hash(i + 2450) * 700 + Math.sin(t * 0.5 + i * 2) * 6;
      const y = cutTopY(x) + 6 + hash(i + 2451) * 16;
      ctx.fillStyle = '#c94a34';
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(x, y + 3, 12, 3, 0, 0, Math.PI); ctx.stroke();
    }
  } else {
    drawLilyPads(ctx, palette, t, 'front');
  }
  ctx.restore();
}

// Obsidian Shelf: black glass rock, a glowing crack, deep cold water.
function drawObsidianShelf(ctx, palette, t, layer) {
  ctx.save();
  if (layer === 'back') {
    ctx.fillStyle = 'rgba(6,14,26,0.55)';
    ctx.beginPath(); ctx.ellipse(920, 580, 420, 130, 0, 0, Math.PI * 2); ctx.fill();
    for (const [x, y, r] of [[1080, 470, 88], [1180, 500, 62], [620, 458, 40], [960, 452, 48]]) {
      ctx.fillStyle = palette.dark > 0.5 ? '#10141e' : '#232a38';
      ctx.beginPath();
      ctx.moveTo(x - r, y + r * 0.34);
      ctx.lineTo(x - r * 0.55, y - r * 0.5);
      ctx.lineTo(x - r * 0.1, y - r * 0.72);
      ctx.lineTo(x + r * 0.42, y - r * 0.44);
      ctx.lineTo(x + r, y + r * 0.34);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(190,225,245,0.20)';
      ctx.beginPath();
      ctx.moveTo(x - r * 0.1, y - r * 0.72);
      ctx.lineTo(x + r * 0.42, y - r * 0.44);
      ctx.lineTo(x + r * 0.12, y - r * 0.1);
      ctx.lineTo(x - r * 0.3, y - r * 0.34);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y + r * 0.38, r * 1.08, r * 0.16, 0, 0, Math.PI);
      ctx.stroke();
    }
    // A teal crack glowing in the biggest rock, breathing slowly.
    const glow = 0.45 + Math.sin(t * 1.4) * 0.25;
    ctx.strokeStyle = `rgba(127,232,216,${glow})`;
    ctx.lineWidth = 3;
    ctx.shadowColor = '#7fe8d8';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(1040, 428);
    ctx.lineTo(1072, 458); ctx.lineTo(1060, 478); ctx.lineTo(1096, 502);
    ctx.stroke();
    ctx.shadowBlur = 0;
  } else {
    drawReeds(ctx, palette, t, 'front');
  }
  ctx.restore();
}

function drawFalls(ctx, palette, t, layer) {
  ctx.save();
  if (layer === 'back') {
    // Cliff and waterfall on the right shore, foam pool beneath.
    ctx.fillStyle = palette.dark > 0.5 ? '#26303e' : '#54687a';
    ctx.beginPath();
    ctx.moveTo(1060, 398); ctx.lineTo(1108, 210); ctx.lineTo(1210, 168);
    ctx.lineTo(1280, 220); ctx.lineTo(1280, 398); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.moveTo(1108, 210); ctx.lineTo(1160, 300); ctx.lineTo(1128, 398); ctx.lineTo(1060, 398);
    ctx.closePath(); ctx.fill();
    for (let i = 0; i < 22; i++) {
      const x = 1136 + hash(i + 1500) * 62;
      const speed = 0.55 + hash(i + 1501) * 0.5;
      const y = 196 + ((hash(i + 1502) + t * speed) % 1) * 208;
      ctx.strokeStyle = `rgba(235,248,252,${0.35 + hash(i + 1503) * 0.5})`;
      ctx.lineWidth = 2.6 + hash(i + 1504) * 3;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 4, y + 44); ctx.stroke();
    }
    for (let i = 0; i < 30; i++) {
      const x = 1080 + hash(i * 5 + 1600) * 190;
      const y = 410 + hash(i * 5 + 1601) * 66 + Math.sin(t * 2.4 + i) * 2.5;
      ctx.fillStyle = 'rgba(240,250,252,0.75)';
      ctx.beginPath(); ctx.ellipse(x, y, 13 + hash(i + 1602) * 20, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    }
    const spray = ctx.createRadialGradient(1170, 410, 0, 1170, 410, 150);
    spray.addColorStop(0, 'rgba(238,248,252,0.34)');
    spray.addColorStop(1, 'rgba(238,248,252,0)');
    ctx.fillStyle = spray;
    ctx.fillRect(1000, 260, 340, 300);
  } else {
    drawReeds(ctx, palette, t, 'front');
  }
  ctx.restore();
}

function drawInlet(ctx, palette, t, layer) {
  ctx.save();
  if (layer === 'back') {
    // Warm spring: steam curls, amber shallows, smooth stones.
    for (let i = 0; i < 12; i++) {
      const x = 820 + hash(i + 1700) * 380;
      const rise = ((hash(i + 1701) + t * 0.12) % 1);
      const y = 500 - rise * 130;
      ctx.globalAlpha = 0.20 * (1 - rise);
      ctx.fillStyle = '#f6ead2';
      ctx.beginPath();
      ctx.ellipse(x + Math.sin(t + i * 2) * 14, y, 26 + rise * 42, 11 + rise * 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(242,178,52,0.14)';
    ctx.beginPath(); ctx.ellipse(990, 560, 270, 74, 0, 0, Math.PI * 2); ctx.fill();
    for (const [x, y, r] of [[1120, 470, 38], [600, 452, 24], [1210, 500, 28]]) {
      ctx.fillStyle = palette.dark > 0.5 ? '#3a3430' : '#7a6a5c';
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.52, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,220,150,0.35)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.16, -0.4, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    drawReeds(ctx, palette, t, 'front');
  }
  ctx.restore();
}

function drawReeds(ctx, palette, t, layer) {
  const front = layer === 'front';
  const baseY = front ? 712 : 560;
  const count = front ? 16 : 22;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = front ? 1080 + hash(i * 11 + 600) * 210 : 520 + hash(i * 11 + 620) * 700;
    const h = (front ? 120 : 78) + hash(i * 11 + 601) * 70;
    const sway = Math.sin(t * 0.9 + i * 1.3) * 6;
    ctx.strokeStyle = palette.dark > 0.5 ? '#1d3a2c' : '#3d6b45';
    ctx.lineWidth = front ? 5 : 3.4;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.6, x + sway, baseY - h);
    ctx.stroke();
    if (i % 3 === 0) {
      ctx.fillStyle = palette.dark > 0.5 ? '#3a2c1c' : '#6b4a2a';
      ctx.beginPath();
      ctx.ellipse(x + sway, baseY - h - 12, 5, 17, sway * 0.01, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawLilyPads(ctx, palette, t, layer) {
  const front = layer === 'front';
  const count = front ? 7 : 13;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = front ? 900 + hash(i * 13 + 700) * 370 : 500 + hash(i * 13 + 720) * 720;
    const y = front ? cutTopY(x) + 18 + hash(i * 13 + 701) * 26 : 458 + hash(i * 13 + 721) * 52;
    const r = (front ? 33 : 27) + hash(i * 13 + 702) * 20;
    const bob = Math.sin(t * 0.8 + i * 2.2) * 2;
    ctx.fillStyle = palette.dark > 0.5 ? '#1e4034' : '#3f7d52';
    ctx.beginPath();
    ctx.moveTo(x, y + bob);
    ctx.ellipse(x, y + bob, r, r * 0.34, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(x, y + bob, r * 0.72, r * 0.24, 0, 0.5, Math.PI * 1.7);
    ctx.stroke();
    if (i % 4 === 1) {
      // A pale lotus flower.
      ctx.fillStyle = palette.dark > 0.5 ? '#c9a8c4' : '#f6c8dc';
      for (let p = -2; p <= 2; p++) {
        ctx.beginPath();
        ctx.ellipse(x + p * 7, y + bob - 8 - (2 - Math.abs(p)) * 3, 6.5, 11, p * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath(); ctx.arc(x, y + bob - 9, 4.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawChannelMarks(ctx, palette, t, layer) {
  ctx.save();
  if (layer === 'back') {
    // Rocks at the drop-off and a mooring buoy marking deep water.
    for (const [x, y, r] of [[1055, 452, 44], [1120, 466, 30], [540, 448, 26]]) {
      ctx.fillStyle = palette.dark > 0.5 ? '#26303e' : '#5d6b78';
      ctx.beginPath();
      ctx.moveTo(x - r, y + r * 0.3);
      ctx.lineTo(x - r * 0.4, y - r * 0.55);
      ctx.lineTo(x + r * 0.35, y - r * 0.4);
      ctx.lineTo(x + r, y + r * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y + r * 0.34, r * 1.12, r * 0.18, 0, 0, Math.PI);
      ctx.stroke();
    }
    const bob = Math.sin(t * 1.3) * 4;
    ctx.fillStyle = '#c94f38';
    ctx.beginPath();
    ctx.moveTo(880, 482 + bob);
    ctx.lineTo(902, 524 + bob);
    ctx.lineTo(858, 524 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4ead8';
    ctx.fillRect(866, 504 + bob, 28, 8);
    if (palette.dark > 0.3) {
      const blink = (Math.sin(t * 2.6) > 0.55) ? 0.95 : 0.12;
      ctx.globalAlpha = blink;
      ctx.shadowColor = '#ffdf7a';
      ctx.shadowBlur = 26;
      ctx.fillStyle = '#ffdf7a';
      ctx.beginPath(); ctx.arc(880, 476 + bob, 6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    }
  } else {
    drawReeds(ctx, palette, t, 'front');
  }
  ctx.restore();
}

function drawFireflies(ctx, t, dark) {
  ctx.save();
  for (let i = 0; i < 26; i++) {
    const x = 420 + hash(i * 17 + 800) * 820 + Math.sin(t * 0.5 + i * 2.7) * 26;
    const y = 424 + hash(i * 17 + 801) * 76 + Math.cos(t * 0.7 + i * 1.9) * 10;
    const pulse = Math.max(0, Math.sin(t * 1.8 + i * 3.1));
    ctx.globalAlpha = dark * pulse * 0.9;
    ctx.shadowColor = '#ffe98a';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#ffe98a';
    ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawBirds(ctx, palette, t, hour) {
  if (hour < 6 || hour > 19.5) return;
  ctx.save();
  ctx.strokeStyle = palette.dark > 0.3 ? 'rgba(20,24,40,0.8)' : 'rgba(38,52,72,0.75)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const x = ((hash(i + 900) * 1400 + t * (16 + i * 3)) % 1500) - 110;
    const y = 86 + hash(i + 901) * 110 + Math.sin(t + i * 2) * 5;
    const flap = Math.sin(t * 6 + i * 1.8) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 13, y + flap);
    ctx.quadraticCurveTo(x - 4, y - 4, x, y);
    ctx.quadraticCurveTo(x + 4, y - 4, x + 13, y + flap);
    ctx.stroke();
  }
  ctx.restore();
}


// Festival bunting: two striped poles over the dock and a second strand
// running off along the shore, pennants in the cup colours. Drawn behind
// the angler and the hooked fish, in front of the mountains and falls,
// so the Festival Cup identity is in every scene — cover, bite, and the
// strip of lake left visible beside the log and shop panels.
const BUNTING_COLOURS = ['#e4572e', '#f2b234', '#2a9d8f', '#f4ead8', '#7b5ea7', '#e88ca0'];

function drawBuntingStrand(ctx, t, x0, y0, cx, cy, x1, y1, count, pw, ph, colourOffset) {
  const point = (u) => ({
    x: (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * x1,
    y: (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y1,
  });
  ctx.save();
  ctx.strokeStyle = 'rgba(44,33,24,0.85)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const p = point(u);
    const sway = Math.sin(t * 2.1 + i * 1.35 + colourOffset) * 0.07;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(sway);
    ctx.fillStyle = BUNTING_COLOURS[(i + colourOffset) % BUNTING_COLOURS.length];
    ctx.beginPath();
    ctx.moveTo(-pw / 2, 0);
    ctx.lineTo(pw / 2, 0);
    ctx.lineTo(0, ph);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(pw / 2, 0);
    ctx.lineTo(0, ph);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawFestivalBunting(ctx, palette, t) {
  ctx.save();
  // The far strand first, so the dock strand overlaps it at the pole.
  drawBuntingStrand(ctx, t, 462, 248, 884, 304, 1288, 200, 17, 23, 28, 3);
  drawBuntingStrand(ctx, t, 30, 248, 246, 320, 462, 248, 13, 27, 33, 0);
  // Striped festival poles: one at the sign end of the dock, one moored
  // off the dock's end with its foot in the cutaway surface band.
  for (const px of [30, 462]) {
    const baseY = px === 30 ? VIEW.dockY - 10 : cutTopY(px) + 46;
    for (let i = 0; i < 9; i++) {
      const y = 248 + i * ((baseY - 248) / 9);
      ctx.fillStyle = i % 2 ? '#f4ead8' : '#c94f38';
      if (palette.dark > 0.5) ctx.fillStyle = i % 2 ? '#b8a888' : '#8f3a2a';
      ctx.fillRect(px - 4.5, y, 9, (baseY - 248) / 9 + 1);
    }
    ctx.fillStyle = '#f2b234';
    ctx.beginPath(); ctx.arc(px, 242, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = BUNTING_COLOURS[px === 30 ? 2 : 4];
    ctx.beginPath();
    ctx.moveTo(px, 236);
    ctx.lineTo(px + 24 + Math.sin(t * 3 + px) * 2.5, 243);
    ctx.lineTo(px, 250);
    ctx.closePath(); ctx.fill();
    if (px === 462) {
      ctx.strokeStyle = 'rgba(255,252,240,0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(px, cutTopY(px) + 5 + Math.sin(t * 1.4) * 1.6, 26, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// The dock, lantern post, bucket, spot sign and the angler. Returns the rod
// tip so the caller can tie the line to it. rodAngle/rodBend drive the pose:
// charging pulls back, a hooked fish bends the rod deep.
export function drawDockAndAngler(ctx, palette, t, opts) {
  const { dockY, anglerX } = VIEW;
  drawFestivalBunting(ctx, palette, t);
  ctx.save();

  // Dock posts down through the cutaway bands, cross-braced below the
  // waterline with algae at the surface band — the dock's underwater
  // structure is part of the cross-section.
  ctx.strokeStyle = palette.dark > 0.5 ? 'rgba(36,26,18,0.9)' : 'rgba(76,56,38,0.9)';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (const [ax, bx] of [[43, 157], [157, 269], [269, 381]]) {
    ctx.beginPath(); ctx.moveTo(ax, dockY + 26); ctx.lineTo(bx, dockY + 104); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx, dockY + 26); ctx.lineTo(ax, dockY + 104); ctx.stroke();
  }
  ctx.fillStyle = palette.dark > 0.5 ? '#2c2118' : '#4c3826';
  for (const px of [36, 150, 262, 374]) {
    ctx.fillRect(px, dockY, 15, 150);
    ctx.fillStyle = 'rgba(74,152,104,0.55)';
    ctx.fillRect(px, cutTopY(px) + 2, 15, 13);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.ellipse(px + 7, dockY + 128 + Math.sin(t * 1.2 + px) * 2, 24, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.dark > 0.5 ? '#2c2118' : '#4c3826';
  }
  // Planks.
  for (let i = 0; i < 7; i++) {
    const x = -6 + i * 60;
    ctx.fillStyle = i % 2 ? (palette.dark > 0.5 ? '#4a3626' : '#7a5a3c') : (palette.dark > 0.5 ? '#54402c' : '#86664a');
    ctx.fillRect(x, dockY - 12, 57, 15);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x, dockY - 1, 57, 3);
  }
  ctx.fillStyle = palette.dark > 0.5 ? '#3c2c1e' : '#64482e';
  ctx.fillRect(-6, dockY + 3, 424, 12);

  drawSpotSign(ctx, palette, opts.spotName);
  drawBucketAndCrate(ctx, palette, t, opts.bucketFish);
  drawDockCat(ctx, palette, t);
  drawTackleAndNet(ctx, palette, t);
  const lanternGlow = drawLanternPost(ctx, palette, t, opts.lanternLevel);
  const rodTip = drawAngler(ctx, palette, t, opts);
  ctx.restore();
  return { rodTip, lanternGlow };
}

function drawSpotSign(ctx, palette, spotName) {
  ctx.save();
  ctx.fillStyle = palette.dark > 0.5 ? '#3c2c1e' : '#64482e';
  ctx.fillRect(58, VIEW.dockY - 92, 10, 92);
  ctx.fillStyle = palette.dark > 0.5 ? '#5c4630' : '#8a6a48';
  roundRect(ctx, 14, VIEW.dockY - 128, 172, 44, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  roundRect(ctx, 14, VIEW.dockY - 128, 172, 44, 7);
  ctx.stroke();
  ctx.fillStyle = '#f6ead2';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(spotName, 100, VIEW.dockY - 100);
  ctx.restore();
}

function drawBucketAndCrate(ctx, palette, t, bucketFish) {
  const y = VIEW.dockY - 12;
  ctx.save();
  // Crate.
  ctx.fillStyle = palette.dark > 0.5 ? '#4a3626' : '#7a5a3c';
  ctx.fillRect(196, y - 34, 52, 34);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  ctx.strokeRect(196, y - 34, 52, 34);
  ctx.beginPath();
  ctx.moveTo(196, y - 17); ctx.lineTo(248, y - 17);
  ctx.stroke();
  // Bucket with the day's catch tails showing.
  ctx.fillStyle = palette.dark > 0.5 ? '#3d4a56' : '#6d7f8c';
  ctx.beginPath();
  ctx.moveTo(330, y - 40);
  ctx.lineTo(372, y - 40);
  ctx.lineTo(366, y);
  ctx.lineTo(336, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(160,210,225,0.85)';
  ctx.beginPath();
  ctx.ellipse(351, y - 40, 21, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (bucketFish > 0) {
    for (let i = 0; i < Math.min(3, bucketFish); i++) {
      const fx = 340 + i * 11;
      const wig = Math.sin(t * 5 + i * 2.4) * 3;
      ctx.fillStyle = ['#e07b2a', '#7d93a5', '#c47f3d'][i];
      ctx.beginPath();
      ctx.moveTo(fx, y - 40);
      ctx.lineTo(fx - 6 + wig, y - 58);
      ctx.lineTo(fx + 7 + wig, y - 56);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

// The dock cat: sits by the bucket, tail flicking, eyes on every splash.
function drawDockCat(ctx, palette, t) {
  const x = 150, y = VIEW.dockY - 12;
  const fur = palette.dark > 0.5 ? '#3a343c' : '#5d5468';
  const cream = palette.dark > 0.5 ? '#c9bcc4' : '#f0e4dc';
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x + 4, y + 3, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
  const flick = Math.sin(t * 2.6) * 9;
  ctx.strokeStyle = fur;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 6);
  ctx.quadraticCurveTo(x - 40, y - 10, x - 38 + flick, y - 38);
  ctx.stroke();
  ctx.fillStyle = fur;
  ctx.beginPath(); ctx.ellipse(x, y - 20, 21, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = cream;
  ctx.beginPath(); ctx.ellipse(x + 7, y - 14, 11, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = fur;
  ctx.beginPath(); ctx.arc(x + 8, y - 50, 15, 0, Math.PI * 2); ctx.fill();
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + 8 + s * 12, y - 60);
    ctx.lineTo(x + 8 + s * 15, y - 76);
    ctx.lineTo(x + 8 + s * 3, y - 65);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8a8b8';
    ctx.beginPath();
    ctx.moveTo(x + 8 + s * 10, y - 62);
    ctx.lineTo(x + 8 + s * 13, y - 71);
    ctx.lineTo(x + 8 + s * 5, y - 64);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = fur;
  }
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.ellipse(x + 15, y - 51, 3.2, 4.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a141c';
  ctx.beginPath(); ctx.ellipse(x + 16, y - 51, 1.3, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a8b8';
  ctx.beginPath(); ctx.arc(x + 22, y - 45, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(240,240,240,0.75)';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 20, y - 46 + i * 3);
    ctx.lineTo(x + 36, y - 50 + i * 5);
    ctx.stroke();
  }
  ctx.fillStyle = fur;
  ctx.beginPath(); ctx.ellipse(x + 16, y - 2, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawTackleAndNet(ctx, palette, t) {
  const y = VIEW.dockY - 12;
  ctx.save();
  // Tackle box with brass latch, rope coil, landing net leaning on the post.
  ctx.fillStyle = palette.dark > 0.5 ? '#2e4a44' : '#3f6b5e';
  roundRect(ctx, 88, y - 30, 54, 30, 5); ctx.fill();
  ctx.fillStyle = palette.dark > 0.5 ? '#3a5c54' : '#4f8272';
  roundRect(ctx, 88, y - 38, 54, 12, 5); ctx.fill();
  ctx.fillStyle = '#c9a83c';
  ctx.fillRect(108, y - 30, 13, 10);
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(252, y - 4 - i * 3, 22 - i * 4, 6.5 - i, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = '#8a6a48';
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(416, y); ctx.lineTo(440, y - 92); ctx.stroke();
  ctx.strokeStyle = 'rgba(220,235,240,0.8)';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(446, y - 112, 25, 32, 0.35, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(220,235,240,0.45)';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(446 + i * 9 - 11, y - 140);
    ctx.lineTo(446 + i * 9 + 11, y - 84);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(422, y - 112 + i * 11);
    ctx.lineTo(470, y - 112 + i * 11);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLanternPost(ctx, palette, t, lanternLevel) {
  const x = 404, topY = VIEW.dockY - 150;
  ctx.save();
  ctx.fillStyle = palette.dark > 0.5 ? '#2c2118' : '#4c3826';
  ctx.fillRect(x - 5, topY, 10, 150);
  ctx.fillRect(x - 5, topY, 34, 8);
  const lit = lanternLevel > 0 && palette.dark > 0.18;
  const lx = x + 26, ly = topY + 30;
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(lx, topY + 8); ctx.lineTo(lx, ly - 14); ctx.stroke();
  if (lit) {
    const flicker = 0.92 + Math.sin(t * 9) * 0.05 + Math.sin(t * 23) * 0.03;
    const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, 150 * flicker);
    glow.addColorStop(0, 'rgba(255,196,96,0.55)');
    glow.addColorStop(0.4, 'rgba(255,170,70,0.22)');
    glow.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 160, ly - 160, 320, 320);
    // Light pool on the water.
    ctx.fillStyle = 'rgba(255,190,100,0.16)';
    ctx.beginPath();
    ctx.ellipse(lx + 26, VIEW.dockY + 66, 96, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2e2a26';
  roundRect(ctx, lx - 11, ly - 15, 22, 30, 4);
  ctx.fill();
  ctx.fillStyle = lit ? '#ffd76a' : '#8a94a0';
  roundRect(ctx, lx - 7, ly - 11, 14, 22, 3);
  ctx.fill();
  if (lit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(lx, ly + 2, 3.6, 7 + Math.sin(t * 11) * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  return lit ? { x: lx, y: ly } : null;
}

function drawAngler(ctx, palette, t, opts) {
  const x = VIEW.anglerX;
  const feetY = VIEW.dockY - 12;
  const dark = palette.dark;
  const coat = dark > 0.5 ? '#7a3b2e' : '#b3543a';
  const coatDark = dark > 0.5 ? '#5c2c22' : '#8f4230';
  const trousers = dark > 0.5 ? '#2c3644' : '#41536b';
  const skin = dark > 0.5 ? '#c99a76' : '#e8b58c';
  const lean = opts.lean ?? 0;
  const breathe = Math.sin(t * 1.6) * 1.4;
  const hipY = feetY - 78;
  const shoulderX = x + 6 + lean * 16;
  const shoulderY = feetY - 138 + breathe;

  ctx.save();
  // Soft shadow on the planks.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(x + 8, feetY + 4, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs and boots, braced when fighting a fish.
  ctx.strokeStyle = trousers;
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 2, hipY);
  ctx.lineTo(x - 14 - lean * 8, feetY - 8);
  ctx.moveTo(x + 8, hipY);
  ctx.lineTo(x + 26 + lean * 10, feetY - 8);
  ctx.stroke();
  ctx.fillStyle = '#33302c';
  ctx.beginPath();
  ctx.ellipse(x - 12 - lean * 8, feetY - 3, 15, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 31 + lean * 10, feetY - 3, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Coat body.
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 17, hipY + 16);
  ctx.bezierCurveTo(x - 20, shoulderY + 18, shoulderX - 17, shoulderY - 4, shoulderX - 4, shoulderY - 8);
  ctx.bezierCurveTo(shoulderX + 18, shoulderY - 4, x + 24, hipY - 6, x + 20, hipY + 18);
  ctx.bezierCurveTo(x + 6, hipY + 26, x - 8, hipY + 26, x - 17, hipY + 16);
  ctx.fill();
  ctx.fillStyle = coatDark;
  ctx.fillRect(x - 16, hipY + 8, 36, 7);
  // Scarf.
  ctx.fillStyle = dark > 0.5 ? '#c9a83c' : '#e8c84a';
  ctx.beginPath();
  ctx.ellipse(shoulderX + 3, shoulderY - 6, 15, 7.5, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(shoulderX - 8, shoulderY - 2);
  ctx.quadraticCurveTo(shoulderX - 20, shoulderY + 26 + Math.sin(t * 2.2) * 3, shoulderX - 13, shoulderY + 44);
  ctx.lineTo(shoulderX - 2, shoulderY + 40);
  ctx.quadraticCurveTo(shoulderX - 6, shoulderY + 18, shoulderX + 2, shoulderY + 2);
  ctx.fill();

  // Head and wide-brim hat.
  const headX = shoulderX + 7, headY = shoulderY - 30 + breathe * 0.5;
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(headX, headY, 15.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = dark > 0.5 ? '#4c5a3c' : '#66773c';
  ctx.beginPath();
  ctx.ellipse(headX + 2, headY - 11, 27, 7, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(headX, headY - 17, 15, 10, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath(); ctx.arc(headX + 9, headY + 1, 2.2, 0, Math.PI * 2); ctx.fill();
  // Nose, smile, rosy cheek, grey beard under the chin.
  ctx.strokeStyle = 'rgba(120,70,40,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(headX + 13, headY + 2); ctx.lineTo(headX + 16, headY + 6); ctx.stroke();
  ctx.beginPath(); ctx.arc(headX + 8, headY + 7, 5, 0.2, 1.5); ctx.stroke();
  ctx.fillStyle = 'rgba(232,130,110,0.45)';
  ctx.beginPath(); ctx.ellipse(headX + 6, headY + 7, 5, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = dark > 0.5 ? '#8a8a94' : '#c8c8d0';
  ctx.beginPath();
  ctx.ellipse(headX + 6, headY + 15, 10, 8, 0.3, 0, Math.PI);
  ctx.fill();
  // Coat buttons and pocket.
  ctx.fillStyle = '#f0d48a';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(shoulderX + 13, shoulderY + 16 + i * 18, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = coatDark;
  ctx.lineWidth = 2.2;
  ctx.strokeRect(x - 13, hipY - 16, 17, 14);

  // Rod: handle in both hands, blank bending under load.
  const handX = shoulderX + 30 + lean * 8;
  const handY = shoulderY + 26;
  const angle = opts.rodAngle ?? -0.62;
  const bend = opts.rodBend ?? 0;
  const rodLen = 318;
  const buttX = handX - Math.cos(angle) * 34;
  const buttY = handY - Math.sin(angle) * 34;
  const tipStraightX = handX + Math.cos(angle) * rodLen;
  const tipStraightY = handY + Math.sin(angle) * rodLen;
  // The tip is pulled toward the fish (down-right) as bend grows.
  const tipX = tipStraightX - bend * 86;
  const tipY = tipStraightY + bend * 128;
  const ctrlX = handX + Math.cos(angle) * rodLen * 0.58 - bend * 14;
  const ctrlY = handY + Math.sin(angle) * rodLen * 0.58 + bend * 34;

  // Back arm.
  ctx.strokeStyle = coatDark;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 4, shoulderY + 8);
  ctx.quadraticCurveTo(shoulderX + 12, shoulderY + 34, buttX + 12, buttY - 2);
  ctx.stroke();

  ctx.strokeStyle = '#5c4630';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(buttX, buttY);
  ctx.lineTo(handX + Math.cos(angle) * 26, handY + Math.sin(angle) * 26);
  ctx.stroke();
  ctx.strokeStyle = dark > 0.5 ? '#8a6a48' : '#a87f52';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
  ctx.stroke();
  // Reel under the handle.
  ctx.fillStyle = '#c9a83c';
  ctx.beginPath(); ctx.arc(handX - 4, handY + 13, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6a1e';
  ctx.beginPath(); ctx.arc(handX - 4, handY + 13, 3.6, 0, Math.PI * 2); ctx.fill();

  // Front arm to the grip.
  ctx.strokeStyle = coat;
  ctx.lineWidth = 12.5;
  ctx.beginPath();
  ctx.moveTo(shoulderX + 8, shoulderY + 10);
  ctx.quadraticCurveTo(shoulderX + 30, shoulderY + 30, handX + 6, handY - 2);
  ctx.stroke();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(handX + 7, handY - 2, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(buttX + 14, buttY - 3, 6, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
  return { x: tipX, y: tipY };
}

// The line from rod tip to bobber/fish: slack curves sag, a tight line is
// nearly straight and warms toward red as tension climbs.
export function drawFishingLine(ctx, from, to, tension, t) {
  const sag = (1 - Math.min(1, tension)) * 46;
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2 + sag;
  ctx.save();
  const heat = Math.max(0, (tension - 0.62) / 0.38);
  ctx.strokeStyle = heat > 0
    ? `rgba(${240},${Math.round(240 - heat * 150)},${Math.round(240 - heat * 190)},0.95)`
    : 'rgba(244,248,252,0.88)';
  ctx.lineWidth = 1.8 + tension * 1.1;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo(midX, midY, to.x, to.y);
  ctx.stroke();
  ctx.restore();
}

export function drawBobber(ctx, x, y, t, sunk) {
  const bob = sunk ? 7 : Math.sin(t * 2.1) * 2.4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(t * 1.7) * 0.14);
  ctx.fillStyle = '#f4ead8';
  ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d94f38';
  ctx.beginPath(); ctx.arc(0, 0, 12, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(-1.8, -22, 3.6, 11);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(0, -23, 4.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawRipple(ctx, x, y, radius, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#eaf6fb';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius * 0.3, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawSplashParticles(ctx, particles) {
  ctx.save();
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.colour ?? '#eaf6fb';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A snag the hooked fish must be steered clear of: a rock or a drowned
// log breaking the surface, with a warning ring while it is still ahead.
export function drawSnag(ctx, x, y, kind, t, warning) {
  ctx.save();
  // The rooted part below the surface, seen in the cutaway: a rock
  // column tapering into the midwater, or a drowned log's root fan.
  // Steering clear matters because this is what the line drags over.
  if (kind === 'log') {
    ctx.strokeStyle = 'rgba(44,32,20,0.92)';
    ctx.lineCap = 'round';
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 4);
    ctx.quadraticCurveTo(x + 2, y + 44, x - 12, y + 82);
    ctx.stroke();
    ctx.lineWidth = 5.5;
    for (const [dx, dy] of [[-38, 66], [-18, 88], [14, 84], [34, 58]]) {
      ctx.beginPath();
      ctx.moveTo(x - 4, y + 34);
      ctx.quadraticCurveTo(x + dx * 0.5, y + dy * 0.72, x + dx, y + dy);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(74,152,104,0.6)';
    ctx.lineWidth = 3.4;
    for (let i = 0; i < 4; i++) {
      const rx = x - 26 + i * 17;
      ctx.beginPath();
      ctx.moveTo(rx, y + 58 + (i % 2) * 16);
      ctx.quadraticCurveTo(rx + Math.sin(t + i * 2) * 5, y + 34, rx + Math.sin(t * 1.2 + i) * 7, y + 16);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = 'rgba(36,46,58,0.94)';
    ctx.beginPath();
    ctx.moveTo(x - 36, y + 6);
    ctx.lineTo(x - 20, y + 62);
    ctx.lineTo(x - 8, y + 98);
    ctx.lineTo(x + 18, y + 92);
    ctx.lineTo(x + 30, y + 44);
    ctx.lineTo(x + 38, y + 6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(90,104,120,0.5)';
    ctx.beginPath();
    ctx.moveTo(x - 20, y + 62);
    ctx.lineTo(x - 2, y + 20);
    ctx.lineTo(x + 16, y + 52);
    ctx.lineTo(x + 4, y + 88);
    ctx.lineTo(x - 8, y + 98);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(74,152,104,0.65)';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const rx = x - 24 + i * 16;
      ctx.beginPath();
      ctx.moveTo(rx, y + 74 - (i % 2) * 18);
      ctx.quadraticCurveTo(rx + Math.sin(t + i * 2.2) * 5, y + 44, rx + Math.sin(t * 1.1 + i) * 7, y + 22);
      ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(10,24,38,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y + 10, 46, 7, 0, 0, Math.PI * 2); ctx.fill();
  if (warning) {
    ctx.strokeStyle = `rgba(217,79,56,${0.55 + Math.sin(t * 6) * 0.3})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y + 6, 52, 14, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (kind === 'log') {
    ctx.fillStyle = '#4a3626';
    ctx.beginPath();
    ctx.ellipse(x, y, 44, 11, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c1e12';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const [dx, dy] of [[-26, -4], [-6, -9], [16, -7], [30, -2]]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, y + dy);
      ctx.lineTo(x + dx - 8, y + dy - 22);
      ctx.stroke();
    }
    ctx.fillStyle = '#6e5238';
    ctx.beginPath(); ctx.ellipse(x - 40, y - 1, 7, 9, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#3d4754';
    ctx.beginPath();
    ctx.moveTo(x - 42, y + 10);
    ctx.lineTo(x - 24, y - 20);
    ctx.lineTo(x - 2, y - 30);
    ctx.lineTo(x + 22, y - 18);
    ctx.lineTo(x + 42, y + 10);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a6878';
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 20);
    ctx.lineTo(x - 2, y - 30);
    ctx.lineTo(x + 10, y - 8);
    ctx.lineTo(x - 12, y - 4);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(240,248,252,0.75)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(x, y + 9, 48, 8, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}
