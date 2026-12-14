// species-and-spots.js — the lake's inhabitants, fishing spots, baits and shop gear.
// Every species is original: its own name, body shape, colours and pattern, drawn
// procedurally by fish-painting.js from the numbers below. Where and when a fish
// bites is decided here, so spot, hour, bait and sonar stratum all change the catch:
// 48 species, 8 waters, 8 baits, a 24-contract board, five legendary bosses.

import { strataWeight } from './sonar-depth.js';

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
    body: 'torpedo', depth: 0.35, tail: 'fork', pattern: 'speckle',
    back: '#1d4a5e', flank: '#2a9c8a', belly: '#f6d8e8', fin: '#17685c', accent: '#ffd76a',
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
  { id: 'amber-roach', name: 'Amber Roach', latin: 'Rutilus electrum', layer: 'surface',
    body: 'deep', depth: 0.46, tail: 'fork', pattern: 'scales',
    back: '#8a5a1e', flank: '#e8a83a', belly: '#fbe8bc', fin: '#c47f2a', accent: '#6e4510',
    minKg: 0.2, maxKg: 1.3, coinsPerKg: 36, fight: 0.5, stamina: 0.65,
    spots: { reeds: 4, narrows: 5, orchard: 3 }, hours: [6, 19], bait: { worm: 4, cricket: 6, fly: 3 },
    blurb: 'Sun through resin; it sips insects off the surface film.' },
  { id: 'quill-perch', name: 'Quill Perch', latin: 'Perca calamus', layer: 'mid',
    body: 'deep', depth: 0.54, tail: 'fan', pattern: 'bars',
    back: '#4a3a5e', flank: '#9a7ab8', belly: '#e8dcf2', fin: '#6e548c', accent: '#2e2242',
    minKg: 0.3, maxKg: 1.8, coinsPerKg: 44, fight: 0.7, stamina: 0.85,
    spots: { narrows: 6, reeds: 3, channel: 2 }, hours: [7, 20], bait: { cricket: 6, spoon: 3, worm: 3 },
    blurb: 'Its dorsal spines write white lines on the narrows water.' },
  { id: 'sable-pike', name: 'Sable Pike', latin: 'Esox umbra', layer: 'mid',
    body: 'torpedo', depth: 0.32, tail: 'fork', pattern: 'mottle',
    back: '#1c2430', flank: '#3c4c5e', belly: '#a8b8c4', fin: '#2c3a4a', accent: '#0e141c',
    minKg: 1.1, maxKg: 6.4, coinsPerKg: 64, fight: 1.35, stamina: 1.4,
    spots: { narrows: 6, channel: 3, reeds: 2 }, hours: [6, 12], bait: { pearl: 6, spoon: 5, leech: 2 },
    blurb: 'A black spear between the pine trunks of the narrows.' },
  { id: 'orchard-carp', name: 'Orchard Carp', latin: 'Cyprinus pomarium', layer: 'mid',
    body: 'deep', depth: 0.52, tail: 'veil', pattern: 'patch',
    back: '#5e6e2e', flank: '#a8b85e', belly: '#f2ecc8', fin: '#7d8c42', accent: '#e8e0b0',
    minKg: 0.9, maxKg: 4.8, coinsPerKg: 40, fight: 0.85, stamina: 1.55,
    spots: { orchard: 6, lilies: 3, reeds: 2 }, hours: [6, 21], bait: { worm: 5, cricket: 5, roe: 3 },
    blurb: 'Grown fat on windfall apples from the drowned trees.' },
  { id: 'cider-bream', name: 'Cider Bream', latin: 'Abramis sidra', layer: 'surface',
    body: 'disc', depth: 0.64, tail: 'fan', pattern: 'scales',
    back: '#7d6e2a', flank: '#d8b84e', belly: '#faf0cc', fin: '#b89a38', accent: '#54480f',
    minKg: 0.4, maxKg: 2.2, coinsPerKg: 38, fight: 0.6, stamina: 0.95,
    spots: { orchard: 5, reeds: 3, lilies: 3 }, hours: [8, 19], bait: { worm: 5, cricket: 4, fly: 2 },
    blurb: 'Golden and slow, drunk on late light and fallen fruit.' },
  { id: 'root-tench', name: 'Root Tench', latin: 'Tinca radix', layer: 'deep',
    body: 'disc', depth: 0.60, tail: 'round', pattern: 'mottle',
    back: '#2c2c1e', flank: '#5e5c3a', belly: '#d8d4ae', fin: '#42402a', accent: '#181810',
    minKg: 0.7, maxKg: 3.8, coinsPerKg: 54, fight: 0.95, stamina: 1.5,
    spots: { orchard: 6, lilies: 3, inlet: 3 }, hours: [15, 23], bait: { leech: 6, worm: 5, roe: 4 },
    blurb: 'It bulldozes the orchard roots and never shows its back.' },
  { id: 'obsidian-eel', name: 'Obsidian Eel', latin: 'Anguilla obsidiana', layer: 'deep',
    body: 'eel', depth: 0.19, tail: 'veil', pattern: 'glowdots',
    back: '#0e0e18', flank: '#24243c', belly: '#6e6e94', fin: '#181830', accent: '#8ae8d8',
    minKg: 0.5, maxKg: 2.6, coinsPerKg: 88, fight: 1.2, stamina: 1.25,
    spots: { shelf: 6, channel: 4, narrows: 1 }, hours: [20, 3], bait: { leech: 6, glow: 6, worm: 1 },
    blurb: 'Black glass with a row of teal windows, over the shelf.' },
  { id: 'glasswing-trout', name: 'Glasswing Trout', latin: 'Salmo vitreus', layer: 'mid',
    body: 'torpedo', depth: 0.37, tail: 'fork', pattern: 'speckle',
    back: '#4a7d94', flank: '#b8dce8', belly: '#ffffff', fin: '#8ac4d8', accent: '#d94f7a',
    minKg: 0.5, maxKg: 3.0, coinsPerKg: 76, fight: 1.05, stamina: 1.1,
    spots: { shelf: 5, falls: 5, channel: 2 }, hours: [5.5, 12], bait: { pearl: 6, fly: 5, spoon: 3 },
    blurb: 'Fins like wet glass; a pink thread runs its whole flank.' },
  { id: 'basalt-catfish', name: 'Basalt Catfish', latin: 'Silurus basaltus', layer: 'deep', whiskers: true,
    body: 'deep', depth: 0.46, tail: 'fan', pattern: 'mottle',
    back: '#22262e', flank: '#4c545e', belly: '#c4ccd2', fin: '#363e48', accent: '#10141a',
    minKg: 1.4, maxKg: 7.2, coinsPerKg: 82, fight: 1.25, stamina: 1.85,
    spots: { shelf: 6, channel: 3, orchard: 2 }, hours: [18, 2], bait: { leech: 7, roe: 5, glow: 3 },
    blurb: 'A boulder that learned to swim, whiskers tasting the dark.' },
  { id: 'comet-minnow', name: 'Comet Minnow', latin: 'Phoxinus cometa', layer: 'surface',
    body: 'slim', depth: 0.29, tail: 'veil', pattern: 'stripe',
    back: '#c45e2a', flank: '#f2a84e', belly: '#fff0d8', fin: '#e87a3a', accent: '#8a3410',
    minKg: 0.05, maxKg: 0.4, coinsPerKg: 34, fight: 0.4, stamina: 0.45,
    spots: { reeds: 5, lilies: 4, narrows: 3 }, hours: [6, 20], bait: { cricket: 6, fly: 5, worm: 3 },
    blurb: 'A spark with a tail, schooling where the light lands.' },
  { id: 'indigo-perch', name: 'Indigo Perch', latin: 'Perca indicum', layer: 'mid',
    body: 'deep', depth: 0.55, tail: 'fan', pattern: 'bars',
    back: '#1e2c6e', flank: '#3a5ec4', belly: '#d8e2fa', fin: '#2a4496', accent: '#101c4a',
    minKg: 0.3, maxKg: 1.9, coinsPerKg: 56, fight: 0.75, stamina: 0.9,
    spots: { channel: 4, narrows: 5, shelf: 2 }, hours: [8, 20], bait: { pearl: 5, spoon: 4, cricket: 3 },
    blurb: 'Dyed the colour of deep water and proud of it.' },
  { id: 'saffron-chub', name: 'Saffron Chub', latin: 'Squalius crocus', layer: 'surface',
    body: 'deep', depth: 0.47, tail: 'fork', pattern: 'scales',
    back: '#a86e10', flank: '#f2c44e', belly: '#fdf3d0', fin: '#d89a2a', accent: '#6e4808',
    minKg: 0.4, maxKg: 2.0, coinsPerKg: 42, fight: 0.7, stamina: 0.9,
    spots: { inlet: 5, orchard: 4, reeds: 3 }, hours: [7, 19], bait: { cricket: 6, worm: 4, roe: 3 },
    blurb: 'It rises in the warm inlet like a dropped marigold.' },
  { id: 'thistle-sunfish', name: 'Thistle Sunfish', latin: 'Lepomis carduus', layer: 'surface',
    body: 'disc', depth: 0.76, tail: 'round', pattern: 'spots',
    back: '#5e3a7d', flank: '#b87ad8', belly: '#f6e8fa', fin: '#8c5eb8', accent: '#3a2254',
    minKg: 0.15, maxKg: 1.0, coinsPerKg: 46, fight: 0.55, stamina: 0.6,
    spots: { lilies: 6, orchard: 4, reeds: 2 }, hours: [7, 18], bait: { worm: 5, cricket: 5, fly: 2 },
    blurb: 'Purple as a thistle head, spines and all, under the pads.' },
  { id: 'ironjaw-bass', name: 'Ironjaw Bass', latin: 'Micropterus ferrum', layer: 'mid',
    body: 'torpedo', depth: 0.45, tail: 'fan', pattern: 'stripe',
    back: '#363c44', flank: '#7d8c94', belly: '#eef2f2', fin: '#545e66', accent: '#c45e2a',
    minKg: 0.8, maxKg: 4.4, coinsPerKg: 72, fight: 1.4, stamina: 1.3,
    spots: { shelf: 5, channel: 4, narrows: 3 }, hours: [9, 20], bait: { pearl: 6, spoon: 6, leech: 2 },
    blurb: 'It hits a pearl minnow like a dropped anchor.' },
  { id: 'hollow-eel', name: 'Hollow Eel', latin: 'Anguilla cava', layer: 'deep',
    body: 'eel', depth: 0.18, tail: 'veil', pattern: 'mottle',
    back: '#2c2418', flank: '#5c4c34', belly: '#c9b896', fin: '#423624', accent: '#181008',
    minKg: 0.4, maxKg: 2.0, coinsPerKg: 78, fight: 1.05, stamina: 1.15,
    spots: { orchard: 5, reeds: 3, inlet: 3 }, hours: [19, 3], bait: { leech: 6, glow: 4, worm: 3 },
    blurb: 'It lives inside a drowned trunk and comes out hungry.' },
  { id: 'pearl-darter', name: 'Pearl Darter', latin: 'Etheostoma margarita', layer: 'surface',
    body: 'slim', depth: 0.27, tail: 'fork', pattern: 'speckle',
    back: '#8c94a8', flank: '#eef0f6', belly: '#ffffff', fin: '#c4ccdc', accent: '#e87ab1',
    minKg: 0.08, maxKg: 0.7, coinsPerKg: 58, fight: 0.7, stamina: 0.55,
    spots: { falls: 6, shelf: 4, narrows: 3 }, hours: [5.5, 16], bait: { pearl: 6, fly: 6, cricket: 3 },
    blurb: 'A bead of light that darts, stops, and darts again.' },
  { id: 'garnet-roach', name: 'Garnet Roach', latin: 'Rutilus granatus', layer: 'mid',
    body: 'deep', depth: 0.45, tail: 'fork', pattern: 'scales',
    back: '#6e1e2c', flank: '#c44a5e', belly: '#fae0e2', fin: '#96384a', accent: '#42101c',
    minKg: 0.3, maxKg: 1.6, coinsPerKg: 52, fight: 0.65, stamina: 0.85,
    spots: { narrows: 5, inlet: 4, reeds: 3 }, hours: [6, 20], bait: { roe: 5, cricket: 5, worm: 4 },
    blurb: 'Red as a cut stone when the narrows light catches it.' },
  { id: 'bluebell-carp', name: 'Bluebell Carp', latin: 'Cyprinus campanula', layer: 'mid',
    body: 'deep', depth: 0.53, tail: 'veil', pattern: 'patch',
    back: '#3a4a8c', flank: '#7d94d8', belly: '#eef2fc', fin: '#5c72b8', accent: '#eef2fc',
    minKg: 0.7, maxKg: 3.6, coinsPerKg: 68, fight: 0.8, stamina: 1.2,
    spots: { lilies: 5, orchard: 4, channel: 2 }, hours: [17, 23], bait: { worm: 4, glow: 5, cricket: 3 },
    blurb: 'It feeds at dusk under the pads, blue as evening flowers.' },
  { id: 'crag-trout', name: 'Crag Trout', latin: 'Salmo rupis', layer: 'mid',
    body: 'torpedo', depth: 0.38, tail: 'fork', pattern: 'speckle',
    back: '#4c4238', flank: '#9c8a72', belly: '#f2ead8', fin: '#6e5e4c', accent: '#d94f38',
    minKg: 0.5, maxKg: 2.8, coinsPerKg: 62, fight: 1.0, stamina: 1.05,
    spots: { falls: 5, narrows: 5, shelf: 2 }, hours: [5.5, 13], bait: { fly: 6, pearl: 5, cricket: 4 },
    blurb: 'Speckled like the cliff it hunts beneath, red-spotted.' },
  { id: 'nightjar-catfish', name: 'Nightjar Catfish', latin: 'Silurus noctua', layer: 'deep', whiskers: true,
    body: 'deep', depth: 0.44, tail: 'fan', pattern: 'mottle',
    back: '#2c2c44', flank: '#5c5c7d', belly: '#d4d4e8', fin: '#42425e', accent: '#161624',
    minKg: 1.2, maxKg: 6.6, coinsPerKg: 84, fight: 1.15, stamina: 1.75,
    spots: { channel: 5, orchard: 4, shelf: 3 }, hours: [19, 3], bait: { leech: 7, glow: 5, roe: 4 },
    blurb: 'It calls no one; the lantern finds its whiskers first.' },
  { id: 'opal-koi', name: 'Opal Koi', latin: 'Cyprinus opalus', layer: 'mid',
    body: 'deep', depth: 0.52, tail: 'veil', pattern: 'patch',
    back: '#7d94a8', flank: '#dceaf2', belly: '#ffffff', fin: '#a8c4d8', accent: '#f2b8d8',
    minKg: 0.8, maxKg: 3.4, coinsPerKg: 120, fight: 0.9, stamina: 1.2,
    spots: { lilies: 5, shelf: 3, orchard: 2 }, hours: [5.5, 9], bait: { glow: 5, pearl: 5, worm: 3 },
    blurb: 'White fire under the pads at first light, or not at all.' },
  { id: 'thornback-pike', name: 'Thornback Pike', latin: 'Esox spina', layer: 'mid',
    body: 'torpedo', depth: 0.33, tail: 'fork', pattern: 'bars',
    back: '#3c4a2c', flank: '#7d9455', belly: '#eef2cc', fin: '#5c703e', accent: '#22301a',
    minKg: 1.0, maxKg: 5.8, coinsPerKg: 66, fight: 1.3, stamina: 1.35,
    spots: { narrows: 5, reeds: 4, orchard: 2 }, hours: [6, 14], bait: { spoon: 6, pearl: 5, cricket: 2 },
    blurb: 'Barred like a fence of thorns; it owns the narrows mouth.' },
  { id: 'orchard-warden', name: 'Orchard Warden', latin: 'Cyprinus custos', legendary: true, layer: 'surface',
    body: 'deep', depth: 0.54, tail: 'veil', pattern: 'patch',
    back: '#8c5e1e', flank: '#e8c44e', belly: '#fdf6d8', fin: '#c49a2a', accent: '#7d2c3a',
    minKg: 1.6, maxKg: 5.2, coinsPerKg: 160, fight: 1.25, stamina: 1.6,
    spots: { orchard: 6, lilies: 1, reeds: 0.5 }, hours: [5.5, 8.5], bait: { cricket: 7, worm: 3, fly: 3 },
    blurb: 'LEGENDARY — first light, clear sky, a cricket over the drowned trees.' },
  { id: 'glass-leviathan', name: 'Glass Leviathan', latin: 'Anguilla vitrea', legendary: true, layer: 'deep',
    body: 'eel', depth: 0.22, tail: 'veil', pattern: 'glowdots',
    back: '#16303c', flank: '#2c6478', belly: '#b8e2ea', fin: '#1e4a5c', accent: '#aef2e2',
    minKg: 2.4, maxKg: 8.8, coinsPerKg: 180, fight: 1.5, stamina: 1.9,
    spots: { shelf: 6, channel: 2, narrows: 0.5 }, hours: [20, 2], bait: { glow: 7, leech: 4, pearl: 2 },
    blurb: 'LEGENDARY — clear night over the obsidian shelf, deep stratum, glow grub.' },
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
  { id: 'narrows', key: '6', name: 'Pine Narrows', depthLabel: 'shaded · 7 m',
    note: 'Drowned pines squeeze the lake; pike wait between the trunks.',
    sweetMin: 0.40, sweetMax: 0.80 },
  { id: 'orchard', key: '7', name: 'Drowned Orchard', depthLabel: 'rooted · 4 m',
    note: 'Apple trees under glass water. Carp patrol the crowns.',
    sweetMin: 0.30, sweetMax: 0.72 },
  { id: 'shelf', key: '8', name: 'Obsidian Shelf', depthLabel: 'abyss · 14 m',
    note: 'Black rock drops into cold dark. Set the sonar DEEP.',
    sweetMin: 0.60, sweetMax: 0.98 },
];

