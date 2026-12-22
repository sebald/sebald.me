import type { Rect } from '../assets/art';
import {
  BASELINE,
  MIN_DENSITY,
  SEAT_LIFT,
  type Size,
  sizeOf,
  type SpriteName,
} from '../assets/manifest';
import { FURNITURE, type FurnitureType, type SeatType } from '../lib/board';

// The figures and furniture of before the board's new sizes are drawn to
// the cell's very edge, with a seat 4 up. Goes with the last old sheet
const PREVIOUS_SEAT_LIFT = 4;

// Who is much smaller than the box, by the width of the drawing in it
const DRAWN_WIDTH: Partial<Record<SpriteName, number>> = {
  'token/leni/standing': 11,
};

export const isSeat = (type: FurnitureType): type is SeatType =>
  FURNITURE[type].seat;

export interface Stand extends Size {
  /** From the cell's bottom edge */
  bottom: number;
  /** Its shadow on the floor; none on a seat, whose own shadow is there, nor for art of the old sizes */
  shadow: Size | null;
}

/**
 * How large a figure or a piece of furniture is drawn and how high it
 * stands in its cell, in stage pixels: at its box's own size, so a sheet
 * of the old sizes and one of the new can be on the board together
 */
export const standOf = (
  name: SpriteName,
  box: Pick<Rect, 'width' | 'height'>,
  seat: SeatType | null = null,
): Stand => {
  const width = box.width / MIN_DENSITY;
  const height = box.height / MIN_DENSITY;
  const size = sizeOf(name);
  const isNew = width === size.width && height === size.height;
  const lift = seat === null ? 0 : isNew ? SEAT_LIFT[seat] : PREVIOUS_SEAT_LIFT;
  const drawn = DRAWN_WIDTH[name] ?? width;
  return {
    width,
    height,
    bottom: (isNew ? BASELINE : 0) + lift,
    shadow:
      isNew && seat === null
        ? { width: drawn, height: Math.min(5, Math.max(3, drawn / 5)) }
        : null,
  };
};
