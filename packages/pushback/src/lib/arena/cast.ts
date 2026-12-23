import type { SceneId } from '../characters';
import type { SheetId } from '../sprites';
import type { Act, Arena, Fighter } from './arena';

/**
 * The arena: the strip of room two fighters stand in, in art pixels. An
 * art pixel is two thirds of a stage pixel, so the strip is exactly the
 * room band (320 by 134), and two screen pixels at the stage's 3x.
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
export type DrawingId =
  | `${'k' | 'a' | 'h' | 'e'}${1 | 2 | 3 | 4 | 5 | 6}`
  | 'blink';

export type ArenaId = Extract<
  SheetId,
  'pm-jo' | 'pm-piet' | 'pm-nadia' | 'dev-bo'
>;

export type Move = (arena: Arena, f: Fighter) => Act;

/** Everything about one person in the arena: a file each in `people/` */
export interface Actor {
  id: ArenaId;
  drawings: Record<DrawingId, Drawing>;
  /** The face in `h1`, where a thrown note lands and sticks */
  face: readonly [number, number];
  /** The back of the head in `k1`, for what comes from above or behind */
  nape: readonly [number, number];
  /** Sits in a chair, so is never thrown over: `k4` stands for `h1`, `h2`, `h4` */
  seated?: boolean;
  /** Hops low and lands hard */
  heavy: boolean;
  /** The everyday attack */
  attack: Move;
  /** The mic drop: allowed to steal the show */
  epic: Move;
  /** Their own way to celebrate */
  win: Move;
}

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
  'pm-nadia': [15, 3],
  'dev-bo': [28, 8],
};

export const isArenaId = (sheet: SheetId): sheet is ArenaId =>
  sheet in PORTRAITS;

/** Who fights, and where */
export interface ArenaCast {
  left: ArenaId;
  right: ArenaId;
  scene: SceneId;
}

/**
 * Who fights in the arena, or null when one of them is not drawn for it
 * yet: that duel is shown with the sheets as before.
 */
export const arenaCast = (
  player: SheetId,
  opponent: SheetId,
  scene: SceneId,
): ArenaCast | null =>
  isArenaId(player) && isArenaId(opponent)
    ? { left: player, right: opponent, scene }
    : null;
