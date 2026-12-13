// Procedural painting of the 21 reef species. One painter, driven by the
// shape / pattern / colour fields in reef-data.js, so a Blue Tang never
// looks like a seahorse and the cover fish reads at thumbnail size.

import { clamp } from './canvas-helpers.js';

const BODY_RATIO = { reef: 0.46, slim: 0.32, tall: 0.72, round: 0.62, long: 0.2, ray: 0.3, seahorse: 0.5 };

function bodyPath(ctx, len, h, shape) {
  const nose = len * 0.5;
  const tailBase = -len * 0.34;
  ctx.beginPath();
  if (shape === 'tall') {
    ctx.moveTo(nose, 0);
    ctx.bezierCurveTo(len * 0.28, -h * 0.62, -len * 0.18, -h * 0.58, tailBase, -h * 0.16);
    ctx.lineTo(tailBase, h * 0.16);
    ctx.bezierCurveTo(-len * 0.18, h * 0.58, len * 0.28, h * 0.62, nose, 0);
  } else if (shape === 'round') {
    ctx.moveTo(nose, h * 0.08);
    ctx.bezierCurveTo(len * 0.3, -h * 0.58, -len * 0.3, -h * 0.55, tailBase, -h * 0.1);
    ctx.lineTo(tailBase, h * 0.14);
    ctx.bezierCurveTo(-len * 0.28, h * 0.6, len * 0.3, h * 0.58, nose, h * 0.08);
  } else {
    ctx.moveTo(nose, 0);
    ctx.bezierCurveTo(len * 0.3, -h * 0.55, -len * 0.12, -h * 0.52, tailBase, -h * 0.14);
    ctx.lineTo(tailBase, h * 0.14);
    ctx.bezierCurveTo(-len * 0.12, h * 0.52, len * 0.3, h * 0.55, nose, 0);
  }
  ctx.closePath();
}

