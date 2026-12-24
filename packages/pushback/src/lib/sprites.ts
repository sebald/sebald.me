import type { Look } from './characters';
import type { Role } from './lines';

export type Facing = 'right' | 'left';

export const FRAME_MS = 125;

export type Pose = 'idle' | 'talk' | 'taunt' | 'flinch' | 'win' | 'lose';

export const SHEET_IDS = [
  'pm-jo',
  'pm-piet',
  'pm-nadia',
  'dev-sam',
  'dev-lena',
  'dev-bo',
  'designer-ines',
  'designer-theo',
  'designer-kim',
  'boss',
] as const;

export type SheetId = (typeof SHEET_IDS)[number];

export const PLAYER_SHEETS: Record<Role, Record<Look, SheetId>> = {
  pm: { a: 'pm-jo', b: 'pm-piet' },
  dev: { a: 'dev-sam', b: 'dev-lena' },
  designer: { a: 'designer-ines', b: 'designer-theo' },
};

export const PLAYER_IDS: readonly SheetId[] = Object.values(
  PLAYER_SHEETS,
).flatMap(looks => Object.values(looks));

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SheetMeta {
  cell: { width: number; height: number };
  count: number;
  cells: {
    box: Rect;
    clipped: boolean;
    /**
     * How far the figure is drawn along its own facing, in whole pixels,
     * so its feet stand where the idle cell's do (the cutter centres each
     * figure on its box, which a raised arm widens). 0 on idle; none on
     * sheets that are not stood on their feet.
     */
    dx?: number;
  }[];
  features?: {
    head: Rect;
    mouth: Rect | null;
    talkMouth: { x: number; y: number } | null;
    eye: { x: number; y: number };
  };
}

export const POSE_CELL: Record<Pose, number> = {
  idle: 0,
  talk: 1,
  taunt: 2,
  flinch: 3,
  win: 4,
  lose: 5,
};

export const GHOST_CELLS = { hover: [0, 1], point: 2 } as const;

export const cellFor = (pose: Pose): number => POSE_CELL[pose];

/**
 * The mouth while a line types, one entry per frame: open (1) and closed
 * (0) in an uneven rhythm, about three openings a second, so the hand
 * stays up and only the mouth moves. Swapping the whole talk cell for
 * the idle one every frame waved the hand eight times a second.
 */
export const TALK = [1, 1, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0] as const;

export const mouthOpen = (elapsed: number, typing: boolean): boolean =>
  typing && TALK[Math.floor(elapsed / FRAME_MS) % TALK.length] === 1;

export const TEARS = { period: 10, fall: 5, step: 2 } as const;

/** Whether a sheet cries on its lose pose: the Stakeholder takes it offline, slumped, and does not */
export const cries = (sheet: SheetId): boolean => sheet !== 'boss';

export const tearDrop = (elapsed: number): number | null => {
  const frame = Math.floor(elapsed / FRAME_MS) % TEARS.period;
  return frame < TEARS.fall ? frame * TEARS.step : null;
};

export const ghostCell = (step: number, elapsed: number): number =>
  step >= 2
    ? GHOST_CELLS.point
    : GHOST_CELLS.hover[Math.floor(elapsed / 600) % 2]!;
