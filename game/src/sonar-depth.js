// sonar-depth.js — the depth strata decision. The lake is three waters
// stacked: a sunlit surface, a mid column and a cold deep. The angler
// picks a stratum on the sonar gauge (key D, or click a band) and the
// bait fishes there: species that live in that layer commit readily,
// neighbours wander in, and fish from the far layer almost never rise.
// The gauge paints live blips so the choice reads at a glance.

import { roundRect } from './scene-painting.js';

export const STRATA = [
  { id: 'surface', name: 'SURFACE', metres: '0–3 m', note: 'sunlit risers and surface hunters' },
  { id: 'mid', name: 'MIDWATER', metres: '3–9 m', note: 'the busy column where most fish cruise' },
  { id: 'deep', name: 'DEEP', metres: '9–14 m', note: 'cold, dark, heavy old fish' },
];

// Which layer each species calls home. Anything unlisted cruises midwater.
const SURFACE_IDS = [
  'glass-minnow', 'petal-sunfish', 'golden-koi', 'fern-dace', 'silver-darter',
  'mistral-whitefish', 'amber-roach', 'cider-bream', 'comet-minnow',
  'saffron-chub', 'thistle-sunfish', 'pearl-darter', 'orchard-warden',
];
const DEEP_IDS = [
  'dusk-catfish', 'lantern-eel', 'old-granite', 'bog-lamprey', 'velvet-tench',
  'root-tench', 'obsidian-eel', 'basalt-catfish', 'hollow-eel',
  'nightjar-catfish', 'glass-leviathan',
];

export function layerOfSpecies(species) {
  if (species.layer) return species.layer;
  if (SURFACE_IDS.includes(species.id)) return 'surface';
  if (DEEP_IDS.includes(species.id)) return 'deep';
  return 'mid';
}

export function strataIndex(strataId) {
  return Math.max(0, STRATA.findIndex((s) => s.id === strataId));
}

// How much the chosen stratum helps or hurts this species committing.
export function strataWeight(species, strataId) {
  const home = layerOfSpecies(species);
  if (home === strataId) return 2.7;
  const distance = Math.abs(strataIndex(home) - strataIndex(strataId));
  return distance === 1 ? 0.65 : 0.16;
}

export function nextStrata(strataId) {
  return STRATA[(strataIndex(strataId) + 1) % STRATA.length].id;
}

export function strataById(strataId) {
  return STRATA[strataIndex(strataId)];
}

// The sonar gauge: three compact pills above the control strip — the
// chosen stratum lit gold, blips drifting in their home layers. Click a
// pill or press D. Slim on purpose: the water is the picture.
export function drawSonarGauge(ctx, strataId, t, blipSpecies) {
  const x = 12, y = 630, pillW = 150, pillH = 38, gap = 8;
  const regions = [];
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(8,20,32,0.82)';
  roundRect(ctx, x - 4, y - 22, pillW * 3 + gap * 2 + 8, pillH + 28, 13);
  ctx.fill();
  ctx.strokeStyle = 'rgba(127,216,201,0.5)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x - 4, y - 22, pillW * 3 + gap * 2 + 8, pillH + 28, 13);
  ctx.stroke();
  ctx.fillStyle = '#7fd8c9';
  ctx.font = 'bold 14.5px Georgia, serif';
  ctx.fillText('◉ SONAR STRATA — key D / click', x + 4, y - 7);

  STRATA.forEach((strata, i) => {
    const px = x + i * (pillW + gap);
    const active = strata.id === strataId;
    const depthShade = ['rgba(84,160,190,0.55)', 'rgba(38,96,124,0.65)', 'rgba(13,42,66,0.9)'][i];
    ctx.fillStyle = depthShade;
    roundRect(ctx, px, y, pillW, pillH, 10);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 3;
      roundRect(ctx, px, y, pillW, pillH, 10);
      ctx.stroke();
    }
    ctx.fillStyle = active ? '#ffd76a' : '#eaf6fb';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`${active ? '▶ ' : ''}${strata.name}`, px + 10, y + 17);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = 'rgba(234,246,251,0.9)';
    ctx.fillText(strata.metres, px + 10, y + 33);
    regions.push({ x: px, y, w: pillW, h: pillH, action: 'strata', id: strata.id });
  });

  // Blips: known species sitting in their home-layer pill.
  ctx.fillStyle = '#aef2e2';
  for (const [i, species] of (blipSpecies ?? []).entries()) {
    const layer = strataIndex(layerOfSpecies(species));
    const px = x + layer * (pillW + gap);
    const bx = px + 104 + ((i * 29 + Math.sin(t * 0.7 + i * 2.1) * 6) % 36);
    const by = y + 13 + (i % 3) * 8 + Math.sin(t * 1.6 + i * 1.7) * 2;
    ctx.beginPath();
    ctx.ellipse(bx, by, 6, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx - 6, by);
    ctx.lineTo(bx - 10, by - 3.5);
    ctx.lineTo(bx - 10, by + 3.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  return regions;
}
