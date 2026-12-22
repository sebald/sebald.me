import sharp from 'sharp';

import type { ArtSet, Drawing } from './art-set';
import { facesOf } from './drawings';
import { SEATS } from './motion';
import type { Move } from './trace';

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
    name: 'part of the face gone (like the beard)',
    rule: 'face',
    plant: ({ who, key, width, height, pixels }, set) => {
      const face = facesOf(set, who)[key];
      const main = Number.parseInt(face.colour.slice(1), 16);
      const colour = [main >> 16, (main >> 8) & 255, main & 255];
      const out = Buffer.from(pixels);
      for (
        let y = Math.max(0, face.y + 14);
        y < Math.min(height, face.y + 33);
        y++
      )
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
    },
  },
];

export interface MotionFault {
  name: string;
  rule: string;
  /** The drawings it can be planted in */
  targets(set: ArtSet): { who: string; key: string }[];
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

export const MOTION_FAULTS: MotionFault[] = [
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
    name: 'jump drawing kneels on the floor',
    rule: 'air-pose',
    targets: set =>
      everyDrawing(set).filter(({ key, lift }) => key === 'k5' && lift >= 6),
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
];
