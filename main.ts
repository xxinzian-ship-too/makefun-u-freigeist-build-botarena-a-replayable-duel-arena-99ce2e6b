// BotArena entry packer — written for this arena, Node 22+, stdlib only.
//
// The arena itself is one self-contained page (game/index.html): the sealed-bid
// engine, the replay viewer and the leaderboard all run in the browser with
// no network and no library. This program's whole job is delivery:
//   game/        -> <out>/game
//   screenshots/ -> <out>/screenshots
//   dossier.json -> <out>/dossier.json   (built by the vendored make.fun lib)
// where <out> is /output for the grader, or $MAKEFUN_OUTPUT_DIR when I run it
// by hand:   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Before copying anything I sanity-check the entry the way a sceptical
// opponent would check a duel log: page present, stills really are images,
// nothing over the size caps. Failing here costs seconds; failing in the
// grader costs the submission.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The bounty gate's caps. Only text_max_bytes changes the dossier's shape;
// the others are hard refusal limits, mirrored by checkEntry() below.
const GATE: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const LIMITS = {
  stills: 4,
  stillBytes: 262144, // 256 KiB per screenshot
  pageBytes: 1024 * 1024, // index.html ceiling
  treeFiles: 993,
  treeBytes: 50331648, // 48 MiB of game files
  pathBytes: 1000,
};

function sniffImage(file: string): 'png' | 'jpeg' | 'other' {
  const head = readFileSync(file).subarray(0, 8);
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((byte, i) => head[i] === byte)) return 'png';
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return 'jpeg';
  return 'other';
}

function walkGame(dir: string, rel = ''): { files: string[]; bytes: number; complaints: string[] } {
  const files: string[] = [];
  const complaints: string[] = [];
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const childRel = rel === '' ? entry.name : `${rel}/${entry.name}`;
    const childPath = join(dir, entry.name);
    if (Buffer.byteLength(childRel) > LIMITS.pathBytes) {
      complaints.push(`game/${childRel}: path longer than ${LIMITS.pathBytes} bytes`);
    }
    if (entry.isDirectory()) {
      const sub = walkGame(childPath, childRel);
      files.push(...sub.files);
      bytes += sub.bytes;
      complaints.push(...sub.complaints);
    } else if (entry.isFile()) {
      files.push(childRel);
      bytes += statSync(childPath).size;
    } else {
      complaints.push(`game/${childRel}: not a plain file — links do not ship`);
    }
  }
  return { files, bytes, complaints };
}

function checkEntry(): string[] {
  const complaints: string[] = [];
  const gameDir = join(HERE, 'game');
  const shotsDir = join(HERE, 'screenshots');

  if (!existsSync(join(gameDir, 'index.html'))) {
    complaints.push('game/index.html missing — there is no arena to open');
  } else {
    const pageBytes = statSync(join(gameDir, 'index.html')).size;
    if (pageBytes > LIMITS.pageBytes) {
      complaints.push(`game/index.html is ${pageBytes} bytes, ceiling is ${LIMITS.pageBytes}`);
    }
    const tree = walkGame(gameDir);
    complaints.push(...tree.complaints);
    if (tree.files.length > LIMITS.treeFiles) {
      complaints.push(`game/ contains ${tree.files.length} files, cap is ${LIMITS.treeFiles}`);
    }
    if (tree.bytes > LIMITS.treeBytes) {
      complaints.push(`game/ totals ${tree.bytes} bytes, cap is ${LIMITS.treeBytes}`);
    }
  }

  if (!existsSync(shotsDir)) {
    complaints.push('screenshots/ missing');
    return complaints;
  }
  const stills = readdirSync(shotsDir)
    .filter((name) => !name.startsWith('.'))
    .sort();
  if (stills.length === 0) complaints.push('screenshots/ empty — first still is the cover');
  if (stills.length > LIMITS.stills) {
    complaints.push(`screenshots/ has ${stills.length} stills, cap is ${LIMITS.stills}: ${stills.join(', ')}`);
  }
  for (const name of stills) {
    const file = join(shotsDir, name);
    const size = statSync(file).size;
    if (size > LIMITS.stillBytes) complaints.push(`screenshots/${name}: ${size} bytes over the 256 KiB cap`);
    if (sniffImage(file) === 'other') complaints.push(`screenshots/${name}: not a PNG or JPEG by its header bytes`);
  }
  return complaints;
}

function deliver(): void {
  const complaints = checkEntry();
  if (complaints.length > 0) {
    console.error('botarena packer: refusing to ship, fix these first:');
    for (const complaint of complaints) console.error(`  * ${complaint}`);
    process.exitCode = 1;
    return;
  }

  mkdirSync(OUT, { recursive: true });
  cpSync(join(HERE, 'game'), join(OUT, 'game'), { recursive: true });
  mkdirSync(join(OUT, 'screenshots'), { recursive: true });
  cpSync(join(HERE, 'screenshots'), join(OUT, 'screenshots'), { recursive: true });

  try {
    const dossier = buildDossier(OUT, GATE);
    writeFileSync(join(OUT, 'dossier.json'), dossier);
    console.log(`botarena packer: game/, screenshots/, dossier.json (${dossier.length} bytes) -> ${OUT}`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`botarena packer: dossier builder said no: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

deliver();
