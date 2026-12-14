// Dawnlight Angler — make.fun hand-in program (Node 22, standard library only).
//
// The entry is the static game in game/ (index.html plus ES modules, drawn
// and sounded procedurally, no network) and the four screenshots in
// screenshots/. This program copies both to /output — MAKEFUN_OUTPUT_DIR
// stands in for /output outside the grader — and writes /output/dossier.json
// with buildDossier from the kit's vendored library, unchanged.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: dossier text, screenshot count/size, and the game tree
// limits that share /output's own entry and byte budgets.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log('dawnlight-angler: game/, screenshots/ and dossier.json written to', outputDir);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('dawnlight-angler: dossier refused:', err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
