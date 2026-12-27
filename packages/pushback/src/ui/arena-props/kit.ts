import type { Fighter } from '../../lib/arena/arena';
import type { ArenaId, Drawing } from '../../lib/arena/cast';
import type { Effect } from '../../lib/arena/effects';
import type { SceneId } from '../../lib/characters';

export const INK = '#211a36';
export const LIGHT = '#fff3c4';
export const GLOW = '#ffb63d';

/** A sticky note's paper and its shaded corner: gold, orange, pink, blue */
export const NOTES = [
  ['#ffd84f', '#ecaa34'],
  ['#ff7b3d', '#c9512a'],
  ['#e8468f', '#a82c6c'],
  ['#35b8d0', '#22809c'],
] as const;

export type Colours = Record<string, string>;

const context = (canvas: HTMLCanvasElement) => {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('No 2d context');
  ctx.imageSmoothingEnabled = false;
  return ctx;
};

export const canvasOf = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: context(canvas) };
};

export const lazy = <T>(make: () => T) => {
  let made: T | undefined;
  return () => (made ??= make());
};

/** One effect of each kind, painted from its age */
export type Effects = {
  [K in Effect['kind']]?: (e: Extract<Effect, { kind: K }>) => void;
};

/** What every painter draws with: whole pixels on the arena's canvas */
export interface Kit {
  ctx: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, colour: string) => void;
  /** A small picture written as text, with an ink line round it */
  art: (rows: readonly string[], x: number, y: number, c: Colours) => void;
  /** A sticky note in one of its four folds: in one of `NOTES`, or a paper and shade of its own */
  note: (
    fold: number,
    x: number,
    y: number,
    colour?: number | readonly [string, string],
  ) => void;
  line: (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    dot: (x: number, y: number, i: number) => void,
  ) => void;
  scene: SceneId;
  /** Anybody's sheet, for what is made of the other one */
  sheetOf: (id: ArenaId) => HTMLImageElement;
  disc: (x: number, y: number, r: number, colour: string) => void;
}

/** A drawing of the person's own sheet, standing on `y` */
export const sprite = (
  ctx: CanvasRenderingContext2D,
  sheet: CanvasImageSource,
  from: Omit<Drawing, 'foot'>,
  x: number,
  y: number,
  d: number,
) => {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(d, 1);
  ctx.drawImage(
    sheet,
    from.x,
    from.y,
    from.width,
    from.height,
    -from.anchor,
    -from.height,
    from.width,
    from.height,
  );
  ctx.restore();
};

/** What only one person brings along, loaded with them */
export interface Props {
  /** Drawn under the fighters, and over them */
  under?: Effects;
  over?: Effects;
  /** The empty chair, behind whoever fell out of it */
  chair?: (x: number, f: Fighter, sheet: CanvasImageSource) => void;
  /** Another sheet with the same drawings */
  dye?: (f: Fighter) => CanvasImageSource;
  /** Another picture in place of the drawing: a square, centred on its place */
  instead?: (f: Fighter) => HTMLCanvasElement | null;
}

export type MakeProps = (kit: Kit, sheet: HTMLImageElement) => Props;
