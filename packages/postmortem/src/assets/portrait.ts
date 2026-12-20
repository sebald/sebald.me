import type { Rect, SheetMeta } from './art';
import { PORTRAIT } from './manifest';

/** The ghost's sheet has no features: its idle head's top row is 57, centred on x 38 */
const GHOST_HEAD: Rect = { x: 26, y: 56, width: 24, height: 24 };

/** A portrait's box on a sheet's idle cell: its head, widened to the portrait's size */
export const portraitBox = (meta: SheetMeta): Rect => {
  const head = meta.features?.head ?? GHOST_HEAD;
  return {
    x: Math.round(head.x + (head.width - PORTRAIT.width) / 2),
    y: Math.round(head.y + (head.height - PORTRAIT.height) / 2),
    ...PORTRAIT,
  };
};
