'use client';

import { useClock, usePixels } from '@sebald/blip-ui';
import { useLayoutEffect, useRef } from 'react';

import { FRAME_MS } from '../lib/sprites';
import { drawCell } from './draw';
import { BURST_KEY, SHEETS, useSprites } from './sheets';
import { cn } from './styles.utils';

const BURST_KEYS = [BURST_KEY] as const;

export const BURST_CELLS = { small: 0, big: 1, popped: 2 } as const;

export interface BurstProps {
  x?: number;
  y?: number;
  cell?: number;
  pulse?: boolean;
  className?: string;
}

export const Burst = ({
  x,
  y,
  cell = BURST_CELLS.small,
  pulse = false,
  className,
}: BurstProps) => {
  // (the list is a constant, so the sprites hook sees the same keys)
  const { backing } = usePixels();
  const sprite = useSprites(BURST_KEYS)[BURST_KEY];
  const clock = useClock(pulse);
  const shown = pulse
    ? Math.floor(clock / FRAME_MS) % 2 === 0
      ? BURST_CELLS.small
      : BURST_CELLS.big
    : cell;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { width, height } = SHEETS.micdrop.meta.cell;

  useLayoutEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(backing, 0, 0, backing, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, width, height);
    if (sprite) drawCell(ctx, sprite, shown, { x: 0, bottom: height });
  }, [backing, sprite, shown, width, height]);

  const placed = x !== undefined && y !== undefined;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      width={width * backing}
      height={height * backing}
      className={cn(placed ? 'absolute' : 'block', className)}
      style={{
        width: `calc(var(--px) * ${width})`,
        height: `calc(var(--px) * ${height})`,
        ...(placed
          ? { left: `calc(var(--px) * ${x})`, top: `calc(var(--px) * ${y})` }
          : {}),
      }}
    />
  );
};
