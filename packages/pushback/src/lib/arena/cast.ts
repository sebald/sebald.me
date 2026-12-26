import type { SceneId } from '../characters';
import type { SheetId } from '../sprites';
import type { Act, Arena, Fighter } from './arena';

/**
 * The arena: the strip of room two fighters stand in, in art pixels. On a
 * wide stage an art pixel is a stage pixel; held upright it is two thirds
 * of one, so the strip is exactly the room band (320 by 134).
 */
export const ARENA = { width: 480, height: 201, floor: 192 } as const;

/** How many ticks a second the arena runs at: every hold is in these */
export const TICKS = 60;

/**
 * One drawing on a person's sheet, in art pixels: its box on the sheet
 * and the points the moves need, measured in the drawing itself.
 */
export interface Drawing {
  x: number;
  y: number;
  width: number;
  height: number;
  /** The column that stands on the fighter's own place */
  anchor: number;
  /** The rows breathing takes out: one at the hip, a second at the chest */
  hip: number;
  chest: number;
  /** The column it is mirrored about when the fighter turns round */
  turn: number;
  /** The foremost column of the body */
  front: number;
  /** The foot in front: its column, and how high it is above the lowest row */
  foot: readonly number[];
  /** How far it is set into the floor (lying, sitting) */
  down: number;
  /**
   * How high the body's middle is, and how far above the floor the
   * drawing starts: what a change of drawing falls by, so nobody jumps
   */
  centre: number;
  drop: number;
}

/**
 * The drawings by name: `k` the quiet ones (1 the guard, 2 talking, 3
 * pleased, 4 shocked, 5 cheering, 6 beaten), `a` the attack, `h` being
 * hit, `e` the finishing move, each in the order they are first seen.
 */
type SharedId = `${'k' | 'a' | 'h' | 'e'}${1 | 2 | 3 | 4 | 5 | 6}` | 'blink';
/** The Stakeholder's drive: his `a` is an older attack, `a6` still his smugness */
type DriveId = `d${1 | 2 | 3 | 4 | 5 | 6}`;
/** Piet on the way into his own paper: to the waist, to the neck */
type WrapId = `w${1 | 2}`;
export type DrawingId = SharedId | DriveId | WrapId;

export type ArenaId = SheetId;

export type Move = (arena: Arena, f: Fighter) => Act;

/** Everything about one person in the arena: a file each in `people/` */
export interface Actor {
  id: ArenaId;
  drawings: Record<SharedId, Drawing> &
    Partial<Record<DriveId | WrapId, Drawing>>;
  /** The face in `h1`, where a thrown note lands and sticks */
  face: readonly [number, number];
  /** The back of the head in `k1`, for what comes from above or behind */
  nape: readonly [number, number];
  /** The head in `h1`, an oval: its middle and how far it goes from there */
  bust: readonly [number, number, number, number];
  /**
   * How much nearer to the middle than the others they stand (`placeOf`),
   * when the drawings reach far behind their anchor
   */
  nearer?: number;
  /** Sits in a chair: rolls instead of hopping, and `k4` stands for most hits */
  seated?: boolean;
  /** The drawing for being pleased with themselves, when it is not `k3` */
  smug?: DrawingId;
  /**
   * Beaten (`k6`) the body sits further forward than on the floor (`h5`):
   * how far back it is put on the change, so the head stays where it was
   */
  back?: number;
  /** What is seen between the two, a moment each */
  between?: readonly DrawingId[];
  /** Hops low and lands hard */
  heavy: boolean;
  /** The everyday attack */
  attack: Move;
  /** The mic drop, or the last opponent's winning blow: allowed to steal the show */
  epic: Move;
  /** Their own way to celebrate */
  win: Move;
}

/** Where somebody stands: this far from their own edge of the arena */
export const placeOf = ({ nearer = 0 }: Actor): number => 90 + nearer;

/** A face in the bars, in art pixels: 20 stage pixels */
export const PORTRAIT = 30;

/**
 * The corner of the face for the bars on each person's sheet, a square of
 * `PORTRAIT`. Kept here, apart from the drawings, because the bars are
 * there before the people have loaded.
 */
export const PORTRAITS: Record<ArenaId, readonly [number, number]> = {
  'pm-jo': [35, 4],
  'pm-piet': [52, 6],
  'pm-nadia': [15, 4],
  'dev-sam': [34, 3],
  'dev-lena': [34, 6],
  'dev-bo': [28, 11],
  'designer-ines': [30, 4],
  'designer-theo': [38, 6],
  'designer-kim': [12, 9],
  boss: [22, 4],
};

/**
 * The cuts of a portrait: where each starts from the bars' face, and its
 * size. The head goes to the left only: to the right are raised hands.
 */
const CUTS = {
  close: { x: 3, y: 3, size: PORTRAIT - 6 },
  face: { x: 0, y: 0, size: PORTRAIT },
  head: { x: -7, y: -3, size: PORTRAIT + 6 },
} as const;

export type PortraitCut = keyof typeof CUTS;

export const portraitBox = (who: ArenaId, cut: PortraitCut = 'face') => {
  const [x, y] = PORTRAITS[who];
  const by = CUTS[cut];
  return { x: x + by.x, y: y + by.y, size: by.size };
};

/** Who fights, and where */
export interface ArenaCast {
  left: ArenaId;
  right: ArenaId;
  scene: SceneId;
}

/** Who fights where: the player always on the left */
export const arenaCast = (
  left: ArenaId,
  right: ArenaId,
  scene: SceneId,
): ArenaCast => ({ left, right, scene });
