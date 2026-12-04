// Letterforge — the hand-in program (Node 22, standard library only).
// It copies the game and its screenshots into the output directory and
// writes the dossier the judge reads, using the vendored house library.
//
// Run it locally the same way the grader does:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The grader runs it with /output as the target and /bot read-only.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The dossier caps are the gate's own: 4 screenshots at most, each at most
// 256 KiB; game/ at most 993 entries and 48 MiB; the dossier text at most
// 160 KiB. The library enforces them and refuses loudly if we break one.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The grader reads the output as another user, so every file it holds must
// be world-readable: normalize the modes instead of trusting the umask.
function makeReadable(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      chmodSync(path, 0o755);
      makeReadable(path);
    } else {
      chmodSync(path, 0o644);
    }
  }
}
makeReadable(outDir);

try {
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, buildDossier(outDir, caps));
  chmodSync(dossierPath, 0o644); // mode: is masked by the umask; chmod is not.
  console.log('Letterforge handed in: game/, screenshots/, dossier.json written to ' + outDir);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('Letterforge hand-in refused: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
