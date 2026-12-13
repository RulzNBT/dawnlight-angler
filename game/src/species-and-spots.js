// species-and-spots.js — the lake's inhabitants, fishing spots, baits and shop gear.
// Every species is original: its own name, body shape, colours and pattern, drawn
// procedurally by fish-painting.js from the numbers below. Where and when a fish
// bites is decided here, so spot, hour and bait all change what you catch.

// hours: [from, to] in 24h lake time when the species feeds (wraps past midnight
// when from > to). spots/bait: affinity weights. fight: how hard it surges.
export const SPECIES = [
  { id: 'glass-minnow', name: 'Glass Minnow', latin: 'Vitrea parva',
    body: 'slim', depth: 0.30, tail: 'fork', pattern: 'plain',
    back: '#7fb6c9', flank: '#cfe9ee', belly: '#f4fbfc', fin: '#a8d4de', accent: '#3d7d94',
    minKg: 0.05, maxKg: 0.30, coinsPerKg: 26, fight: 0.25, stamina: 0.35,
    spots: { reeds: 5, channel: 1, lilies: 4 }, hours: [5.5, 20], bait: { worm: 4, spoon: 1, glow: 1 },
    blurb: 'Nearly transparent; you see the lake through it.' },
  { id: 'ember-perch', name: 'Ember Perch', latin: 'Perca ignis',
    body: 'deep', depth: 0.52, tail: 'round', pattern: 'bars',
    back: '#8a4a1e', flank: '#e07b2a', belly: '#f6c177', fin: '#b34a1d', accent: '#5c2c10',
    minKg: 0.2, maxKg: 1.4, coinsPerKg: 34, fight: 0.55, stamina: 0.7,
    spots: { reeds: 5, channel: 2, lilies: 3 }, hours: [6, 19], bait: { worm: 4, spoon: 3, glow: 1 },
    blurb: 'Burns orange at dawn, as if it swallowed the sunrise.' },
  { id: 'petal-sunfish', name: 'Petal Sunfish', latin: 'Flos lacus',
    body: 'disc', depth: 0.78, tail: 'round', pattern: 'spots',
    back: '#7a5aa0', flank: '#e58bb1', belly: '#fbe3c8', fin: '#c96f9e', accent: '#5b3a7d',
    minKg: 0.15, maxKg: 0.9, coinsPerKg: 40, fight: 0.45, stamina: 0.55,
    spots: { reeds: 2, channel: 0.4, lilies: 6 }, hours: [7, 18], bait: { worm: 5, spoon: 1, glow: 1 },
    blurb: 'Drifts under the lily pads like a fallen blossom.' },
  { id: 'slate-trout', name: 'Slate Trout', latin: 'Salmo lapis',
    body: 'torpedo', depth: 0.36, tail: 'fork', pattern: 'speckle',
    back: '#3c4a57', flank: '#7d93a5', belly: '#d9e4ea', fin: '#54687a', accent: '#22303c',
    minKg: 0.4, maxKg: 2.6, coinsPerKg: 44, fight: 0.85, stamina: 1.0,
    spots: { reeds: 1, channel: 5, lilies: 1 }, hours: [5.5, 11], bait: { worm: 2, spoon: 5, glow: 1 },
    blurb: 'Cold-water hunter; strikes a spoon lure on the fall.' },
  { id: 'mossback-carp', name: 'Mossback Carp', latin: 'Cyprinus muscus',
    body: 'deep', depth: 0.50, tail: 'fork', pattern: 'scales',
    back: '#4c5a2e', flank: '#8a9a4e', belly: '#e3dfae', fin: '#66773c', accent: '#33401d',
    minKg: 0.8, maxKg: 4.5, coinsPerKg: 30, fight: 0.8, stamina: 1.5,
    spots: { reeds: 4, channel: 3, lilies: 3 }, hours: [6, 21], bait: { worm: 5, spoon: 1, glow: 2 },
    blurb: 'Old, slow and heavy; the dock boards creak for it.' },
  { id: 'bramble-pike', name: 'Bramble Pike', latin: 'Esox dumus',
    body: 'torpedo', depth: 0.30, tail: 'fork', pattern: 'mottle',
    back: '#2e4a33', flank: '#5d7d4a', belly: '#cfd8a8', fin: '#425c38', accent: '#1c301f',
    minKg: 0.9, maxKg: 5.5, coinsPerKg: 52, fight: 1.25, stamina: 1.3,
    spots: { reeds: 4, channel: 3, lilies: 1 }, hours: [6, 10], bait: { worm: 1, spoon: 6, glow: 1 },
    blurb: 'Waits in the reeds like a thrown spear. Teeth included.' },
  { id: 'dusk-catfish', name: 'Dusk Catfish', latin: 'Silurus crepusculum',
    body: 'deep', depth: 0.44, tail: 'round', pattern: 'mottle', whiskers: true,
    back: '#3a3350', flank: '#655d85', belly: '#c9c2dd', fin: '#4c4568', accent: '#241f38',
    minKg: 1.0, maxKg: 6.0, coinsPerKg: 46, fight: 1.05, stamina: 1.7,
    spots: { reeds: 2, channel: 5, lilies: 2 }, hours: [17, 23.5], bait: { worm: 4, spoon: 1, glow: 4 },
    blurb: 'Feels its way along the channel floor by whisker.' },
  { id: 'moon-carp', name: 'Moon Carp', latin: 'Cyprinus luna',
    body: 'deep', depth: 0.54, tail: 'veil', pattern: 'scales',
    back: '#8fa3bf', flank: '#d7e2f0', belly: '#ffffff', fin: '#b9cbe4', accent: '#5d7396',
    minKg: 0.6, maxKg: 3.2, coinsPerKg: 66, fight: 0.75, stamina: 1.1,
    spots: { reeds: 1, channel: 3, lilies: 4 }, hours: [19, 2], bait: { worm: 2, spoon: 1, glow: 5 },
    blurb: 'Pale as a moonrise; feeds only after the light goes.' },
  { id: 'copper-bream', name: 'Copper Bream', latin: 'Abramis cuprum',
    body: 'disc', depth: 0.66, tail: 'fork', pattern: 'scales',
    back: '#7c4a24', flank: '#c47f3d', belly: '#f0cf9e', fin: '#9c5f2c', accent: '#57300f',
    minKg: 0.5, maxKg: 2.8, coinsPerKg: 38, fight: 0.65, stamina: 1.0,
    spots: { reeds: 3, channel: 4, lilies: 2 }, hours: [8, 20], bait: { worm: 5, spoon: 2, glow: 1 },
    blurb: 'Turns sideways in the sun and flashes like a coin.' },
  { id: 'lantern-eel', name: 'Lantern Eel', latin: 'Anguilla lucerna',
    body: 'eel', depth: 0.20, tail: 'veil', pattern: 'glowdots',
    back: '#1d2b3a', flank: '#2f4a5e', belly: '#7fa3b5', fin: '#24404f', accent: '#ffd76a',
    minKg: 0.4, maxKg: 2.2, coinsPerKg: 84, fight: 1.15, stamina: 1.2,
    spots: { reeds: 1, channel: 5, lilies: 2 }, hours: [20, 3], bait: { worm: 1, spoon: 1, glow: 7 },
    blurb: 'A row of lit windows swimming through the dark.' },
  { id: 'golden-koi', name: 'Golden Koi', latin: 'Cyprinus aurum',
    body: 'deep', depth: 0.52, tail: 'veil', pattern: 'patch',
    back: '#c47f10', flank: '#f2b234', belly: '#ffe9b0', fin: '#e09a1e', accent: '#fff3d0',
    minKg: 0.7, maxKg: 3.8, coinsPerKg: 130, fight: 0.95, stamina: 1.25,
    spots: { reeds: 0.5, channel: 0.7, lilies: 3.2 }, hours: [5.5, 8], bait: { worm: 3, spoon: 1, glow: 2 },
    blurb: 'Shows itself at first light in the lily cove, or not at all.' },
  { id: 'kingfisher-bass', name: 'Kingfisher Bass', latin: 'Micropterus avis',
    body: 'torpedo', depth: 0.44, tail: 'round', pattern: 'stripe',
    back: '#14586e', flank: '#1f8aa8', belly: '#f2e3c2', fin: '#d97b2f', accent: '#0b3547',
    minKg: 0.6, maxKg: 3.6, coinsPerKg: 58, fight: 1.1, stamina: 1.15,
    spots: { reeds: 3, channel: 4, lilies: 2 }, hours: [9, 19], bait: { worm: 2, spoon: 6, glow: 1 },
    blurb: 'Teal-backed and furious; jumps three times if it can.' },
];

