import type { StaticImageData } from 'next/image';

import { ATLAS_BOXES, type AtlasName, type AtlasSprite } from './atlas';
import figures1 from './atlas/figures-1.webp';
import figures2 from './atlas/figures-2.webp';
import figures3 from './atlas/figures-3.webp';
import figures4 from './atlas/figures-4.webp';
import floors from './atlas/floors.webp';
import furnitureUpright from './atlas/furniture-upright.webp';
import furniture from './atlas/furniture.webp';
import pixelFigures from './atlas/pixel-figures.webp';
import pixelPortraits from './atlas/pixel-portraits.webp';
import portraits1 from './atlas/portraits-1.webp';
import portraits2 from './atlas/portraits-2.webp';
import type { SpriteName } from './manifest';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * One picture: the box of `image` it takes up, in the image's own pixels,
 * at least `MIN_DENSITY` of them per stage pixel of its `sizeOf`. Pixel art
 * (two image pixels per stage pixel) is drawn pixelated where an art pixel
 * covers whole device pixels;
 * the painted art still to be redrawn has more and is drawn smooth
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
const IMAGES: Record<AtlasName, StaticImageData> = {
  furniture,
  'furniture-upright': furnitureUpright,
  floors,
  'figures-1': figures1,
  'figures-2': figures2,
  'figures-3': figures3,
  'figures-4': figures4,
  'portraits-1': portraits1,
  'portraits-2': portraits2,
  'pixel-figures': pixelFigures,
  'pixel-portraits': pixelPortraits,
};

const sprites = (atlas: AtlasName): Partial<Record<AtlasSprite, Sprite>> =>
  Object.fromEntries(
    Object.entries(ATLAS_BOXES[atlas]).map(([name, box]) => [
      name,
      { image: IMAGES[atlas], box },
    ]),
  );

export const ART: { readonly [N in SpriteName]?: ArtFor<N> } = Object.assign(
  {},
  ...(Object.keys(IMAGES) as AtlasName[]).map(sprites),
);

export const artFor = <N extends SpriteName>(name: N): ArtFor<N> | undefined =>
  ART[name];
