import type { Position } from './board';

/**
 * Apart from the rules, which bring zod: the art of the first paint
 * (`ui/walls.ts`) needs no more of them than this
 */
export const samePosition = (a: Position, b: Position) =>
  a[0] === b[0] && a[1] === b[1];
