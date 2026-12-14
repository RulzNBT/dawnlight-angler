// market-board.js — the festival market. Every species has a price that
// moves hour by hour (deterministic from day + hour + species, so the
// board is honest and reproducible): a multiplier on the fish's base
// value, with a trend against the previous hour. Landed fish wait in
// the creel; the angler decides when to sell — sell into a rising price
// now, or hold and gamble on the next hour. The creel auto-sells at
// day end at the closing price, so holding forever is not an option.

function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Price multiplier for one species in one hour bucket: 0.72x .. 1.60x.
export function marketMultiplier(speciesId, day, hour) {
  const bucket = Math.floor(hour);
  // A smooth daily wave per species (its own phase) plus a small hourly
  // jitter: prices trend for a few hours, then turn — readable, gambleable.
  const phase = mulberry32(hashSeed(`${speciesId}|phase`))() * Math.PI * 2;
  const jitter = (mulberry32(hashSeed(`${speciesId}|${day}|${bucket}`))() - 0.5) * 0.1;
  const wave = 1.14 + 0.4 * Math.sin(bucket * 0.85 + phase + day * 1.7) + jitter;
  return Math.round(Math.max(0.72, Math.min(1.6, wave)) * 100) / 100;
}

// Quote with trend against the previous hour bucket.
export function marketQuote(speciesId, day, hour) {
  const mult = marketMultiplier(speciesId, day, hour);
  const prev = marketMultiplier(speciesId, day, hour - 1);
  const pct = Math.round(((mult - prev) / prev) * 100);
  return { mult, prev, pct, arrow: pct > 2 ? '▲' : pct < -2 ? '▼' : '·' };
}

// What the creel sells for right now. Entries: { speciesId, kg, baseCoins }.
export function creelValue(creel, day, hour) {
  return creel.reduce(
    (sum, entry) => sum + Math.round(entry.baseCoins * marketMultiplier(entry.speciesId, day, hour)),
    0,
  );
}

// The biggest movers this hour, for the shop's market board.
export function topMovers(speciesList, day, hour, count = 4) {
  const quotes = speciesList.map((species) => ({ species, ...marketQuote(species.id, day, hour) }));
  const rising = [...quotes].sort((a, b) => b.pct - a.pct).slice(0, Math.ceil(count / 2));
  const falling = [...quotes].sort((a, b) => a.pct - b.pct).slice(0, Math.floor(count / 2));
  return [...rising, ...falling];
}
