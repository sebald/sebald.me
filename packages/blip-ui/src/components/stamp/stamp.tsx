'use client';

import { type SVGAttributes, useEffect, useEffectEvent } from 'react';

import { px } from '../../foundations/pixel';
import { useFeedback } from '../../providers/feedback';
import { stampLayout, type StampSize } from './stamp.layout';
import { stamp } from './stamp.styles';

export { stampSize } from './stamp.layout';

export interface StampProps extends Omit<
  SVGAttributes<SVGSVGElement>,
  'children'
> {
  /** What it says: the letters A to Z and spaces, upper-cased; any other character is left blank. When `large`, each word has its own line */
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
   * How big: `default` has letters 5 stage pixels tall, for a small face in
   * a list; `large` has heavy ones 7 tall, for a portrait or a scene
   * @default 'default'
   */
  size?: 'default' | 'large';
}

/**
 * The letters' rows in the light ink, from the top. Thin red letters are
 * light all the way down: the plain red is too dark for one-pixel strokes
 */
const LIGHT_ROWS = {
  danger: { default: 5, large: 4 },
  primary: { default: 2, large: 3 },
} as const satisfies Record<
  NonNullable<StampProps['variant']>,
  Record<StampSize, number>
>;

/**
 * A rubber stamp: a word in bitmap letters, lit from above, on a dark
 * ground in a frame worn in a few pixels. All on the stage's grid;
 * position it from outside. Decorative: say what it means in text too.
 */
export const Stamp = ({
  word,
  variant = 'danger',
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
  const { width, height, frame, letters } = stampLayout(word, size);
  const lightRows = LIGHT_ROWS[variant][size];
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      data-slot="stamp"
      className={stamp.root({ variant, className })}
      style={{ width: px(width), height: px(height), ...style }}
      {...props}
    >
      <path
        d={`M1 0H${width - 1}V1H${width}V${height - 1}H${width - 1}V${height}H1V${height - 1}H0V1H1Z`}
        className={stamp.ground()}
      />
      {frame.map(({ x, y }) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={1}
          height={1}
          className={stamp.ink()}
        />
      ))}
      {letters.map(({ x, y, row }) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={1}
          height={1}
          className={row < lightRows ? stamp.light({ variant }) : stamp.ink()}
        />
      ))}
    </svg>
  );
};
