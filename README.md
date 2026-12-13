# Reefwright

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/RulzNBT/dawnlight-angler/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/RulzNBT/dawnlight-angler/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

**Chart the reef, cast from the glass boat, stock the living aquarium.**

Bright midday on a tropical lagoon. You keep a small visitor aquarium and a
glass-bottom boat: every morning the lagoon chart shows six reefs — Coral
Crown, Turtle Grass Flats, the Blue Hole, Mangrove Edge, the Outer Reef
Wall and Aquarium Bay — each with its own fish, depth and local weather,
joined by sailing routes that cost fuel. Fuel is the day's budget, so the
route you chart decides what you can catch. Cast into turquoise water you
can see through, hook the bite, and fight the fish by reading line tension
and telegraphed surges. Landed fish do not vanish into a counter: they swim
in your living aquarium, where visitor orders ask for named species at named
quality and pay coins on delivery. The day closes with a ledger — fish
landed, orders paid, coins in and out — and upgrades for rod, line, reel,
tank and fuel drum. Twenty-one original reef species, from Sunset Anthias
to the legendary Napoleon Wrasse, three baits, four weathers, catch-quality
tiers from Bronze to Crown, and progress saved between visits.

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

- **C — Lagoon chart.** Click a reef to inspect its fish and weather, then
  sail. Routes cost fuel; running dry still gets you towed home to the bay.
- **Hold SPACE / mouse** — charge the cast; release to throw. Power sets
  depth: shallows, the gold reef band, or deep water.
- **Press when the bobber dives** — the `BITE!` banner is your window;
  fast is a PERFECT hook and better catch quality.
- **Hold to reel** — keep line tension in the green. A surge is telegraphed:
  ease off or strain snaps the line.
- **A — Living aquarium.** Your catch, swimming. Deliver ready visitor
  orders for coins.
- **L — Day ledger.** What the day paid, plus boat & tank upgrades.
- **1 / 2 / 3 — Bait:** Reef Shrimp (fast bites), Squid Strip (bigger
  mouths), Pearl Jig (rare fish notice it).
- **F / Esc** back to fishing, **H** help, **M** mute.

## Why the chart matters

Parrotfish and clownfish crowd Coral Crown; golden seahorses and banded
pipefish hide in the Turtle Grass; grouper, lionfish and purple queens rise
from the Blue Hole; the Napoleon Wrasse patrols the Outer Reef Wall. Warm
showers make fish feed boldly, a choppy swell makes surges hit harder, and
glass calm gentles the fight. An order for a Gold seahorse can send you
across the lagoon against the fuel budget — that route decision, not the
cast alone, is the game.

## Layout

- `game/` — the playable game (`index.html` + `src/` ES modules, one job each:
  reef data, fish painting, lagoon painting, chart painting, aquarium &
  ledger painting, fight simulation, synth audio, main loop)
- `screenshots/` — four real renders: the fight, the chart, the aquarium,
  the ledger
- `main.ts` — hands `game/` and `screenshots/` in and writes the dossier
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed. Original name, art, species and sounds.
