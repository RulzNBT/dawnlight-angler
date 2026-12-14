// festival-week.js — two decision systems layered on the cup.
//
// 1. THE FESTIVAL WEEK: a seven-day arc. Every day of the week changes
//    one rule of the lake (bite speed, market prices, contract pay,
//    crafting yield, boss commitment, cup points), and day seven is
//    the Grand Final — double cup points, triple prize, bosses always
//    commit. Planning which day to chase what is the decision: sell on
//    Market Fair, stock materials before Craft Fair, save the boss
//    hunt for Boss Watch, peak for the Final.
//
// 2. LURE CRAFTING: landed fish yield materials (scales from every
//    fish, fins from rare/gold fish, glow-sacs from deep/night/
//    legendary fish). Three recipes turn materials into a lure with
//    five charges; one lure is rigged at a time and a charge burns on
//    every cast that lands. Crafting is a real trade: materials are
//    finite, charges run out, and each lure bends a different rule.

export const FESTIVAL_WEEK = [
  { day: 1, name: 'First Cast', icon: '☀', rule: 'bites 20% faster',
    biteMult: 0.8, sellMult: 1, contractMult: 1, craftMult: 1,
    bossChance: 0.7, cupMult: 1, prizeMult: 1 },
  { day: 2, name: 'Market Fair', icon: '▲', rule: 'creel sells +20%',
    biteMult: 1, sellMult: 1.2, contractMult: 1, craftMult: 1,
    bossChance: 0.7, cupMult: 1, prizeMult: 1 },
  { day: 3, name: 'Contract Day', icon: '✎', rule: 'contracts pay ×1.5',
    biteMult: 1, sellMult: 1, contractMult: 1.5, craftMult: 1,
    bossChance: 0.7, cupMult: 1, prizeMult: 1 },
  { day: 4, name: 'Craft Fair', icon: '⚒', rule: 'materials ×2',
    biteMult: 1, sellMult: 1, contractMult: 1, craftMult: 2,
    bossChance: 0.7, cupMult: 1, prizeMult: 1 },
  { day: 5, name: 'Boss Watch', icon: '★', rule: 'bosses commit 95%',
    biteMult: 1, sellMult: 1, contractMult: 1, craftMult: 1,
    bossChance: 0.95, cupMult: 1, prizeMult: 1 },
  { day: 6, name: 'Rival Day', icon: '⚑', rule: 'cup points ×1.5',
    biteMult: 1, sellMult: 1, contractMult: 1, craftMult: 1,
    bossChance: 0.7, cupMult: 1.5, prizeMult: 1 },
  { day: 7, name: 'GRAND FINAL', icon: '♛', rule: 'cup ×2 · prize ×3 · boss 100%',
    biteMult: 0.85, sellMult: 1, contractMult: 1, craftMult: 1,
    bossChance: 1, cupMult: 2, prizeMult: 3 },
];

// Which festival day a game day falls on; the week repeats after day 7.
export function festivalDay(day) {
  return FESTIVAL_WEEK[((Math.max(1, day) - 1) % 7)];
}

export function weekLine(day) {
  const f = festivalDay(day);
  const left = 7 - f.day;
  return `Week ${f.day}/7 ${f.icon} ${f.name} — ${f.rule}`
    + (left > 0 ? ` · Final in ${left}d` : ' · today!');
}

// Materials one landed fish yields. Scales are the staple; fins need a
// rare or gold-or-better fish; glow-sacs come from the deep, the dark,
// or a legendary. Craft Fair doubles the whole haul.
export function materialsForCatch({ rarity, qualityId, layer, hour, legendary }, craftMult = 1) {
  const got = { scale: 1, fin: 0, glow: 0 };
  if (rarity === 'RARE' || legendary || qualityId === 'gold' || qualityId === 'crown') got.fin = 1;
  if (legendary || layer === 'deep' || hour >= 20 || hour < 5.5) got.glow = 1;
  for (const k of Object.keys(got)) got[k] *= craftMult;
  return got;
}

export const LURE_RECIPES = [
  { id: 'dawnwing', name: 'Dawnwing Lure', shortName: 'Dawnwing', charges: 5,
    cost: { scale: 3, fin: 1, glow: 0 },
    effect: 'bites 35% faster · PERFECT window wider', short: 'bite −35% · PERFECT wider',
    biteMult: 0.65, perfectWindow: 0.48, rareBoost: 1, valueMult: 1, cupMult: 1 },
  { id: 'deepglow', name: 'Deepglow Rig', shortName: 'Deepglow Rig', charges: 5,
    cost: { scale: 2, fin: 0, glow: 2 },
    effect: 'rare & legendary weight ×2.2 in DEEP', short: 'rare ×2.2 in DEEP',
    biteMult: 1, perfectWindow: 0.32, rareBoost: 2.2, valueMult: 1, cupMult: 1 },
  { id: 'goldfly', name: 'Golden Market Fly', shortName: 'Golden Fly', charges: 5,
    cost: { scale: 4, fin: 2, glow: 0 },
    effect: 'catch value +25% · cup points +25%', short: 'value +25% · cup +25%',
    biteMult: 1, perfectWindow: 0.32, rareBoost: 1, valueMult: 1.25, cupMult: 1.25 },
];

export function recipeById(id) {
  return LURE_RECIPES.find((r) => r.id === id) ?? null;
}

export function canCraft(materials, recipe) {
  return Object.entries(recipe.cost).every(([k, n]) => (materials[k] ?? 0) >= n);
}

// Pays the cost and returns a fresh lure with full charges, or null
// when the materials are short. Mutates `materials` only on success.
export function craftLure(materials, recipe) {
  if (!canCraft(materials, recipe)) return null;
  for (const [k, n] of Object.entries(recipe.cost)) materials[k] -= n;
  return { id: recipe.id, charges: recipe.charges };
}

export function costLabel(recipe) {
  const names = { scale: 'scale', fin: 'fin', glow: 'glow' };
  return Object.entries(recipe.cost)
    .filter(([, n]) => n > 0)
    .map(([k, n]) => `${n} ${names[k]}`)
    .join(' + ');
}

export function materialsLabel(materials) {
  return `scale ×${materials.scale ?? 0} · fin ×${materials.fin ?? 0} · glow ×${materials.glow ?? 0}`;
}
