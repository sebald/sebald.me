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
/** The rows of the ghost's head above its arms */
const HEAD = [6, 18];
/** In the order of `GHOST_CELLS` */
const GHOST = ['ghost-hover-1', 'ghost-hover-2', 'ghost-point'];

const write = async (image, width, name) =>
  sharp(await image.png().toBuffer())
    .resize({ width: width * MIN_DENSITY, kernel: 'nearest' })
    .webp({ lossless: true })
    .toFile(here(`../endings/${name}.webp`));

const middle = columns =>
  Math.round((Math.min(...columns) + Math.max(...columns)) / 2);

/** The painted columns in the given rows of a picture */
const painted = ({ data, info }, from, to) => {
  const columns = [];
  for (let y = from; y < to; y++)
    for (let x = 0; x < info.width; x++)
      if (data[(y * info.width + x) * 4 + 3] > 0) columns.push(x);
  return columns;
};

const read = file => {
  const path = here(`../sources/pixel/endings/${file}.png`);
  return sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
};

const place = (file, { info }, index, left, top) => {
  if (left < 0 || left + info.width > REVEAL.width || top < 0)
    throw new Error(`${file} does not fit its cell`);
  return {
    input: here(`../sources/pixel/endings/${file}.png`),
    left: index * REVEAL.width + left,
    top,
  };
};

// Every pose stands with the middle of its feet in the middle of its cell,
// so nobody slides sideways when an arm goes out.
const stand = async (file, index) => {
  const pose = await read(file);
  const { height } = pose.info;
  const left = REVEAL.width / 2 - middle(painted(pose, height - FEET, height));
  return place(file, pose, index, left, REVEAL.height - height);
};

// The ghost has no feet: its head stays where it is, only the wisp moves.
const float = async files => {
  const poses = await Promise.all(files.map(read));
  const top = REVEAL.height - Math.max(...poses.map(({ info }) => info.height));
  return poses.map((pose, index) =>
    place(
      files[index],
      pose,
      index,
      REVEAL.width / 2 - middle(painted(pose, ...HEAD)),
      top,
    ),
  );
};

const writeSheet = (cells, name) => {
  const width = REVEAL.width * cells.length;
  const { height } = REVEAL;
  const sheet = sharp({
    create: { width, height, channels: 4, background: '#00000000' },
  }).composite(cells);
  return write(sheet, width, name);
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
  ...people.map(async id =>
    writeSheet(
      await Promise.all(
        POSES.map((pose, index) => stand(`${id}-${pose}`, index)),
      ),
      id,
    ),
  ),
  float(GHOST).then(cells => writeSheet(cells, 'ghost')),
]);
