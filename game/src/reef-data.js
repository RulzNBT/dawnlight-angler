// Reefwright data: 21 reef species, 6 chart nodes, baits, upgrades, orders.
// Every name, colour and number here is original to this game.

// pattern: stripes | bands | spots | plain | gradient | saddle
// shape:   reef (deep body) | slim | tall | round | long | ray | seahorse
export const SPECIES = [
  { id: 'anthias',   name: 'Sunset Anthias',     body: '#ff8a3d', belly: '#ffd9a0', accent: '#e14b7a', pattern: 'gradient', shape: 'reef',     kg: [0.08, 0.3],  value: 14,  rarity: 'Common',   depth: 0.35, strength: 0.35, nodes: ['bay', 'crown', 'grass'] },
  { id: 'damsel',    name: 'Sapphire Damsel',    body: '#2563eb', belly: '#93c5fd', accent: '#facc15', pattern: 'plain',    shape: 'reef',     kg: [0.06, 0.25], value: 16,  rarity: 'Common',   depth: 0.3,  strength: 0.3,  nodes: ['bay', 'crown', 'mangrove'] },
  { id: 'cardinal',  name: 'Glass Cardinalfish', body: '#a5e3f0', belly: '#eafcff', accent: '#f97316', pattern: 'stripes',  shape: 'slim',     kg: [0.05, 0.2],  value: 18,  rarity: 'Common',   depth: 0.45, strength: 0.3,  nodes: ['mangrove', 'bay', 'grass'] },
  { id: 'clown',     name: 'Clown Anemonefish',  body: '#ff7a1a', belly: '#ffb26b', accent: '#ffffff', pattern: 'bands',    shape: 'reef',     kg: [0.1, 0.4],   value: 26,  rarity: 'Common',   depth: 0.4,  strength: 0.45, nodes: ['crown', 'bay', 'mangrove'] },
  { id: 'tang',      name: 'Blue Tang',          body: '#1d4ed8', belly: '#3b82f6', accent: '#fde047', pattern: 'saddle',   shape: 'reef',     kg: [0.3, 1.1],   value: 34,  rarity: 'Common',   depth: 0.55, strength: 0.6,  nodes: ['crown', 'grass', 'wall'] },
  { id: 'butterfly', name: 'Lemon Butterflyfish',body: '#fde047', belly: '#fef9c3', accent: '#1f2937', pattern: 'stripes',  shape: 'tall',     kg: [0.15, 0.6],  value: 30,  rarity: 'Common',   depth: 0.5,  strength: 0.5,  nodes: ['crown', 'wall', 'bay'] },
  { id: 'wrasse',    name: 'Rose Fairy Wrasse',  body: '#ec4899', belly: '#fbcfe8', accent: '#7c3aed', pattern: 'gradient', shape: 'slim',     kg: [0.12, 0.5],  value: 38,  rarity: 'Uncommon', depth: 0.6,  strength: 0.55, nodes: ['wall', 'crown', 'hole'] },
  { id: 'surgeon',   name: 'Striped Surgeonfish',body: '#0ea5e9', belly: '#bae6fd', accent: '#0c2d48', pattern: 'stripes',  shape: 'reef',     kg: [0.4, 1.4],   value: 42,  rarity: 'Uncommon', depth: 0.65, strength: 0.7,  nodes: ['grass', 'wall', 'crown'] },
  { id: 'parrot',    name: 'Emerald Parrotfish', body: '#10b981', belly: '#6ee7b7', accent: '#0e7490', pattern: 'spots',    shape: 'reef',     kg: [0.9, 3.4],   value: 74,  rarity: 'Uncommon', depth: 0.55, strength: 0.95, nodes: ['crown', 'grass', 'wall'] },
  { id: 'grouper',   name: 'Coral Grouper',      body: '#dc2626', belly: '#fca5a5', accent: '#7f1d1d', pattern: 'spots',    shape: 'reef',     kg: [0.8, 3.2],   value: 68,  rarity: 'Uncommon', depth: 0.8,  strength: 1.0,  nodes: ['hole', 'wall', 'crown'] },
  { id: 'angel',     name: 'Regal Angelfish',    body: '#f8fafc', belly: '#dbeafe', accent: '#1d4ed8', pattern: 'stripes',  shape: 'tall',     kg: [0.3, 1.0],   value: 64,  rarity: 'Uncommon', depth: 0.6,  strength: 0.65, nodes: ['wall', 'crown'] },
  { id: 'idol',      name: 'Moorish Idol',       body: '#f8fafc', belly: '#fef3c7', accent: '#111827', pattern: 'bands',    shape: 'tall',     kg: [0.25, 0.9],  value: 70,  rarity: 'Rare',     depth: 0.65, strength: 0.7,  nodes: ['wall', 'hole'] },
  { id: 'trevally',  name: 'Silver Trevally',    body: '#94a3b8', belly: '#e2e8f0', accent: '#0e7490', pattern: 'plain',    shape: 'slim',     kg: [0.7, 3.0],   value: 58,  rarity: 'Uncommon', depth: 0.5,  strength: 1.05, nodes: ['grass', 'bay', 'wall'] },
  { id: 'runner',    name: 'Rainbow Runner',     body: '#22c55e', belly: '#fef08a', accent: '#2563eb', pattern: 'stripes',  shape: 'slim',     kg: [0.5, 2.2],   value: 56,  rarity: 'Uncommon', depth: 0.45, strength: 1.0,  nodes: ['bay', 'grass', 'wall'] },
  { id: 'tusk',      name: 'Harlequin Tuskfish', body: '#f97316', belly: '#ffedd5', accent: '#1e3a8a', pattern: 'bands',    shape: 'reef',     kg: [0.6, 2.4],   value: 82,  rarity: 'Rare',     depth: 0.75, strength: 0.95, nodes: ['hole', 'crown', 'wall'] },
  { id: 'queen',     name: 'Purple Queen Anthias',body: '#a855f7', belly: '#e9d5ff', accent: '#facc15', pattern: 'gradient', shape: 'slim',     kg: [0.08, 0.35], value: 48,  rarity: 'Rare',     depth: 0.7,  strength: 0.45, nodes: ['hole', 'wall'] },
  { id: 'pipefish',  name: 'Banded Pipefish',    body: '#84cc16', belly: '#ecfccb', accent: '#365314', pattern: 'bands',    shape: 'long',     kg: [0.05, 0.25], value: 52,  rarity: 'Rare',     depth: 0.6,  strength: 0.4,  nodes: ['grass', 'mangrove'] },
  { id: 'seahorse',  name: 'Golden Seahorse',    body: '#f59e0b', belly: '#fde68a', accent: '#b45309', pattern: 'stripes',  shape: 'seahorse', kg: [0.03, 0.15], value: 95,  rarity: 'Rare',     depth: 0.55, strength: 0.35, nodes: ['grass', 'mangrove'] },
  { id: 'puffer',    name: 'Starry Puffer',      body: '#0f766e', belly: '#ccfbf1', accent: '#fef08a', pattern: 'spots',    shape: 'round',    kg: [0.5, 2.0],   value: 66,  rarity: 'Rare',     depth: 0.7,  strength: 0.8,  nodes: ['hole', 'mangrove', 'grass'] },
  { id: 'lionfish',  name: 'Crimson Lionfish',   body: '#991b1b', belly: '#fecaca', accent: '#f8fafc', pattern: 'stripes',  shape: 'reef',     kg: [0.4, 1.6],   value: 88,  rarity: 'Rare',     depth: 0.8,  strength: 0.85, nodes: ['hole', 'wall'] },
  { id: 'napoleon',  name: 'Napoleon Wrasse',    body: '#0d9488', belly: '#99f6e4', accent: '#134e4a', pattern: 'spots',    shape: 'reef',     kg: [2.5, 9.0],   value: 180, rarity: 'Legendary', depth: 0.85, strength: 1.5,  nodes: ['wall', 'hole'] },
];

