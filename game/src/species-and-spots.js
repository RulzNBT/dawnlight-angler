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
  { id: 'fern-dace', name: 'Fern Dace', latin: 'Leuciscus filix',
    body: 'slim', depth: 0.32, tail: 'fork', pattern: 'stripe',
    back: '#2e5a3c', flank: '#7fae6a', belly: '#eef3cf', fin: '#4c7d52', accent: '#1d3a28',
    minKg: 0.1, maxKg: 0.8, coinsPerKg: 36, fight: 0.5, stamina: 0.6,
    spots: { reeds: 4, channel: 1, lilies: 2, falls: 5, inlet: 2 }, hours: [6, 18], bait: { worm: 3, spoon: 2, glow: 1, fly: 6, roe: 2 },
    blurb: 'Green as wet fern; rises to a dry fly in the falls foam.' },
  { id: 'cobalt-chub', name: 'Cobalt Chub', latin: 'Squalius cobaltum',
    body: 'deep', depth: 0.48, tail: 'fork', pattern: 'scales',
    back: '#1d3a6e', flank: '#3a6ec4', belly: '#d7e6f8', fin: '#2a5296', accent: '#12264a',
    minKg: 0.4, maxKg: 2.4, coinsPerKg: 48, fight: 0.8, stamina: 1.0,
    spots: { reeds: 1, channel: 4, lilies: 1, falls: 4, inlet: 2 }, hours: [7, 19], bait: { worm: 3, spoon: 4, glow: 1, fly: 3, roe: 4 },
    blurb: 'A blue coin of a fish, minted in cold running water.' },
  { id: 'silver-darter', name: 'Silver Darter', latin: 'Etheostoma argenteum',
    body: 'slim', depth: 0.28, tail: 'fork', pattern: 'speckle',
    back: '#5d7d94', flank: '#c8dce8', belly: '#ffffff', fin: '#8fb0c4', accent: '#33506a',
    minKg: 0.08, maxKg: 0.6, coinsPerKg: 42, fight: 0.65, stamina: 0.5,
    spots: { reeds: 3, channel: 3, lilies: 2, falls: 6, inlet: 1 }, hours: [5.5, 17], bait: { worm: 2, spoon: 3, glow: 1, fly: 7, roe: 2 },
    blurb: 'Gone before you blink; only a fly lands soft enough.' },
  { id: 'honey-gudgeon', name: 'Honey Gudgeon', latin: 'Gobio mellis',
    body: 'deep', depth: 0.42, tail: 'round', pattern: 'spots',
    back: '#8a5a1e', flank: '#d99a3a', belly: '#fbe8bc', fin: '#b97e2a', accent: '#5c3a10',
    minKg: 0.2, maxKg: 1.1, coinsPerKg: 38, fight: 0.5, stamina: 0.7,
    spots: { reeds: 4, channel: 2, lilies: 3, falls: 1, inlet: 6 }, hours: [8, 20], bait: { worm: 5, spoon: 1, glow: 2, fly: 2, roe: 6 },
    blurb: 'Feeds where the warm inlet sweetens the lake.' },
  { id: 'velvet-tench', name: 'Velvet Tench', latin: 'Tinca velutina',
    body: 'disc', depth: 0.62, tail: 'round', pattern: 'mottle',
    back: '#2c3a24', flank: '#55663a', belly: '#d8dcb0', fin: '#3c4c2e', accent: '#1a2414',
    minKg: 0.6, maxKg: 3.4, coinsPerKg: 50, fight: 0.9, stamina: 1.4,
    spots: { reeds: 3, channel: 2, lilies: 5, falls: 0.5, inlet: 4 }, hours: [16, 23], bait: { worm: 5, spoon: 1, glow: 3, fly: 1, roe: 5 },
    blurb: 'Soft, dark and strong; it bulldozes through the weed.' },
  { id: 'storm-bass', name: 'Storm Bass', latin: 'Dicentrarchus procella',
    body: 'torpedo', depth: 0.46, tail: 'fork', pattern: 'stripe',
    back: '#26364a', flank: '#5d7d94', belly: '#e8eef2', fin: '#3a5068', accent: '#141f2e',
    minKg: 0.8, maxKg: 4.8, coinsPerKg: 62, fight: 1.3, stamina: 1.35,
    spots: { reeds: 2, channel: 5, lilies: 1, falls: 4, inlet: 2 }, hours: [10, 21], bait: { worm: 1, spoon: 6, glow: 2, fly: 2, roe: 3 },
    blurb: 'Hunts hardest when rain stipples the surface.' },
  { id: 'bog-lamprey', name: 'Bog Lamprey', latin: 'Lampetra paludis',
    body: 'eel', depth: 0.18, tail: 'veil', pattern: 'mottle',
    back: '#3a2c3a', flank: '#65506a', belly: '#c4b4c9', fin: '#4a3a52', accent: '#241a28',
    minKg: 0.3, maxKg: 1.6, coinsPerKg: 72, fight: 1.0, stamina: 1.1,
    spots: { reeds: 4, channel: 2, lilies: 3, falls: 0.5, inlet: 5 }, hours: [19, 3], bait: { worm: 4, spoon: 1, glow: 5, fly: 1, roe: 4 },
    blurb: 'An old mouth in dark water; the log keeps its secret.' },
  { id: 'emberjaw', name: 'Emberjaw Pike', latin: 'Esox favilla',
    body: 'torpedo', depth: 0.34, tail: 'fork', pattern: 'mottle', whiskers: false,
    back: '#4a2414', flank: '#9c4a24', belly: '#f0cf9e', fin: '#7a3418', accent: '#2e1408',
    minKg: 1.4, maxKg: 7.5, coinsPerKg: 78, fight: 1.45, stamina: 1.5,
    spots: { reeds: 3, channel: 3, lilies: 1, falls: 2, inlet: 6 }, hours: [6, 11], bait: { worm: 1, spoon: 6, glow: 1, fly: 2, roe: 4 },
    blurb: 'The warm inlet made its jaw the colour of coals.' },
  { id: 'mistral-whitefish', name: 'Mistral Whitefish', latin: 'Coregonus mistralis',
    body: 'slim', depth: 0.36, tail: 'fork', pattern: 'scales',
    back: '#6a8aa8', flank: '#dceaf2', belly: '#ffffff', fin: '#a8c4d8', accent: '#3d5a74',
    minKg: 0.5, maxKg: 2.9, coinsPerKg: 68, fight: 0.95, stamina: 1.05,
    spots: { reeds: 1, channel: 4, lilies: 1, falls: 6, inlet: 1 }, hours: [5.5, 12], bait: { worm: 2, spoon: 3, glow: 1, fly: 6, roe: 3 },
    blurb: 'Comes down with the mist and leaves with the wind.' },
  { id: 'aurora-trout', name: 'Aurora Trout', latin: 'Salmo aurora', legendary: true,
    body: 'torpedo', depth: 0.40, tail: 'fork', pattern: 'speckle',
    back: '#1d4a5e', flank: '#2a9c8a', belly: '#f6d8e8', fin: '#e87ab1', accent: '#ffd76a',
    minKg: 1.2, maxKg: 4.6, coinsPerKg: 150, fight: 1.35, stamina: 1.45,
    spots: { reeds: 0.4, channel: 2, lilies: 0.6, falls: 5, inlet: 0.8 }, hours: [5.5, 8.5], bait: { worm: 1, spoon: 3, glow: 1, fly: 7, roe: 2 },
    blurb: 'LEGENDARY — dawn light, falls foam, and a fly cast true.' },
  { id: 'old-granite', name: 'Old Granite Sturgeon', latin: 'Acipenser granitis', legendary: true, whiskers: true,
    body: 'torpedo', depth: 0.38, tail: 'fork', pattern: 'mottle',
    back: '#2e343c', flank: '#5d6b78', belly: '#d8dee2', fin: '#424c58', accent: '#161c24',
    minKg: 4.0, maxKg: 14.0, coinsPerKg: 95, fight: 1.6, stamina: 2.2,
    spots: { reeds: 0.5, channel: 5, lilies: 0.5, falls: 2.5, inlet: 1 }, hours: [17, 2], bait: { worm: 3, spoon: 2, glow: 3, fly: 1, roe: 7 },
    blurb: 'LEGENDARY — older than the dock; the spool knows its name.' },
  { id: 'starfall-koi', name: 'Starfall Koi', latin: 'Cyprinus sidereus', legendary: true,
    body: 'deep', depth: 0.52, tail: 'veil', pattern: 'glowdots',
    back: '#2c2c5e', flank: '#5d5da8', belly: '#e8e8fb', fin: '#8a8ad8', accent: '#ffe98a',
    minKg: 1.0, maxKg: 4.2, coinsPerKg: 170, fight: 1.15, stamina: 1.35,
    spots: { reeds: 0.5, channel: 1.5, lilies: 5, falls: 0.8, inlet: 1 }, hours: [20, 2], bait: { worm: 1, spoon: 1, glow: 7, fly: 1, roe: 3 },
    blurb: 'LEGENDARY — a fallen constellation, feeding by lantern.' },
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
  { id: 'falls', key: '4', name: 'Falls Pool', depthLabel: 'foam · 8 m',
    note: 'White water and rising fish. A dry fly lands like a secret.',
    sweetMin: 0.45, sweetMax: 0.85 },
  { id: 'inlet', key: '5', name: 'Ember Inlet', depthLabel: 'warm · 5 m',
    note: 'A warm spring feeds the reeds; heavy fish winter here.',
    sweetMin: 0.30, sweetMax: 0.70 },
];

