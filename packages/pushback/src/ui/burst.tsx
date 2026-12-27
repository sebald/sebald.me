'use client';

import { useClock, usePixels } from '@sebald/blip-ui';
import { useLayoutEffect, useRef } from 'react';

import { FRAME_MS } from '../lib/sprites';
import { drawCell, resetCanvas } from './draw';
import { SHEETS, useSprite } from './sheets';
import { px } from './stage';

export const BURST_CELLS = { small: 0, big: 1, popped: 2 } as const;

interface BurstProps {
  x: number;
  y: number;
  cell: number;
  pulse: boolean;
}

export const Burst = ({ x, y, cell, pulse }: BurstProps) => {
  const { backing } = usePixels();
  const sprite = useSprite('micdrop');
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
    resetCanvas(ctx, backing, width, height);
    if (sprite) drawCell(ctx, sprite, shown, { x: 0, bottom: height });
  }, [backing, sprite, shown, width, height]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      width={width * backing}
      height={height * backing}
      className="absolute"
      style={{
        width: px(width),
        height: px(height),
        left: px(x),
        top: px(y),
      }}
    />
  );
};
