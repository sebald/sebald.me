import { BACKING } from '@sebald/blip-ui';
import type { StaticImageData } from 'next/image';

import type { SceneId } from '../lib/characters';
import { type Facing, POSE_CELL } from '../lib/sprites';
import { type Ambient, BREATH, LAYOUT, STAGE } from '../lib/stage';
import { PALETTE } from './palette';
import type { Sprite } from './sheets';

export const GHOST_ALPHA = 0.7;

export interface FrameModel {
  scene: SceneId;
  view: { x: number; y: number };
  /** The arena's room, in place of the scene's window */
  room?: StaticImageData;
}

const rect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  colour: string,
) => {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
};

export interface CellPlace {
  x: number;
  bottom: number;
  facing?: Facing;
  scale?: number;
}

const inCell = (
  ctx: CanvasRenderingContext2D,
  sprite: Sprite,
  cell: number,
  { x, bottom, facing = 'right', scale = 1 }: CellPlace,
  draw: (scale: number) => void,
) => {
  const { width, height } = sprite.meta.cell;
  const dx = sprite.meta.cells[cell]?.dx ?? 0;
  ctx.save();
  if (facing === 'left') {
    ctx.translate(x + width * scale, bottom - height * scale);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(x, bottom - height * scale);
  }
  ctx.translate(dx * scale, 0);
  draw(scale);
  ctx.restore();
};

export interface CellOptions {
  breath?: 0 | 1;
  mouthShut?: boolean;
}

export const drawCell = (
  ctx: CanvasRenderingContext2D,
  sprite: Sprite,
  cell: number,
  place: CellPlace,
  { breath = 0, mouthShut = false }: CellOptions = {},
) =>
  inCell(ctx, sprite, cell, place, scale => {
    const { width, height } = sprite.meta.cell;
    const w = width * scale;
    const h = height * scale;
    const sx = cell * width;
    const dy = breath * scale;
    if (breath === 0) {
      ctx.drawImage(sprite.canvas, sx, 0, width, height, 0, 0, w, h);
    } else {
      // The legs stay, the body above the hip comes down a pixel and
      // covers the seam row
      const box = sprite.meta.cells[cell]?.box;
      const hip = box
        ? Math.round(box.y + box.height * (1 - BREATH.hip))
        : Math.round(height * 0.6);
      const legs = height - hip;
      ctx.drawImage(
        sprite.canvas,
        sx,
        hip,
        width,
        legs,
        0,
        hip * scale,
        w,
        legs * scale,
      );
      ctx.drawImage(sprite.canvas, sx, 0, width, hip, 0, dy, w, hip * scale);
    }
    const { mouth, talkMouth } = sprite.meta.features ?? {};
    if (mouthShut && mouth && talkMouth) {
      ctx.drawImage(
        sprite.canvas,
        mouth.x,
        mouth.y,
        mouth.width,
        mouth.height,
        talkMouth.x * scale,
        talkMouth.y * scale + dy,
        mouth.width * scale,
        mouth.height * scale,
      );
    }
  });

/**
 * A room's light over what is drawn in a `width` by `height` canvas: one
 * flat wash of its colour, laid only on pixels already there
 * (`source-atop`), so the outline and every see-through pixel stay as
 * they are and each colour moves by the same amount. Nothing is picked by
 * its colour, so skin and clothes can't come apart, as the hue tints that
 * were tried did.
 */
export const washCell = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  { colour, amount }: Ambient,
) => {
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.globalAlpha = amount;
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
};

const TEAR = { drop: '#bfe6ff', tail: '#6fb6f0' } as const;

export const drawTear = (
  ctx: CanvasRenderingContext2D,
  sprite: Sprite,
  place: CellPlace,
  fallen: number,
  breath: 0 | 1 = 0,
) => {
  const eye = sprite.meta.features?.eye;
  if (!eye) return;
  inCell(ctx, sprite, POSE_CELL.lose, place, scale => {
    const x = eye.x * scale;
    const y = (eye.y + 1 + fallen + breath) * scale;
    ctx.fillStyle = TEAR.tail;
    ctx.fillRect(x, y, scale, scale);
    ctx.fillStyle = TEAR.drop;
    ctx.fillRect(x, y + scale, scale, scale);
  });
};

const drawPanel = (ctx: CanvasRenderingContext2D) => {
  rect(
    ctx,
    0,
    LAYOUT.band,
    STAGE.width,
    STAGE.height - LAYOUT.band,
    PALETTE.bg,
  );
};

export interface DrawOptions {
  backing?: number;
}

export const drawFrame = (
  ctx: CanvasRenderingContext2D,
  { backing = BACKING }: DrawOptions = {},
) => {
  ctx.setTransform(backing, 0, 0, backing, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, STAGE.width, STAGE.height);
  drawPanel(ctx);
};
