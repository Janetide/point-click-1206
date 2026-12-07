// The Last Light — the hand-in program (Node 22, standard library only).
// It copies game/ and screenshots/ from beside this file to /output and
// writes /output/dossier.json with the vendored make.fun library.
//
// The grader runs this twice on a read-only /bot with a writable /output,
// and both runs must write the same bytes. So this program never deletes
// /output itself: it clears only the entries inside it, and it makes any
// entry it copied writable (bottom-up, EPERM tolerated) before removing
// it, because cpSync preserves the read-only modes of the files it copies.

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = '/output';

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse (more than
// 4 screenshots or one over 256 KiB; more than 993 files in game/ or
// 48 MiB of game files, in all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Make every entry under a directory writable, deepest first, so a
 *  previous run's read-only copies can be removed. Failures are tolerated:
 *  a file owned by someone else in a directory we cannot write stays. */
function makeWritableDeep(path: string): void {
  let stat;
  try {
    stat = lstatSync(path);
  } catch {
    return;
  }
  if (stat.isDirectory()) {
    let entries: string[] = [];
    try {
      entries = readdirSync(path);
    } catch {
      entries = [];
    }
    for (const entry of entries) makeWritableDeep(join(path, entry));
  }
  try {
    chmodSync(path, 0o644);
  } catch {
    // EPERM on a file we do not own: leave it; rmSync below will fail
    // loudly if it is in the way, and the grader mounts a fresh /output.
  }
}

/** Clear the entries inside /output, never /output itself. */
function clearOutput(): void {
  mkdirSync(out, { recursive: true });
  let entries: string[] = [];
  try {
    entries = readdirSync(out);
  } catch {
    return;
  }
  for (const entry of entries) {
    const path = join(out, entry);
    makeWritableDeep(path);
    try {
      rmSync(path, { recursive: true, force: true });
    } catch {
      // A stale entry we cannot remove (owned by root in a root-owned
      // directory) is left alone; the fresh files below still land.
    }
  }
}

clearOutput();
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier refused: ${err.message}`);
  process.exitCode = 1;
}
