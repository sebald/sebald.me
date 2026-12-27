import type { Rect } from '../assets/art';
import {
  BASELINE,
  MIN_DENSITY,
  SEAT_LIFT,
  type Size,
  type SpriteName,
} from '../assets/manifest';
import { FURNITURE, type FurnitureType, type SeatType } from '../lib/board';

// Who is much smaller than the box, by the width of the drawing in it
const DRAWN_WIDTH: Partial<Record<SpriteName, number>> = {
  'token/leni/standing': 11,
};

export const isSeat = (type: FurnitureType): type is SeatType =>
  FURNITURE[type].seat;

export interface Stand extends Size {
  /** From the cell's bottom edge */
  bottom: number;
  /** Its shadow on the floor; none on a seat, whose own shadow is there */
  shadow: Size | null;
}

/**
 * How large a figure or a piece of furniture is drawn and how high it
 * stands in its cell, in stage pixels
 */
export const standOf = (
  name: SpriteName,
  box: Pick<Rect, 'width' | 'height'>,
  seat: SeatType | null = null,
): Stand => {
  const width = box.width / MIN_DENSITY;
  const height = box.height / MIN_DENSITY;
  const lift = seat === null ? 0 : SEAT_LIFT[seat];
  const drawn = DRAWN_WIDTH[name] ?? width;
  return {
    width,
    height,
    bottom: BASELINE + lift,
    shadow:
      seat === null
        ? { width: drawn, height: Math.min(5, Math.max(3, drawn / 5)) }
        : null,
  };
};
