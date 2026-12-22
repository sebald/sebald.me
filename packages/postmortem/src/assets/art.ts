import type { StaticImageData } from 'next/image';

import { ATLAS_BOXES, type AtlasName, type AtlasSprite } from './atlas';
import pixelFigures from './atlas/pixel-figures.webp';
import pixelFloors from './atlas/pixel-floors.webp';
import pixelFurniture from './atlas/pixel-furniture.webp';
import pixelLanding from './atlas/pixel-landing.webp';
import pixelMarkers from './atlas/pixel-markers.webp';
import pixelMarks from './atlas/pixel-marks.webp';
import pixelObjects from './atlas/pixel-objects.webp';
import pixelPortraits from './atlas/pixel-portraits.webp';
import pixelWalls from './atlas/pixel-walls.webp';
import type { SpriteName } from './manifest';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * One picture: the box of `image` it takes up, in the image's own pixels,
 * at least `MIN_DENSITY` of them per stage pixel of its `sizeOf`, drawn
 * pixelated where an art pixel covers whole device pixels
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
  'pixel-figures': pixelFigures,
  'pixel-portraits': pixelPortraits,
  'pixel-furniture': pixelFurniture,
  'pixel-floors': pixelFloors,
  'pixel-objects': pixelObjects,
  'pixel-landing': pixelLanding,
  'pixel-marks': pixelMarks,
  'pixel-markers': pixelMarkers,
  'pixel-walls': pixelWalls,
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
