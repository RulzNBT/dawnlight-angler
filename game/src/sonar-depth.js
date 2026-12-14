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

// The sonar gauge: three stacked bands at the dock's foot, the chosen one
// lit gold, fish blips drifting in their home layers. Returns click
// regions so a band can be picked with the mouse as well as key D.
export function drawSonarGauge(ctx, strataId, t, blipSpecies) {
  const x = 16, y = 548, w = 308, bandH = 34;
  const regions = [];
  ctx.save();
  ctx.fillStyle = 'rgba(8,20,32,0.88)';
  roundRect(ctx, x - 6, y - 30, w + 12, bandH * 3 + 40, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(127,216,201,0.55)';
  ctx.lineWidth = 1.6;
  roundRect(ctx, x - 6, y - 30, w + 12, bandH * 3 + 40, 14);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7fd8c9';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('◉ SONAR STRATA', x + 4, y - 10);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(253,246,227,0.85)';
  ctx.font = 'bold 13.5px Georgia, serif';
  ctx.fillText('key D / click a layer', x + w - 2, y - 10);

  STRATA.forEach((strata, i) => {
    const by = y + i * bandH;
    const active = strata.id === strataId;
    const depthShade = ['rgba(84,160,190,0.50)', 'rgba(38,96,124,0.62)', 'rgba(13,42,66,0.85)'][i];
    ctx.fillStyle = depthShade;
    roundRect(ctx, x, by, w, bandH - 4, 8);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 3;
      roundRect(ctx, x, by, w, bandH - 4, 8);
      ctx.stroke();
      // Sonar ping sweeping the chosen layer.
      const pingX = x + 196 + ((t * 70) % 96);
      ctx.strokeStyle = 'rgba(255,215,106,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(pingX, by + bandH / 2 - 2, 16, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = active ? '#ffd76a' : '#eaf6fb';
    ctx.font = 'bold 16.5px Georgia, serif';
    ctx.fillText(`${active ? '▶ ' : ''}${strata.name}`, x + 10, by + 21);
    ctx.font = '13.5px Georgia, serif';
    ctx.fillStyle = 'rgba(234,246,251,0.85)';
    ctx.fillText(strata.metres, x + 128, by + 21);
    regions.push({ x, y: by, w, h: bandH - 4, action: 'strata', id: strata.id });
  });

  // Blips: a few known species sitting in their home layers.
  ctx.fillStyle = '#aef2e2';
  for (const [i, species] of (blipSpecies ?? []).entries()) {
    const layer = strataIndex(layerOfSpecies(species));
    const bx = x + 196 + ((i * 53 + Math.sin(t * 0.7 + i * 2.1) * 9) % 96);
    const by = y + layer * bandH + 15 + Math.sin(t * 1.6 + i * 1.7) * 3;
    ctx.beginPath();
    ctx.ellipse(bx, by, 7, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx - 7, by);
    ctx.lineTo(bx - 12, by - 4);
    ctx.lineTo(bx - 12, by + 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  return regions;
}
