import type { Drawing } from './art-set';
import { isProp } from './art-set';
import { type Lab, hex, labOf, median, rgbAt } from './colour';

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
export const HEAD = { width: 40, height: 46, eyes: 22 };
// The band with the eyes and the cheeks: a lost beard or cheek is a small part
// of the head but a large part of this
const MIDDLE = [16, 30] as const;
// Smaller patches (28 pixels at most in Pushback's cast) come and go with the
// pose, a collar or a sideburn; a lost beard or cheek starts at 52
const LARGE_PATCH = 40;
/** Less than this share of the usual colour and the face counts as broken */
export const FACE_LEFT = 0.42;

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

interface Count {
  (x0: number, y0: number, x1: number, y1: number): number[];
  /** What a box has in common with `like`. The head search asks this for every place, so it skips colours `like` has none of and allocates nothing */
  shared(
    like: number[],
    x0: number,
    y0: number,
    x1: number,
    y1: number,
  ): number;
}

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
  const corners = (x0: number, y0: number, x1: number, y1: number) => {
    const [a, b] = [Math.max(0, x0), Math.min(width, x1)];
    const [c, d] = [Math.max(0, y0) * stride, Math.min(height, y1) * stride];
    return [d + b, c + b, d + a, c + a] as const;
  };
  const count = (x0: number, y0: number, x1: number, y1: number) => {
    const [p, q, r, s] = corners(x0, y0, x1, y1);
    return sums.map(sum => sum[p] - sum[q] - sum[r] + sum[s]);
  };
  const common: Count['shared'] = (like, x0, y0, x1, y1) => {
    const [p, q, r, s] = corners(x0, y0, x1, y1);
    let total = 0;
    for (let f = 0; f < sums.length; f++) {
      if (like[f] === 0) continue;
      const sum = sums[f];
      total += Math.min(like[f], sum[p] - sum[q] - sum[r] + sum[s]);
    }
    return total;
  };
  return Object.assign(count, { shared: common });
};

const shared = (a: number[], b: number[]) =>
  a.reduce((sum, value, i) => sum + Math.min(value, b[i]), 0);

/** The middle value of each colour's count */
const typical = (counts: number[][]) =>
  counts[0].map((_, colour) => median(counts.map(count => count[colour])));

interface Look {
  head: number[];
  middle: number[];
}

const mainOf = ({ middle }: Look) => middle.indexOf(Math.max(...middle));

/**
 * Finds each drawing's head and counts what is left of the face, compared with
 * the guard drawing. If that one is the odd one out, the person's typical face
 * takes its place, so it is reported itself instead of all the others. The
 * typical face is not used always: turned heads thin it out, and then a lost
 * beard goes unnoticed
 */
export function faces(
  drawings: Record<string, Drawing>,
  eyes: readonly [number, number],
  guardKey = 'k1',
): Record<string, Face> {
  const bodies = Object.values(drawings).filter(({ key }) => !isProp(key));
  const palette = families(bodies);
  const familyOf = new Map(
    palette.flatMap(({ shades }, i) =>
      [...shades].map(rgb => [rgb, i] as const),
    ),
  );
  const counters = bodies.map(drawing => ({
    drawing,
    count: counter(drawing, familyOf, palette.length),
  }));
  const headAt = (count: Count, x: number, y: number) =>
    count(x, y, x + HEAD.width, y + HEAD.height);
  const middleAt = (count: Count, x: number, y: number) =>
    count(x + 4, y + MIDDLE[0], x + HEAD.width - 4, y + MIDDLE[1]);

  const search = (like: Look) =>
    counters.map(({ drawing, count }) => {
      let best = { score: -1, x: 0, y: 0 };
      for (let y = -4; y < drawing.height * 0.62; y++)
        for (let x = -6; x < drawing.width - HEAD.width + 6; x++) {
          const score = count.shared(
            like.head,
            x,
            y,
            x + HEAD.width,
            y + HEAD.height,
          );
          if (score > best.score) best = { score, x, y };
        }
      // A tilted head puts its face a little higher or lower in the box
      const middle = [-3, 0, 3]
        .map(shift => middleAt(count, best.x, best.y + shift))
        .reduce((a, b) =>
          shared(b, like.middle) > shared(a, like.middle) ? b : a,
        );
      return {
        key: drawing.key,
        x: best.x,
        y: best.y,
        head: headAt(count, best.x, best.y),
        middle,
      };
    });
  const usualOf = (looks: Look[]): Look => ({
    head: typical(looks.map(({ head }) => head)),
    middle: typical(looks.map(({ middle }) => middle)),
  });

  const guard = counter(drawings[guardKey], familyOf, palette.length);
  const guardX = eyes[0] - HEAD.width / 2;
  const guardY = eyes[1] - HEAD.eyes;
  const guardLook: Look = {
    head: headAt(guard, guardX, guardY),
    middle: middleAt(guard, guardX, guardY),
  };
  const byGuard = search(guardLook);
  const typicalLook = usualOf(byGuard);
  // Skin and a beard can both be large, and either can be the one that is gone
  const lost = typicalLook.middle
    .map((count, colour) => ({ count, colour }))
    .filter(
      ({ count, colour }) =>
        count >= LARGE_PATCH && guardLook.middle[colour] < count * FACE_LEFT,
    )
    .toSorted((a, b) => b.count - a.count)[0];
  const usual = lost ? typicalLook : guardLook;
  const found = lost ? search(usual) : byGuard;
  const main = mainOf(usual);

  return Object.fromEntries(
    found.map(({ key, x, y, middle }) => {
      const colour = lost && key === guardKey ? lost.colour : main;
      return [
        key,
        {
          x,
          y,
          colour: palette[colour].hex,
          usual: usual.middle[colour],
          here: middle[colour],
        },
      ];
    }),
  );
}