export const BAITS = [
  { id: 'worm', name: 'Worm', note: 'Honest bait; everything nibbles.',
    biteSpeed: 1.0, price: 0 },
  { id: 'spoon', name: 'Spoon Lure', note: 'Flashes; predators strike.',
    biteSpeed: 1.45, price: 90 },
  { id: 'glow', name: 'Glow Grub', note: 'Shines in dark water.',
    biteSpeed: 1.25, price: 140 },
  { id: 'fly', name: 'Dawn Fly', note: 'Feather-light; falls fish rise.',
    biteSpeed: 1.35, price: 180 },
  { id: 'roe', name: 'Ember Roe', note: 'Rich and warm; old fish bite.',
    biteSpeed: 1.15, price: 240 },
  { id: 'cricket', name: 'Pine Cricket', note: 'Kicks on the surface film.',
    biteSpeed: 1.4, price: 200 },
  { id: 'leech', name: 'Velvet Leech', note: 'Sinks deep; catfish country.',
    biteSpeed: 1.2, price: 280 },
  { id: 'pearl', name: 'Pearl Minnow', note: 'Iridescent; shelf hunters chase.',
    biteSpeed: 1.55, price: 340 },
];

// Weather turns through the day and changes what feeds: rain wakes the
// predators, mist brings the whitefish down, wind pushes bait to the reeds.
export const WEATHERS = [
  { id: 'clear', name: 'Clear', icon: '○', note: 'Glass water. Sight-feeders rule.', bite: 1.0, rare: 1.0 },
  { id: 'mist', name: 'Mist', icon: '≋', note: 'Low cloud on the water. Dawn fish linger.', bite: 1.15, rare: 1.5 },
  { id: 'rain', name: 'Rain', icon: '☂', note: 'Rain stipples the lake. Predators hunt.', bite: 1.35, rare: 1.25 },
  { id: 'wind', name: 'Wind', icon: '≫', note: 'A chop on the surface hides your line.', bite: 1.2, rare: 1.1 },
];

