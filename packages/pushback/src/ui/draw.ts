import { BACKING } from '@sebald/blip-ui';
import type { StaticImageData } from 'next/image';

import type { Drawing } from '../lib/arena/cast';
import type { SceneId } from '../lib/characters';
import { type Facing, POSE_CELL } from '../lib/sprites';
import { type Ambient, BREATH, LAYOUT, STAGE } from '../lib/stage';
import { PALETTE } from './palette';
import type { Sprite } from './sheets';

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
}

const inCell = (
  ctx: CanvasRenderingContext2D,
  sprite: Sprite,
  cell: number,
  { x, bottom, facing = 'right' }: CellPlace,
  draw: () => void,
) => {
  const { width, height } = sprite.meta.cell;
  const dx = sprite.meta.cells[cell]?.dx ?? 0;
  ctx.save();
  if (facing === 'left') {
    ctx.translate(x + width, bottom - height);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(x, bottom - height);
  }
  ctx.translate(dx, 0);
  draw();
  ctx.restore();
};

interface CellOptions {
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
  inCell(ctx, sprite, cell, place, () => {
    const { width, height } = sprite.meta.cell;
    const sx = cell * width;
    if (breath === 0) {
      ctx.drawImage(sprite.canvas, sx, 0, width, height, 0, 0, width, height);
    } else {
      // The legs stay, the body above the hip comes down a pixel and
      // covers the seam row
      const box = sprite.meta.cells[cell]?.box;
      const hip = box
        ? Math.round(box.y + box.height * (1 - BREATH.hip))
        : Math.round(height * 0.6);
      const legs = height - hip;
      ctx.drawImage(sprite.canvas, sx, hip, width, legs, 0, hip, width, legs);
      ctx.drawImage(sprite.canvas, sx, 0, width, hip, 0, breath, width, hip);
    }
    const { mouth, talkMouth } = sprite.meta.features ?? {};
    if (mouthShut && mouth && talkMouth) {
      ctx.drawImage(
        sprite.canvas,
        mouth.x,
        mouth.y,
        mouth.width,
        mouth.height,
        talkMouth.x,
        talkMouth.y + breath,
        mouth.width,
        mouth.height,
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

/** An empty canvas in units of its own pixels, `backing` device pixels each */
export const resetCanvas = (
  ctx: CanvasRenderingContext2D,
  backing: number,
  width: number,
  height: number,
) => {
  ctx.setTransform(backing, 0, 0, backing, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, width, height);
};

/**
 * One of the arena's drawings in a breath: `sink` 1 takes a row out at the
 * hip, 2 a second at the chest. The body comes down by whole rows and the
 * feet stay. `part` draws `rows` of it from `top` on, moved down by `lower`
 */
export const drawBreath = (
  { height, hip, chest }: Pick<Drawing, 'height' | 'hip' | 'chest'>,
  sink: number,
  part: (top: number, rows: number, lower: number) => void,
) => {
  if (sink === 0) {
    part(0, height, 0);
    return;
  }
  part(hip, height - hip, 0);
  if (sink === 1) part(0, hip - 1, 1);
  else {
    part(chest, hip - 1 - chest, 1);
    part(0, chest - 1, 2);
  }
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
  inCell(ctx, sprite, POSE_CELL.lose, place, () => {
    const y = eye.y + 1 + fallen + breath;
    ctx.fillStyle = TEAR.tail;
    ctx.fillRect(eye.x, y, 1, 1);
    ctx.fillStyle = TEAR.drop;
    ctx.fillRect(eye.x, y + 1, 1, 1);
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
