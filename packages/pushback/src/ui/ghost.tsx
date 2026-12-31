'use client';

import { useClock, usePixels } from '@sebald/blip-ui';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { GHOST_THERE, GHOST_WAY_MS, ghostPart } from '../lib/buddy';
import { type Facing, ghostCell } from '../lib/sprites';
import { LAYOUT, bob } from '../lib/stage';
import { drawCell, resetCanvas } from './draw';
import { ghostSheet } from './ghost-parts';
import { PALETTE } from './palette';
import { useSprite } from './sheets';
import { px } from './stage';
import { clampDelta } from './ticks';

/**
 * How much of the ghost is there while it comes and goes. It keeps its own
 * time and holds nothing up: the duel goes on while it dissolves.
 */
export const useGhostPart = (
  wanted: boolean,
  { reduced, paused }: { reduced: boolean; paused: boolean },
): number => {
  const into = useRef(wanted ? GHOST_WAY_MS : 0);
  const [part, setPart] = useState(wanted ? GHOST_THERE : 0);
  useEffect(() => {
    if (reduced) {
      into.current = wanted ? GHOST_WAY_MS : 0;
      return;
    }
    if (paused) return;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const by = clampDelta(now - last, 100);
      last = now;
      into.current = wanted
        ? Math.min(GHOST_WAY_MS, into.current + by)
        : Math.max(0, into.current - by);
      setPart(ghostPart(into.current, !wanted));
      if (into.current !== (wanted ? GHOST_WAY_MS : 0))
        frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [wanted, reduced, paused]);
  return reduced ? (wanted ? GHOST_THERE : 0) : part;
};

interface GhostProps {
  step?: number;
  facing?: Facing;
  /** How much of it is there (`useGhostPart`) */
  part?: number;
  /** On its way out it keeps the pose it was last seen in */
  leaving?: boolean;
  still?: boolean;
}

export const Ghost = ({
  step = 0,
  facing = 'right',
  part = GHOST_THERE,
  leaving = false,
  still = false,
}: GhostProps) => {
  const { backing } = usePixels();
  const sprite = useSprite('ghost');
  const clock = useClock(!still);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const poseRef = useRef({ cell: 0, dy: 0 });

  useLayoutEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { width, height } = LAYOUT.cell;
    resetCanvas(ctx, backing, width, height);
    if (!leaving)
      poseRef.current = {
        cell: ghostCell(step, still ? 0 : clock),
        dy: still ? 0 : bob(clock, 1200),
      };
    const { cell, dy } = poseRef.current;
    const bottom = height - dy;
    if (sprite) {
      drawCell(ctx, ghostSheet(sprite, part), cell, { x: 0, bottom, facing });
    } else if (part === GHOST_THERE) {
      const cx = width / 2;
      ctx.fillStyle = PALETTE.ghost;
      ctx.fillRect(cx - 13, bottom - 40, 26, 34);
      ctx.fillStyle = PALETTE.ghostLight;
      ctx.fillRect(cx - 12, bottom - 56, 24, 18);
    }
  }, [backing, sprite, clock, step, facing, part, leaving, still]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      width={LAYOUT.cell.width * backing}
      height={LAYOUT.cell.height * backing}
      className="block"
      style={{
        width: px(LAYOUT.cell.width),
        height: px(LAYOUT.cell.height),
      }}
    />
  );
};
