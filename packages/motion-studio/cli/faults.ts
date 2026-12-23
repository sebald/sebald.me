import sharp from 'sharp';

import { type ArtSet, type Drawing, guardOf, isProp } from './art-set';
import { distance, labOf, median, rgbAt } from './colour';
import { facesOf, headEdge } from './drawings';
import { measure } from './measure';
import { SEATS } from './motion';
import type { Move, Place } from './trace';

/** Small seeded generator: the same faults every run */
export const seeded = (seed: number) => {
  let state = seed;
  return () => {
    state = (Math.imul(state ^ (state >>> 15), state | 1) + 0x6d2b79f5) | 0;
    return ((state ^ (state >>> 14)) >>> 0) / 4294967296;
  };
};

export interface DrawingFault {
  name: string;
  /** The rule that has to notice it */
  rule: string;
  /** Only in each person's guard drawing, otherwise in a random choice */
  onlyGuard?: true;
  plant(
    drawing: Drawing,
    set: ArtSet,
    random: () => number,
  ): Buffer | Promise<Buffer>;
}

const blur = async ({ width, height, pixels }: Drawing, factor: number) => {
  const small = await sharp(pixels, { raw: { width, height, channels: 4 } })
    .resize(Math.round(width * factor), Math.round(height * factor), {
      kernel: 'linear',
      fit: 'fill',
    })
    .png()
    .toBuffer();
  const back = await sharp(small)
    .resize(width, height, { kernel: 'linear', fit: 'fill' })
    .raw()
    .toBuffer();
  for (let i = 0; i < back.length; i += 4) {
    back[i + 3] = pixels[i + 3];
    // Outside the shrunk body there is no colour to come back to
    if (!back[i] && !back[i + 1] && !back[i + 2])
      pixels.copy(back, i, i, i + 3);
  }
  return back;
};

/**
 * Blurred, then made crisp again by giving every in-between pixel its nearer
 * neighbour's colour, in the person's own colours. Passes `washed`
 */
const repaired = async (drawing: Drawing, set: ArtSet) => {
  const { who, width, height } = drawing;
  const palette = new Map<number, ReturnType<typeof labOf>>();
  for (const { key, pixels } of Object.values(set.cast[who]))
    for (let i = 0; !isProp(key) && i < pixels.length / 4; i++)
      if (pixels[i * 4 + 3]) {
        const rgb = rgbAt(pixels, i);
        if (!palette.has(rgb)) palette.set(rgb, labOf(rgb));
      }
  let pixels = await blur(drawing, 0.85);
  for (let i = 0; i < width * height; i++) {
    if (!pixels[i * 4 + 3]) continue;
    const colour = labOf(rgbAt(pixels, i));
    let nearest = Infinity;
    for (const [rgb, value] of palette) {
      const away = distance(value, colour);
      if (away >= nearest) continue;
      nearest = away;
      pixels.set([rgb >> 16, (rgb >> 8) & 255, rgb & 255], i * 4);
    }
  }
  const goal = measure(drawing).halfTones;
  for (let pass = 0; pass < 8; pass++) {
    if (measure({ ...drawing, pixels }).halfTones <= goal) break;
    const from = pixels;
    const out = Buffer.from(from);
    const at = (i: number) => labOf(rgbAt(from, i));
    for (let y = 1; y < height - 1; y++)
      for (let x = 1; x < width - 1; x++) {
        const i = y * width + x;
        if (!from[i * 4 + 3]) continue;
        for (const [p, q] of [
          [i - 1, i + 1],
          [i - width, i + width],
        ]) {
          if (!from[p * 4 + 3] || !from[q * 4 + 3]) continue;
          const across = distance(at(p), at(q));
          const a = distance(at(p), at(i));
          const b = distance(at(i), at(q));
          if (across <= 0.14 || a + b >= across * 1.06 || !a || !b) continue;
          const source = (a < b ? p : q) * 4;
          from.copy(out, i * 4, source, source + 4);
          break;
        }
      }
    pixels = out;
  }
  return pixels;
};

