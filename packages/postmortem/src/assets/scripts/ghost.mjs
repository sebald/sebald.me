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

/** How far (x, y) lies outside a limb that goes from one round end to the other */
const outside = ([fromX, fromY, from], [toX, toY, to], x, y) => {
  const [dx, dy] = [toX - fromX, toY - fromY];
  const along = ((x - fromX) * dx + (y - fromY) * dy) / (dx * dx + dy * dy);
  const at = Math.max(0, Math.min(1, along));
  return (
    Math.hypot(x - fromX - at * dx, y - fromY - at * dy) -
    (from + (to - from) * at)
  );
};

const same = (a, b) => a.every((value, i) => value === b[i]);

const isLanyard = ([red, green, , alpha]) =>
  alpha > 128 && red > 190 && green < 120;

/**
 * An arm, its hand and its finger as one shape with one outline, in the
 * body's light, grown out of the body: no line where they meet. `limbs` are
 * pairs of round ends, [x, y, radius]; `folds` the pixels between finger and fist
 */
const reaching = (body, limbs, folds) => {
  const inside = (x, y) =>
    limbs.some(([from, to]) => outside(from, to, x, y) <= 0);
  const out = paste(blank(WIDTH, HEIGHT), body, 0, 0);
  each(out, (x, y) => {
    const under = get(body, x, y);
    if (isLanyard(under)) return;
    if (inside(x, y)) {
      const lit = !inside(x - 1, y - 1) || !inside(x, y - 2);
      const shaded = !inside(x + 1, y + 1) || !inside(x, y + 2);
      const within = under[3] > 128 && !same(under, OUTLINE);
      if (!within) set(out, x, y, lit ? LIGHT : shaded ? BLUE : BODY);
      return;
    }
    const beside =
      inside(x - 1, y) ||
      inside(x + 1, y) ||
      inside(x, y - 1) ||
      inside(x, y + 1);
    if (beside && under[3] <= 128) set(out, x, y, OUTLINE);
  });
  for (const [x, y] of folds) set(out, x, y, SHADE);
  return out;
};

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
  return framed(out, FACE);
};

const flipX = x => WIDTH - 1 - x;

/**
 * Looking right: the hovering body with the other face, turned over. The
 * whole figure turned over would be lit from the wrong side
 */
const lookingRight = () => {
  const out = framed(hover, 23);
  const face = mirrored(framed(point, FACE));
  for (let y = 18; y < 36; y++)
    for (let x = 24; x < 43; x++) set(out, x - 1, y, get(face, x, y));
  // Their highlights stay on the side of the light
  for (const left of [26, 37])
    paste(out, mirrored(crop(out, left, 23, 5, 6)), left, 23);
  // Its side where the other arm hung, down to the tail
  for (let y = 33; y < 58; y++) {
    const side = 46 - Math.max(0, Math.round((y - 46) * 0.4));
    for (let x = side - 2; x < WIDTH; x++) {
      if (isLanyard(get(out, x, y))) continue;
      const colour = x > side ? [0, 0, 0, 0] : x === side ? OUTLINE : BLUE;
      set(out, x, y, colour);
    }
  }
  return out;
};

const BROW = drawn(['..OO', 'OO..']);
const LID = drawn(['I...I', '.III.']);
const CHEEK = drawn(['BBB', 'BBB']);
const MOUTH = drawn(['.III.', 'I...I']);
// On the far side of a turned face, narrower towards the edge of the head
const FAR_BROW = drawn(['.OO', 'O..']);
const FAR_LID = drawn(['I..I', '.II.']);
const FAR_CHEEK = drawn(['BB', 'BB']);

/** Eyes closed, each part of the face at its own column: the face turns, the head stays */
const refusing = ({ brows, lids, cheeks, mouth }) => {
  const out = framed(hover, 23);
  for (let y = 20; y < 34; y++)
    for (let x = 23; x < 42; x++) set(out, x, y, get(hover, 23, 23));
  for (const [part, x] of brows) paste(out, part, x, 22);
  for (const [part, x] of lids) paste(out, part, x, 26);
  for (const [part, x] of cheeks) paste(out, part, x, 30);
  return paste(out, MOUTH, mouth, 32);
};

/** The arm to the left; to the right it is turned over */
const SIDEWAYS = [
  [
    [
      [21, 40.5, 3.4],
      [15, 39.5, 2.4],
    ],
    [
      [11.5, 40.8, 3.7],
      [10.5, 40.8, 3.7],
    ],
    [
      [10, 38.5, 1],
      [2, 38.5, 1],
    ],
  ],
  [
    [8, 40],
    [9, 40],
    [10, 40],
    [11, 41],
  ],
];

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
  left: reaching(looking(0), ...SIDEWAYS),
  right: reaching(
    lookingRight(),
    ...SIDEWAYS.map(part =>
      part.map(piece =>
        Array.isArray(piece[0])
          ? piece.map(([x, ...rest]) => [flipX(x), ...rest])
          : [flipX(piece[0]), piece[1]],
      ),
    ),
  ),
  up: reaching(
    looking(-1),
    [
      [
        [21, 42, 3.6],
        [13.5, 30, 2.3],
      ],
      [
        [12.5, 27, 3.3],
        [12.5, 26, 3.3],
      ],
      [
        [13.5, 24, 1],
        [13.5, 17, 1],
      ],
    ],
    [
      [12, 25],
      [12, 26],
      [12, 27],
    ],
  ),
  down: reaching(
    looking(1),
    [
      [
        [21, 41, 3.6],
        [13, 50.5, 2.3],
      ],
      [
        [11, 53, 3.3],
        [11, 54, 3.3],
      ],
      [
        [9.5, 55, 1],
        [9.5, 63, 1],
      ],
    ],
    [
      [11, 55],
      [11, 54],
      [11, 53],
    ],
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
