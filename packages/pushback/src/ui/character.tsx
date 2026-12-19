'use client';

import { useClock, usePixels } from '@sebald/blip-ui';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';

import {
  type Facing,
  type Pose,
  type SheetId,
  cellFor,
  mouthOpen,
  cries,
  tearDrop,
} from '../lib/sprites';
import { type Ambient, LAYOUT, breathFrame, poseOffset } from '../lib/stage';
import { drawCell, drawTear, washCell } from './draw';
import { useSprites } from './sheets';
import { cn } from './styles.utils';

export interface CharacterProps {
  sheet: SheetId;
  pose?: Pose;
  facing?: Facing;
  typing?: boolean;
  micDrop?: boolean;
  x?: number;
  feet?: number;
  still?: boolean;
  light?: Ambient;
  className?: string;
}

export const Character = ({
  sheet,
  pose = 'idle',
  facing = 'right',
  typing = false,
  micDrop = false,
  x,
  feet = LAYOUT.feet,
  still = false,
  light,
  className,
}: CharacterProps) => {
  const { backing } = usePixels();
  const sprite = useSprites(useMemo(() => [sheet], [sheet]))[sheet];
  const clock = useClock(!still);
  const [since, setSince] = useState({ pose, at: clock });
  if (since.pose !== pose) setSince({ pose, at: clock });
  const elapsed = since.pose === pose ? clock - since.at : 0;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { width, height } = LAYOUT.cell;
    ctx.setTransform(backing, 0, 0, backing, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, width, height);
    const offset = still
      ? { dx: 0, dy: 0, lighter: false, hidden: false }
      : poseOffset(pose, elapsed, facing === 'left' ? -1 : 1, micDrop);
    if (offset.hidden || !sprite) return;
    const bottom = height + offset.dy;
    const cell = cellFor(pose);
    const breath = still ? 0 : breathFrame(pose, clock);
    const place = { x: offset.dx, bottom, facing };
    const draw = () =>
      drawCell(ctx, sprite, cell, place, {
        breath,
        mouthShut: pose === 'talk' && (still || !mouthOpen(elapsed, typing)),
      });
    draw();
    const fallen =
      pose === 'lose' && !still && cries(sheet) ? tearDrop(elapsed) : null;
    if (fallen !== null) drawTear(ctx, sprite, place, fallen, breath);
    if (offset.lighter) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.3;
      draw();
      ctx.restore();
    }
    // Last, so the tear and the flash are in the room's light too
    if (light) washCell(ctx, width, height, light);
  }, [
    backing,
    sheet,
    sprite,
    pose,
    elapsed,
    clock,
    facing,
    typing,
    micDrop,
    still,
    light,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      width={LAYOUT.cell.width * backing}
      height={LAYOUT.cell.height * backing}
      className={cn(x === undefined ? 'block' : 'absolute', className)}
      style={{
        width: `calc(var(--px) * ${LAYOUT.cell.width})`,
        height: `calc(var(--px) * ${LAYOUT.cell.height})`,
        ...(x === undefined
          ? {}
          : {
              left: `calc(var(--px) * ${x})`,
              top: `calc(var(--px) * ${feet - LAYOUT.cell.height})`,
            }),
      }}
    />
  );
};
