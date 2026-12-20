interface Fit {
  /** The room for the art, in stage pixels */
  space: number;
  /** The art's own size, in its pixels */
  art: number;
  /** CSS pixels per stage pixel */
  scale: number;
  /** Device pixels per CSS pixel */
  dpr: number;
}

/**
 * CSS pixels per art pixel: as large as fits `art` into `space`, snapped
 * down to a whole number of device pixels, so every art pixel is the same
 * size on screen. The tall stage's scale is a fraction on most phones (it
 * sets its text by the reader), so a stage pixel alone would draw art
 * pixels 2 and 3 device pixels wide by turns. A 1x screen keeps the
 * fraction, as Blip UI's `crispScale` does: snapping there only shrinks
 */
export const artPixel = ({ space, art, scale, dpr }: Fit): number => {
  const fit = (space * scale) / art;
  if (dpr <= 1) return fit;
  return Math.max(1, Math.floor(fit * dpr + 1e-6)) / dpr;
};

/**
 * How far to move a box that starts at `position` (CSS pixels) onto the
 * nearest whole device pixel. Chrome snaps a box with a fractional start
 * itself, but by rounding its edges, which leaves one art pixel a device
 * pixel wider or clips the last; on the grid every art pixel is the same
 */
export const snapOffset = (position: number, dpr: number): number => {
  const offset = Math.round(position * dpr) / dpr - position;
  return Math.abs(offset * dpr) < 1e-3 ? 0 : offset;
};