export const SPOTS = [
  { id: 'reeds', key: '1', name: 'Reed Shallows', depthLabel: 'shallow · 2 m',
    note: 'Perch and pike hide in the reeds. Short casts land in the grass.',
    sweetMin: 0.25, sweetMax: 0.62 },
  { id: 'channel', key: '2', name: 'Deep Channel', depthLabel: 'deep · 14 m',
    note: 'The old river bed. Trout, catfish and eels run the drop-off.',
    sweetMin: 0.55, sweetMax: 0.95 },
  { id: 'lilies', key: '3', name: 'Lily Cove', depthLabel: 'still · 4 m',
    note: 'Sunfish under the pads; at dawn, something golden.',
    sweetMin: 0.35, sweetMax: 0.75 },
];

export const BAITS = [
  { id: 'worm', name: 'Worm', note: 'Honest bait. Everything nibbles, nothing rushes.',
    biteSpeed: 1.0, price: 0 },
  { id: 'spoon', name: 'Spoon Lure', note: 'Flashes like a fleeing minnow. Predators strike fast.',
    biteSpeed: 1.45, price: 90 },
  { id: 'glow', name: 'Glow Grub', note: 'Shines in dark water. Night fish cannot resist.',
    biteSpeed: 1.25, price: 140 },
];

