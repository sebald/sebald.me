'use client';

import { BitmapText } from '@sebald/blip-ui';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import {
  ARENA,
  type ArenaCast,
  type DrawingId,
  TICKS,
} from '../lib/arena/cast';
import type { Side } from '../lib/duel';
import type { Pose } from '../lib/sprites';
import { type Fight, loadFight } from './arena-load';
import { useArtPixels } from './art-pixels';
import { px } from './stage';
import { cn } from './styles.utils';
import { runTicks } from './ticks';

/**
 * The fight of this cast, null until it is there. `failed` when it could
 * not be fetched: the duel then goes on with the sheets the page has
 */
export const useFight = (cast: ArenaCast | null) => {
  const [loaded, setLoaded] = useState<{
    cast: ArenaCast;
    fight: Fight | null;
  } | null>(null);
  useEffect(() => {
    if (!cast) return;
    let live = true;
    const settle = (fight: Fight | null) => live && setLoaded({ cast, fight });
    loadFight(cast).then(settle, () => settle(null));
    return () => {
      live = false;
    };
  }, [cast]);
  const mine = loaded?.cast === cast ? loaded : null;
  return { fight: mine?.fight ?? null, failed: mine?.fight === null };
};

/** The drawing that stands for a pose when nothing moves */
const STILL: Record<Pose, DrawingId> = {
  idle: 'k1',
  talk: 'k2',
  taunt: 'k3',
  flinch: 'h1',
  win: 'k5',
  lose: 'k6',
};

interface ArenaBandProps {
  fight: Fight | null;
  /** Reduced motion: these poses, held */
  still?: Record<Side, Pose>;
  paused?: boolean;
}

/**
 * The band of a duel fought in the arena, on one canvas: it runs the
 * arena's ticks and shows each as whole pixels. The rules are elsewhere;
 * this only tells the time.
 */
export const ArenaBand = ({ fight, still, paused = false }: ArenaBandProps) => {
  const { backing, crisp } = useArtPixels();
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
    const draw = () => {
      painter.paint(arena);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        painter.canvas,
        0,
        0,
        ARENA.width * backing,
        ARENA.height * backing,
      );
    };
    if (player && opponent) {
      arena.pose(0, STILL[player]);
      arena.pose(1, STILL[opponent]);
      draw();
      return;
    }
    draw();
    if (paused) return;
    return runTicks(TICKS, () => arena.step(), draw);
  }, [fight, backing, paused, player, opponent]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden
        width={ARENA.width * backing}
        height={ARENA.height * backing}
        className={cn(
          'pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-250 ease-bui-out',
          crisp && '[image-rendering:pixelated]',
          fight ? 'opacity-100' : 'opacity-0',
        )}
      />
      {title && <MoveTitle>{title}</MoveTitle>}
    </>
  );
};

/** A finishing move's name, on a strip across the room under the bars */
const MoveTitle = ({ children }: { children: string }) => (
  <div
    aria-hidden
    className="pointer-events-none absolute inset-x-0 flex animate-move-title items-center justify-center border-y-(length:--px) border-(--pb-ember) bg-(--pb-ink)"
    style={{ top: px(31), height: px(21) }}
  >
    <BitmapText variant="spark">{children.toUpperCase()}</BitmapText>
  </div>
);
