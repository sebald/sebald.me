'use client';

import { BitmapText } from '@sebald/blip-ui';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { type Arena, TICKS } from '../lib/arena/arena';
import { ARENA, type DrawingId } from '../lib/arena/cast';
import type { Side } from '../lib/duel';
import type { Pose } from '../lib/sprites';
import { type ArenaPainter, createArenaPainter } from './arena-draw';
import { ARENA_ROOM, ARENA_SHEETS } from './arena-sheets';
import { useArtPixels } from './art-pixels';
import { loadImage } from './sheets';
import { px } from './stage';
import { cn } from './styles.utils';

let painter: Promise<ArenaPainter> | null = null;

const loadPainter = () =>
  (painter ??= (async () => {
    const [room, jo, bo] = await Promise.all([
      loadImage(ARENA_ROOM.src),
      loadImage(ARENA_SHEETS['pm-jo'].src),
      loadImage(ARENA_SHEETS['dev-bo'].src),
    ]);
    return createArenaPainter({
      room,
      people: { 'pm-jo': jo, 'dev-bo': bo },
    });
  })());

const TICK_MS = 1000 / TICKS;

/** The most of a stall that is caught up: after a hidden tab the duel goes on, not forward */
const CATCH_UP_MS = 100;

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
  arena: Arena;
  /** Reduced motion: these poses, held */
  still?: Record<Side, Pose>;
  paused?: boolean;
}

/**
 * The band of a duel fought in the arena, on one canvas: it runs the
 * arena's ticks and shows each as whole pixels. The rules are elsewhere;
 * this only tells the time.
 */
export const ArenaBand = ({ arena, still, paused = false }: ArenaBandProps) => {
  const { backing, crisp } = useArtPixels();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState<ArenaPainter | null>(null);
  const [title, setTitle] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    loadPainter()
      .then(loaded => live && setReady(loaded))
      .catch(() => {
        painter = null;
      });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    arena.listen({ onTitle: setTitle });
    return () => arena.listen({ onTitle: undefined });
  }, [arena]);

  const player = still?.player;
  const opponent = still?.opponent;
  useLayoutEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    // Without its drawings the arena still runs: the duel waits for the end
    // of a strike, and a picture that never loads must not hold it up
    const draw = () => {
      if (!ready || !ctx) return;
      ready.paint(arena);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        ready.canvas,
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
    let frame = 0;
    let last = performance.now();
    let behind = 0;
    const loop = (now: number) => {
      behind += Math.min(CATCH_UP_MS, now - last);
      last = now;
      let moved = false;
      // A screen's own 60 Hz is a hair off: half a millisecond short of a
      // tick is a tick, or every few seconds a frame would show nothing new
      while (behind >= TICK_MS - 0.5) {
        behind -= TICK_MS;
        arena.step();
        moved = true;
      }
      if (moved) draw();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [ready, arena, backing, paused, player, opponent]);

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
          ready ? 'opacity-100' : 'opacity-0',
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
