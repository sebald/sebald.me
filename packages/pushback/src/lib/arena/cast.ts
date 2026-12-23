import bo from '../../assets/arena/dev-bo.json';
import jo from '../../assets/arena/pm-jo.json';
import type { SceneId } from '../characters';
import type { SheetId } from '../sprites';

/**
 * The arena: the strip of room two fighters stand in, in art pixels. An
 * art pixel is two thirds of a stage pixel, so the strip is exactly the
 * room band (320 by 134), and two screen pixels at the stage's 3x.
 */
export const ARENA = { width: 480, height: 201, floor: 192 } as const;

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
export type DrawingId = keyof typeof jo & keyof typeof bo;

export type ArenaId = Extract<SheetId, 'pm-jo' | 'dev-bo'>;

export interface Actor {
  drawings: Record<DrawingId, Drawing>;
  /** The face in `h1`, where a thrown note lands and sticks */
  face: readonly [number, number];
  /** The corner of the face for the bars, a square of `PORTRAIT`, in `k1` */
  portrait: readonly [number, number];
  /** Hops low and lands hard */
  heavy: boolean;
}

/** A face in the bars, in art pixels: 20 stage pixels */
export const PORTRAIT = 30;

export const ACTORS: Record<ArenaId, Actor> = {
  'pm-jo': { drawings: jo, face: [44, 18], portrait: [35, 4], heavy: false },
  'dev-bo': { drawings: bo, face: [46, 18], portrait: [28, 8], heavy: true },
};

const SCENES: readonly SceneId[] = ['floor'];

export const isArenaId = (sheet: SheetId): sheet is ArenaId => sheet in ACTORS;

export interface ArenaCast {
  left: ArenaId;
  right: ArenaId;
}

/**
 * Who fights in the arena, or null when one of them or the room is not
 * drawn for it yet: that duel is shown with the sheets as before.
 */
export const arenaCast = (
  player: SheetId,
  opponent: SheetId,
  scene: SceneId,
): ArenaCast | null =>
  isArenaId(player) && isArenaId(opponent) && SCENES.includes(scene)
    ? { left: player, right: opponent }
    : null;