const loseFace: DrawingFault['plant'] = (
  { who, key, width, height, pixels },
  set,
) => {
  const face = facesOf(set, who)[key];
  const main = Number.parseInt(face.colour.slice(1), 16);
  const colour = [main >> 16, (main >> 8) & 255, main & 255];
  const out = Buffer.from(pixels);
  for (let y = Math.max(0, face.y + 14); y < Math.min(height, face.y + 33); y++)
    for (
      let x = Math.max(0, face.x + 2);
      x < Math.min(width, face.x + 38);
      x++
    ) {
      const i = (y * width + x) * 4;
      const off = colour.reduce(
        (sum, value, c) => sum + Math.abs(pixels[i + c] - value),
        0,
      );
      if (pixels[i + 3] && off < 70) out.set([60, 170, 230], i);
    }
  return out;
};

export const DRAWING_FAULTS: DrawingFault[] = [
  {
    name: 'blurred (shrunk to 70 % and back)',
    rule: 'washed',
    plant: drawing => blur(drawing, 0.7),
  },
  {
    name: 'slightly blurred (85 %)',
    rule: 'washed',
    plant: drawing => blur(drawing, 0.85),
  },
  {
    name: 'blurred, then made crisp again',
    rule: 'smudged',
    plant: repaired,
  },
  {
    name: 'pixels of double size',
    rule: 'blocky',
    plant: ({ width, height, pixels }) => {
      const out = Buffer.from(pixels);
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {
          const from = ((y & ~1) * width + (x & ~1)) * 4;
          pixels.copy(out, (y * width + x) * 4, from, from + 4);
        }
      return out;
    },
  },
  {
    name: 'missing pixels',
    rule: 'holes',
    plant: ({ who, key, width, height, pixels }, _set, random) => {
      const solid = (left: number, top: number) => {
        for (let y = top - 1; y < top + 3; y++)
          for (let x = left - 1; x < left + 3; x++)
            if (!pixels[(y * width + x) * 4 + 3]) return false;
        return true;
      };
      const out = Buffer.from(pixels);
      for (let tries = 0; tries < 10_000; tries++) {
        const x = Math.floor(2 + random() * (width - 4));
        const y = Math.floor(2 + random() * (height - 4));
        if (!solid(x, y)) continue;
        out[(y * width + x) * 4 + 3] = 0;
        out[(y * width + x + 1) * 4 + 3] = 0;
        return out;
      }
      throw new Error(`${who} ${key} has no solid place for a hole`);
    },
  },
  {
    name: 'half transparent edge',
    rule: 'transparent',
    plant: ({ pixels }) => {
      const out = Buffer.from(pixels);
      for (let i = 3, changed = 0; i < out.length && changed < 6; i += 4)
        if (out[i]) {
          out[i] = 120;
          changed++;
        }
      return out;
    },
  },
  {
    name: 'pale outline',
    rule: 'outline',
    plant: ({ width, height, pixels }) => {
      const out = Buffer.from(pixels);
      const empty = (x: number, y: number) =>
        x < 0 ||
        y < 0 ||
        x >= width ||
        y >= height ||
        !pixels[(y * width + x) * 4 + 3];
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {
          if (empty(x, y)) continue;
          if (
            !empty(x - 1, y) &&
            !empty(x + 1, y) &&
            !empty(x, y - 1) &&
            !empty(x, y + 1)
          )
            continue;
          const i = (y * width + x) * 4;
          for (let c = 0; c < 3; c++)
            out[i + c] = Math.round(pixels[i + c] * 0.4 + 190 * 0.6);
        }
      return out;
    },
  },
  {
    name: 'edge of the head in another colour',
    rule: 'rim',
    plant: (drawing, set) => {
      const { who, key, pixels } = drawing;
      const out = Buffer.from(pixels);
      const edge = headEdge(drawing, facesOf(set, who)[key]);
      const light = median(edge.map(i => labOf(rgbAt(pixels, i))[0]));
      // A dark edge gets paler, a pale one darker
      const towards = light < 0.5 ? 255 : 0;
      for (const i of edge)
        for (let c = i * 4; c < i * 4 + 3; c++)
          out[c] = Math.round(pixels[c] * 0.55 + towards * 0.45);
      return out;
    },
  },
  {
    name: 'part of the face gone (like the beard)',
    rule: 'face',
    plant: loseFace,
  },
  {
    name: 'part of the face gone in the guard drawing',
    rule: 'face',
    onlyGuard: true,
    plant: loseFace,
  },
];

