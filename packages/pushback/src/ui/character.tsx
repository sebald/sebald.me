'use client';

import { useClock, usePixels } from '@sebald/blip-ui';
import { useLayoutEffect, useRef, useState } from 'react';

import {
  type Facing,
  POSE_CELL,
  type Pose,
  type SheetId,
  mouthOpen,
  cries,
  tearDrop,
} from '../lib/sprites';
import { type Ambient, LAYOUT, breathFrame, poseOffset } from '../lib/stage';
import { drawCell, drawTear, resetCanvas, washCell } from './draw';
import { useSprite } from './sheets';
import { px } from './stage';

interface CharacterProps {
  sheet: SheetId;
  pose: Pose;
  facing?: Facing;
  typing: boolean;
  micDrop: boolean;
  x: number;
  feet: number;
  still: boolean;
  light?: Ambient;
}

export const Character = ({
  sheet,
  pose,
  facing = 'right',
  typing,
  micDrop,
  x,
  feet,
  still,
  light,
}: CharacterProps) => {
  const { backing } = usePixels();
  const sprite = useSprite(sheet);
  const clock = useClock(!still);
  const [since, setSince] = useState({ pose, at: clock });
  // A pause stops the clock, which starts again from zero: the pose's time
  // starts over with it rather than going negative
  if (since.pose !== pose || clock < since.at) setSince({ pose, at: clock });
  const elapsed = since.pose === pose ? Math.max(0, clock - since.at) : 0;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { width, height } = LAYOUT.cell;
    resetCanvas(ctx, backing, width, height);
    const offset = still
      ? { dx: 0, lighter: false, hidden: false }
      : poseOffset(pose, elapsed, facing === 'left' ? -1 : 1, micDrop);
    if (offset.hidden || !sprite) return;
    const cell = POSE_CELL[pose];
    const breath = still ? 0 : breathFrame(pose, clock);
    const place = { x: offset.dx, bottom: height, facing };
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
      className="absolute"
      style={{
        width: px(LAYOUT.cell.width),
        height: px(LAYOUT.cell.height),
        left: px(x),
        top: px(feet - LAYOUT.cell.height),
      }}
    />
  );
};