export const speciesById = Object.fromEntries(SPECIES.map((s) => [s.id, s]));

// Chart nodes: position is on the top-down lagoon chart (1280x720 space).
export const NODES = [
  { id: 'bay',      name: 'Aquarium Bay',     x: 215, y: 520, depth: 'Shallows · 4 m',  note: 'Calm water by the visitor centre. Small bright fish, easy first orders.', current: 0.4 },
  { id: 'grass',    name: 'Turtle Grass Flats', x: 430, y: 400, depth: 'Grass beds · 6 m', note: 'Seahorses and pipefish hide in the grass. Turtles cruise through.', current: 0.7 },
  { id: 'crown',    name: 'Coral Crown',      x: 600, y: 235, depth: 'Coral heads · 9 m', note: 'The crown of the lagoon: parrotfish, tangs and clownfish in force.', current: 1.0 },
  { id: 'mangrove', name: 'Mangrove Edge',    x: 300, y: 190, depth: 'Roots · 5 m',     note: 'Shaded roots shelter cardinalfish and shy golden seahorses.', current: 0.5 },
  { id: 'hole',     name: 'The Blue Hole',    x: 790, y: 430, depth: 'Deep hole · 22 m', note: 'A dark blue shaft. Grouper, lionfish and queens rise from below.', current: 0.8 },
  { id: 'wall',     name: 'Outer Reef Wall',  x: 880, y: 190, depth: 'Drop-off · 30 m', note: 'The wall falls away. Napoleon wrasse patrol the edge.', current: 1.3 },
];

