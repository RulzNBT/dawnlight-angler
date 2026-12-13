// Small canvas helpers shared by every Reefwright painter.

export const W = 1280;
export const H = 720;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function pill(ctx, x, y, w, h, fill, stroke) {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

export function text(ctx, str, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function wrapText(ctx, str, x, y, maxWidth, lineHeight, size, color, align = 'left', weight = 600) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  const words = String(str).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((ln, i) => text(ctx, ln, x, y + i * lineHeight, size, color, align, weight));
  return lines.length;
}

export function chip(ctx, x, y, label, value, accent = '#0e7490') {
  ctx.font = '700 19px "Trebuchet MS", Verdana, sans-serif';
  const w = ctx.measureText(`${label} ${value}`).width + 34;
  pill(ctx, x, y, w, 38, 'rgba(255,255,255,0.92)', 'rgba(8,80,100,0.25)');
  ctx.beginPath();
  ctx.arc(x + 17, y + 19, 6, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
  text(ctx, label, x + 29, y + 20, 17, '#5b7a86', 'left', 700);
  const lw = ctx.measureText(`${label} `).width;
  text(ctx, value, x + 29 + lw, y + 20, 19, '#083344', 'left', 800);
  return w;
}

export function shadowEllipse(ctx, x, y, rx, ry, alpha = 0.18) {
  ctx.save();
  ctx.fillStyle = `rgba(4,60,80,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
