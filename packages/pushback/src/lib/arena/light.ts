import type { SceneId } from '../characters';
import { TICKS } from './cast';

/**
 * The room's three darker tones, each colour of it swapped for another. A
 * move takes them for its light, and the end of a duel for its words
 */
export const DIM = [
  [1, 1, 1],
  [0.8, 0.78, 0.86],
  [0.6, 0.57, 0.7],
  [0.42, 0.39, 0.54],
] as const;

export type Dark = 0 | 1 | 2 | 3;

/** How long the room stays at a tone on the way to the next */
export const DUSK_TICKS = TICKS / 15;

/**
 * How dark the room gets under the call of a duel's end, so its words stand
 * out from any room: 3 to 1 and more. The office is a night already
 */
export const nightOf = (scene: SceneId): Dark => (scene === 'office' ? 2 : 3);

/** The same tone for what CSS lays over the room's pixels, multiplied */
export const toneOf = (dark: Dark): string =>
  `rgb(${DIM[dark].map(part => Math.round(part * 255)).join(' ')})`;
