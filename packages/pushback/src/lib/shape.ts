import { ARENA } from './arena/cast';
import { LAYOUT, STAGE } from './stage-size';
import { TITLE_PICTURES } from './title-scene';

/**
 * The wide stage in the window's own shape: as many stage pixels as the
 * window holds, a pixel of the paintings to the stage pixel, so they are
 * never resampled. Where the room, the reply box and the title's picture
 * stand in it, all in stage pixels.
 */

/**
 * The least a stage is laid out for. The two fighters stand up to 300 apart
 * and reach 50 further on either side; fewer rows leave no room for the replies
 */
export const LEAST = { width: 400, height: 214 } as const;

/** The paintings end there: a wider window keeps a calm edge on both sides */
const WIDEST = ARENA.width;

/** The rows the bars and the names under them take */
const BARS = LAYOUT.names.y + LAYOUT.names.height + 1;

/** The tallest in their guard (Kim, `shape.test.ts` looks): no head behind a name */
const TALLEST = 125;

const REPLY = {
  /** Around it, to the stage's edges */
  edge: 3,
  /** Its top, this far under the fighters' feet */
  under: 2,
  /** A line, the prompt, three replies and the keys fit in the least */
  least: 62,
  usual: 82,
} as const;

/**
 * The sky over the title's logo that may go in a low window, and then the
 * steam over the logo's cup with it: the lit window stays right under it
 */
const SKY = 56;
const STEAM = 6;

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Shape {
  /** What the paintings cover: the bars, names and hints end with it */
  frame: { left: number; width: number };
  /** The row the fighters stand on */
  feet: number;
  /** The whole room painting; its ceiling is over the stage's top */
  room: Box;
  reply: Box;
  /** The title's whole picture, cropped alike */
  picture: Box;
  /** The rows the title's logo starts at */
  logo: number;
  /** 320 by 214 in the middle, for a screen that needs no more */
  middle: Box;
}

const clamp = (value: number, least: number, most: number) =>
  Math.max(least, Math.min(most, value));

const middle = (columns: number, width: number) =>
  Math.floor((columns - width) / 2);

export const shapeFor = (columns: number, rows: number): Shape => {
  const width = Math.min(columns, WIDEST);
  const left = middle(columns, width);
  const below = REPLY.under + REPLY.edge;
  // The usual box, unless a head would go behind a name: then a lower one
  const feet = Math.min(
    clamp(rows - below - REPLY.usual, BARS + TALLEST, ARENA.floor),
    rows - below - REPLY.least,
  );
  const top = feet + REPLY.under;
  const { width: across, height: down } = TITLE_PICTURES.wide;
  const sky = clamp(rows - down, -SKY - STEAM, 0);
  return {
    frame: { left, width },
    feet,
    room: {
      left: middle(columns, ARENA.width),
      top: feet - ARENA.floor,
      width: ARENA.width,
      height: ARENA.height,
    },
    reply: {
      left: left + REPLY.edge + 2,
      top,
      width: width - 2 * (REPLY.edge + 2),
      // Taller than the room is painted, the box takes the rest
      height: rows - REPLY.edge - top,
    },
    picture: {
      left: middle(columns, across),
      top: sky,
      width: across,
      height: down,
    },
    logo: 1 + Math.min(0, sky + SKY),
    middle: {
      left: middle(columns, STAGE.width),
      top: middle(rows, STAGE.height),
      ...STAGE,
    },
  };
};
