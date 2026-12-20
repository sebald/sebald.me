import type { FurnitureType, RoomKind } from '../lib/board';
import type { ObjectId, PersonId } from '../lib/cast';
import type { RevealScene } from '../lib/incident';

/** Board art is drawn for cells this many stage pixels square */
export const CELL = 24;

/**
 * Art is pixel art at two image pixels per stage pixel: Gemini paints look D
 * crude at one (tried with Jo at 16 by 22), right at two. The painted art not
 * yet redrawn has 4 and is drawn smooth
 */
export const MIN_DENSITY = 2;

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

/**
 * Through Blip UI's `Portrait`: the cast and the ghost. 48 by 48 art pixels,
 * at k 0.5 in the medium frame and k 1 in the large one
 */
export const PORTRAIT: Size = { width: 24, height: 24 };

export const TARGET_OBJECT: Size = { width: 16, height: 16 };

/** A person target's one pose, fit for a seat and a floor cell; never hurt */
export const TARGET_POSE: Size = { width: 22, height: 14 };

export const SCENE: Size = { width: 480, height: 270 };

/** A reveal sheet's cell, as tall as Pushback's duel figures */
export const REVEAL: Size = { width: 72, height: 112 };

/** The title's logo, the size of Pushback's */
export const LOGO: Size = { width: 226, height: 77 };

/** Who is a person target somewhere, and how they are found */
export const TARGET_POSES = {
  boss: 'dozing',
  'designer-kim': 'snowed under',
  'agile-coach': 'slumped over sticky notes',
  'pm-piet': 'staring at his phone',
} as const satisfies Partial<Record<PersonId, string>>;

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
 * Every sprite the game draws, by name. Track C fills each with art;
 * a name here with none yet is drawn as a placeholder
 */
export type SpriteName =
  | `token/${PersonId}/${TokenPose}`
  | `portrait/${PersonId | 'ghost'}`
  | `target/${keyof typeof TARGET_POSES}`
  | `object/${ObjectId}`
  | `furniture/${FurnitureType}`
  | 'furniture/meetingTable-upright'
  | `floor/${RoomKind}`
  | `wall/${WallPiece}`
  | `scene/${RevealScene}`
  | `reveal/${PersonId}`
  | 'ghost'
  | 'logo';

const SQUARE: Size = { width: CELL, height: CELL };

/** How big a sprite is drawn, so a placeholder takes its place exactly */
export const sizeOf = (name: SpriteName): Size => {
  const [kind] = name.split('/');
  switch (kind) {
    case 'token':
      return TOKEN;
    case 'portrait':
      return PORTRAIT;
    case 'target':
      return TARGET_POSE;
    case 'object':
      return TARGET_OBJECT;
    case 'furniture':
      if (name === 'furniture/meetingTable') {
        return { width: CELL * 2, height: CELL };
      }
      if (name === 'furniture/meetingTable-upright') {
        return { width: CELL, height: CELL * 2 };
      }
      return SQUARE;
    case 'floor':
    case 'wall':
      return SQUARE;
    case 'scene':
      return SCENE;
    case 'reveal':
    case 'ghost':
      return REVEAL;
    case 'logo':
      return LOGO;
  }
  throw new Error(`No size for ${name}`);
};
