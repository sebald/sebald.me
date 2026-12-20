import { writeFile } from 'node:fs/promises';
// Cuts the Gemini renders in `sources/originals` into the tile atlases in
// `tiles/`, smoothly scaled to DENSITY image pixels per stage pixel, and
// writes each piece's box to `tiles/boxes.json`.
//   node src/assets/scripts/cut.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { SHEETS, squares } from './layout.mjs';

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('next/package.json'))('sharp');

const CELL = 24;
const DENSITY = 4;
const SIDE = CELL * DENSITY;
// Gemini draws a thin seam around each floor square; cutting this many render
// pixels off every edge keeps a floor seamless when it is laid in a row.
const FLOOR_INSET = 8;

const here = path => fileURLToPath(new URL(path, import.meta.url));

const cut = async (sheet, render) => {
  const { columns, rows } = SHEETS[sheet];
  const boxes = {};
  const layers = [];
  let at = 0;
  for (const piece of squares(SHEETS[sheet])) {
    const cells = piece.width / piece.height;
    const inset = piece.name.startsWith('floor/') ? FLOOR_INSET : 0;
    const box = {
      x: (at % columns) * SIDE,
      y: Math.floor(at / columns) * SIDE,
      width: SIDE * cells,
      height: SIDE,
    };
    const input = await sharp(here(`../sources/originals/${render}`))
      .extract({
        left: piece.x + inset,
        top: piece.y + inset,
        width: piece.width - 2 * inset,
        height: piece.height - 2 * inset,
      })
      .resize(box.width, box.height, { kernel: 'lanczos3', fit: 'fill' })
      .png()
      .toBuffer();
    layers.push({ input, left: box.x, top: box.y });
    boxes[piece.name] = box;
    at += cells;
  }
  await sharp({
    create: {
      width: columns * SIDE,
      height: rows * SIDE,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(layers)
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(here(`../tiles/${sheet}.webp`));
  return boxes;
};

const boxes = {
  furniture: await cut('furniture', 'furniture-sheet-steep.png'),
  floors: await cut('floors', 'floors-sheet-steep.png'),
};
await writeFile(
  here('../tiles/boxes.json'),
  `${JSON.stringify(boxes, null, 2)}\n`,
);
