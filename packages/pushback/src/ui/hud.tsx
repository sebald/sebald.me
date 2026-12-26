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

export interface BoxProps {
  x?: number;
  y?: number;
  width: number;
  height: number;
  side?: Side | null;
  bright?: boolean;
}

export const Box = ({ x, y, width, height, side, bright }: BoxProps) => {
  const colours = side ? SIDE[side] : null;
  const placed = x !== undefined && y !== undefined;
  return (
    <span
      aria-hidden
      className={placed ? 'absolute' : 'relative inline-block shrink-0'}
      style={{
        left: placed ? px(x) : undefined,
        top: placed ? px(y) : undefined,
        width: px(width),
        height: px(height),
        boxShadow: colours
          ? `0 0 0 var(--px) ${PALETTE.ink}`
          : `0 0 0 var(--px) ${PALETTE.ink}, inset 0 0 0 var(--px) ${PALETTE.emptyDots}`,
        background: colours
          ? bright
            ? colours.top
            : `linear-gradient(to bottom, ${colours.top} 0 var(--px), ${colours.mid} var(--px) calc(100% - var(--px)), ${colours.shade} calc(100% - var(--px)) 100%)`
          : PALETTE.empty,
      }}
    >
      {!colours && (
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
};

const lit = (side: Side) => {
  const c = SIDE[side];
  return `linear-gradient(to bottom, ${c.top} 0 var(--px), ${c.mid} var(--px) calc(100% - var(--px)), ${c.shade} calc(100% - var(--px)) 100%)`;
};

// A transform or a clip draws between device pixels and blends the beam's
// edges where a stage pixel isn't a whole number of them
/**
 * Slides with the scale; snaps under reduced motion. By its left and
 * width, not a transform or a clip: those draw between device pixels and
 * blend the beam's edges where a stage pixel isn't a whole number of them
 */
const SLIDE =
  'transition-[left,width] duration-250 ease-bui-out motion-reduce:transition-none';

const ScaleBeam = ({
  beam,
  across,
  heads,
  arena,
}: {
  beam: ReturnType<typeof scaleBeam>;
  across: number;
  heads?: Record<Side, SheetId>;
  arena?: ArenaCast | null;
}) => {
  const { x, y, width, height, spark, notches } = beam;
  const head = (side: Side, sheet: SheetId) => {
    const { x: inset, y: top } = LAYOUT.heads;
    const size = arena ? LAYOUT.arenaHeads : LAYOUT.heads.size;
    const facing = side === 'opponent' ? 'left' : 'right';
    return (
      <span
        className="absolute bg-(--pb-frame-inner)"
        style={{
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
          width: px(spark - x),
          height: px(height),
          background: lit('player'),
        }}
      />
      <span
        className={cn('absolute', SLIDE)}
        style={{
          left: px(spark),
          top: px(y),
          width: px(x + width - spark),
          height: px(height),
          background: lit('opponent'),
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
      {heads && (
        <>
          {head('player', heads.player)}
          {head('opponent', heads.opponent)}
        </>
      )}
      <span
        className={cn('absolute', SLIDE)}
        style={{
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

export interface HudProps {
  scale: number;
  toWin: number;
  toLose: number;
  momentum: Record<Side, number>;
  momentumTotal: number;
  names: Record<Side, string>;
  heads?: Record<Side, SheetId>;
  /** The arena's cast: its own faces instead of the sheets' */
  arena?: ArenaCast | null;
  crop?: number;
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
  still = false,
  className,
}: HudProps) => {
  const clock = useClock(!still);
  const blinkOn = !still && bob(clock) === 0;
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
        )}
        style={{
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
      className={cn('pointer-events-none absolute', className)}
      style={{
        left: px(frame.left),
        width: px(across),
        top: px(crop),
        height: px(LAYOUT.hud),
      }}
    >
      {plate('player')}
      {plate('opponent')}

      <ScaleBeam beam={beam} across={across} heads={heads} arena={arena} />
    </div>
  );
};