export const BAITS = [
  { id: 'worm', name: 'Worm', note: 'Honest bait. Everything nibbles.',
    biteSpeed: 1.0, price: 0 },
  { id: 'spoon', name: 'Spoon Lure', note: 'Flashes like a minnow. Predators strike.',
    biteSpeed: 1.45, price: 90 },
  { id: 'glow', name: 'Glow Grub', note: 'Shines in dark water.',
    biteSpeed: 1.25, price: 140 },
  { id: 'fly', name: 'Dawn Fly', note: 'Feather-light. Falls fish rise.',
    biteSpeed: 1.35, price: 180 },
  { id: 'roe', name: 'Ember Roe', note: 'Rich and warm. Old fish bite.',
    biteSpeed: 1.15, price: 240 },
];

// Weather turns through the day and changes what feeds: rain wakes the
// predators, mist brings the whitefish down, wind pushes bait to the reeds.
export const WEATHERS = [
  { id: 'clear', name: 'Clear', icon: '○', note: 'Glass water. Sight-feeders rule.', bite: 1.0, rare: 1.0 },
  { id: 'mist', name: 'Mist', icon: '≋', note: 'Low cloud on the water. Dawn fish linger.', bite: 1.15, rare: 1.5 },
  { id: 'rain', name: 'Rain', icon: '☂', note: 'Rain stipples the lake. Predators hunt.', bite: 1.35, rare: 1.25 },
  { id: 'wind', name: 'Wind', icon: '≫', note: 'A chop on the surface hides your line.', bite: 1.2, rare: 1.1 },
];

