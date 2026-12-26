import type { FurnitureType, RoomKind, SeatType } from '../lib/board';
import type { CharacterId, ObjectId, PersonId } from '../lib/cast';
import type { RevealScene } from '../lib/incident';

/** A cell of the board, in stage pixels from side to side */
export const CELL = 24;

/**
 * And from its far edge to its near one: less, since the floor is seen from
 * the same height as what stands on it. At 20 a wall or a figure leaves too
 * little of the cell behind it, and a phone's cell is under 44 points
 */
export const CELL_HEIGHT = 22;

/**
 * Art is pixel art at two image pixels per stage pixel: at one, a figure has
 * too few pixels for a face (tried with Jo at 16 by 22)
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

/**
 * The box of a small full figure, standing or sitting, in the board's high
 * three-quarter view: feet on its bottom edge, the figure about 28 high,
 * so its head rises into the cell above
 */
export const TOKEN: Size = { width: 20, height: 32 };

/**
 * Figures and furniture stand this far above their cell's bottom edge,
 * centred, so feet and contact shadows stay off the wall or cell below
 */
export const BASELINE = 2;

/** How far a seated figure sits above the baseline, per seat */
export const SEAT_LIFT: Record<SeatType, number> = {
  chair: 1,
  officeChair: 0,
  sofa: 0,
  beanbag: 0,
};

/** Each piece's box; one taller than its cell rises into the cell above */
export const FURNITURE_SIZE: Record<FurnitureType, Size> = {
  chair: { width: 10, height: 16 },
  officeChair: { width: 12, height: 17 },
  sofa: { width: 20, height: 16 },
  beanbag: { width: 16, height: 12 },
  desk: { width: 20, height: 22 },
  meetingTable: { width: 39, height: 20 },
  plant: { width: 12, height: 22 },
  printer: { width: 14, height: 19 },
  copier: { width: 18, height: 23 },
  fridge: { width: 14, height: 28 },
  coffeeMachine: { width: 16, height: 23 },
  waterCooler: { width: 10, height: 25 },
  whiteboard: { width: 22, height: 26 },
  serverRack: { width: 14, height: 32 },
  filingCabinet: { width: 10, height: 19 },
};

/** The meeting table whose two cells run down a column */
export const UPRIGHT_TABLE: Size = { width: 19, height: 38 };

/** The building around and between the cells. The outer walls stand outside them */
export const WALLS = {
  /** The top edge of every wall, seen from above; the side walls are only this */
  top: 3,
  /** The back wall's face above row 1, and on down behind row 1's furniture */
  back: { above: 20, behind: 12 },
  /** The front wall's face, under its top edge */
  front: 8,
  /** A wall between rooms: its top starts `rise` above the cell line, its face hangs into the cell below */
  inside: { rise: 2, face: 8 },
} as const;

/**
 * The head on a person mark, drawn for this size rather than scaled down,
 * on a tile of 8 by 8: two rows of three from a cell's far edge
 * cover no more than the hair of a figure in the cell below
 */
export const MARK: Size = { width: 7, height: 7 };

/**
 * What lies on a cell's floor: the keyboard cursor, and a cell a statement
 * or hint points at
 */
export const MARKERS = ['cursor', 'hint'] as const;

export type Marker = (typeof MARKERS)[number];

/**
 * How much of a cell's floor shows, and so how high its markers are: all of
 * it, below a wall between rooms, below the back wall. Drawn for each
 * height, so the corners keep their thickness
 */
export const MARKER_HEIGHTS = [
  CELL_HEIGHT,
  CELL_HEIGHT - (WALLS.top - WALLS.inside.rise + WALLS.inside.face),
  CELL_HEIGHT - WALLS.back.behind,
] as [22, 13, 10];

export type MarkerHeight = (typeof MARKER_HEIGHTS)[number];

/**
 * Each person's main clothing colour, the tile behind their `MARK`: at
 * this size it carries the recognition. It is what covers most of them,
 * not their signature colour (Walter's suit, not his tie), and never a
 * yellow, the UI's "look here". Rosa's is her hair: her cape is as dark as
 * Uwe's hoodie. Filled together with the art
 */
export const CLOTHING: Partial<Record<PersonId, `#${string}`>> = {
  'pm-jo': '#48b8a4',
  'pm-piet': '#b06c38',
  'pm-nadia': '#8a4a9e',
  'dev-sam': '#507890',
  'dev-lena': '#6c7844',
  'dev-bo': '#a84c1a',
  'designer-ines': '#2c3c5c',
  'designer-theo': '#8a2a3c',
  'designer-rosa': '#ec3c6c',
  boss: '#8a9098',
  intern: '#7a8450',
  'agile-coach': '#f0682a',
  it: '#5d6270',
  leni: '#c98f5f',
};

/**
 * Through Blip UI's `Portrait`: the cast and the ghost. 48 by 48 art pixels,
 * at k 0.5 in the medium frame and k 1 in the large one
 */
export const PORTRAIT: Size = { width: 24, height: 24 };

export const TARGET_OBJECT: Size = { width: 16, height: 16 };

