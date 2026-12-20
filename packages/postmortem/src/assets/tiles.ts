import type { Rect } from './art';
import type { SpriteName } from './manifest';
import boxes from './tiles/boxes.json';

export type TileName = Extract<
  SpriteName,
  `furniture/${string}` | `floor/${string}` | `wall/${string}`
>;

/** Where each tile sits in its atlas, as `scripts/cut.mjs` wrote it */
export const TILE_BOXES: Record<
  'furniture' | 'floors',
  Partial<Record<TileName, Rect>>
> = boxes;
