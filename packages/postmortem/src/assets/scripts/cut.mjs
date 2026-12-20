// Cuts the Gemini renders in `sources/originals` into the atlases in `atlas/`,
// smoothly scaled to DENSITY image pixels per stage pixel, and writes each
// piece's box to `atlas/boxes.json`. Only for the painted art not yet
// redrawn in look D; `pixel.mjs` places the pieces that are.
//   node src/assets/scripts/cut.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { SHEETS, squares } from './layout.mjs';

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('next/package.json'))('sharp');

const CELL = { width: 24, height: 24 };
const DENSITY = 4;
// Gemini draws a thin seam around each floor square; cutting this many render
// pixels off every edge keeps a floor seamless when it is laid in a row.
const FLOOR_INSET = 8;

// The render each atlas is cut from: the one the user picked of each sheet.
const RENDERS = {
  furniture: 'furniture-sheet-steep.png',
  floors: 'floors-sheet-steep.png',
  'furniture-upright': 'meeting-table-upright.png',
  'figures-1': 'figures-1c.png',
  'figures-2': 'figures-2b.png',
  'figures-3': 'figures-3b.png',
  'figures-4': 'figures-4.png',
  'portraits-1': 'portraits-1.png',
  'portraits-2': 'portraits-2.png',
};

const here = path => fileURLToPath(new URL(path, import.meta.url));

// Gemini spaces figures evenly across the render instead of keeping to the
// guide boxes, so a figure is found by its opaque pixels: each row of the
// render splits into as many runs of opaque columns as it has figures.
const findFigures = async (render, rows, columns, count) => {
  const { data, info } = await sharp(render)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const opaque = (x, y) => data[(y * info.width + x) * 4 + 3] > 24;
  const found = [];
  const band = info.height / rows;
  for (let row = 0; row < rows; row++) {
    const perRow = Math.min(columns, count - row * columns);
    const top = Math.round(row * band);
    const bottom = Math.round((row + 1) * band);
    const filled = [];
    for (let x = 0; x < info.width; x++) {
      let any = false;
      for (let y = top; y < bottom && !any; y++) any = opaque(x, y);
      filled.push(any);
    }
    const runs = [];
    for (let x = 0; x < info.width; x++) {
      if (!filled[x]) continue;
      const last = runs.at(-1);
      if (last && x - last.right < 24) last.right = x;
      else runs.push({ left: x, right: x });
    }
    runs.sort((a, b) => b.right - b.left - (a.right - a.left));
    const figures = runs.slice(0, perRow).sort((a, b) => a.left - b.left);
    if (figures.length !== perRow) {
      throw new Error(`${render}: row ${row} has ${figures.length} figures`);
    }
    // A wide run left over is a figure's part that came loose (a tail, a cup)
    // or a figure too many: dropping it would cut the figure short.
    const loose = runs.slice(perRow).find(run => run.right - run.left > 16);
    if (loose) {
      throw new Error(
        `${render}: row ${row} has a loose part at x ${loose.left}-${loose.right}`,
      );
    }
    for (const { left, right } of figures) {
      let y0 = bottom;
      let y1 = top;
      for (let y = top; y < bottom; y++) {
        for (let x = left; x <= right; x++) {
          if (opaque(x, y)) {
            y0 = Math.min(y0, y);
            y1 = Math.max(y1, y);
            break;
          }
        }
      }
      found.push({
        left,
        top: y0,
        width: right - left + 1,
        height: y1 - y0 + 1,
      });
    }
  }
  return found;
};

// One scale for every figure of a render: the guide box's, so a figure keeps
// the size Gemini gave it next to the others; one that would not fit its cell
// is shrunk to fit, standing on the cell's bottom edge.
const placeFigure = async (render, figure, guide, box) => {
  const fit = Math.min(
    box.width / guide.width,
    (box.width - 2) / figure.width,
    (box.height - 2) / figure.height,
  );
  const width = Math.max(1, Math.round(figure.width * fit));
  const height = Math.max(1, Math.round(figure.height * fit));
  const piece = await sharp(render)
    .extract(figure)
    .resize(width, height, { kernel: 'lanczos3', fit: 'fill' })
    .png()
    .toBuffer();
  return {
    input: piece,
    left: box.x + Math.round((box.width - width) / 2),
    top: box.y + box.height - height - 1,
  };
};

const cut = async (sheet, render) => {
  const { columns, rows, cell = CELL } = SHEETS[sheet];
  const width = cell.width * DENSITY;
  const height = cell.height * DENSITY;
  const boxes = {};
  const layers = [];
  const source = here(`../sources/originals/${render}`);
  const pieces = squares(SHEETS[sheet]);
  const figures = SHEETS[sheet].cell
    ? await findFigures(source, rows, columns, pieces.length)
    : undefined;
  let at = 0;
  for (const [index, piece] of pieces.entries()) {
    const cells = Math.round(
      piece.width / piece.height / (cell.width / cell.height),
    );
    const inset = piece.name.startsWith('floor/') ? FLOOR_INSET : 0;
    const box = {
      x: (at % columns) * width,
      y: Math.floor(at / columns) * height,
      width: width * cells,
      height,
    };
    boxes[piece.name] = box;
    if (figures) {
      layers.push(await placeFigure(source, figures[index], piece, box));
      at += cells;
      continue;
    }
    const input = await sharp(source)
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
    at += cells;
  }
  await sharp({
    create: {
      width: columns * width,
      height: rows * height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(layers)
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(here(`../atlas/${sheet}.webp`));
  return boxes;
};

// The pixel atlases (`scripts/pixel.mjs`) are kept, and a picture they draw
// is left out of the painted ones.
const previous = JSON.parse(
  await readFile(here('../atlas/boxes.json'), 'utf8'),
);
const pixel = Object.fromEntries(
  Object.entries(previous).filter(([sheet]) => sheet.startsWith('pixel-')),
);
const drawn = new Set(Object.values(pixel).flatMap(Object.keys));
const boxes = {};
for (const [sheet, render] of Object.entries(RENDERS)) {
  boxes[sheet] = Object.fromEntries(
    Object.entries(await cut(sheet, render)).filter(
      ([name]) => !drawn.has(name),
    ),
  );
}
Object.assign(boxes, pixel);
await writeFile(
  here('../atlas/boxes.json'),
  `${JSON.stringify(boxes, null, 2)}\n`,
);
