'use client';

import { useClock } from '@sebald/blip-ui';

import type { ArenaCast } from '../lib/arena/cast';
import type { Side } from '../lib/duel';
import type { SheetId } from '../lib/sprites';
import { LAYOUT, STAGE, bob, scaleBeam } from '../lib/stage';
import { PALETTE } from './palette';
import { ArenaPortrait, Portrait } from './portrait';
import { px } from './stage';
import { cn, cva } from './styles.utils';
import { useShape } from './window-shape';

const styles = {
  name: cva({
    base: [
      'font-semibold tracking-wide uppercase',
      'tall:text-[0.72em]',
      'flex items-center bg-(--pb-ink) px-[calc(var(--px)*2)] leading-none',
      'shadow-[0_0_0_var(--px)_var(--pb-ink)]',
    ],
    variants: {
      side: {
        player: 'text-(--pb-gold)',
        opponent: 'justify-end text-(--pb-ember)',
      },
    },
  }),
};

const SIDE = {
  player: {
    top: PALETTE.goldLight,
    mid: PALETTE.gold,
    shade: PALETTE.goldShade,
  },
  opponent: {
    top: PALETTE.emberLight,
    mid: PALETTE.ember,
    shade: PALETTE.emberShade,
  },
} as const;

const lit = (side: Side) => {
  const { top, mid, shade } = SIDE[side];
  return `linear-gradient(to bottom, ${top} 0 var(--px), ${mid} var(--px) calc(100% - var(--px)), ${shade} calc(100% - var(--px)) 100%)`;
};

interface BoxProps {
  width: number;
  height: number;
  /** Whose it is once it is full */
  side: Side | null;
  bright: boolean;
}

const Box = ({ width, height, side, bright }: BoxProps) => (
  <span
    aria-hidden
    className="relative inline-block shrink-0"
    style={{
      width: px(width),
      height: px(height),
      boxShadow: side
        ? `0 0 0 var(--px) ${PALETTE.ink}`
        : `0 0 0 var(--px) ${PALETTE.ink}, inset 0 0 0 var(--px) ${PALETTE.emptyDots}`,
      background: side ? (bright ? SIDE[side].top : lit(side)) : PALETTE.empty,
    }}
  >
    {!side && (
      <span
        className="absolute"
        style={{
          inset: 'var(--px)',
          background: `repeating-conic-gradient(${PALETTE.emptyDots} 0 25%, transparent 0 50%)`,
          backgroundSize: `${px(2)} ${px(2)}`,
        }}
      />
    )}
  </span>
);

/**
 * Slides with the scale; snaps under reduced motion. By its left and
 * width, not a transform or a clip: those draw between device pixels and
 * blend the beam's edges where a stage pixel isn't a whole number of them
 */
const SLIDE =
  'transition-[left,width] duration-250 ease-bui-out motion-reduce:transition-none';

/** Before the bars come in, and as they do */
type Entrance = 'before' | 'now';

/**
 * When each part comes in, in ms: the faces from their sides, one after the
 * other, the two colours until they meet at the spark, then the names
 */
const COMES = {
  player: 0,
  opponent: 80,
  beam: 160,
  names: 280,
  spark: 340,
} as const;

/** On the phone a long first menu moves the stage up at the same time (200 ms): the bars wait for that */
const LATE = '[--pb-late:0ms] tall:[--pb-late:200ms]';

const FADE = 'transition-opacity duration-200 ease-bui-out';

const FROM_SIDE =
  'transition-[opacity,translate] duration-250 ease-bui-out motion-reduce:transition-opacity';

const ASIDE = {
  player:
    '-translate-x-[calc(var(--px)*12)] opacity-0 motion-reduce:translate-x-0',
  opponent:
    'translate-x-[calc(var(--px)*12)] opacity-0 motion-reduce:translate-x-0',
} as const;

const comes = (
  part: keyof typeof COMES,
  entrance: Entrance | undefined,
  still: boolean,
) =>
  entrance === 'now' && !still
    ? { transitionDelay: `calc(var(--pb-late) + ${COMES[part]}ms)` }
    : undefined;