// The contract board: 24 contracts, three dealt each dawn, paid at the day
// summary. Types are tracked in main.js — volume, coins, perfect hooks,
// weight, variety, a named spot, a sonar stratum, quality, combo, rare and
// boss fish, and dawn/night work.
export const CONTRACT_POOL = [
  { type: 'catches', label: () => 'Land 8 fish', target: 8, reward: 120 },
  { type: 'catches', label: () => 'Land 12 fish', target: 12, reward: 170 },
  { type: 'catches', label: () => 'Land 16 fish', target: 16, reward: 240 },
  { type: 'coins', label: () => 'Earn 500 coins', target: 500, reward: 150 },
  { type: 'coins', label: () => 'Earn 800 coins', target: 800, reward: 150 },
  { type: 'coins', label: () => 'Earn 1200 coins', target: 1200, reward: 300 },
  { type: 'perfect', label: () => '2 PERFECT hooks', target: 2, reward: 110 },
  { type: 'perfect', label: () => '3 PERFECT hooks', target: 3, reward: 140 },
  { type: 'perfect', label: () => '6 PERFECT hooks', target: 6, reward: 260 },
  { type: 'kg', label: () => 'Land 10 kg total', target: 10, reward: 150 },
  { type: 'kg', label: () => 'Land 18 kg total', target: 18, reward: 230 },
  { type: 'kg', label: () => 'Land 24 kg total', target: 24, reward: 300 },
  { type: 'species', label: () => 'Catch 4 species today', target: 4, reward: 130 },
  { type: 'species', label: () => 'Catch 6 species today', target: 6, reward: 210 },
  { type: 'spot', label: (spot) => `Land 3 at ${spot}`, target: 3, reward: 130 },
  { type: 'spot', label: (spot) => `Land 5 at ${spot}`, target: 5, reward: 200 },
  { type: 'layer', layerId: 'deep', label: () => 'Land 3 from the DEEP stratum', target: 3, reward: 160 },
  { type: 'layer', layerId: 'surface', label: () => 'Land 3 from the SURFACE stratum', target: 3, reward: 140 },
  { type: 'quality', label: () => 'Land 2 GOLD-or-better fish', target: 2, reward: 180 },
  { type: 'combo', label: () => 'Reach a ×3 PERFECT combo', target: 3, reward: 170 },
  { type: 'rare', label: () => 'Land 2 RARE-or-better fish', target: 2, reward: 200 },
  { type: 'boss', label: () => 'Land a legendary boss', target: 1, reward: 260 },
  { type: 'dawn', label: () => 'Land 2 fish before 08:00', target: 2, reward: 150 },
  { type: 'night', label: () => 'Land 2 fish after 20:00', target: 2, reward: 170 },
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

// How strongly a species wants this cast: spot, hour, bait, cast depth and
// the sonar stratum the bait fishes in all matter. Landing in the spot's
// sweet depth band is worth a real bonus; fishing a species' home stratum
// is worth more, and the far stratum almost silences it.
export function biteWeight(species, spotId, hour, baitId, castDepth, lanternLevel, weatherId = 'clear', strataId = 'mid', rareBoost = 1) {
  let w = (species.spots[spotId] ?? 0.2) * (species.bait[baitId] ?? 1) * strataWeight(species, strataId);
  w *= hourInWindow(hour, species.hours) ? 1 : 0.04;
  const spot = SPOTS.find((s) => s.id === spotId);
  if (castDepth >= spot.sweetMin && castDepth <= spot.sweetMax) w *= 1.8;
  if ((hour >= 20 || hour < 5.5) && lanternLevel > 0) w *= 1 + lanternLevel * 0.45;
  const weather = WEATHERS.find((x) => x.id === weatherId) ?? WEATHERS[0];
  if (species.legendary || species.coinsPerKg >= 70) w *= weather.rare;
  if (weatherId === 'rain' && species.fight >= 1.1) w *= 1.7;
  if (weatherId === 'mist' && hour < 10) w *= 1.35;
  if (weatherId === 'wind' && spotId === 'reeds') w *= 1.4;
  // A rigged Deepglow Rig: rare and legendary fish commit far more readily.
  if (rareBoost !== 1 && (species.legendary || species.coinsPerKg >= 70)) w *= rareBoost;
  return w;
}

export function pickSpecies(rng, spotId, hour, baitId, castDepth, lanternLevel, weatherId = 'clear', strataId = 'mid', rareBoost = 1) {
  const weights = SPECIES.map((s) => biteWeight(s, spotId, hour, baitId, castDepth, lanternLevel, weatherId, strataId, rareBoost));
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
