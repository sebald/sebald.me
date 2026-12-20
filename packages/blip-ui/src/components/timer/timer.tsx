'use client';

import { useEffect, useMemo, type ReactNode, type SVGAttributes } from 'react';

import { DOT, FLOOR, px } from '../../foundations/pixel';
import { useFeedback } from '../../providers/feedback';
import { cn } from '../../utils/styles';
import { timer } from './timer.styles';

const BLINK_MS = 500;

const WATCH = [
  '.......KKKKK.......',
  '......KYWGGGK......',
  '......KOOGGGK......',
  '.......KOOOK.......',
  '........KOK........',
  '.......KKKKK.......',
  '.....KKLLLLLKK.....',
  '....KLLRRRRRCCK....',
  '...KLRRSSSSSRRCK...',
  '..KLRSSFFTFFSFRCK..',
  '.KLRSFFFFFFFFFFRCK.',
  '.KLRSFFFFHFFFFFRCK.',
  'KLRSFFFFFHFFFFFFRDK',
  'KLRSFFFFFHFFFFFFRDK',
  'KLRSTFFFHPFFFFTFRDK',
  'KLRSFFFFFFFFFFFFRDK',
  'KLRSFFFFFFFFFFFFRDK',
  '.KCRSFFFFFFFFFFRDK.',
  '.KCRFFFFFFFFFFFRDK.',
  '..KCRFFFFTFFFFRDK..',
  '...KCRRFFFFFRRDK...',
  '....KCCRRRRRDDK....',
  '.....KKDDDDDKK.....',
];

/** The watch's box in stage pixels, for the room kept beside it */
export const TIMER_SIZE = {
  width: WATCH[0]!.length * DOT,
  height: WATCH.length * DOT,
} as const;

const PIN = { x: 9, y: 14 } as const;

const COLOURS: Record<string, string> = {
  K: 'var(--bui-ground)',
  Y: 'var(--bui-primary-light)',
  W: 'var(--bui-spark)',
  G: 'var(--bui-primary)',
  O: 'var(--bui-primary-shade)',
  L: 'var(--bui-danger-light)',
  C: 'var(--bui-danger)',
  D: 'var(--bui-danger-shade)',
  R: 'var(--bui-danger-rim)',
  H: 'var(--bui-ink)',
  P: 'var(--bui-ink)',
  T: 'var(--bui-ink)',
};

const PIXELS = WATCH.flatMap((row, y) =>
  [...row].flatMap((cell, x) =>
    cell === '.'
      ? []
      : [
          {
            x,
            y,
            cell,
            angle: (Math.atan2(x - PIN.x, PIN.y - y) / (Math.PI * 2) + 1) % 1,
          },
        ],
  ),
);

const pixelRect = (x: number, y: number, colour: string) => (
  <rect
    key={`${x}-${y}`}
    x={x}
    y={y}
    width={1}
    height={1}
    style={{ fill: colour }}
  />
);

const isFace = ({ cell }: { cell: string }) => cell === 'F' || cell === 'S';

const FACE = PIXELS.filter(isFace);

const CASE = PIXELS.filter(pixel => !isFace(pixel)).map(({ x, y, cell }) =>
  pixelRect(x, y, COLOURS[cell]!),
);

export interface TimerProps extends Omit<
  SVGAttributes<SVGSVGElement>,
  'children'
> {
  /** The whole time, in milliseconds */
  duration: number;
  /** The time left, in milliseconds; the wedge shows its share of `duration` */
  remaining: number;
  /**
   * The share of the time left at which it is no longer fast: the wedge
   * turns secondary and, unless paused, the watch starts to blink
   * @default 0.5
   */
  warnAt?: number;
  /**
   * The share of the time left at which it turns danger
   * @default 0.25
   */
  criticalAt?: number;
  /**
   * No blink and no sound, the wedge stays
   * @default false
   */
  paused?: boolean;
  /**
   * Play sounds: a `ping` when the fast part runs out, then a `tick` with
   * every blink (and with the blink's beat under reduced motion)
   * @default false
   */
  sound?: boolean;
}

/**
 * A pixel stopwatch whose face is a wedge of the time left, shrinking
 * clockwise from twelve. Info while there is plenty of time, secondary
 * once the fast part is gone, danger for the last quarter. From the first
 * change on it blinks, there and gone, so it is noticed and not only a
 * colour; the wedge stays so the time left can still be read. Under
 * reduced motion it does not blink. It is controlled: you own the clock,
 * and feed it `remaining`. Position it from outside.
 */
export const Timer = ({
  duration,
  remaining,
  warnAt = 0.5,
  criticalAt = 0.25,
  paused = false,
  sound = false,
  className,
  style,
  ...props
}: TimerProps) => {
  const play = useFeedback();
  const share = Math.max(
    0,
    Math.min(1, duration > 0 ? remaining / duration : 0),
  );
  const phase =
    share > warnAt ? 'fast' : share > criticalAt ? 'warning' : 'critical';
  const blinking = phase !== 'fast' && !paused;
  const beat =
    phase === 'fast'
      ? -1
      : Math.max(
          0,
          Math.floor(
            (duration * (1 - share) - duration * (1 - warnAt)) / BLINK_MS,
          ),
        );
  useEffect(() => {
    if (sound && !paused && beat >= 0) play(beat === 0 ? 'ping' : 'tick');
  }, [sound, paused, beat, play]);

  const { paper, wedge } = useMemo(() => {
    const fill = timer.phase[phase];
    const paper: ReactNode[] = [];
    const wedge: ReactNode[] = [];
    for (const { x, y, cell, angle } of FACE) {
      const lit = angle >= 1 - share;
      const colour = lit
        ? cell === 'S'
          ? fill.shade
          : fill.main
        : cell === 'S'
          ? 'var(--bui-paper-shade)'
          : 'var(--bui-paper)';
      (lit ? wedge : paper).push(pixelRect(x, y, colour));
    }
    return { paper, wedge };
  }, [share, phase]);
  const seconds = Math.ceil(Math.max(0, remaining) / 1000);
  return (
    <svg
      role="timer"
      aria-label={`${seconds} seconds left`}
      data-phase={phase}
      viewBox={`0 0 ${WATCH[0]!.length} ${WATCH.length}`}
      shapeRendering="crispEdges"
      data-slot="timer"
      className={cn(timer.root(), className)}
      style={{
        width: px(TIMER_SIZE.width, FLOOR),
        height: px(TIMER_SIZE.height, FLOOR),
        ...style,
      }}
      {...props}
    >
      <g
        className={timer.watch({ blinking })}
        style={{ animationDuration: `${BLINK_MS}ms` }}
      >
        {CASE}
        {paper}
      </g>
      <g>{wedge}</g>
    </svg>
  );
};
