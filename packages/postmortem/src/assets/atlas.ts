import type { Rect } from './art';
import boxes from './atlas/boxes.json';
import type { SpriteName } from './manifest';

export type AtlasName = keyof typeof boxes;

/** The names an atlas has, as packed */
export type SpriteIn<A extends AtlasName> = keyof (typeof boxes)[A];

export type AtlasSprite = Extract<
  SpriteName,
  | `furniture/${string}`
  | `floor/${string}`
  | `wall/${string}`
  | `token/${string}`
  | `landing/${string}`
  | `portrait/${string}`
  | `target/${string}`
  | `object/${string}`
  | `marker/${string}`
  | `mark/${string}`
  | `ghost/${string}`
>;

/** Where each sprite sits in its atlas, as `scripts/pixel.mjs` wrote it */
export const ATLAS_BOXES: Record<
  AtlasName,
  Partial<Record<AtlasSprite, Rect>>
> = boxes;
