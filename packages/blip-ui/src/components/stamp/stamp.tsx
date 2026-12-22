'use client';

import { type SVGAttributes, useEffect, useEffectEvent } from 'react';

import { glyphOf } from '../../foundations/bitmap';
import { px } from '../../foundations/pixel';
import { useFeedback } from '../../providers/feedback';
import { STAMP_FONT } from './stamp.font';
import { stamp } from './stamp.styles';

/**
 * The stamp rises a pixel every so many letters, left to right: a tilt
 * in steps, each step in the air between two letters so none is broken
 */
const TILT = 3;

const BODY = 5 + 4;

type Pixel = { x: number; y: number; part: 'ink' | 'air' };

const sizeOf = (count: number) => ({
  width: count * 4 - 1 + 4,
  rise: Math.floor((count - 1) / TILT),
});

/**
 * A stamp's pixels, the tilt applied, and its size. Worn, as a rubber
 * stamp is, in a few pixels of the frame at the same places along any
 * word (never in the letters, so the word reads whole).
 */
const draw = (word: string) => {
  const chars = [...word];
  const { width, rise } = sizeOf(chars.length);
  const drop = (x: number) =>
    rise - Math.min(rise, Math.floor(Math.max(0, x - 2) / 4 / TILT));
  const worn = new Set([
    `4,0`,
    `${width - 5},0`,
    `${Math.floor(width / 2) + 1},${BODY - 1}`,
    `0,6`,
    `${width - 1},3`,
  ]);
  const pixels: Pixel[] = [];
  for (let y = 0; y < BODY; y++)
    for (let x = 0; x < width; x++) {
      const at = { x, y: y + drop(x) };
      if (y === 0 || y === BODY - 1 || x === 0 || x === width - 1) {
        if (!worn.has(`${x},${y}`)) pixels.push({ ...at, part: 'ink' });
        continue;
      }
      const column = x - 2;
      const row = y - 2;
      const letter = glyphOf(STAMP_FONT, chars[Math.floor(column / 4)] ?? ' ');
      const inked =
        row >= 0 &&
        row <= 4 &&
        column >= 0 &&
        column % 4 !== 3 &&
        letter[row]?.[column % 4] === '#';
      pixels.push({ ...at, part: inked ? 'ink' : 'air' });
    }
  return { pixels, width, height: BODY + rise };
};

/** Stage pixels per pixel of the stamp */
const SIZES = {
  default: 1,
  large: 2,
} as const satisfies Record<NonNullable<StampProps['size']>, number>;

/** How much room a stamp takes in stage pixels, to place it */
export const stampSize = (
  word: string,
  size: NonNullable<StampProps['size']> = 'default',
) => {
  const { width, rise } = sizeOf([...word.toUpperCase()].length);
  return { width: width * SIZES[size], height: (BODY + rise) * SIZES[size] };
};

export interface StampProps extends Omit<
  SVGAttributes<SVGSVGElement>,
  'children'
> {
  /** What it says: letters from `STAMP_GLYPHS` and spaces, upper-cased; any other character is left blank */
  word: string;
  /**
   * The ink: `danger` for a job done, `primary` for one done without a scratch
   * @default 'danger'
   */
  variant?: 'danger' | 'primary';
  /**
   * Play `stamp` through `useFeedback()` when it comes down: for the one
   * that lands, not each of a list of results
   * @default false
   */
  sound?: boolean;
  /**
   * How big: `default` draws each of its pixels as one stage pixel, `large`
   * as two, for a stamp on art drawn at double size
   * @default 'default'
   */
  size?: 'default' | 'large';
}

/**
 * A rubber stamp: the word in a three by five pixel font in a frame,
 * tilted up in pixel steps and worn in a few pixels of the frame, the
 * inside darkened so it reads over a face. All on the stage's grid;
 * position it from outside. Decorative: say what it means in text too.
 */
export const Stamp = ({
  word,
  variant,
  sound = false,
  size = 'default',
  className,
  style,
  ...props
}: StampProps) => {
  const play = useFeedback();
  const land = useEffectEvent(() => play('stamp'));
  useEffect(() => {
    if (sound) land();
  }, [sound]);
  const { pixels, width, height } = draw(word.toUpperCase());
  const room = stampSize(word, size);
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      data-slot="stamp"
      className={stamp.root({ variant, className })}
      style={{ width: px(room.width), height: px(room.height), ...style }}
      {...props}
    >
      {pixels.map(({ x, y, part }) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={1}
          height={1}
          className={part === 'ink' ? stamp.ink() : stamp.air()}
        />
      ))}
    </svg>
  );
};
