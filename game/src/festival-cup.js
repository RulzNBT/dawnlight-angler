// festival-cup.js — the Dawnlight Festival Cup: a one-day contest against
// three rival anglers who fish the same lake while you do. Every landed fish
// scores cup points for you and ticks the rivals' totals up, so the standings
// move with each catch. Each legendary is also a boss encounter: it only
// commits when its spot, weather, bait and hour all line up, and landing it
// pays a boss bonus that can flip the standings in one fight.

import { rarityOf } from './species-and-spots.js';

// The rivals start the day already fishing: Mara is the one to beat.
export const RIVALS = [
  { id: 'mara', name: 'Mara', pace: 26 },
  { id: 'tobin', name: 'Tobin', pace: 21 },
  { id: 'wren', name: 'Wren', pace: 17 },
];

// Boss encounters: a legendary commits only when every condition holds.
// The hint is what the log and the bite banner tell the player.
export const BOSS_ENCOUNTERS = [
  { speciesId: 'aurora-trout', spotId: 'falls', weatherId: 'mist', baitId: 'fly',
    hourFrom: 5.5, hourTo: 8.5, bonus: 150,
    hint: 'Aurora Trout boss — Falls Pool, mist, dawn fly, first light' },
  { speciesId: 'old-granite', spotId: 'channel', weatherId: 'rain', baitId: 'roe',
    hourFrom: 17, hourTo: 23.5, bonus: 180,
    hint: 'Old Granite boss — Deep Channel, rain, ember roe, after dusk' },
  { speciesId: 'starfall-koi', spotId: 'lilies', weatherId: 'clear', baitId: 'glow',
    hourFrom: 20, hourTo: 23.5, bonus: 170,
    hint: 'Starfall Koi boss — Lily Cove, clear night, glow grub, lantern lit' },
];

export function bossFor(spotId, weatherId, baitId, hour) {
  return BOSS_ENCOUNTERS.find((b) => b.spotId === spotId && b.weatherId === weatherId
    && b.baitId === baitId && hour >= b.hourFrom && hour <= b.hourTo) ?? null;
}

export function createCup(day) {
  // Rivals bank a head start that grows a little each festival day.
  const headStart = 420 + day * 14;
  return {
    you: 0,
    rivals: RIVALS.map((r, i) => ({ ...r, points: headStart - i * 64 })),
    bossLanded: {},
    lastGain: 0,
  };
}

const RARITY_POINTS = { COMMON: 0, UNCOMMON: 15, RARE: 35, LEGENDARY: 120 };
const QUALITY_POINTS = { common: 0, bronze: 5, silver: 12, gold: 25, crown: 60 };

// Points one landed fish is worth in the cup. Weight, rarity, quality and a
// PERFECT hook all count; a boss legendary adds its encounter bonus.
export function cupPointsForCatch(species, kg, quality, perfectHook, bossBonus = 0) {
  return Math.round(20 + kg * 18 + (RARITY_POINTS[rarityOf(species)] ?? 0)
    + (QUALITY_POINTS[quality?.id] ?? 0) + (perfectHook ? 10 : 0) + bossBonus);
}

// Applies one landed fish: your points jump, each rival lands something of
// their own meanwhile (deterministic pace, so standings are reproducible).
export function applyCatchToCup(cup, species, kg, quality, perfectHook, bossBonus = 0) {
  const gain = cupPointsForCatch(species, kg, quality, perfectHook, bossBonus);
  cup.you += gain;
  cup.lastGain = gain;
  if (bossBonus > 0) cup.bossLanded[species.id] = true;
  for (const rival of cup.rivals) {
    rival.points += rival.pace + ((cup.you + rival.points) % 7);
  }
  return gain;
}

export function cupStandings(cup) {
  const rows = [
    { id: 'you', name: 'You', points: cup.you, you: true },
    ...cup.rivals.map((r) => ({ id: r.id, name: r.name, points: r.points, you: false })),
  ];
  rows.sort((a, b) => b.points - a.points);
  rows.forEach((row, i) => { row.rank = i + 1; });
  return rows;
}

export function cupRank(cup) {
  return cupStandings(cup).find((r) => r.you).rank;
}

const ORDINALS = ['1st', '2nd', '3rd', '4th'];
export function cupLine(cup) {
  const rows = cupStandings(cup);
  const you = rows.find((r) => r.you);
  const leader = rows[0];
  return you.rank === 1
    ? `★ Festival Cup 1st · ${you.points} pts · ${rows[1].name} ${rows[1].points}`
    : `★ Festival Cup ${ORDINALS[you.rank - 1]} · ${you.points} pts · ${leader.name} ${leader.points}`;
}

export function cupStandingsLine(cup) {
  return cupStandings(cup)
    .map((r) => `${r.rank}. ${r.name} ${r.points}${r.you ? ' (you)' : ''}`)
    .join('   ');
}

// Paid at day end to the cup winner; second place takes a smaller purse.
export function cupPrize(cup) {
  const rank = cupRank(cup);
  if (rank === 1) return 300;
  if (rank === 2) return 120;
  return 0;
}
