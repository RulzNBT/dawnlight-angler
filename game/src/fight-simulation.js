// Pure fishing logic: which species bites, and the tension fight.
// No canvas here, so Node can simulate thousands of fights headlessly.
//
// The fight is reading, not mashing: hold to reel while tension sits in the
// green, release before a telegraphed surge, and the fish tires. Holding
// through surges strains the line until it snaps.

import { SPECIES, BAITS } from './reef-data.js';
import { clamp } from './canvas-helpers.js';

const RARITY_WEIGHT = { Common: 10, Uncommon: 5.5, Rare: 2.4, Legendary: 0.7 };

export function pickSpecies(rng, nodeId, depth, baitId) {
  const bait = BAITS.find((b) => b.id === baitId) || BAITS[0];
  const pool = SPECIES.filter((s) => s.nodes.includes(nodeId));
  let total = 0;
  const weights = pool.map((sp) => {
    const depthFit = Math.exp(-Math.pow(depth - sp.depth, 2) / 0.045);
    const rareBoost = sp.rarity === 'Common' ? 1 : bait.rare;
    const w = RARITY_WEIGHT[sp.rarity] * (0.25 + depthFit) * rareBoost;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

export function rollWeight(rng, sp) {
  const t = Math.pow(rng(), 1.35);
  return sp.kg[0] + (sp.kg[1] - sp.kg[0]) * t;
}

// Quality rewards a clean fight: perfect hook, little strain, quick landing.
export function rollQuality(rng, hookGrade, strain, seconds) {
  let score = rng() * 0.45 + (hookGrade === 'PERFECT' ? 0.34 : 0.14);
  score += clamp(0.24 - strain / 320, 0, 0.24);
  score += clamp(0.16 - seconds / 90, 0, 0.16);
  if (score > 0.94) return 3;
  if (score > 0.72) return 2;
  if (score > 0.46) return 1;
  return 0;
}

export function createFight(sp, kg, gear, weather) {
  const power = sp.strength * (0.75 + kg / Math.max(0.4, sp.kg[1]) * 0.55);
  return {
    speciesId: sp.id,
    kg,
    power,
    distance: 84,           // metres of line out; land at 0, escape past 118
    tension: 34,            // 0..100, green zone 38..78
    strain: 0,              // builds above the safe line, snaps at 100
    stamina: 44 + power * 34,
    phase: 'calm',          // calm -> warn -> surge -> calm
    phaseT: 1.6 + Math.random() * 1.4,
    seconds: 0,
    surgeMult: weather ? weather.surge : 1,
    lineCap: 82 + gear.line * 5,
    reelSpeed: 15 + gear.reel * 2.6,
    outcome: null,          // 'landed' | 'snapped' | 'escaped'
  };
}

export function stepFight(fight, dt, holding) {
  if (fight.outcome) return fight;
  fight.seconds += dt;
  fight.phaseT -= dt;
  if (fight.phaseT <= 0) {
    if (fight.phase === 'calm') { fight.phase = 'warn'; fight.phaseT = 0.75; }
    else if (fight.phase === 'warn') { fight.phase = 'surge'; fight.phaseT = 1.05; }
    else { fight.phase = 'calm'; fight.phaseT = 1.5 + Math.random() * 1.6; }
  }
  const surging = fight.phase === 'surge';
  const tired = fight.stamina <= 0;
  const pull = fight.power * (surging ? 30 : 11) * fight.surgeMult * (tired ? 0.45 : 1);

  if (holding) {
    fight.tension += (21 + pull) * dt;
    const inGreen = fight.tension >= 36 && fight.tension <= 80;
    const gain = fight.reelSpeed * (inGreen ? 1 : 0.5) * (surging ? 0.35 : 1);
    fight.distance -= gain * dt;
    fight.stamina -= (inGreen ? 15 : 7) * dt;
  } else {
    fight.tension -= 48 * dt;
    fight.distance += (surging ? 5.5 * fight.power : 1.6) * dt;
    fight.stamina -= 2 * dt;
  }
  fight.tension = clamp(fight.tension, 0, 112);

  if (fight.tension > fight.lineCap) {
    fight.strain += (fight.tension - fight.lineCap) * 1.15 * dt;
  } else {
    fight.strain = Math.max(0, fight.strain - 7 * dt);
  }
  if (fight.strain >= 100) fight.outcome = 'snapped';
  else if (fight.distance <= 0) fight.outcome = 'landed';
  else if (fight.distance >= 118) fight.outcome = 'escaped';
  return fight;
}
