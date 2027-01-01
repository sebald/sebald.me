'use client';

import { BitmapText, usePixels } from '@sebald/blip-ui';
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { ARENA, type ArenaCast, TICKS } from '../lib/arena/cast';
import type { Dark } from '../lib/arena/light';
import { stillFor } from '../lib/arena/still';
import type { Side } from '../lib/duel';
import type { Pose } from '../lib/sprites';
import { type Fight, loadFight } from './arena-load';
import { useArtPixels } from './art-pixels';
import { px } from './stage';
import { cn } from './styles.utils';
import { runTicks } from './ticks';
import { useShape } from './window-shape';

/**
 * An empty room for longer than this, and the duel goes on without the arena.
 * Measured from the duel's start: 0.6 s on fast 3G, 6.3 s on slow 3G
 */
const FIGHT_LATE_MS = 10_000;

/**
 * The fight of this cast, null until it is there. `failed` when it could
 * not be fetched, or not in time: the duel then goes on with the sheets the
 * page has, to its end, also when the fight comes after all
 */
export const useFight = (
  cast: ArenaCast | null,
  /** Sets the scene before its first picture */
  prepare?: (arena: Fight['arena']) => void,
) => {
  const [loaded, setLoaded] = useState<{
    cast: ArenaCast;
    fight: Fight | null;
  } | null>(null);
  if (!cast && loaded !== null) setLoaded(null);
  const set = useEffectEvent((fight: Fight) => prepare?.(fight.arena));
  useEffect(() => {
    if (!cast) return;
    let live = true;
    const settle = (fight: Fight | null) => {
      clearTimeout(late);
      if (live && fight) set(fight);
      if (live) setLoaded({ cast, fight });
      live = false;
    };
    const late = setTimeout(settle, FIGHT_LATE_MS, null);
    loadFight(cast).then(settle, () => settle(null));
    return () => {
      clearTimeout(late);
      live = false;
    };
  }, [cast]);
  const mine = loaded?.cast === cast ? loaded : null;
  return { fight: mine?.fight ?? null, failed: mine?.fight === null };
};

/** How fast the picture leans back, in rows a tick, and the air it leaves */
const LEAN = 2;
const ABOVE = 4;

interface ArenaBandProps {
  fight: Fight | null;
  /** Reduced motion: these poses, held */
  still?: Record<Side, Pose>;
  paused?: boolean;
  /** The duel is over: how dark the room gets, and stays */
  night?: Dark;
}

/**
 * The band of a duel fought in the arena, on one canvas: it runs the
 * arena's ticks and shows each as whole pixels. The rules are elsewhere;
 * this only tells the time.
 */
export const ArenaBand = ({
  fight,
  still,
  paused = false,
  night = 0,
}: ArenaBandProps) => {
  const { scale } = usePixels();
  const { backing, crisp } = useArtPixels();
  const shape = useShape();
  // Whole device pixels per art pixel on dyadic CSS scales let the compositor
  // scale a 1x canvas crisply with `image-rendering: pixelated`; non-dyadic
  // ratios (e.g. 8/7 on 2.625x phones, 2.4 on 125% Windows) keep `backing` so
  // Blink's 1/64 CSS px LayoutUnit quantization cannot shift a nearest texel
  const artScale = shape ? scale : (scale * 2) / 3;
  const canvasScale = crisp && Number.isInteger(artScale * 4) ? 1 : backing;
  // Rows the ceiling is out of the picture, and what is seen over the floor
  const cut = shape ? -shape.room.top : 0;
  const seen = shape?.feet ?? Infinity;
  const leanRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [title, setTitle] = useState<string | null>(null);

  useEffect(() => {
    if (!fight) return;
    const { arena } = fight;
    arena.listen({ onTitle: setTitle });
    return () => arena.listen({ onTitle: undefined });
  }, [fight]);

  const player = still?.player;
  const opponent = still?.opponent;
  useLayoutEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !fight) return;
    const { arena, painter } = fight;
    const room = ctx.canvas.closest<HTMLElement>('[data-room]');
    let lastKey: string | null = null;
    let lastLean = Number.NaN;
    const paintNow = (force = false) => {
      const key = arena.visualKey();
      const lean = leanRef.current;
      if (lean !== lastLean) {
        lastLean = lean;
        room?.style.setProperty('--lean', String(lean));
      }
      if (!force && key !== null && key === lastKey) return;
      lastKey = key;
      painter.paint(arena);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        painter.canvas,
        0,
        0,
        ARENA.width * canvasScale,
        ARENA.height * canvasScale,
      );
    };
    // Back a little for what goes over the picture's top, a whole pixel at a
    // time, and down again: the floor goes behind the reply box meanwhile
    const lean = () => {
      const wanted = Math.min(cut, Math.max(0, arena.reach + ABOVE - seen));
      const by = wanted - leanRef.current;
      leanRef.current += Math.sign(by) * Math.min(LEAN, Math.abs(by));
    };
    arena.fall(night, Boolean(player && opponent));
    if (player && opponent) {
      arena.pose(0, stillFor(arena.fighters[0].actor, player));
      arena.pose(1, stillFor(arena.fighters[1].actor, opponent));
      paintNow(true);
      return;
    }
    paintNow(true);
    if (paused) return;
    return runTicks(
      TICKS,
      () => {
        arena.step();
        lean();
      },
      () => paintNow(false),
    );
  }, [fight, canvasScale, paused, player, opponent, cut, seen, night]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden
        width={ARENA.width * canvasScale}
        height={ARENA.height * canvasScale}
        className={cn(
          'pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-250 ease-bui-out',
          crisp && '[image-rendering:pixelated]',
          fight ? 'opacity-100' : 'opacity-0',
        )}
      />
      {title && <MoveTitle top={31 + cut}>{title}</MoveTitle>}
    </>
  );
};

/** A finishing move's name, on a strip across the room under the bars */
const MoveTitle = ({ top, children }: { top: number; children: string }) => (
  <div
    aria-hidden
    className="pointer-events-none absolute inset-x-0 flex animate-move-title items-center justify-center border-y-(length:--px) border-(--pb-ember) bg-(--pb-ink)"
    style={{
      top: `calc(${px(top)} - var(--px) * var(--lean, 0))`,
      height: px(21),
    }}
  >
    <BitmapText variant="spark">{children.toUpperCase()}</BitmapText>
  </div>
);