// Gear levels 0..3. Each level is bought once and changes the cast or the fight.
export const GEAR = [
  { id: 'rod', name: 'Rod', icon: 'rod',
    levels: ['Bamboo Rod', 'Cedar Rod', 'Split-Cane Rod', 'Dawnlight Rod'],
    prices: [0, 120, 300, 650],
    effect: (lvl) => `cast reach ${Math.round(100 + lvl * 22)}%` },
  { id: 'line', name: 'Line', icon: 'line',
    levels: ['Twine Line', 'Braided Line', 'Silk Line', 'Moonthread Line'],
    prices: [0, 100, 260, 560],
    effect: (lvl) => `tension tolerance ${Math.round(100 + lvl * 30)}%` },
  { id: 'reel', name: 'Reel', icon: 'reel',
    levels: ['Wooden Reel', 'Brass Reel', 'Clockwork Reel', 'Songbird Reel'],
    prices: [0, 110, 280, 600],
    effect: (lvl) => `reel speed ${Math.round(100 + lvl * 26)}%` },
  { id: 'lantern', name: 'Lantern', icon: 'lantern',
    levels: ['No Lantern', 'Oil Lantern', 'Storm Lantern', 'Firefly Lantern'],
    prices: [0, 80, 200, 420],
    effect: (lvl) => (lvl === 0 ? 'night bites are rare' : `night bite rate +${lvl * 45}%`) },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}

function hourInWindow(hour, [from, to]) {
  if (from <= to) return hour >= from && hour <= to;
  return hour >= from || hour <= to;
}

// How strongly a species wants this cast: spot, hour, bait and cast depth all
// matter. Landing in the spot's sweet depth band is worth a real bonus.
export function biteWeight(species, spotId, hour, baitId, castDepth, lanternLevel) {
  let w = (species.spots[spotId] ?? 0.2) * (species.bait[baitId] ?? 1);
  w *= hourInWindow(hour, species.hours) ? 1 : 0.04;
  const spot = SPOTS.find((s) => s.id === spotId);
  if (castDepth >= spot.sweetMin && castDepth <= spot.sweetMax) w *= 1.8;
  if ((hour >= 20 || hour < 5.5) && lanternLevel > 0) w *= 1 + lanternLevel * 0.45;
  return w;
}

export function pickSpecies(rng, spotId, hour, baitId, castDepth, lanternLevel) {
  const weights = SPECIES.map((s) => biteWeight(s, spotId, hour, baitId, castDepth, lanternLevel));
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

// Weight skews small; a perfect hook-set leans the roll toward a bigger fish.
export function rollWeightKg(rng, species, perfectHook) {
  const t = Math.pow(rng(), perfectHook ? 1.25 : 1.9);
  return species.minKg + t * (species.maxKg - species.minKg);
}

export function catchValueCoins(species, kg) {
  return Math.max(2, Math.round(species.coinsPerKg * kg));
}
