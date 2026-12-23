import { type Font, glyphOf, lit } from '../../foundations/bitmap';
import { STAMP_FONT_LARGE, STAMP_FONT_SMALL } from './stamp.font';

export type StampSize = 'default' | 'large';

/** The dark line round the frame, and the frame */
const EDGE = 2;

const LETTER_GAP = 1;
const LINE_GAP = 2;

const SIZES = {
  default: { font: STAMP_FONT_SMALL, rows: 5, padding: 1, breaks: false },
  large: { font: STAMP_FONT_LARGE, rows: 7, padding: 2, breaks: true },
} as const satisfies Record<
  StampSize,
  { font: Font; rows: number; padding: number; breaks: boolean }
>;

interface Pixel {
  x: number;
  y: number;
}

export interface StampLayout {
  width: number;
  height: number;
  /** The frame's line, without its worn pixels */
  frame: Pixel[];
  /** The letters' pixels, `row` counted from the top of their line */
  letters: (Pixel & { row: number })[];
}

const linesOf = (word: string, size: StampSize) => {
  const text = word.toUpperCase();
  const words = text.split(' ').filter(Boolean);
  return SIZES[size].breaks && words.length > 0 ? words : [text];
};

const widthOf = (line: string, font: Font) =>
  [...line].reduce(
    (width, char) => width + glyphOf(font, char)[0]!.length + LETTER_GAP,
    -LETTER_GAP,
  );

/** How much room a stamp takes in stage pixels, to place it */
export const stampSize = (word: string, size: StampSize = 'default') => {
  const { font, rows, padding } = SIZES[size];
  const lines = linesOf(word, size);
  const around = 2 * (EDGE + padding);
  return {
    width: Math.max(0, ...lines.map(line => widthOf(line, font))) + around,
    height: lines.length * (rows + LINE_GAP) - LINE_GAP + around,
  };
};

/**
 * The frame a pixel inside the stamp's edge, its corners open. Worn, as a
 * rubber stamp is, at the same places along any word (never in the
 * letters, so the word reads whole)
 */
const frameOf = (width: number, height: number): Pixel[] => {
  const right = width - 2;
  const bottom = height - 2;
  const middle = Math.floor(width / 2);
  const worn = new Set([
    `6,1`,
    `7,1`,
    `${right - 5},1`,
    `${middle},${bottom}`,
    `${middle + 1},${bottom}`,
    `1,${bottom - 3}`,
    `${right},4`,
  ]);
  const across = Array.from({ length: width - 4 }, (_, index) => index + 2);
  const down = Array.from({ length: height - 4 }, (_, index) => index + 2);
  return [
    ...across.flatMap(x => [
      { x, y: 1 },
      { x, y: bottom },
    ]),
    ...down.flatMap(y => [
      { x: 1, y },
      { x: right, y },
    ]),
  ].filter(({ x, y }) => !worn.has(`${x},${y}`));
};

export const stampLayout = (word: string, size: StampSize): StampLayout => {
  const { font, rows, padding } = SIZES[size];
  const { width, height } = stampSize(word, size);
  const letters = linesOf(word, size).flatMap((line, index) => {
    const top = EDGE + padding + index * (rows + LINE_GAP);
    let left = Math.floor((width - widthOf(line, font)) / 2);
    return [...line].flatMap(char => {
      const glyph = glyphOf(font, char);
      const start = left;
      left += glyph[0]!.length + LETTER_GAP;
      return lit(glyph).map(({ x, y }) => ({
        x: start + x,
        y: top + y,
        row: y,
      }));
    });
  });
  return { width, height, frame: frameOf(width, height), letters };
};
