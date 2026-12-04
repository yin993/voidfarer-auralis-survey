// VOIDFARER — The Auralis Survey: hand-in program (Node 22, stdlib only).
// The game is plain static files under game/ plus screenshots/; this program
// copies both into the output directory and writes dossier.json, the summary
// the judge reads, using the vendored make.fun library. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath as urlToPath } from 'node:url';
import { buildDossier as makeDossier } from './vendor/makefun-game.ts';

// Scorer caps for this competition: the text cap shapes the dossier bytes;
// the rest refuse exactly what the sealed scorer would refuse.
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const repoRoot = urlToPath(new URL('.', import.meta.url));
const destDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

fs.mkdirSync(destDir, { recursive: true });
fs.cpSync(path.join(repoRoot, 'game'), path.join(destDir, 'game'), { recursive: true });
fs.mkdirSync(path.join(destDir, 'screenshots'), { recursive: true });
if (fs.existsSync(path.join(repoRoot, 'screenshots'))) {
  fs.cpSync(path.join(repoRoot, 'screenshots'), path.join(destDir, 'screenshots'), { recursive: true });
}

fs.writeFileSync(path.join(destDir, 'dossier.json'), makeDossier(destDir, dossierCaps));
