/** The scale a stage may grow to at 1920 by 1080, 1280 px of its width, and below */
export const FILL = 4;

/**
 * The most it ever grows to, at 2560 by 1440: the board's art stops at
 * `LARGEST_CELL`, and words that went on growing beside it would no longer
 * belong to it
 */
export const LARGEST_FILL = 16 / 3;

/**
 * The scale a stage may grow to in a window: in one larger than 1920 by
 * 1080 its stage and words take the share of the window they take there,
 * instead of getting smaller the larger the window is, up to `LARGEST_FILL`
 */
export const fillFor = (width: number, height: number): number =>
  Math.min(
    LARGEST_FILL,
    FILL * Math.max(1, Math.min(width / 1920, height / 1080)),
  );
