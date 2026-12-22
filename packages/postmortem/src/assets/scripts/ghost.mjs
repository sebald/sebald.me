// Builds the ghost that floats over the board from its three painted poses in
// `sources/pixel/endings`: the same face, talking, an arm for each direction,
// and a face with closed eyes that turns for a "no". Its head keeps its place, so the board swaps poses without a jump.
//   node src/assets/scripts/ghost.mjs
import { fileURLToPath } from 'node:url';

import { blank, crop, load, save } from './image.mjs';

const WIDTH = 66;
const HEIGHT = 76;
const TOP = 12;

const OUTLINE = [78, 84, 132, 255];
const LIGHT = [247, 253, 253, 255];
const BODY = [228, 239, 246, 255];
const BLUE = [184, 214, 226, 255];
const SHADE = [152, 178, 206, 255];
const INK = [30, 30, 60, 255];
const COLOURS = { O: OUTLINE, L: LIGHT, F: BODY, B: BLUE, S: SHADE, I: INK };

const source = name =>
  load(
    fileURLToPath(
      new URL(`../sources/pixel/endings/ghost-${name}.png`, import.meta.url),
    ),
  );

const get = (image, x, y) =>
  image.data.subarray((y * image.width + x) * 4, (y * image.width + x) * 4 + 4);

const set = (image, x, y, colour) => {
  if (x < 0 || y < 0 || x >= image.width || y >= image.height) return;
  image.data.set(colour, (y * image.width + x) * 4);
};

const each = (image, draw) => {
  for (let y = 0; y < image.height; y++)
    for (let x = 0; x < image.width; x++) draw(x, y);
};

const paste = (onto, image, left, top, keep = () => true) => {
  each(image, (x, y) => {
    const colour = get(image, x, y);
    if (colour[3] > 128 && keep(x, y)) set(onto, x + left, y + top, colour);
  });
  return onto;
};

const mirrored = image => {
  const out = blank(image.width, image.height);
  each(image, (x, y) => set(out, image.width - 1 - x, y, get(image, x, y)));
  return out;
};

const turned = (image, clockwise) => {
  const out = blank(image.height, image.width);
  each(image, (x, y) =>
    clockwise
      ? set(out, image.height - 1 - y, x, get(image, x, y))
      : set(out, y, image.width - 1 - x, get(image, x, y)),
  );
  return out;
};

const drawn = rows => {
  const image = blank(rows[0].length, rows.length);
  each(image, (x, y) => {
    const colour = COLOURS[rows[y][x]];
    if (colour) set(image, x, y, colour);
  });
  return image;
};

const HAND = drawn([
  '..OOOOOOO....',
  '.OLLLLLLLOOO.',
  '.OOOOOOFFFFFO',
  '.....OSFFFFFO',
  '.....OLFFFFBO',
  '.....OSSFFFBO',
  '......OBBBBO.',
  '.......OOOO..',
]);

const distance = (points, x, y) =>
  Math.min(
    ...points.slice(1).map(([toX, toY], index) => {
      const [fromX, fromY] = points[index];
      const [dx, dy] = [toX - fromX, toY - fromY];
      const along = ((x - fromX) * dx + (y - fromY) * dy) / (dx * dx + dy * dy);
      const at = Math.max(0, Math.min(1, along));
      return Math.hypot(x - fromX - at * dx, y - fromY - at * dy);
    }),
  );

const SLEEVE = 3;

const sleeve = (image, points) =>
  each(image, (x, y) => {
    const away = distance(points, x, y);
    if (away > SLEEVE + 1) return;
    const lit = distance(points, x - 1.5, y - 1.5) > SLEEVE;
    const shaded = distance(points, x + 1.6, y + 1.6) > SLEEVE;
    set(
      image,
      x,
      y,
      away > SLEEVE ? OUTLINE : lit ? LIGHT : shaded ? BLUE : BODY,
    );
  });

const [hover, hoverNext, point] = await Promise.all(
  ['hover-1', 'hover-2', 'point'].map(source),
);

/** On the frame, with the middle of its face in the middle */
const framed = (image, face) =>
  paste(blank(WIDTH, HEIGHT), image, WIDTH / 2 - face, TOP);

const talking = paste(blank(hover.width, hover.height), hover, 0, 0);
for (let x = 20; x < 27; x++)
  for (let y = 20; y < 22; y++) set(talking, x, y, get(hover, 23, 23));