function paintPattern(ctx, sp, len, h) {
  ctx.save();
  bodyPath(ctx, len, h, sp.shape);
  ctx.clip();
  // Belly light from below, back shade from above.
  const grad = ctx.createLinearGradient(0, -h * 0.6, 0, h * 0.6);
  grad.addColorStop(0, 'rgba(255,255,255,0.28)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0)');
  grad.addColorStop(0.78, sp.belly);
  grad.addColorStop(1, sp.belly);
  ctx.globalAlpha = sp.pattern === 'gradient' ? 0.85 : 0.55;
  ctx.fillStyle = grad;
  ctx.fillRect(-len * 0.55, -h * 0.65, len * 1.1, h * 1.3);
  ctx.globalAlpha = 1;

  ctx.fillStyle = sp.accent;
  if (sp.pattern === 'stripes') {
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 5; i++) {
      const x = len * (0.34 - i * 0.16);
      ctx.beginPath();
      ctx.moveTo(x, -h * 0.62);
      ctx.quadraticCurveTo(x - len * 0.05, 0, x, h * 0.62);
      ctx.lineTo(x - len * 0.055, h * 0.62);
      ctx.quadraticCurveTo(x - len * 0.1, 0, x - len * 0.055, -h * 0.62);
      ctx.closePath();
      ctx.fill();
    }
  } else if (sp.pattern === 'bands') {
    for (let i = 0; i < 3; i++) {
      const x = len * (0.3 - i * 0.27);
      ctx.beginPath();
      ctx.ellipse(x, 0, len * 0.075, h * 0.62, 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(10,30,50,0.55)';
      ctx.lineWidth = Math.max(1.5, len * 0.012);
      ctx.stroke();
    }
  } else if (sp.pattern === 'spots') {
    ctx.globalAlpha = 0.8;
    const rows = [-0.32, -0.12, 0.1, 0.3];
    rows.forEach((ry, r) => {
      for (let i = 0; i < 6; i++) {
        const x = len * (0.36 - i * 0.14) + (r % 2) * len * 0.05;
        ctx.beginPath();
        ctx.arc(x, h * ry, Math.max(2, len * 0.022), 0, Math.PI * 2);
        ctx.fill();
      }
    });
  } else if (sp.pattern === 'saddle') {
    ctx.beginPath();
    ctx.ellipse(-len * 0.02, -h * 0.08, len * 0.3, h * 0.3, -0.15, 0, Math.PI * 2);
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#172554';
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.globalAlpha = 1;

  // Scale lattice, only worth it on a big fish.
  if (len > 110) {
    ctx.strokeStyle = 'rgba(255,255,255,0.20)';
    ctx.lineWidth = 1.6;
    const step = len * 0.075;
    for (let x = -len * 0.3; x < len * 0.42; x += step) {
      for (let y = -h * 0.45; y < h * 0.5; y += step * 0.8) {
        ctx.beginPath();
        ctx.arc(x + ((Math.round(y / step) % 2) * step) / 2, y, step * 0.55, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function paintFins(ctx, sp, len, h, wag) {
  const fin = sp.accent;
  // Tail fin, wagging with the swim cycle.
  ctx.save();
  ctx.translate(-len * 0.34, 0);
  ctx.rotate(wag * 0.22);
  ctx.fillStyle = fin;
  ctx.globalAlpha = 0.95;
  ctx.beginPath();
  if (sp.shape === 'tall' || sp.shape === 'round') {
    ctx.moveTo(0, -h * 0.14);
    ctx.quadraticCurveTo(-len * 0.2, -h * 0.34, -len * 0.22, 0);
    ctx.quadraticCurveTo(-len * 0.2, h * 0.34, 0, h * 0.14);
  } else {
    ctx.moveTo(0, -h * 0.12);
    ctx.quadraticCurveTo(-len * 0.24, -h * 0.52, -len * 0.27, -h * 0.42);
    ctx.quadraticCurveTo(-len * 0.17, 0, -len * 0.27, h * 0.42);
    ctx.quadraticCurveTo(-len * 0.24, h * 0.52, 0, h * 0.12);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,40,60,0.35)';
  ctx.lineWidth = Math.max(1.2, len * 0.008);
  ctx.stroke();
  ctx.restore();

  // Dorsal fin.
  ctx.save();
  ctx.fillStyle = fin;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  const tall = sp.id === 'lionfish' ? 0.55 : 0.3;
  ctx.moveTo(len * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(-len * 0.02, -h * (0.5 + tall), -len * 0.26, -h * 0.36);
  ctx.quadraticCurveTo(-len * 0.04, -h * 0.4, len * 0.18, -h * 0.42);
  ctx.closePath();
  ctx.fill();
  if (sp.id === 'lionfish') {
    ctx.strokeStyle = fin;
    ctx.lineWidth = Math.max(2, len * 0.014);
    for (let i = 0; i < 6; i++) {
      const x = len * (0.14 - i * 0.07);
      ctx.beginPath();
      ctx.moveTo(x, -h * 0.44);
      ctx.lineTo(x - len * 0.05, -h * 0.95);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Pectoral fin, translucent with rays.
  ctx.save();
  ctx.translate(len * 0.14, h * 0.16);
  ctx.rotate(0.5 + wag * 0.25);
  ctx.fillStyle = fin;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-len * 0.2, h * 0.1, -len * 0.24, h * 0.34);
  ctx.quadraticCurveTo(-len * 0.08, h * 0.3, 0, h * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintSeahorse(ctx, sp, len, t) {
  const s = len / 100;
  ctx.save();
  ctx.scale(s, s);
  ctx.strokeStyle = sp.body;
  ctx.lineCap = 'round';
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(18, -38);
  ctx.bezierCurveTo(2, -18, -4, 2, 4, 20);
  ctx.bezierCurveTo(10, 34, 26, 38, 30, 28);
  ctx.bezierCurveTo(33, 20, 24, 16, 20, 22);
  ctx.stroke();
  ctx.strokeStyle = sp.accent;
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(2 - i * 1.5, -26 + i * 13);
    ctx.lineTo(16 - i * 1.5, -22 + i * 13);
    ctx.stroke();
  }
  // Head, snout and coronet.
  ctx.fillStyle = sp.body;
  ctx.beginPath(); ctx.ellipse(22, -42, 13, 10, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(30, -46, 20, 6);
  ctx.beginPath(); ctx.arc(52, -43, 4, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(12 + i * 5, -50);
    ctx.lineTo(14 + i * 5, -60);
    ctx.lineWidth = 3; ctx.strokeStyle = sp.accent; ctx.stroke();
  }
  // Fluttering dorsal fin.
  ctx.fillStyle = 'rgba(253,230,138,0.75)';
  ctx.beginPath();
  ctx.ellipse(-10, -4 + Math.sin(t * 14) * 2, 12, 18, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#12303f';
  ctx.beginPath(); ctx.arc(26, -45, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Paint one fish centred at (x, y), head toward dir (1 = right, -1 = left).
// opts: { angle, alpha, silhouette }
export function paintReefFish(ctx, sp, x, y, len, dir = 1, t = 0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(opts.angle || 0);
  ctx.scale(dir, 1);
  ctx.globalAlpha = opts.alpha ?? 1;
  if (sp.shape === 'seahorse') {
    paintSeahorse(ctx, sp, len, t);
    ctx.restore();
    return;
  }
  const h = len * (BODY_RATIO[sp.shape] || 0.45);
  const wag = Math.sin(t * 6 + x * 0.01);
  paintFins(ctx, sp, len, h, wag);
  bodyPath(ctx, len, h, sp.shape);
  ctx.fillStyle = opts.silhouette || sp.body;
  ctx.fill();
  if (!opts.silhouette) paintPattern(ctx, sp, len, h);
  bodyPath(ctx, len, h, sp.shape);
  ctx.strokeStyle = 'rgba(6,45,66,0.45)';
  ctx.lineWidth = clamp(len * 0.01, 1.2, 3.2);
  ctx.stroke();
  if (!opts.silhouette) {
    // Gill curve, lateral line, eye and mouth.
    ctx.strokeStyle = 'rgba(6,45,66,0.4)';
    ctx.lineWidth = clamp(len * 0.012, 1.2, 3);
    ctx.beginPath();
    ctx.arc(len * 0.3, 0, h * 0.34, -1.1, 1.1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(len * 0.24, -h * 0.05);
    ctx.quadraticCurveTo(-len * 0.05, -h * 0.12, -len * 0.32, 0);
    ctx.stroke();
    const eyeR = clamp(len * 0.04, 2.2, 8.5);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.14, eyeR, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#102a3a';
    ctx.beginPath(); ctx.arc(len * 0.375, -h * 0.14, eyeR * 0.58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(len * 0.39, -h * 0.19, eyeR * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(6,45,66,0.65)';
    ctx.lineWidth = clamp(len * 0.014, 1.4, 3.6);
    ctx.beginPath();
    if (sp.id === 'parrot') {
      ctx.arc(len * 0.47, h * 0.04, len * 0.045, 0.4, 2.4);
    } else {
      ctx.arc(len * 0.44, h * 0.06, len * 0.05, 0.5, 1.9);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// Where the mouth is, for tying the line to a hooked fish.
export function fishMouth(sp, x, y, len, dir = 1, angle = 0) {
  const mx = dir * len * 0.48;
  const my = len * 0.03;
  const cos = Math.cos(angle); const sin = Math.sin(angle);
  return { x: x + mx * cos - my * sin, y: y + mx * sin + my * cos };
}
