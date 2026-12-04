// main.ts — the entrypoint: hand the game in.
// Copies game/ and screenshots/ from this repository to /output (or
// MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from vendor/makefun-game.ts. Node 22, stdlib only.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyDir(name: string): void {
  const src = join(repoRoot, name);
  const dst = join(outDir, name);
  if (!existsSync(src)) throw new Error(`main.ts: missing ${name}/ in the repository`);
  mkdirSync(outDir, { recursive: true });
  cpSync(src, dst, { recursive: true });
}

// Copy first: buildDossier reads game/ and screenshots/ from the output dir.
copyDir('game');
copyDir('screenshots');

// The dossier caps are the bounty's own (RULES.txt): at most 160 KiB of source
// text, at most 4 screenshots of at most 256 KiB each, at most 993 game files
// totalling at most 48 MiB. The scorer rebuilds the dossier with the same
// library and compares it byte for byte, so these numbers must match.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
