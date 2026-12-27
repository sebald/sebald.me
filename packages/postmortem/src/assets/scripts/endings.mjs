// Packs `sources/pixel/endings` into `endings/`: the rooms, `scene-<room>.png`,
// and each culprit's poses, `<person>-<idle, talk or win>.png`, as one sheet.
// Endings are drawn at one pixel per stage pixel, half as fine as the board,
// since they show the same office from twice as close. They are written at
// MIN_DENSITY, so the game treats them like all other art.
//   node --import tsx src/assets/scripts/endings.mjs
import { readdir } from 'node:fs/promises';

import { MIN_DENSITY, POSE_CELL, REVEAL, SCENE } from '../manifest.ts';
import { here, load, saveWebp, sharp } from './image.mjs';

const POSES = Object.keys(POSE_CELL).sort(
  (a, b) => POSE_CELL[a] - POSE_CELL[b],
);
/** The rows, from the ground up, that count as feet */
const FEET = 5;

const middle = columns =>
  Math.round((Math.min(...columns) + Math.max(...columns)) / 2);

/** The painted columns in the given rows of a picture */
const painted = ({ data, width }, from, to) => {
  const columns = [];
  for (let y = from; y < to; y++)
    for (let x = 0; x < width; x++)
      if (data[(y * width + x) * 4 + 3] > 0) columns.push(x);
  return columns;
};

const source = file => here(`../sources/pixel/endings/${file}.png`);

// Every pose stands with the middle of its feet in the middle of its cell,
// so nobody slides sideways when an arm goes out.
const stand = async (file, index) => {
  const pose = await load(source(file));
  const { width, height } = pose;
  const left = REVEAL.width / 2 - middle(painted(pose, height - FEET, height));
  const top = REVEAL.height - height;
  if (left < 0 || left + width > REVEAL.width || top < 0)
    throw new Error(`${file} does not fit its cell`);
  return { input: source(file), left: index * REVEAL.width + left, top };
};

const files = (await readdir(here('../sources/pixel/endings')))
  .filter(file => file.endsWith('.png'))
  .map(file => file.replace(/\.png$/, ''));

const scenes = files.filter(file => file.startsWith('scene-'));
const people = files
  .filter(file => file.endsWith('-idle'))
  .map(file => file.replace(/-idle$/, ''));

const writeSheet = async id => {
  const cells = await Promise.all(
    POSES.map((pose, index) => stand(`${id}-${pose}`, index)),
  );
  const width = REVEAL.width * cells.length;
  const sheet = await sharp({
    create: {
      width,
      height: REVEAL.height,
      channels: 4,
      background: '#00000000',
    },
  })
    .composite(cells)
    .png()
    .toBuffer();
  await saveWebp(sheet, width * MIN_DENSITY, `../endings/${id}.webp`);
};

await Promise.all([
  ...scenes.map(room =>
    saveWebp(
      source(room),
      SCENE.width * MIN_DENSITY,
      `../endings/${room}.webp`,
    ),
  ),
  ...people.map(writeSheet),
]);