const ScaleBeam = ({
  beam,
  across,
  heads,
  arena,
  entrance,
  still,
}: {
  beam: ReturnType<typeof scaleBeam>;
  across: number;
  heads: Record<Side, SheetId>;
  arena?: ArenaCast | null;
  entrance?: Entrance;
  still: boolean;
}) => {
  const { x, y, width, height, spark, notches } = beam;
  const away = entrance === 'before';
  const shut = away && !still;
  const head = (side: Side, sheet: SheetId) => {
    const { x: inset, y: top } = LAYOUT.heads;
    const size = arena ? LAYOUT.arenaHeads : LAYOUT.heads.size;
    const facing = side === 'opponent' ? 'left' : 'right';
    return (
      <span
        className={cn(
          'absolute bg-(--pb-frame-inner)',
          FROM_SIDE,
          away && ASIDE[side],
        )}
        style={{
          ...comes(side, entrance, still),
          left: px(side === 'player' ? inset : across - inset - size),
          top: px(top),
          boxShadow: `0 0 0 var(--px) ${SIDE[side].mid}, 0 0 0 ${px(2)} ${PALETTE.ink}`,
        }}
      >
        {arena ? (
          <ArenaPortrait
            who={side === 'player' ? arena.left : arena.right}
            facing={facing}
          />
        ) : (
          <Portrait sheet={sheet} scale={LAYOUT.heads.scale} facing={facing} />
        )}
      </span>
    );
  };
  return (
    <>
      <span
        className={cn('absolute inset-0', FADE, away && 'opacity-0')}
        style={comes('beam', entrance, still)}
      >
        <span
          className="absolute"
          style={{
            left: px(x - 1),
            top: px(y - 1),
            width: px(width + 2),
            height: px(height + 2),
            background: PALETTE.ink,
          }}
        />
        <span
          className={cn('absolute', SLIDE)}
          style={{
            left: px(x),
            top: px(y),
            width: px(shut ? 0 : spark - x),
            height: px(height),
            background: lit('player'),
            ...comes('beam', entrance, still),
          }}
        />
        <span
          className={cn('absolute', SLIDE)}
          style={{
            left: px(shut ? x + width : spark),
            top: px(y),
            width: px(shut ? 0 : x + width - spark),
            height: px(height),
            background: lit('opponent'),
            ...comes('beam', entrance, still),
          }}
        />
        {notches.map(notch => (
          <span
            key={notch}
            className="absolute"
            style={{
              left: px(notch),
              top: px(y + 1),
              width: px(1),
              height: px(height - 2),
              background: `color-mix(in srgb, ${PALETTE.ink} 45%, transparent)`,
            }}
          />
        ))}
      </span>
      {head('player', heads.player)}
      {head('opponent', heads.opponent)}
      <span
        className={cn(
          'absolute transition-[left,opacity] duration-250 ease-bui-out motion-reduce:transition-opacity',
          away && 'opacity-0',
        )}
        style={{
          ...comes('spark', entrance, still),
          left: px(spark - 1),
          top: px(y - 2),
          width: px(2),
          height: px(height + 4),
          background: PALETTE.spark,
          boxShadow: `0 0 0 var(--px) ${PALETTE.ink}`,
        }}
      />
    </>
  );
};

interface HudProps {
  scale: number;
  toWin: number;
  toLose: number;
  momentum: Record<Side, number>;
  momentumTotal: number;
  names: Record<Side, string>;
  heads: Record<Side, SheetId>;
  /** The arena's cast: its own faces instead of the sheets' */
  arena?: ArenaCast | null;
  crop?: number;
  /** After an opening they come in part by part; without it they are there */
  entrance?: Entrance;
  still?: boolean;
  className?: string;
}

export const Hud = ({
  scale,
  toWin,
  toLose,
  momentum,
  momentumTotal,
  names,
  heads,
  arena,
  crop = 0,
  entrance,
  still = false,
  className,
}: HudProps) => {
  const anyFull =
    momentum.player >= momentumTotal || momentum.opponent >= momentumTotal;
  const clock = useClock(!still && anyFull);
  const blinkOn = !still && anyFull && bob(clock) === 0;
  const frame = useShape()?.frame ?? { left: 0, width: STAGE.width };
  const across = frame.width;
  const beam = scaleBeam({
    across,
    scale,
    toWin,
    toLose,
    heads: arena ? LAYOUT.arenaHeads : undefined,
  });
  const plate = (side: Side) => {
    const { width, height, gap } = LAYOUT.pips;
    const full = momentum[side] >= momentumTotal;
    const boxes = Array.from({ length: momentumTotal }, (_, i) => (
      <Box
        key={i}
        width={width}
        height={height}
        side={i < momentum[side] ? side : null}
        bright={full && blinkOn}
      />
    ));
    return (
      <span
        className={cn(
          'absolute flex items-start',
          side === 'opponent' && 'flex-row-reverse',
          FADE,
          entrance === 'before' && 'opacity-0',
        )}
        style={{
          ...comes('names', entrance, still),
          top: px(LAYOUT.names.y),
          gap: px(gap * 2),
          ...(side === 'player'
            ? { left: px(beam.x) }
            : { right: px(across - beam.x - beam.width) }),
        }}
      >
        <span
          className={styles.name({ side })}
          style={{ height: px(LAYOUT.names.height) }}
        >
          {names[side]}
        </span>
        <span
          className={cn('flex', side === 'opponent' && 'flex-row-reverse')}
          style={{ gap: px(gap) }}
        >
          {boxes}
        </span>
      </span>
    );
  };

  return (
    <div
      aria-hidden
      className={cn('pointer-events-none absolute', LATE, className)}
      style={{
        left: px(frame.left),
        width: px(across),
        top: px(crop),
        height: px(LAYOUT.hud),
      }}
    >
      {plate('player')}
      {plate('opponent')}

      <ScaleBeam
        beam={beam}
        across={across}
        heads={heads}
        arena={arena}
        entrance={entrance}
        still={still}
      />
    </div>
  );
};
