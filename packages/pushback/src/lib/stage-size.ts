/**
 * The stage is one pixel grid. 320 by 214 is what a phone held upright and
 * the screens that need no more are laid out for; a wide stage has the
 * window's shape (`shapeFor`). The chrome is on the same grid, so it is
 * pixel art like the room. Only the letters are smooth.
 */
export const STAGE = { width: 320, height: 214 } as const;

export const LAYOUT = {
  band: 134,
  feet: 128,
  cell: { width: 72, height: 112 },
  panel: { x: 3, y: 136, width: 314, height: 76 },
  panelPad: 6,
  /**
   * The shared scale across the top, from one face to the other: as many
   * whole pixels a step as fit between them, 5 px high
   */
  beam: { y: 4, height: 5 },
  /**
   * The duellists' faces in the corners when the arena is missing (its own
   * are `arenaHeads`), the beam's top on their frame's (the spark's two
   * pixels above it stay clear of the stage's edge): the 24 px head square
   * at two thirds, 16 px, this far in from the stage's edge, the beam this
   * far from the faces.
   *
   * Two thirds is even only where a stage pixel is a multiple of three
   * device pixels: 3x on a 1x screen (two a face pixel) or on a 2x one
   * (four). At 2.5 on a 2x screen (a window 800 to 959 wide) a face pixel
   * is 3⅓ device pixels, so its columns run 3 and 4 wide. Kept: it only
   * shows enlarged, and a 16 px crop of every head drawn at 1x would cost
   * each face its hair or chin. Like the logo at 1.25x, a
   * deliberate exception to whole-pixel art.
   */
  heads: { x: 6, y: 5, scale: 2 / 3, size: 16, gap: 4 },
  /** The arena's faces: 30 of its art pixels, so they are whole ones too */
  arenaHeads: 20,
  pips: { width: 8, height: 5, gap: 2 },
  names: { y: 12, height: 9 },
  hud: 30,
  call: { y: 6, line: 1 },
} as const;