// Three contracts a day, paid at the day summary. Types are tracked in
// main.js: catches, coins, perfect hooks, total kg, a named spot, species.
export const CONTRACT_POOL = [
  { type: 'catches', label: (n) => `Land ${n} fish`, targets: [8, 10, 12], reward: 120 },
  { type: 'coins', label: (n) => `Earn ${n} coins`, targets: [500, 650, 800], reward: 150 },
  { type: 'perfect', label: (n) => `${n} PERFECT hooks`, targets: [2, 3, 4], reward: 140 },
  { type: 'kg', label: (n) => `Land ${n} kg total`, targets: [10, 14, 18], reward: 150 },
  { type: 'species', label: (n) => `Catch ${n} species today`, targets: [4, 5, 6], reward: 160 },
  { type: 'spot', label: (n, spot) => `Land ${n} at ${spot}`, targets: [3, 4, 5], reward: 130 },
];

export function rarityOf(species) {
  if (species.legendary) return 'LEGENDARY';
  if (species.coinsPerKg >= 70) return 'RARE';
  if (species.coinsPerKg >= 48) return 'UNCOMMON';
  return 'COMMON';
}

// Catch quality from where the weight falls in the species' range: the top
// sliver is a Crown fish, worth double and marked in the log forever.
export function qualityOf(species, kg) {
  const t = (kg - species.minKg) / Math.max(0.01, species.maxKg - species.minKg);
  if (t >= 0.92) return { id: 'crown', label: '♛ CROWN', mult: 2.0, colour: '#ffd76a' };
  if (t >= 0.75) return { id: 'gold', label: '★ GOLD', mult: 1.5, colour: '#f2b234' };
  if (t >= 0.55) return { id: 'silver', label: 'SILVER', mult: 1.25, colour: '#c8dce8' };
  if (t >= 0.35) return { id: 'bronze', label: 'BRONZE', mult: 1.1, colour: '#d99a6a' };
  return { id: 'common', label: '', mult: 1.0, colour: '#a8b8c4' };
}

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
export function biteWeight(species, spotId, hour, baitId, castDepth, lanternLevel, weatherId = 'clear') {
  let w = (species.spots[spotId] ?? 0.2) * (species.bait[baitId] ?? 1);
  w *= hourInWindow(hour, species.hours) ? 1 : 0.04;
  const spot = SPOTS.find((s) => s.id === spotId);
  if (castDepth >= spot.sweetMin && castDepth <= spot.sweetMax) w *= 1.8;
  if ((hour >= 20 || hour < 5.5) && lanternLevel > 0) w *= 1 + lanternLevel * 0.45;
  const weather = WEATHERS.find((x) => x.id === weatherId) ?? WEATHERS[0];
  if (species.legendary || species.coinsPerKg >= 70) w *= weather.rare;
  if (weatherId === 'rain' && species.fight >= 1.1) w *= 1.7;
  if (weatherId === 'mist' && hour < 10) w *= 1.35;
  if (weatherId === 'wind' && spotId === 'reeds') w *= 1.4;
  return w;
}

export function pickSpecies(rng, spotId, hour, baitId, castDepth, lanternLevel, weatherId = 'clear') {
  const weights = SPECIES.map((s) => biteWeight(s, spotId, hour, baitId, castDepth, lanternLevel, weatherId));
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

export function catchValueCoins(species, kg, combo = 0) {
  const quality = qualityOf(species, kg);
  const comboMult = 1 + Math.min(5, combo) * 0.1;
  return Math.max(2, Math.round(species.coinsPerKg * kg * quality.mult * comboMult));
}
