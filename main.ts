// The Vowel Thief — hand-in program (Node 22+, standard library only).
//
// The game itself is the static site under game/: open game/index.html in a
// desktop browser (or run `node serve.ts`) and it plays offline, keyboard
// and mouse, with no network request. This program's one job is delivery:
// copy game/ and screenshots/ beside this file into the output directory
// (/output on the grader, MAKEFUN_OUTPUT_DIR elsewhere) and write the
// dossier.json the judge reads, built by the vendored make.fun library.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps, mirrored so a local run refuses exactly what the sealed
// scorer would refuse: screenshot count/size, game file count/bytes/paths,
// and the dossier text budget that shapes the judge's view.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(name: string): void {
  const source = join(repoRoot, name);
  if (!existsSync(source)) {
    console.error(`main.ts: missing ${name}/ beside this file — nothing handed in`);
    process.exitCode = 1;
    return;
  }
  cpSync(source, join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyIntoOutput('game');
copyIntoOutput('screenshots');

if (process.exitCode !== 1) {
  try {
    const dossier = buildDossier(outputDir, caps);
    writeFileSync(join(outputDir, 'dossier.json'), dossier);
    console.log(`The Vowel Thief handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) in ${outputDir}`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: dossier refused — ${err.message}`);
    process.exitCode = 1;
  }
}
