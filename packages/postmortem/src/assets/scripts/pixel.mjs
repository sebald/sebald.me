// Packs the finished sprites in `sources/pixel` into the atlases in `atlas/`
// and writes each picture's box into `atlas/boxes.json`. A source holds one
// pixel per art pixel and is padded to its size in `manifest.ts`, bottom
// centred, so everything stands on its box's bottom edge. By folder:
//   figures    <person>-standing.png, -sitting.png and -target.png
//   landing    <person>-standing.png and -sitting.png, leni's second frames with -2
//   portraits  <person>.png
//   furniture  <type>.png
//   objects    <object>.png
//   marks      <person or object>.png
//   markers    <cursor, hint or refused>-<height>.png
//   ghost      <pose>.png
//   floors     <room kind>.png
//   walls      <piece>.png, or <piece>-<room kind>.png for a room's own
//   node --import tsx src/assets/scripts/pixel.mjs
import { readdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { MIN_DENSITY, sizeOf } from '../manifest.ts';

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('next/package.json'))('sharp');

const here = path => fileURLToPath(new URL(path, import.meta.url));

// One see-through pixel between pictures, so drawing a box never bleeds a
// neighbour's edge in when the browser samples at a box's border.
const GAP = 1;

const read = async (folder, file, name) => {
  const stage = sizeOf(name);
  const size = {
    width: stage.width * MIN_DENSITY,
    height: stage.height * MIN_DENSITY,
  };
  const image = sharp(here(`../sources/pixel/${folder}/${file}.png`));
  const { width, height } = await image.metadata();
  if (width > size.width || height > size.height) {
    throw new Error(
      `${folder}/${file} is ${width} by ${height}, more than ${size.width} by ${size.height}`,
    );
  }
  return {
    name,
    size,
    input: await image.png().toBuffer(),
    left: Math.floor((size.width - width) / 2),
    top: size.height - height,
  };
};

const filesIn = async folder =>
  (await readdir(here(`../sources/pixel/${folder}`)))
    .filter(f => f.endsWith('.png'))
    .map(f => f.replace(/\.png$/, ''))
    .sort();

// Columns of pictures side by side, each column top to bottom.
const atlas = async (sheet, columns) => {
  const widthOf = column => Math.max(...column.map(p => p.size.width));
  const heightOf = column =>
    column.reduce((sum, p) => sum + p.size.height + GAP, -GAP);
  const width = columns.reduce((sum, c) => sum + widthOf(c) + GAP, -GAP);
  const height = Math.max(...columns.map(heightOf));
  const boxes = {};
  const placed = [];
  let x = 0;
  for (const column of columns) {
    let y = 0;
    for (const { name, size, input, left, top } of column) {
      placed.push({ input, left: x + left, top: y + top });
      boxes[name] = { x, y, ...size };
      y += size.height + GAP;
    }
    x += widthOf(column) + GAP;
  }
  await sharp({
    create: { width, height, channels: 4, background: '#00000000' },
  })
    .composite(placed)
    .webp({ lossless: true })
    .toFile(here(`../atlas/${sheet}.webp`));
  return boxes;
};

const single = async (folder, kind) =>
  Promise.all(
    (await filesIn(folder)).map(async file => [
      await read(folder, file, `${kind}/${file}`),
    ]),
  );

// Standing above sitting, as the atlas test asks of every figure.
const POSES = ['standing', 'sitting', 'target'];
const figureFiles = await filesIn('figures');
const people = [
  ...new Set(
    figureFiles.map(f => f.replace(/-(standing|sitting|target)$/, '')),
  ),
];
const figures = await Promise.all(
  people.map(id =>
    Promise.all(
      POSES.filter(pose => figureFiles.includes(`${id}-${pose}`)).map(pose =>
        read(
          'figures',
          `${id}-${pose}`,
          pose === 'target' ? `target/${id}` : `token/${id}/${pose}`,
        ),
      ),
    ),
  ),
);

const landing = await Promise.all(
  people.map(id =>
    Promise.all(
      ['standing', 'sitting'].flatMap(pose => [
        read('landing', `${id}-${pose}`, `landing/${id}/${pose}/1`),
        ...(id === 'leni'
          ? [read('landing', `${id}-${pose}-2`, `landing/${id}/${pose}/2`)]
          : []),
      ]),
    ),
  ),
);

const wallFiles = await filesIn('walls');
const rooms = await filesIn('floors');
const walls = [
  ...rooms.map(room => ['back', 'inside'].map(piece => [piece, room])),
  ...wallFiles
    .filter(file => !rooms.some(room => file.endsWith(`-${room}`)))
    .map(piece => [[piece]]),
];

// Tallest first, so each marker's column reads 22, 13, 10.
const markers = ['cursor', 'hint', 'refused'];
const markerFiles = (await filesIn('markers')).reverse();

const drawn = {
  'pixel-figures': await atlas('pixel-figures', figures),
  'pixel-landing': await atlas('pixel-landing', landing),
  'pixel-portraits': await atlas(
    'pixel-portraits',
    await single('portraits', 'portrait'),
  ),
  'pixel-furniture': await atlas(
    'pixel-furniture',
    await single('furniture', 'furniture'),
  ),
  'pixel-objects': await atlas(
    'pixel-objects',
    await single('objects', 'object'),
  ),
  'pixel-marks': await atlas('pixel-marks', await single('marks', 'mark')),
  'pixel-markers': await atlas(
    'pixel-markers',
    await Promise.all(
      markers.map(marker =>
        Promise.all(
          markerFiles
            .filter(file => file.startsWith(`${marker}-`))
            .map(file =>
              read('markers', file, `marker/${file.replace('-', '/')}`),
            ),
        ),
      ),
    ),
  ),
  'pixel-ghost': await atlas('pixel-ghost', await single('ghost', 'ghost')),
  'pixel-floors': await atlas('pixel-floors', await single('floors', 'floor')),
  'pixel-walls': await atlas(
    'pixel-walls',
    await Promise.all(
      walls.map(column =>
        Promise.all(
          column.map(part =>
            read('walls', part.join('-'), `wall/${part.join('/')}`),
          ),
        ),
      ),
    ),
  ),
};

await writeFile(
  here('../atlas/boxes.json'),
  `${JSON.stringify(drawn, null, 2)}\n`,
);
