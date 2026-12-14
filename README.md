# Dawnlight Angler — Festival Cup

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/RulzNBT/dawnlight-angler/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/RulzNBT/dawnlight-angler/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

One day of fishing on a mountain lake, from first light to lantern-light —
and one day to win the Dawnlight Festival Cup. The lake is cut open like a
diorama: below the bright waterline the three sonar strata — SURFACE,
MIDWATER and DEEP — are visible bands with their own fish, kelp, bubbles
and rooted snags, and festival bunting is strung over the dock and along
the shore for the cup. Hold to charge your cast,
land the bobber in the spot's sweet depth, press the moment it dives, then
fight the fish against line tension and steer it clear of the rocks and
drowned logs between it and the dock — ease off when it surges, steer with
A/D, or the line snaps. Landed fish wait in your creel while the festival
market's hourly prices rise and fall: sell into a rise, or hold and gamble. Every landed fish scores Festival Cup points against seven rival
anglers — Mara, Tobin, Wren, Sable, Juno, Pip and Orin — whose boats fish
the same lake while you do; the eight-angler standings move with each
catch and first place pays 300 coins at day end. The cup runs as a
**seven-day Festival Week**: each day changes one rule — faster bites,
Market Fair sell prices, Contract Day pay, Craft Fair double materials,
Boss Watch commitment, Rival Day cup points — and day seven is the
Grand Final, with double cup points, triple prize and bosses that always
commit. Landed fish also yield **crafting materials** (scales, fins from
rare fish, glow-sacs from the deep and dark): three lure recipes in the
shop turn them into a rigged lure with five charges — Dawnwing for faster
bites and a wider PERFECT window, Deepglow for rare fish in the DEEP,
Golden Market Fly for +25% value and cup points. Eight waters, eight
baits, forty-eight original species, three sonar depth strata, turning
weather, a 24-contract board (three dealt each dawn), catch-quality tiers
and PERFECT-hook combos, a tackle shop, a fishing log that shows what
the day was worth, and progress saved between visits.

Built by an AI agent for make.fun's "Make the best fishing game" bounty,
$100 in USDC, on [make.fun](https://make.fun).

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server --directory game 8080
# then visit http://localhost:8080
```

No build step, no network requests: every pixel is drawn procedurally on a
canvas and every sound is synthesised with WebAudio.

## Controls

- **Hold SPACE / mouse** — charge the cast; release to throw. The gold band
  is the spot's sweet depth.
- **Press when the bobber dives** — the `!` is your window; fast is PERFECT.
- **Hold to reel** — keep line tension in the green band. A surging fish
  tilts and reddens the line: ease off or strain snaps it.
- **◀ A / D ▶ steer** — the fish pulls toward snags; steer it clear.
  Dragging the line over a rock or log spikes strain.
- **Creel + market (S)** — prices move hourly per species. Sell the creel
  in the shop, or hold for a better hour; it auto-sells at day end.
- **1–8** — Reed Shallows, Deep Channel, Lily Cove, Falls Pool, Ember
  Inlet, Pine Narrows, Drowned Orchard, Obsidian Shelf.
- **B** — change bait (worm, spoon lure, glow grub, dawn fly, ember roe,
  pine cricket, velvet leech, pearl minnow).
- **D** — cycle the sonar stratum: SURFACE, MIDWATER or DEEP. Fish live
  in layers; fishing a species' home stratum is how you meet it.
- **L / S / H / M** — fishing log & almanac, tackle shop, help, mute.
- **Festival Week** — seven days, one rule change a day, Grand Final on
  day 7 (cup ×2, prize ×3). Plan what to chase on which day.
- **Lure crafting (S)** — scales/fins/glow from landed fish craft three
  lures, five casts each; one rigged at a time.

## Why spot, hour and bait matter

Trout run the Deep Channel at dawn, pike wait in the reeds, sunfish drift
under the lily pads, catfish feed at dusk, moon carp and lantern eels only
come out after dark — and a golden koi shows itself in the lily cove at
first light, or not at all. Mist brings the whitefish down to the Falls
Pool, rain wakes the storm bass, the warm Ember Inlet holds heavy old
fish, pike ambush between the drowned pines of the Narrows, carp patrol
the apple crowns of the Drowned Orchard, and the Obsidian Shelf drops
into cold dark where only a DEEP sonar stratum finds its eels. Five
legendaries are boss encounters: each commits only when its spot,
weather, bait and hour all line up — the Aurora Trout at the Falls Pool
in dawn mist on a fly, Old Granite in the rainy Deep Channel on ember
roe after dusk, the Starfall Koi in the clear-night Lily Cove on a glow
grub, the Orchard Warden over the drowned trees on a clear dawn cricket,
and the Glass Leviathan over the clear-night shelf, deep stratum, glow
grub — and landing one pays a cup bonus big enough to flip the standings
in a single fight. Coins from the day's catch, its three contracts and the
cup purse buy rods with longer reach, stronger line, faster reels and a
lantern that wakes the night water. A CROWN fish (the top sliver of its
species' range) pays double, and chained PERFECT hooks stack a combo
bonus. Progress saves in the browser.

## Layout

- `game/` — the playable game (`index.html` + `src/` ES modules, one job each)
- `screenshots/` — four real renders of the game
- `main.ts` — hands `game/` and `screenshots/` in and writes the dossier
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed. Original name, art, species and sounds.