/** A person target's one pose, fit for a seat and a floor cell; never hurt */
export const TARGET_POSE: Size = TOKEN;

export const SCENE: Size = { width: 480, height: 270 };

/** A reveal sheet's cell, feet in the middle of its bottom edge; an adult is about 95 high */
export const REVEAL: Size = { width: 72, height: 112 };

/** A reveal sheet's cells, left to right: calm, making the excuse, the last word */
export const POSE_CELL = { idle: 0, talk: 1, win: 2 } as const;

/** The ghost's sheet: two hover frames, then pointing */
export const GHOST_CELLS = { hover: [0, 1], point: 2 } as const;

export const GHOST_POSES = [
  'hover-1',
  'hover-2',
  'talk',
  'left',
  'right',
  'up',
  'down',
  'no-front',
  'no-left',
  'no-right',
] as const;

export type GhostPose = (typeof GHOST_POSES)[number];

/**
 * The ghost shaking its head, 125 ms a step, then resting on `no-front`. With
 * reduced motion only `GHOST_NO_STILL` shows: to the front it just looks sad
 */
export const GHOST_NO = [
  'no-front',
  'no-left',
  'no-left',
  'no-front',
  'no-right',
  'no-right',
  'no-left',
  'no-front',
] as const satisfies readonly GhostPose[];

/** Its no to a wrong name: shorter, since the player waits for the words after it */
export const GHOST_NO_SHORT = [
  'no-left',
  'no-left',
  'no-right',
  'no-right',
] as const satisfies readonly GhostPose[];

export const GHOST_NO_STILL = 'no-left' satisfies GhostPose;

/** The ghost that floats over the board: the whole figure, about 28 high, its head's outline in the same place in every pose */
export const GHOST: Size = { width: 33, height: 38 };

/**
 * Where a pointing ghost's fingertip ends, from its box's top left corner:
 * put this point just short of what it shows, 4 for up and down, where the
 * head and the tail reach a little past the finger
 */
export const GHOST_TIP = {
  left: { x: 0.5, y: 19.5 },
  right: { x: 32.5, y: 19.5 },
  up: { x: 7, y: 8 },
  down: { x: 5, y: 32.5 },
} as const satisfies Partial<Record<GhostPose, { x: number; y: number }>>;

/** The title's logo, 208 by 76 art pixels. The tall stage draws it larger (`logoPixel`) */
export const LOGO: Size = { width: 104, height: 38 };

/**
 * The title's background: `wide` fills the wide stage. On the tall one `tall`
 * hangs from the top, long enough for any phone, and `tall-photos` lies over
 * it on the stage's bottom edge. Each has a `-lit` one to lie over it: what
 * the lamp brightens while it flares, see-through elsewhere
 */
export const TITLE = {
  wide: { width: 320, height: 214 },
  tall: { width: 320, height: 800 },
  'tall-photos': { width: 320, height: 384 },
} as const satisfies Record<string, Size>;

/**
 * The closing screen's background, the open fridge: both cover the stage from
 * its bottom edge up, what does not fit goes at the top and the sides
 */
export const CLOSING = {
  wide: { width: 320, height: 214 },
  tall: { width: 320, height: 800 },
} as const satisfies Record<string, Size>;

/**
 * Where nothing but wall and floor lies, for the closing screen's text. `top`
 * and `bottom` are counted up from the picture's bottom edge, on which it stands
 */
export const CLOSING_CALM = {
  wide: { x: 102, width: 116, top: 118, bottom: 10 },
  tall: { x: 0, width: 320, top: 800, bottom: 294 },
} as const satisfies Record<
  keyof typeof CLOSING,
  { x: number; width: number; top: number; bottom: number }
>;

/**
 * The phone that turns upright, over the message a phone held sideways shows,
 * one art pixel per stage pixel. `x` is where each picture starts in its file
 */
export const TURN_PHONE = {
  sideways: { x: 0, width: 62, height: 62 },
  tilted: { x: 62, width: 62, height: 62 },
  rising: { x: 124, width: 62, height: 62 },
  upright: { x: 186, width: 62, height: 62 },
  still: { x: 248, width: 84, height: 42 },
} as const satisfies Record<string, Size & { x: number }>;

export type TurnPhonePose = keyof typeof TURN_PHONE;

export const TURN_PHONE_POSES = Object.keys(TURN_PHONE) as TurnPhonePose[];

/**
 * One turn. After `TURN_PHONE_ROUNDS` of them it rests on `still`, which is
 * also all that reduced motion shows
 */
export const TURN_PHONE_STEPS = [
  { pose: 'sideways', ms: 900 },
  { pose: 'tilted', ms: 130 },
  { pose: 'rising', ms: 130 },
  { pose: 'upright', ms: 1200 },
] as const satisfies readonly { pose: TurnPhonePose; ms: number }[];

export const TURN_PHONE_ROUNDS = 3;

