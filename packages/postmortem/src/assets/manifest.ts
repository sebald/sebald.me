import type { FurnitureType, RoomKind } from '../lib/board';
import type { ObjectId, PersonId } from '../lib/cast';
import type { RevealScene } from '../lib/incident';

/** Board art is drawn for cells this many stage pixels square */
export const CELL = 24;

/** The tall stage draws the board at twice the cell, for a thumb */
export const TALL_CELL = CELL * 2;

export interface Size {
  width: number;
  height: number;
}

export const TOKEN_POSES = ['standing', 'sitting'] as const;

export type TokenPose = (typeof TOKEN_POSES)[number];

/** A small full figure on a cell, in the board's high three-quarter view */
export const TOKEN: Size = { width: 16, height: 22 };

/** Through Blip UI's `Portrait`: the cast and the ghost */
export const PORTRAIT: Size = { width: 28, height: 28 };

export const TARGET_OBJECT: Size = { width: 16, height: 16 };

/** A person target's one pose, fit for a seat and a floor cell; never hurt */
export const TARGET_POSE: Size = { width: 22, height: 14 };

export const SCENE: Size = { width: 480, height: 270 };

/** Who is a person target somewhere, and how they are found */
export const TARGET_POSES = {
  boss: 'dozing',
  'designer-kim': 'snowed under',
  'agile-coach': 'slumped over sticky notes',
  'pm-piet': 'staring at his phone',
} as const satisfies Partial<Record<PersonId, string>>;

/**
 * Pushback's scenes have no sprite of these, so they are drawn new at duel
 * size; everyone else's reveal sprite is their copied Pushback sheet
 */
export const REVEAL_SPRITES = [
  'intern',
  'it',
  'agile-coach',
  'leni',
] as const satisfies readonly PersonId[];

export const FLOOR_STYLES = {
  meetingRoom: { style: 'carpet', variant: 'blue' },
  openSpace: { style: 'carpet', variant: 'grey' },
  lounge: { style: 'carpet', variant: 'warm' },
  kitchen: { style: 'tiles', variant: 'white' },
  reception: { style: 'tiles', variant: 'stone' },
  bossOffice: { style: 'wood', variant: 'dark' },
  designStudio: { style: 'wood', variant: 'light' },
  phoneBooth: { style: 'wood', variant: 'plain' },
  hallway: { style: 'concrete', variant: 'light' },
  itCorner: { style: 'concrete', variant: 'dark' },
  serverRoom: { style: 'serverGrid', variant: 'plain' },
} as const satisfies Record<RoomKind, { style: string; variant: string }>;

export type WallPiece = 'wall' | 'door' | 'window' | 'entrance';

/**
 * Every sprite the game draws, by name. Track C fills each with a sheet;
 * a name here with no sheet is drawn as a placeholder
 */
export type SpriteName =
  | `token/${PersonId}/${TokenPose}`
  | `portrait/${PersonId | 'ghost'}`
  | `target/${keyof typeof TARGET_POSES}`
  | `object/${ObjectId}`
  | `furniture/${FurnitureType}`
  | `floor/${RoomKind}`
  | `wall/${WallPiece}`
  | `scene/${RevealScene}`
  | `reveal/${PersonId}`
  | 'ghost'
  | 'logo';
