/** The scale a stage may grow to at 1920 by 1080, 1280 px of its width, and below */
export const FILL = 4;

/**
 * The scale a stage may grow to in a window: in one larger than 1920 by
 * 1080 its stage and words take the share of the window they take there,
 * instead of getting smaller the larger the window is
 */
export const fillFor = (width: number, height: number): number =>
  FILL * Math.max(1, Math.min(width / 1920, height / 1080));
