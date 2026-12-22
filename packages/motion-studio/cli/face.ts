import type { Drawing } from './art-set';
import { isProp } from './art-set';
import { type Lab, hex, labOf, rgbAt } from './colour';

/** A colour and its near shades, taken as one */
interface Family {
  hex: string;
  lab: Lab;
  shades: Set<number>;
}

export interface Face {
  /** Top left of the head in the drawing */
  x: number;
  y: number;
  /** The main colour of the middle of the face, and how many of its pixels there are */
  colour: string;
  usual: number;
  here: number;
}

// A head at the cast's art density (a 480 x 270 stage)
const HEAD = { width: 40, height: 46, eyes: 22 };
// The band with the eyes and the cheeks: a lost beard or cheek is a small part
// of the head but a large part of this
const MIDDLE = [16, 30] as const;

const families = (drawings: Drawing[]): Family[] => {
  const counts = new Map<number, number>();
  for (const { pixels } of drawings)
    for (let i = 0; i < pixels.length / 4; i++)
      if (pixels[i * 4 + 3]) {
        const rgb = rgbAt(pixels, i);
        counts.set(rgb, (counts.get(rgb) ?? 0) + 1);
      }
  const found: Family[] = [];
  for (const [rgb] of [...counts].sort((a, b) => b[1] - a[1])) {
    const colour = labOf(rgb);
    // Light and shade of one material differ in lightness, so it weighs less
    const near = found.find(
      ({ lab }) =>
        Math.hypot(
          (lab[0] - colour[0]) * 0.45,
          lab[1] - colour[1],
          lab[2] - colour[2],
        ) < 0.05,
    );
    if (near) near.shades.add(rgb);
    else found.push({ hex: hex(rgb), lab: colour, shades: new Set([rgb]) });
  }
  return found;
};

type Count = (x0: number, y0: number, x1: number, y1: number) => number[];

/** Summed areas, so any box's colours are counted in one step */
const counter = (
  { width, height, pixels }: Drawing,
  familyOf: Map<number, number>,
  total: number,
): Count => {
  const stride = width + 1;
  const sums = Array.from(
    { length: total },
    () => new Int32Array(stride * (height + 1)),
  );
  for (let y = 0; y < height; y++) {
    const row = new Int32Array(total);
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const family = pixels[i * 4 + 3]
        ? familyOf.get(rgbAt(pixels, i))
        : undefined;
      if (family !== undefined) row[family]++;
      for (let f = 0; f < total; f++)
        sums[f][(y + 1) * stride + x + 1] =
          sums[f][y * stride + x + 1] + row[f];
    }
  }
  return (x0, y0, x1, y1) => {
    const [a, b] = [Math.max(0, x0), Math.min(width, x1)];
    const [c, d] = [Math.max(0, y0), Math.min(height, y1)];
    return sums.map(
      sum =>
        sum[d * stride + b] -
        sum[c * stride + b] -
        sum[d * stride + a] +
        sum[c * stride + a],
    );
  };
};

const shared = (a: number[], b: number[]) =>
  a.reduce((sum, value, i) => sum + Math.min(value, b[i]), 0);

/** Finds each drawing's head, the box most like the guard drawing's, and counts what is left of the face */
export function faces(
  drawings: Record<string, Drawing>,
  eyes: readonly [number, number],
): Record<string, Face> {
  const bodies = Object.values(drawings).filter(({ key }) => !isProp(key));
  const palette = families(bodies);
  const familyOf = new Map(
    palette.flatMap(({ shades }, i) =>
      [...shades].map(rgb => [rgb, i] as const),
    ),
  );
  const head = (count: Count, x: number, y: number) =>
    count(x, y, x + HEAD.width, y + HEAD.height);
  const middle = (count: Count, x: number, y: number) =>
    count(x + 4, y + MIDDLE[0], x + HEAD.width - 4, y + MIDDLE[1]);

  const guard = counter(drawings.k1, familyOf, palette.length);
  const guardX = eyes[0] - HEAD.width / 2;
  const guardY = eyes[1] - HEAD.eyes;
  const guardHead = head(guard, guardX, guardY);
  const guardMiddle = middle(guard, guardX, guardY);
  const main = guardMiddle.indexOf(Math.max(...guardMiddle));

  const found: Record<string, Face> = {};
  for (const drawing of bodies) {
    const count = counter(drawing, familyOf, palette.length);
    let best = { score: -1, x: 0, y: 0 };
    for (let y = -4; y < drawing.height * 0.62; y++)
      for (let x = -6; x < drawing.width - HEAD.width + 6; x++) {
        const score = shared(head(count, x, y), guardHead);
        if (score > best.score) best = { score, x, y };
      }
    let middleScore = -1;
    let here = 0;
    // A tilted head puts its face a little higher or lower in the box
    for (const shift of [-3, 0, 3]) {
      const colours = middle(count, best.x, best.y + shift);
      const score = shared(colours, guardMiddle);
      if (score > middleScore) {
        middleScore = score;
        here = colours[main];
      }
    }
    found[drawing.key] = {
      x: best.x,
      y: best.y,
      colour: palette[main].hex,
      usual: guardMiddle[main],
      here,
    };
  }
  return found;
}
