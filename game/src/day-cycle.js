// day-cycle.js — the lake's light. One fishing day runs 05:30 to 22:00; the
// palette is keyframed by hour and interpolated, so dawn, noon, dusk and the
// lantern-lit night are the same scene under different light.

export const DAY_START_HOUR = 5.5;
export const DAY_END_HOUR = 22;

// Each keyframe: sky top/horizon, far/near mountains, pine forest, water
// surface/deep, sun colour, and how dark the whole scene sits (0 day, 1 night).
const PALETTE_KEYS = [
  { hour: 5.5,  skyTop: '#3d4a72', skyMid: '#8a6a8d', horizon: '#f7b06a', far: '#52527a', near: '#37425e',
    forest: '#1e2c33', waterTop: '#c97e52', waterDeep: '#274b5e', sun: '#ffb347', dark: 0.45, stars: 0.25 },
  { hour: 7,    skyTop: '#5b8fc4', skyMid: '#a8c8e0', horizon: '#ffd9a0', far: '#6d84a8', near: '#42597a',
    forest: '#2c4a3e', waterTop: '#e8b478', waterDeep: '#2e6076', sun: '#ffd76a', dark: 0.08, stars: 0 },
  { hour: 10,   skyTop: '#3f83c2', skyMid: '#8fc3e8', horizon: '#d8ecf4', far: '#7d9bbd', near: '#4d6f92',
    forest: '#2f5c46', waterTop: '#7fb8c9', waterDeep: '#25607c', sun: '#fff3c4', dark: 0, stars: 0 },
  { hour: 15,   skyTop: '#4789c4', skyMid: '#97c6e4', horizon: '#e4f0e8', far: '#7d9bbd', near: '#4d6f92',
    forest: '#2f5c46', waterTop: '#84bcc4', waterDeep: '#266278', sun: '#fff0b8', dark: 0, stars: 0 },
  { hour: 18,   skyTop: '#4a5f9e', skyMid: '#c47a6d', horizon: '#ffb36b', far: '#5c5578', near: '#39415f',
    forest: '#24382f', waterTop: '#d98a54', waterDeep: '#2a4f66', sun: '#ff9a3d', dark: 0.22, stars: 0.05 },
  { hour: 19.5, skyTop: '#2c3260', skyMid: '#7a4a72', horizon: '#e87a52', far: '#403d66', near: '#272f4c',
    forest: '#18261f', waterTop: '#a85f4e', waterDeep: '#1e3f55', sun: '#ff7a3d', dark: 0.55, stars: 0.4 },
  { hour: 21,   skyTop: '#101a38', skyMid: '#26325c', horizon: '#4a4a72', far: '#232c4c', near: '#161f38',
    forest: '#0e1a16', waterTop: '#33506e', waterDeep: '#12283e', sun: '#e8ecf4', dark: 0.9, stars: 1 },
  { hour: 22,   skyTop: '#0c1530', skyMid: '#1e2a4e', horizon: '#3c3c62', far: '#1c2442', near: '#121a30',
    forest: '#0b1612', waterTop: '#2c4763', waterDeep: '#0f2236', sun: '#e8ecf4', dark: 1, stars: 1 },
];

function hexToRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function mixColour(a, b, t) {
  const ca = hexToRgb(a), cb = hexToRgb(b);
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function paletteAtHour(hour) {
  const h = Math.max(DAY_START_HOUR, Math.min(DAY_END_HOUR, hour));
  let i = 0;
  while (i < PALETTE_KEYS.length - 2 && PALETTE_KEYS[i + 1].hour < h) i++;
  const a = PALETTE_KEYS[i], b = PALETTE_KEYS[i + 1];
  const t = (h - a.hour) / (b.hour - a.hour);
  const out = {};
  for (const key of ['skyTop', 'skyMid', 'horizon', 'far', 'near', 'forest', 'waterTop', 'waterDeep', 'sun']) {
    out[key] = mixColour(a[key], b[key], t);
  }
  out.dark = a.dark + (b.dark - a.dark) * t;
  out.stars = a.stars + (b.stars - a.stars) * t;
  out.hour = h;
  return out;
}

export function phaseName(hour) {
  if (hour < 7) return 'Dawn';
  if (hour < 11) return 'Morning';
  if (hour < 15) return 'Midday';
  if (hour < 18) return 'Afternoon';
  if (hour < 20) return 'Dusk';
  return 'Night';
}

export function clockLabel(hour) {
  const h = Math.floor(hour);
  const m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Sun rides an arc from the left peaks to the right; after 19:45 the moon
// takes the same road, smaller and paler. x/y are in canvas coordinates.
export function sunPosition(hour, width, horizonY) {
  const dayT = (hour - 5.5) / (20 - 5.5);
  const moon = hour >= 19.75;
  const t = moon ? (hour - 19.75) / 3.2 : Math.max(0, Math.min(1, dayT));
  const x = width * (0.2 + 0.64 * t);
  const y = horizonY - Math.sin(Math.PI * Math.min(1, t)) * horizonY * 0.78 - 26;
  return { x, y, moon, height: Math.sin(Math.PI * Math.min(1, t)) };
}
