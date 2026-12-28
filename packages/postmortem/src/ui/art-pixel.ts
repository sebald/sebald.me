interface Fit {
  /** The room for the art, in stage pixels */
  space: number;
  /** The art's size, in stage pixels at the board's own scale */
  art: number;
  /** CSS pixels per stage pixel */
  scale: number;
  /** Device pixels per CSS pixel */
  dpr: number;
  /** Art pixels per stage pixel of `art` (`MIN_DENSITY`) */
  density: number;
  /**
   * How much of the art the frame around may cut off rather than snap
   * it down a whole step, as a fraction of its width
   * @default 0
   */
  crop?: number;
}

/**
 * CSS pixels per stage pixel of the art: as large as fits `art` into
 * `space`, snapped down so that each of its `density` art pixels covers
 * a whole number of device pixels, at least one, and every art pixel is
 * the same size on screen. The tall stage's scale is a fraction on most
 * phones (it sets its text by the reader): without the snap, art pixels
 * would come out 2 and 3 device pixels wide by turns. The art may come
 * out smaller than its room for it. A 1x screen keeps the fraction: its
 * steps are a whole device pixel, so a board snapped there drew at two
 * thirds of its size (#444), and the user chose the size over even
 * pixels
 */
export const artPixel = ({
  space,
  art,
  scale,
  dpr,
  density,
  crop = 0,
}: Fit): number => {
  if (dpr <= 1) return (space * scale) / art;
  const devices = (space * scale * dpr) / (art * density);
  const whole = Math.floor(devices / (1 - crop) + 1e-6);
  return (Math.max(1, whole) * density) / dpr;
};

/**
 * The widest a cell gets, in CSS pixels, on every screen: 4 for each pixel
 * of the art. The user chose it (Decision desk, 36): larger, the art
 * looks coarse
 */
export const LARGEST_CELL = 192;

/**
 * The `--art` of a board whose cells are `LARGEST_CELL` wide, or the whole
 * device pixels an art pixel under it where the screen's zoom has none there
 */
export const largestArt = ({
  cell,
  dpr,
  density,
}: Pick<Fit, 'dpr' | 'density'> & {
  /** A cell in stage pixels of art */
  cell: number;
}): number =>
  artPixel({ space: LARGEST_CELL, art: cell, scale: 1, dpr, density });

/**
 * Whether a sprite scaled to `k` stage pixels per image pixel draws each
 * image pixel over whole device pixels on `artPixel`'s grid: pixel art
 * at `density`, or a whole multiple. Painted art, with more image pixels,
 * is drawn smooth
 */
export const onArtGrid = (k: number, density: number) =>
  Number.isInteger(Math.round(k * density * 1e6) / 1e6);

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

interface LogoFit {
  /** The logo's width in its own art pixels */
  art: number;
  /** The width it should come close to, in stage pixels */
  target: number;
  /** The width it must not pass, in stage pixels */
  room: number;
  /** CSS pixels per stage pixel */
  scale: number;
  /** Device pixels per CSS pixel */
  dpr: number;
}

/**
 * CSS pixels per art pixel of the title's logo: the whole number of
 * device pixels that brings it closest to `target` within `room`. Unlike
 * a board (`artPixel`) it has space around it, so it can grow a step
 * instead of shrinking one, and keeps even pixels on a 1x screen too
 */
export const logoPixel = ({
  art,
  target,
  room,
  scale,
  dpr,
}: LogoFit): number => {
  const devices = (width: number) => (width * scale * dpr) / art;
  const whole = Math.min(
    Math.round(devices(target)),
    Math.floor(devices(room) + 1e-6),
  );
  return Math.max(1, whole) / dpr;
};

/** A letter pixel of the wide scene's skip hint in stage pixels: at a whole one it was too loud for the user */
const SKIP_LETTER = 2 / 3;

/** And its least in CSS pixels, which keeps the letters 14 high in a small window */
const LEAST_SKIP_LETTER = 2;

/**
 * CSS pixels per unit of the skip hint's bitmap letters, a whole number of
 * device pixels, so no letter pixel is wider than its neighbour
 */
export const skipHintPixel = ({
  tall,
  scale,
  dpr,
}: Pick<Fit, 'scale' | 'dpr'> & { tall: boolean }): number =>
  (tall
    ? Math.max(1, Math.round(scale * dpr))
    : Math.max(
        Math.ceil(LEAST_SKIP_LETTER * dpr - 1e-6),
        Math.round(scale * SKIP_LETTER * dpr),
      )) / dpr;

/** From an iPhone 12 or a Pixel 7 on; a smaller phone needs the room for its statements */
const WIDE_PHONE = { width: 390, height: 640 };

/** A cell on such a phone, in CSS pixels, where whole device pixels would leave it at 48 */
const WIDE_PHONE_CELL = 54;

/**
 * The board's `--art` on the tall stage, from `whole`, what `artPixel`
 * gives. The user chose the larger cells over even art pixels: at three
 * device pixels a CSS pixel some are one wider than their neighbours,
 * which is hard to see
 */
export const boardPixel = ({
  whole,
  cell,
  width,
  height,
}: {
  whole: number;
  /** A cell in stage pixels of art */
  cell: number;
  /** The stage in CSS pixels */
  width: number;
  height: number;
}): number =>
  // The stage's own rounding may take a part of a pixel
  width > WIDE_PHONE.width - 1 && height >= WIDE_PHONE.height
    ? Math.max(whole, WIDE_PHONE_CELL / cell)
    : whole;

/** The wide board's margins and the gap to the column beside it, in stage pixels (`edge` and `section`) */
const WIDE_MARGIN = 8;
export const WIDE_GAP = 8;

/** The column's least width: a statement of usual length in two lines, and no two faces of the cast touch */
const COLUMN = 160;
const FACE_SLOT = 22;

/** The question's size, in the stage's own, and its line height */
const TOP_LINE = 1.15 * 1.4;
const TOP_GAP = 5;

/**
 * The row across the top of the wide board, title and question on one line,
 * and the gap under it, in stage pixels. Known before anything is drawn, so
 * the board never has to be moved; more where the text has its least size
 */
export const topRow = ({ font, scale }: { font: number; scale: number }) =>
  (TOP_LINE * font) / scale + TOP_GAP;

/** The stage pixels the wide board may take beside its column and under the top row, in a window `columns` by `rows` */
export const wideRoom = (
  {
    columns,
    rows,
    top,
  }: {
    columns: number;
    rows: number;
    /** `topRow` */
    top: number;
  },
  /** The cast and the X */
  faces: number,
) => ({
  width:
    columns - WIDE_MARGIN * 2 - WIDE_GAP - Math.max(COLUMN, faces * FACE_SLOT),
  height: rows - top - WIDE_MARGIN * 2,
});