export const nodeById = Object.fromEntries(NODES.map((n) => [n.id, n]));

// Sailing cost in fuel between chart nodes (symmetric).
const ROUTES = {
  'bay-grass': 1, 'bay-crown': 2, 'bay-mangrove': 1, 'bay-hole': 2, 'bay-wall': 3,
  'grass-crown': 1, 'grass-mangrove': 1, 'grass-hole': 1, 'grass-wall': 2,
  'crown-mangrove': 1, 'crown-hole': 1, 'crown-wall': 1,
  'mangrove-hole': 2, 'mangrove-wall': 2, 'hole-wall': 1,
};
export function sailCost(fromId, toId) {
  if (fromId === toId) return 0;
  return ROUTES[`${fromId}-${toId}`] ?? ROUTES[`${toId}-${fromId}`] ?? 2;
}

export const WEATHERS = [
  { id: 'glassy',  name: 'Glassy calm', bite: 1.15, surge: 0.85, note: 'Fish rise fast; surges stay gentle.' },
  { id: 'breeze',  name: 'Trade breeze', bite: 1.0, surge: 1.0,  note: 'A fair breeze. Honest fishing.' },
  { id: 'showers', name: 'Warm showers', bite: 1.25, surge: 1.1,  note: 'Rain dimples the lagoon; fish feed boldly.' },
  { id: 'chop',    name: 'Choppy swell', bite: 0.85, surge: 1.3,  note: 'Swell rocks the boat; surges hit harder.' },
];

export const BAITS = [
  { id: 'shrimp', name: 'Reef Shrimp', note: 'Loved by small reef fish. Fast bites.', bite: 1.3, rare: 0.8 },
  { id: 'squid',  name: 'Squid Strip', note: 'Bigger mouths, steadier bites.', bite: 1.0, rare: 1.1 },
  { id: 'jig',    name: 'Pearl Jig',   note: 'Slow to tempt, but rare fish notice it.', bite: 0.75, rare: 1.8 },
];

export const QUALITIES = ['Bronze', 'Silver', 'Gold', 'Crown'];
export const QUALITY_MULT = [1, 1.4, 2, 3];
export const QUALITY_COLORS = ['#b45309', '#64748b', '#d97706', '#7c3aed'];

export const UPGRADES = [
  { id: 'rod',  name: 'Coralwood Rod',  note: 'Wider sweet-depth band on every cast.', prices: [90, 170, 300] },
  { id: 'line', name: 'Braided Line',   note: 'Tension can climb higher before it snaps.', prices: [80, 160, 280] },
  { id: 'reel', name: 'Brass Reel',     note: 'Reels fish in faster in the green zone.', prices: [100, 180, 320] },
  { id: 'tank', name: 'Bigger Tank',    note: '+8 aquarium places for living stock.', prices: [120, 220, 360] },
  { id: 'fuel', name: 'Fuel Drum',      note: '+2 fuel each morning for longer routes.', prices: [90, 180, 300] },
];

// Visitor orders for a day, drawn from species the chart can actually reach.
export function makeOrders(rng, day) {
  const pool = SPECIES.filter((s) => s.rarity !== 'Legendary');
  const picked = new Set();
  const orders = [];
  while (orders.length < 4) {
    const sp = pool[Math.floor(rng() * pool.length)];
    if (picked.has(sp.id)) continue;
    picked.add(sp.id);
    const count = sp.value < 40 && rng() < 0.6 ? 2 : 1;
    const minQuality = rng() < 0.45 ? 1 : 0;
    const reward = Math.round(sp.value * count * (minQuality ? 1.9 : 1.55) / 5) * 5 + day * 2;
    orders.push({ speciesId: sp.id, count, minQuality, reward, status: 'open' });
  }
  return orders;
}

export function tankCapacity(gear) { return 16 + gear.tank * 8; }
export function fuelCapacity(gear) { return 6 + gear.fuel * 2; }
