// Word Ascent — the hand-in program (Node 22, standard library only).
//
// It copies this repository's game/ and screenshots/ into the grader's output
// directory and writes /output/dossier.json with the vendored make.fun library,
// so the judge can read the game from its pictures and its source outline.
//
// Run it locally to check the hand-in before submitting:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the game itself while developing with:  node serve.ts
// then open http://localhost:8080 (or ?shot=start|play|end for the stills).

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The dossier house's caps for this bounty: the text the judge reads is capped
// at 160 KiB, at most 4 screenshots of 256 KiB each, and game/ stays inside
// 993 entries / 48 MiB with no path over 1,000 bytes.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Every plain file under `dir`, as paths relative to it, with sizes. */
function listFiles(dir: string, base = ''): { rel: string; bytes: number }[] {
  const found: { rel: string; bytes: number }[] = [];
  for (const entry of readdirSync(join(dir, base), { withFileTypes: true })) {
    const rel = base === '' ? entry.name : `${base}/${entry.name}`;
    if (entry.isDirectory()) found.push(...listFiles(dir, rel));
    else if (entry.isFile()) found.push({ rel, bytes: lstatSync(join(dir, rel)).size });
    else found.push({ rel, bytes: -1 }); // symlink or special file: flagged below
  }
  return found;
}

/**
 * The checks buildDossier would refuse on, in plain words, so a local run
 * prints every problem at once instead of stopping at the first one.
 */
function handInProblems(): string[] {
  const problems: string[] = [];
  const fmt = (n: number) => n.toLocaleString('en-US');

  const gameDir = join(repoRoot, 'game');
  if (!existsSync(gameDir)) {
    problems.push('game/ is missing (the static files the browser opens)');
    return problems;
  }
  const files = listFiles(gameDir);
  const bad = files.filter((f) => f.bytes < 0);
  for (const f of bad) problems.push(`game/${f.rel} is a link or special file, not a plain file`);
  if (files.length > (CAPS.game_max_files ?? Infinity)) {
    problems.push(`game/ holds ${fmt(files.length)} entries (max ${fmt(CAPS.game_max_files!)})`);
  }
  const totalBytes = files.reduce((sum, f) => sum + Math.max(0, f.bytes), 0);
  if (totalBytes > (CAPS.game_max_bytes ?? Infinity)) {
    problems.push(`game/ is ${fmt(totalBytes)} bytes in all (max ${fmt(CAPS.game_max_bytes!)})`);
  }
  for (const f of files) {
    if (Buffer.byteLength(f.rel) > GAME_PATH_MAX_BYTES) {
      problems.push(`game/${f.rel} is a path of ${fmt(Buffer.byteLength(f.rel))} bytes (max ${fmt(GAME_PATH_MAX_BYTES)})`);
    }
  }
  const index = files.find((f) => f.rel === 'index.html');
  if (!index) problems.push('game/index.html is missing (the page a browser opens)');
  else if (index.bytes > INDEX_HTML_MAX_BYTES) {
    problems.push(`game/index.html is ${fmt(index.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
  }

  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing (it holds the 3 game stills, the first the cover)');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) problems.push('screenshots/ holds no image');
    if (shots.length > Math.min(CAPS.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES)) {
      problems.push(`screenshots/ holds ${shots.length} files (max ${DOSSIER_MAX_IMAGES})`);
    }
    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        problems.push(`screenshots/${name}: a name is letters, digits and . _ -, not starting with . or -`);
      }
      const bytes = lstatSync(join(shotsDir, name)).size;
      if (bytes > Math.min(CAPS.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES)) {
        problems.push(`screenshots/${name} is ${fmt(bytes)} bytes (max ${fmt(DOSSIER_MAX_BYTES)})`);
      }
      const head = readFileSync(join(shotsDir, name)).subarray(0, 8);
      const isPng = head.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return problems;
}

// ---- the hand-in ----
mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, CAPS));
  console.log(`Word Ascent handed in: dossier.json written to ${outDir}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const problems = handInProblems();
  const lines = ['main.ts: no dossier.json written: buildDossier refuses this entry'];
  if (problems.length > 0) lines.push(...problems.map((p) => `  ${p}`));
  lines.push(`(buildDossier stopped at the first it met: ${err.message})`);
  console.error(lines.join('\n'));
  process.exitCode = 1;
}