paste(talking, crop(point, 24, 20, 6, 3), 20, 20);

const FACE = 29;
const isArm = (x, y) => x < 15 && y >= 22 && y < 34;

const body = paste(
  blank(point.width, point.height),
  point,
  0,
  0,
  (x, y) => !isArm(x, y),
);
for (let y = 26; y < 33; y++) set(body, 15, y, OUTLINE);

/** Its eyes a pixel up or down, after the finger */
const looking = dy => {
  const out = paste(blank(body.width, body.height), body, 0, 0);
  for (const left of [19, 30]) {
    const eye = crop(body, left, 11, 5, 6);
    for (let y = 11; y < 17; y++)
      for (let x = left; x < left + 5; x++) set(out, x, y, BODY);
    paste(out, eye, left, 11 + dy);
  }
  return out;
};

const pointing = (dy, arm, hand, [handX, handY]) => {
  const image = blank(WIDTH, HEIGHT);
  const left = WIDTH / 2 - FACE;
  sleeve(
    image,
    arm.map(([x, y]) => [x + left, y + TOP]),
  );
  // The arm's outline would run across the body where the two meet
  paste(image, looking(dy), left, TOP, (x, y) => x > 15 || y < 22 || y >= 33);
  return paste(image, hand, left + handX, TOP + handY);
};

const BROW = drawn(['..OO', 'OO..']);
const LID = drawn(['I...I', '.III.']);
const CHEEK = drawn(['BBB', 'BBB']);
const MOUTH = drawn(['.III.', 'I...I']);
// On the far side of a turned face, narrower towards the edge of the head
const FAR_BROW = drawn(['.OO', 'O..']);
const FAR_LID = drawn(['I..I', '.II.']);
const FAR_CHEEK = drawn(['BB', 'BB']);

/** Eyes closed, each part of the face at its own column: the head stays, the face turns on it */
const refusing = ({ brows, lids, cheeks, mouth }) => {
  const out = framed(hover, 23);
  for (let y = 20; y < 34; y++)
    for (let x = 23; x < 42; x++) set(out, x, y, get(hover, 23, 23));
  for (const [part, x] of brows) paste(out, part, x, 22);
  for (const [part, x] of lids) paste(out, part, x, 26);
  for (const [part, x] of cheeks) paste(out, part, x, 30);
  return paste(out, MOUTH, mouth, 32);
};

const left = pointing(
  0,
  [
    [20, 29],
    [9, 28],
  ],
  HAND,
  [-4, 24],
);

const poses = {
  'hover-1': framed(hover, 23),
  'hover-2': framed(hoverNext, 24),
  talk: framed(talking, 23),
  'no-front': refusing({
    brows: [
      [BROW, 26],
      [mirrored(BROW), 37],
    ],
    lids: [
      [LID, 26],
      [LID, 37],
    ],
    cheeks: [
      [CHEEK, 25],
      [CHEEK, 39],
    ],
    mouth: 31,
  }),
  'no-left': refusing({
    brows: [
      [FAR_BROW, 23],
      [mirrored(BROW), 32],
    ],
    lids: [
      [FAR_LID, 22],
      [LID, 32],
    ],
    cheeks: [
      [FAR_CHEEK, 23],
      [CHEEK, 34],
    ],
    mouth: 26,
  }),
  'no-right': refusing({
    brows: [
      [BROW, 30],
      [mirrored(FAR_BROW), 40],
    ],
    lids: [
      [LID, 30],
      [FAR_LID, 39],
    ],
    cheeks: [
      [CHEEK, 29],
      [FAR_CHEEK, 42],
    ],
    mouth: 35,
  }),
  left,
  right: mirrored(left),
  up: pointing(
    -1,
    [
      [20, 30],
      [10, 28],
      [9, 18],
    ],
    turned(HAND, true),
    [5, 3],
  ),
  down: pointing(
    1,
    [
      [20, 29],
      [10, 31],
      [8, 38],
    ],
    turned(HAND, false),
    [4, 38],
  ),
};

await Promise.all(
  Object.entries(poses).map(([name, image]) =>
    save(
      image,
      fileURLToPath(
        new URL(`../sources/pixel/ghost/${name}.png`, import.meta.url),
      ),
    ),
  ),
);
