import { mkdir, cp, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const resolvedOutputDir = resolve(outputDir);

await mkdir(resolvedOutputDir, { recursive: true });

await cp(resolve(__dirname, 'game'), resolve(resolvedOutputDir, 'game'), { recursive: true });
await cp(resolve(__dirname, 'screenshots'), resolve(resolvedOutputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(resolvedOutputDir, {
  text_max_bytes: 163840,
  screenshots: {
    max: 4,
    max_bytes: 262144
  },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
});

await writeFile(resolve(resolvedOutputDir, 'dossier.json'), dossier);

console.log(`SALTROAD ATLAS successfully generated in ${resolvedOutputDir}`);
