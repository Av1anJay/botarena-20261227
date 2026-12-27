import { accessSync, constants, cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

function writableDirectory(path: string): string {
  mkdirSync(path, { recursive: true });
  accessSync(path, constants.W_OK | constants.X_OK);
  return path;
}

function outputDirectory(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  if (override) return writableDirectory(resolve(override));

  try {
    return writableDirectory('/output');
  } catch {
    return writableDirectory(resolve('output'));
  }
}

const output = outputDirectory();
for (const folder of ['game', 'screenshots']) {
  cpSync(join(import.meta.dirname, folder), join(output, folder), { recursive: true });
}

const dossier = buildDossier(output, {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
});
writeFileSync(join(output, 'dossier.json'), dossier);
