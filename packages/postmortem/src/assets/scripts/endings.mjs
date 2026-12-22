// Packs `sources/pixel/endings` into `endings/`: the rooms, `scene-<room>.png`,
// and each culprit's poses, `<person>-<idle, talk or win>.png`, as one sheet.
// Endings are drawn at one pixel per stage pixel, half as fine as the board,
// since they show the same office from twice as close. They are written at
// MIN_DENSITY, so the game treats them like all other art.
//   node --import tsx src/assets/scripts/endings.mjs
import { readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { MIN_DENSITY, POSE_CELL, REVEAL } from '../manifest.ts';

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('next/package.json'))('sharp');

const here = path => fileURLToPath(new URL(path, import.meta.url));
const POSES = Object.keys(POSE_CELL).sort(
  (a, b) => POSE_CELL[a] - POSE_CELL[b],
);
/** The rows, from the ground up, that count as feet */
const FEET = 5;

const write = async (image, width, name) =>
  sharp(await image.png().toBuffer())
    .resize({ width: width * MIN_DENSITY, kernel: 'nearest' })
    .webp({ lossless: true })
    .toFile(here(`../endings/${name}.webp`));

// Every pose stands with the middle of its feet in the middle of its cell,
// so nobody slides sideways when an arm goes out.
const place = async (id, pose, index) => {
  const path = here(`../sources/pixel/endings/${id}-${pose}.png`);
  const { data, info } = await sharp(path)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const feet = [];
  for (let y = height - FEET; y < height; y++)
    for (let x = 0; x < width; x++)
      if (data[(y * width + x) * 4 + 3] > 0) feet.push(x);
  const left =
    REVEAL.width / 2 - Math.round((Math.min(...feet) + Math.max(...feet)) / 2);
  if (left < 0 || left + width > REVEAL.width || height > REVEAL.height)
    throw new Error(`${id}-${pose} does not fit its cell`);
  return {
    input: path,
    left: index * REVEAL.width + left,
    top: REVEAL.height - height,
  };
};

const files = (await readdir(here('../sources/pixel/endings')))
  .filter(file => file.endsWith('.png'))
  .map(file => file.replace(/\.png$/, ''));

const scenes = files.filter(file => file.startsWith('scene-'));
const people = files
  .filter(file => file.endsWith('-idle'))
  .map(file => file.replace(/-idle$/, ''));

await Promise.all([
  ...scenes.map(async file => {
    const image = sharp(here(`../sources/pixel/endings/${file}.png`));
    await write(image, (await image.metadata()).width, file);
  }),
  ...people.map(async id => {
    const width = REVEAL.width * POSES.length;
    const sheet = sharp({
      create: {
        width,
        height: REVEAL.height,
        channels: 4,
        background: '#00000000',
      },
    }).composite(
      await Promise.all(POSES.map((pose, index) => place(id, pose, index))),
    );
    await write(sheet, width, id);
  }),
]);
