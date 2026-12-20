import type { StaticImageData } from 'next/image';

import type { SpriteName } from './manifest';
import { TILE_BOXES, type TileName } from './tiles';
import floors from './tiles/floors.webp';
import furniture from './tiles/furniture.webp';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * One picture: the box of `image` it takes up, in the image's own pixels,
 * at least `MIN_DENSITY` of them per stage pixel of its `sizeOf`. Drawn
 * smooth at that size
 */
export interface Sprite {
  image: StaticImageData;
  box: Rect;
}

/** A sheet's `count` equal cells, left to right from the image's corner, in the image's own pixels */
export interface SheetMeta {
  cell: { width: number; height: number };
  count: number;
}

/** Several poses of one figure in a row of equal cells */
export interface Sheet {
  image: StaticImageData;
  meta: SheetMeta;
}

export type ArtFor<N extends SpriteName> = N extends
  | `reveal/${string}`
  | 'ghost'
  ? Sheet
  : Sprite;

export type SheetName = Extract<SpriteName, `reveal/${string}` | 'ghost'>;

/** A reveal sheet's cells, left to right */
export const POSE_CELL = {
  idle: 0,
  talk: 1,
  taunt: 2,
  flinch: 3,
  win: 4,
  lose: 5,
} as const;

/** The ghost's sheet: two hover frames, then pointing */
export const GHOST_CELLS = { hover: [0, 1], point: 2 } as const;

/** The art there is, by name. A name missing here is drawn as a placeholder */
const tiles = (
  image: StaticImageData,
  boxes: Partial<Record<TileName, Rect>>,
): Partial<Record<TileName, Sprite>> =>
  Object.fromEntries(
    Object.entries(boxes).map(([name, box]) => [name, { image, box }]),
  );

export const ART: { readonly [N in SpriteName]?: ArtFor<N> } = {
  ...tiles(furniture, TILE_BOXES.furniture),
  ...tiles(floors, TILE_BOXES.floors),
};

export const artFor = <N extends SpriteName>(name: N): ArtFor<N> | undefined =>
  ART[name];