/** Who is a person target somewhere, and how they are found */
export const TARGET_POSES = {
  boss: 'dozing',
  'designer-rosa': 'snowed under',
  'agile-coach': 'slumped over sticky notes',
  'pm-piet': 'ready for his holiday',
  'pm-nadia': 'presenting on mute',
  it: 'locked out of a laptop',
  intern: 'reading a very thick handbook',
  'dev-sam': 'waiting for an update',
  'dev-lena': 'under big ear defenders',
  'dev-bo': 'on hold',
  'designer-theo': 'organising the party',
  'pm-jo': 'at a lunch break',
  'designer-ines': 'without a desk',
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

/**
 * The walls' pieces, each a cell long and seamless, so the board repeats
 * them. Outlines and shadows are drawn in code. The
 * order in which they overlap is in contracts.md
 */
export const WALL_SIZE = {
  /** The top edge of a wall running side to side */
  top: { width: CELL, height: WALLS.top },
  /** The top edge of one running front to back, an outer wall or a divider */
  side: { width: WALLS.top, height: CELL_HEIGHT },
  /** Instead of `side`, in a window cell */
  'side-window': { width: WALLS.top, height: CELL_HEIGHT },
  /** Laid over `wall/back/<room>`, transparent around the window */
  'back-window': {
    width: CELL,
    height: WALLS.back.above + WALLS.back.behind,
  },
  /** The front wall, its top edge and its face */
  front: { width: CELL, height: WALLS.top + WALLS.front },
  'front-window': { width: CELL, height: WALLS.top + WALLS.front },
  'front-entrance': { width: CELL, height: WALLS.top + WALLS.front },
  /** A closed door over a wall between rooms, its top edge and its face; transparent around it */
  door: { width: CELL, height: WALLS.top + WALLS.inside.face },
  /** The same in a wall running front to back, centred on it: its handles stand out on both sides */
  'side-door': { width: 6, height: CELL_HEIGHT },
} as const satisfies Record<string, Size>;

/** A wall's face in the look of the room in front of it, by room */
export const ROOM_WALL_SIZE = {
  /** The back wall, skirting included */
  back: { width: CELL, height: WALLS.back.above + WALLS.back.behind },
  /** A wall between rooms, in the look of the room below it */
  inside: { width: CELL, height: WALLS.inside.face },
} as const satisfies Record<string, Size>;

export type WallPiece = keyof typeof WALL_SIZE;

export type RoomWallPiece = keyof typeof ROOM_WALL_SIZE;

/**
 * Every sprite the game draws, by name. Track C fills each with art;
 * a name here with none yet is drawn as a placeholder
 */
export type SpriteName =
  | `token/${PersonId}/${TokenPose}`
  /** Touching down: squashed, hair and hems still flying up */
  | `landing/${PersonId}/${TokenPose}/1`
  /** Leni comes back up in a picture of her own, her ears still settling */
  | `landing/leni/${TokenPose}/2`
  | `portrait/${PersonId | 'ghost'}`
  | `target/${keyof typeof TARGET_POSES}`
  | `object/${ObjectId}`
  | `mark/${CharacterId}`
  | `marker/${Marker}/${MarkerHeight}`
  | `furniture/${FurnitureType}`
  | 'furniture/meetingTable-upright'
  | `floor/${RoomKind}`
  | `wall/${WallPiece}`
  | `wall/${RoomWallPiece}/${RoomKind}`
  | `scene/${RevealScene}`
  | `reveal/${PersonId}`
  | 'ghost'
  | `ghost/${GhostPose}`
  | 'logo'
  | `title/${keyof typeof TITLE}${'' | '-lit'}`
  | `closing/${keyof typeof CLOSING}`
  | `turn-phone/${TurnPhonePose}`;

const FLOOR: Size = { width: CELL, height: CELL_HEIGHT };

/** How big a sprite is drawn, so a placeholder takes its place exactly */
export const sizeOf = (name: SpriteName): Size => {
  const [kind, type, height] = name.split('/');
  switch (kind) {
    case 'token':
    case 'landing':
      return TOKEN;
    case 'portrait':
      return PORTRAIT;
    case 'target':
      return TARGET_POSE;
    case 'object':
      return TARGET_OBJECT;
    case 'mark':
      return MARK;
    case 'marker':
      return { width: CELL, height: Number(height) };
    case 'furniture':
      return name === 'furniture/meetingTable-upright'
        ? UPRIGHT_TABLE
        : FURNITURE_SIZE[type as FurnitureType];
    case 'floor':
      return FLOOR;
    case 'wall':
      return { ...WALL_SIZE, ...ROOM_WALL_SIZE }[
        type as WallPiece | RoomWallPiece
      ];
    case 'scene':
      return SCENE;
    case 'reveal':
      return REVEAL;
    case 'ghost':
      return type ? GHOST : REVEAL;
    case 'logo':
      return LOGO;
    case 'title':
      return TITLE[type!.replace(/-lit$/, '') as keyof typeof TITLE];
    case 'closing':
      return CLOSING[type as keyof typeof CLOSING];
    case 'turn-phone': {
      const { width, height } = TURN_PHONE[type as TurnPhonePose];
      return { width, height };
    }
  }
  throw new Error(`No size for ${name}`);
};