export interface MotionFault {
  name: string;
  rule: string;
  /** The drawings it can be planted in */
  targets(set: ArtSet, moves: Move[]): { who: string; key: string }[];
  plant(
    set: ArtSet,
    moves: Move[],
    target: { who: string; key: string },
  ): { set: ArtSet; moves: Move[] };
}

const everyDrawing = ({ cast }: ArtSet) =>
  Object.values(cast).flatMap(person => Object.values(person));

/** Changes the height someone is shown at, in the pictures with one drawing */
const moved = (
  moves: Move[],
  target: { who: string; key: string },
  height: (y: number, first: boolean) => number,
): Move[] =>
  moves.map(move => ({
    ...move,
    pictures: move.pictures.map((picture, i) => ({
      ...picture,
      sides: picture.sides.map((fighter, side) => {
        const who = side === 0 ? move.left : move.right;
        if (who !== target.who || fighter.f !== target.key) return fighter;
        const first = move.pictures[i - 1]?.sides[side].f !== target.key;
        return { ...fighter, y: height(fighter.y, first) };
      }) as typeof picture.sides,
    })),
  }));

/** The guard drawing with nothing left to stand on but the outer part of one foot */
const oneFoot = (drawing: Drawing): Drawing => {
  const { width, height, hang, pixels } = drawing;
  const { centre } = measure(drawing);
  const from = Math.round(centre.x) + 16;
  const out = Buffer.from(pixels);
  for (let y = height - hang - 26; y < height; y++)
    for (let x = 0; x < Math.min(width, from); x++)
      out[(y * width + x) * 4 + 3] = 0;
  return { ...drawing, pixels: out };
};

interface Run {
  move: Move;
  side: 0 | 1;
  who: string;
  key: string;
  from: number;
  /** The first picture after it */
  to: number;
}

/** Stretches in which someone is shown in one drawing, on the stage and without a freeze */
const known = new WeakMap<Move[], Run[]>();
const runsIn = (moves: Move[]): Run[] => {
  const hit = known.get(moves);
  if (hit) return hit;
  const runs = moves.flatMap(move =>
    ([0, 1] as const).flatMap(side => {
      const found: Run[] = [];
      const who = side === 0 ? move.left : move.right;
      move.pictures.forEach(({ sides, frozen }, i) => {
        const { f, off } = sides[side];
        const last = found.at(-1);
        if (off || frozen || f === 'blink') return;
        if (last?.key === f && last.to === i) last.to = i + 1;
        else found.push({ move, side, who, key: f, from: i, to: i + 1 });
      });
      return found;
    }),
  );
  known.set(moves, runs);
  return runs;
};

/** Changes one person in one stretch of one move, all that has to be judged again */
const spoiled = (
  { move, side, from, to }: Run,
  change: (place: Place, i: number, pictures: Move['pictures']) => Place,
): Move[] => [
  {
    ...move,
    pictures: move.pictures.map((picture, i, all) =>
      i < from || i >= to
        ? picture
        : {
            ...picture,
            sides: picture.sides.map((place, s) =>
              s === side ? change(place, i - from, all) : place,
            ) as typeof picture.sides,
          },
    ),
  },
];

/** A mistake in how a move flows, planted in the first stretch that has room for it */
const flowFault = (
  name: string,
  rule: string,
  fits: (run: Run, set: ArtSet) => boolean,
  spoil: (run: Run) => Move[],
): MotionFault => ({
  name,
  rule,
  targets: (set, moves) => {
    const found = new Map<string, { who: string; key: string }>();
    for (const run of runsIn(moves))
      if (fits(run, set))
        found.set(`${run.who} ${run.key}`, { who: run.who, key: run.key });
    return [...found.values()];
  },
  plant: (set, moves, { who, key }) => ({
    set,
    moves: spoil(
      runsIn(moves).find(
        run => run.who === who && run.key === key && fits(run, set),
      )!,
    ),
  }),
});

const placesOf = ({ move, side, from, to }: Run) =>
  move.pictures.slice(from, to).map(({ sides }) => sides[side]);

