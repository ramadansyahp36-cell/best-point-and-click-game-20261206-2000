// The Lantern Keeper's Last Light — the entry program (Node 22, standard
// library only). It copies game/ and screenshots/ from beside this file to
// /output (or MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with the vendored make.fun library, which is the
// summary the judge reads. It runs twice and both runs write the same bytes.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { chmodSync, cpSync, existsSync, mkdirSync, rmSync, writeFileSync, readdirSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Start from an empty output directory, so a reused one cannot carry stale
// files from an earlier run into this entry. Only the entries inside it are
// removed: /output itself is a mount point in the grader and cannot be
// removed, renamed or chmodded by this program.
if (existsSync(out)) {
  for (const e of readdirSync(out)) rmSync(join(out, e), { recursive: true, force: true });
}
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Files copied from /bot keep their read-only modes (0444 files, 0555
// directories), which would stop a second run from clearing them and would
// hide them from the grader's other reader. Normalise the whole tree:
// directories 0755, files 0644.
chmodTree(out);

function chmodTree(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      chmodTree(p);
      chmodSync(p, 0o755);
    } else if (e.isFile()) {
      chmodSync(p, 0o644);
    }
  }
}

// The scorer's own caps: game/ at most 993 entries and 48 MiB, index.html at
// most 1 MiB, at most 4 screenshots of 256 KiB each, dossier at most 160 KiB
// of source text. Anything over them is refused here, before the grader.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  chmodSync(join(out, 'dossier.json'), 0o644);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written:');
    for (const line of checkOutput(out)) console.error(`  ${line}`);
    console.error(`  (buildDossier stopped at: ${err.message})`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// A small local re-check of the output tree, so a refusal names every file
// that breaks a cap instead of only the first one buildDossier met.
function checkOutput(dir) {
  const found = [];
  const gameDir = join(dir, 'game');
  let entries = 0;
  let bytes = 0;
  const stack = [gameDir];
  while (stack.length > 0) {
    const d = stack.pop();
    for (const e of readdirSync(d, { withFileTypes: true })) {
      entries++;
      const p = join(d, e.name);
      const st = lstatSync(p);
      if (e.isDirectory()) stack.push(p);
      else if (e.isFile()) bytes += st.size;
      else found.push(`dossier: game/${p.slice(gameDir.length + 1)} is not a plain file`);
    }
  }
  if (entries > 993) found.push(`dossier cap: game/ has ${entries} entries (max 993)`);
  if (bytes > 50331648) found.push(`dossier cap: game/ is ${bytes} bytes (max 50331648)`);
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    found.push('dossier: screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
    if (shots.length < 3) found.push(`dossier: screenshots/ holds ${shots.length} images (need 3 or 4)`);
    if (shots.length > 4) found.push(`dossier: screenshots/ holds ${shots.length} images (max 4)`);
    for (const name of shots) {
      const size = lstatSync(join(shotsDir, name)).size;
      if (size > 262144) found.push(`dossier cap: screenshots/${name} is ${size} bytes (max 262144)`);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: screenshots/${name} has a bad name`);
      }
    }
  }
  return found;
}
