// Puts the pixel art in `sources/pixel/snapped` into the atlases in `atlas/`
// and writes each picture's box into `atlas/boxes.json`, taking the name away
// from any painted atlas that had it. Each file is one picture Gemini painted
// and `snap.mjs` brought to its grid, one pixel per art pixel, named
// `<person>-standing.png`, `<person>-sitting.png` or `<person>-portrait.png`;
// furniture is in `sources/pixel/furniture`, one `<type>.png` each, and floors
// in `sources/pixel/floors`, one `<room kind>.png` each, a 48 by 48 tile that
// repeats with no seam (spec, Floors and walls), and target objects in
// `sources/pixel/objects`, one `<object>.png` each.
//   node src/assets/scripts/pixel.mjs
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('next/package.json'))('sharp');

const here = path => fileURLToPath(new URL(path, import.meta.url));

// Stage pixels, as in `manifest.ts`; each holds DENSITY art pixels a side.
const TOKEN = { width: 16, height: 22 };
const PORTRAIT = { width: 24, height: 24 };
const DENSITY = 2;
// One see-through pixel between pictures, so drawing a box never bleeds a
// neighbour's edge in when the browser samples at a box's border.
const GAP = 1;
const CELL = { width: 24, height: 24 };
const SNAPPED = here('../sources/pixel/snapped/');
const FURNITURE = here('../sources/pixel/furniture/');
const FLOORS = here('../sources/pixel/floors/');
const OBJECTS = here('../sources/pixel/objects/');
const TARGET_OBJECT = { width: 16, height: 16 };

// Placed in its box bottom-centred, so figures stand on the cell's floor.
const snapped = async (file, size, dir = SNAPPED) => {
  const box = { width: size.width * DENSITY, height: size.height * DENSITY };
  const { data, info } = await sharp(`${dir}${file}`)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.width > box.width || info.height > box.height) {
    throw new Error(
      `${file} is ${info.width} by ${info.height}, more than ${box.width} by ${box.height}`,
    );
  }
  const left = Math.floor((box.width - info.width) / 2);
  const top = box.height - info.height;
  const cells = Array.from({ length: box.height }, () =>
    Array(box.width).fill(null),
  );
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const at = (y * info.width + x) * 4;
      if (data[at + 3] < 128) continue;
      cells[top + y][left + x] = [data[at], data[at + 1], data[at + 2]];
    }
  }
  return { cells, size: box };
};

// Columns of pictures side by side, each column top to bottom.
const atlas = async (sheet, columns) => {
  const widthOf = column => Math.max(...column.map(p => p.size.width));
  const heightOf = column =>
    column.reduce((sum, p) => sum + p.size.height + GAP, -GAP);
  const width = columns.reduce((sum, c) => sum + widthOf(c) + GAP, -GAP);
  const height = Math.max(...columns.map(heightOf));
  const data = Buffer.alloc(width * height * 4);
  const boxes = {};
  let left = 0;
  for (const column of columns) {
    let top = 0;
    for (const { name, cells, size } of column) {
      cells.forEach((row, y) =>
        row.forEach((rgb, x) => {
          if (rgb) data.set([...rgb, 255], ((top + y) * width + left + x) * 4);
        }),
      );
      boxes[name] = { x: left, y: top, ...size };
      top += size.height + GAP;
    }
    left += widthOf(column) + GAP;
  }
  await sharp(data, { raw: { width, height, channels: 4 } })
    .webp({ lossless: true })
    .toFile(here(`../atlas/${sheet}.webp`));
  return boxes;
};

const files = (await readdir(SNAPPED)).filter(f => f.endsWith('.png')).sort();
const people = [
  ...new Set(
    files.map(f => f.replace(/-(standing|sitting|portrait)\.png$/, '')),
  ),
];

const figures = [];
const portraits = [];
for (const id of people) {
  // Standing above sitting, as the atlas test asks of every figure. The
  // ghost has a portrait only: its figure is the reveal's, drawn later.
  if (files.includes(`${id}-standing.png`)) {
    figures.push(
      await Promise.all(
        ['standing', 'sitting'].map(async pose => ({
          name: `token/${id}/${pose}`,
          ...(await snapped(`${id}-${pose}.png`, TOKEN)),
        })),
      ),
    );
  }
  // A batch may land a person's figures before their portrait.
  if (files.includes(`${id}-portrait.png`)) {
    portraits.push([
      {
        name: `portrait/${id}`,
        ...(await snapped(`${id}-portrait.png`, PORTRAIT)),
      },
    ]);
  }
}

// The meeting table covers two cells, in a row or down a column.
const furnitureSize = name =>
  name === 'meetingTable'
    ? { width: CELL.width * 2, height: CELL.height }
    : name === 'meetingTable-upright'
      ? { width: CELL.width, height: CELL.height * 2 }
      : CELL;
const furniture = await Promise.all(
  (await readdir(FURNITURE))
    .filter(f => f.endsWith('.png'))
    .sort()
    .map(async f => {
      const type = f.replace(/\.png$/, '');
      return [
        {
          name: `furniture/${type}`,
          ...(await snapped(f, furnitureSize(type), FURNITURE)),
        },
      ];
    }),
);

const floors = await Promise.all(
  (await readdir(FLOORS))
    .filter(f => f.endsWith('.png'))
    .sort()
    .map(async f => [
      {
        name: `floor/${f.replace(/\.png$/, '')}`,
        ...(await snapped(f, CELL, FLOORS)),
      },
    ]),
);

const objects = await Promise.all(
  (await readdir(OBJECTS))
    .filter(f => f.endsWith('.png'))
    .sort()
    .map(async f => [
      {
        name: `object/${f.replace(/\.png$/, '')}`,
        ...(await snapped(f, TARGET_OBJECT, OBJECTS)),
      },
    ]),
);

const drawn = {
  'pixel-figures': await atlas('pixel-figures', figures),
  'pixel-portraits': await atlas('pixel-portraits', portraits),
  'pixel-furniture': await atlas('pixel-furniture', furniture),
  'pixel-floors': await atlas('pixel-floors', floors),
  'pixel-objects': await atlas('pixel-objects', objects),
};
const names = new Set(Object.values(drawn).flatMap(Object.keys));

const path = here('../atlas/boxes.json');
const boxes = JSON.parse(await readFile(path, 'utf8'));
for (const sheet of Object.keys(boxes)) {
  for (const name of Object.keys(boxes[sheet])) {
    if (names.has(name)) delete boxes[sheet][name];
  }
}
await writeFile(path, `${JSON.stringify({ ...boxes, ...drawn }, null, 2)}\n`);
