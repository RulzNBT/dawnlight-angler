# Dawnlight Angler — Festival Cup

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/RulzNBT/dawnlight-angler/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/RulzNBT/dawnlight-angler/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

One day of fishing on a mountain lake, from first light to lantern-light —
and one day to win the Dawnlight Festival Cup. Hold to charge your cast,
land the bobber in the spot's sweet depth, press the moment it dives, then
fight the fish against line tension — ease off when it surges or the line
snaps. Every landed fish scores Festival Cup points against three rival
anglers, Mara, Tobin and Wren, who fish the same lake while you do; the
standings move with each catch and first place pays 300 coins at day end.
Five spots, five baits, twenty-four original species, turning weather,
three daily contracts, catch-quality tiers and PERFECT-hook combos, a
tackle shop, a fishing log that shows what the day was worth, and progress
saved between visits.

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
- **1–5** — Reed Shallows, Deep Channel, Lily Cove, Falls Pool, Ember Inlet.
- **B** — change bait (worm, spoon lure, glow grub, dawn fly, ember roe).
- **L / S / H / M** — fishing log & almanac, tackle shop, help, mute.

## Why spot, hour and bait matter

Trout run the Deep Channel at dawn, pike wait in the reeds, sunfish drift
under the lily pads, catfish feed at dusk, moon carp and lantern eels only
come out after dark — and a golden koi shows itself in the lily cove at
first light, or not at all. Mist brings the whitefish down to the Falls
Pool, rain wakes the storm bass, the warm Ember Inlet holds heavy old
fish, and three legendaries — Aurora Trout, Old Granite Sturgeon and
Starfall Koi — each demand their own spot, hour and bait. The three legendaries are boss encounters: each commits only when its
spot, weather, bait and hour all line up — the Aurora Trout at the Falls
Pool in dawn mist on a fly, Old Granite in the rainy Deep Channel on ember
roe after dusk, the Starfall Koi in the clear-night Lily Cove on a glow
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
