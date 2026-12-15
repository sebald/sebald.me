// The canvas a scene is painted around: the two duellists' idle cells on a
// transparent 480 by 270 stage, where the game stands them in that scene
// (`STANDS` in `packages/pushback/src/lib/characters.ts`), blown up with
// hard edges to Gemini's 16:9 render size. Gemini keeps them and builds
// the room for people exactly that tall, so the room needs no shrink.
//
//   node .claude/skills/pixel-sprite/scripts/stands.mjs <scene> <out.png> \
//     [--left pm-jo] [--right dev-sam]
//
// The left sheet faces right as drawn, the right one is mirrored, as in a
// duel. Each 72 by 112 cell goes where the game draws it: its left edge
// at the stand's x, its bottom row on the scene row above the stand's
// feet (`LAYOUT.feet` is the first row under the cell).

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { sharp } from '../../pixel-header/scripts/sharp.mjs';

const ROOT = resolve(import.meta.dirname, '../../../..');
const SHEETS = `${ROOT}/packages/pushback/src/assets/sheets`;
const CHARACTERS = `${ROOT}/packages/pushback/src/lib/characters.ts`;

/** The 480 by 270 scene box, and the render size Gemini draws 16:9 at */
const SCENE = { width: 480, height: 270, feet: 230 };
const RENDER = { width: 2720, height: 1530 };

/** A scene's stands, read from the game's own table */
export const standsOf = scene => {
  const source = readFileSync(CHARACTERS, 'utf8');
  const table = source.slice(source.indexOf('export const STANDS'));
  const row = table.match(new RegExp(`\\b${scene}: \\{([^}]*)\\}`));
  if (!row) throw new Error(`no stands for ${scene} in characters.ts`);
  const value = key => {
    const m = row[1].match(new RegExp(`\\b${key}: (\\d+)`));
    return m ? Number(m[1]) : undefined;
  };
  return {
    left: value('left'),
    right: value('right'),
    feet: value('feet') ?? SCENE.feet,
  };
};

/** The idle cell of a sheet, mirrored for the right-hand side */
const idleCell = async (id, mirrored) => {
  const meta = JSON.parse(readFileSync(`${SHEETS}/${id}.json`, 'utf8'));
  const { width, height } = meta.cell;
  let cell = sharp(`${SHEETS}/${id}.png`).extract({
    left: 0,
    top: 0,
    width,
    height,
  });
  if (mirrored) cell = cell.flop();
  return { input: await cell.png().toBuffer(), width, height };
};

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    left: { type: 'string', default: 'pm-jo' },
    right: { type: 'string', default: 'dev-sam' },
  },
});
const [scene, out] = positionals;
if (!scene || !out) {
  console.error(
    'Usage: stands.mjs <scene> <out.png> [--left <sheet>] [--right <sheet>]',
  );
  process.exit(1);
}

const stands = standsOf(scene);
const place = async (id, x, mirrored) => {
  const cell = await idleCell(id, mirrored);
  return { input: cell.input, left: x, top: stands.feet - cell.height };
};
const stage = await sharp({
  create: {
    width: SCENE.width,
    height: SCENE.height,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  },
})
  .composite([
    await place(values.left, stands.left, false),
    await place(values.right, stands.right, true),
  ])
  .png()
  .toBuffer();
await sharp(stage)
  .resize(RENDER.width, RENDER.height, { kernel: 'nearest' })
  .png()
  .toFile(out);
console.log(
  `${scene}: ${values.left} at ${stands.left}, ${values.right} at ${stands.right}, feet ${stands.feet} -> ${out}`,
);