/** Someone who hops from place to place. A chair on wheels may glide */
const hopping = (run: Run, { manifest }: ArtSet) => {
  if (manifest.seated.includes(run.who)) return false;
  const places = placesOf(run);
  let way = 0;
  for (let i = 1; i < places.length; i++)
    way += Math.abs(places[i].x - places[i - 1].x);
  return way >= 30 && places.some(({ y }) => y >= 4);
};

const STATUE = 100;

const FLOW_FAULTS: MotionFault[] = [
  flowFault(
    'jumps 14 px ahead in one picture',
    'jerky',
    ({ from, to }) => to - from >= 8,
    run =>
      spoiled(run, (place, i) =>
        i < (run.to - run.from) >> 1 ? place : { ...place, x: place.x + 14 },
      ),
  ),
  flowFault('glides instead of hopping', 'sliding', hopping, run =>
    spoiled(run, place => ({ ...place, y: 0, sink: 0 })),
  ),
  flowFault(
    'a pose is gone after one picture',
    'flash',
    ({ move, side, from, to }) =>
      from > 0 &&
      to < move.pictures.length &&
      to - from >= 4 &&
      ![move.pictures[from - 1], move.pictures[to]].some(
        ({ sides }) => sides[side].off || sides[side].f === 'blink',
      ) &&
      move.pictures[from - 1].sides[side].f !==
        move.pictures[from].sides[side].f &&
      move.pictures[to].sides[side].f !== move.pictures[from].sides[side].f,
    run =>
      spoiled(run, (place, i, pictures) =>
        i === 0 ? place : { ...place, f: pictures[run.to].sides[run.side].f },
      ),
  ),
  flowFault(
    'stands like a statue',
    'stiff',
    ({ from, to }) => to - from >= 4,
    ({ move, side, from }) => {
      const held = move.pictures[from + 2];
      // The other one goes on breathing
      const statue = Array.from({ length: STATUE }, (_, i) => ({
        frozen: held.frozen,
        sides: held.sides.map((place, s) =>
          s === side ? place : { ...place, sink: (i >> 3) % 2 },
        ) as typeof held.sides,
      }));
      return [
        { ...move, pictures: move.pictures.toSpliced(from + 2, 0, ...statue) },
      ];
    },
  ),
];

export const MOTION_FAULTS: MotionFault[] = [
  {
    name: 'stands on one foot far off centre',
    rule: 'unbalanced',
    targets: set =>
      everyDrawing(set).filter(drawing => {
        if (
          drawing.key !== guardOf(set.manifest) ||
          set.manifest.seated.includes(drawing.who)
        )
          return false;
        const { width, height, hang, pixels } = oneFoot(drawing);
        const floor = (height - 1 - hang) * width;
        return pixels.some(
          (value, i) =>
            i % 4 === 3 && value > 0 && ((i / 4) | 0) >= floor - width * 4,
        );
      }),
    plant: (set, moves, { who, key }) => ({
      set: {
        ...set,
        cast: {
          ...set.cast,
          [who]: { ...set.cast[who], [key]: oneFoot(set.cast[who][key]) },
        },
      },
      moves,
    }),
  },
  {
    name: 'seat hangs above the floor',
    rule: 'floating',
    targets: set =>
      everyDrawing(set).filter(
        ({ key, hang }) => SEATS.includes(key) && hang >= 3,
      ),
    plant: (set, moves, { who, key }) => ({
      set: {
        ...set,
        cast: {
          ...set.cast,
          [who]: {
            ...set.cast[who],
            [key]: { ...set.cast[who][key], hang: 0 },
          },
        },
      },
      moves,
    }),
  },
  {
    name: 'drawing for the air kneels on the floor',
    rule: 'air-pose',
    targets: set =>
      everyDrawing(set).filter(
        ({ key, lift }) => ['k5', 'h4'].includes(key) && lift >= 6,
      ),
    plant: (set, moves, target) => ({
      set,
      moves: moved(moves, target, () => 0),
    }),
  },
  {
    name: 'body leaps in one picture',
    rule: 'height-jump',
    targets: set => everyDrawing(set).filter(({ key }) => key === 'h4'),
    plant: (set, moves, target) => ({
      set,
      moves: moved(moves, target, (y, first) => (first ? y + 34 : y)),
    }),
  },
  ...FLOW_FAULTS,
];
