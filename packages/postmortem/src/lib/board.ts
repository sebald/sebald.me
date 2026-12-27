import * as z from 'zod/mini';

/** `[row, column]`, both counted from 1; row 1 is the back row, the far wall */
export type Position = readonly [row: number, column: number];

export type BoardSize = 4 | 6 | 9;

export const FURNITURE = {
  chair: { letter: 'c', seat: true, cells: 1, name: 'chair' },
  officeChair: { letter: 'o', seat: true, cells: 1, name: 'office chair' },
  sofa: { letter: 's', seat: true, cells: 1, name: 'sofa' },
  beanbag: { letter: 'b', seat: true, cells: 1, name: 'beanbag' },
  desk: { letter: 'd', seat: false, cells: 1, name: 'desk' },
  meetingTable: { letter: 'm', seat: false, cells: 2, name: 'meeting table' },
  plant: { letter: 'p', seat: false, cells: 1, name: 'plant' },
  printer: { letter: 'P', seat: false, cells: 1, name: 'printer' },
  copier: { letter: 'C', seat: false, cells: 1, name: 'copier' },
  fridge: { letter: 'F', seat: false, cells: 1, name: 'fridge' },
  coffeeMachine: {
    letter: 'K',
    seat: false,
    cells: 1,
    name: 'coffee machine',
  },
  waterCooler: { letter: 'W', seat: false, cells: 1, name: 'water cooler' },
  whiteboard: { letter: 'B', seat: false, cells: 1, name: 'whiteboard' },
  serverRack: { letter: 'R', seat: false, cells: 1, name: 'server rack' },
  filingCabinet: {
    letter: 'f',
    seat: false,
    cells: 1,
    name: 'filing cabinet',
  },
} as const satisfies Record<
  string,
  { letter: string; seat: boolean; cells: 1 | 2; name: string }
>;

export type FurnitureType = keyof typeof FURNITURE;

export const FURNITURE_TYPES = Object.keys(FURNITURE) as [
  FurnitureType,
  ...FurnitureType[],
];

export type SeatType = {
  [T in FurnitureType]: (typeof FURNITURE)[T]['seat'] extends true ? T : never;
}[FurnitureType];

/** The furniture grid's empty cell */
export const FLOOR = '.';

/** Each room kind has its own floor, so neighbouring rooms always differ */
export const ROOM_KINDS = [
  'meetingRoom',
  'openSpace',
  'lounge',
  'kitchen',
  'reception',
  'bossOffice',
  'designStudio',
  'phoneBooth',
  'hallway',
  'itCorner',
  'serverRoom',
] as const;

export type RoomKind = (typeof ROOM_KINDS)[number];

/** A room's letter in the incident file's `rooms` grid */
export const RoomIdSchema = z
  .string()
  .check(z.regex(/^[A-Z]$/))
  .brand<'RoomId'>();

export type RoomId = z.infer<typeof RoomIdSchema>;

export interface Room {
  id: RoomId;
  kind: RoomKind;
  /** As statements name it: "kitchen", "IT corner" */
  name: string;
  cells: readonly Position[];
}

/**
 * One piece: two desks side by side are two pieces, a meeting table over
 * two cells is one
 */
/** `plant-2`: the type and its count in reading order */
export type FurnitureId = `${FurnitureType}-${number}`;

export interface Furniture {
  id: FurnitureId;
  type: FurnitureType;
  room: RoomId;
  cells: readonly Position[];
}

export interface Cell {
  position: Position;
  room: RoomId;
  /** The id of the piece on it, or null for plain floor */
  furniture: FurnitureId | null;
  window: boolean;
}

export interface Board {
  size: BoardSize;
  /** `cells[row - 1][column - 1]` */
  cells: readonly (readonly Cell[])[];
  rooms: readonly Room[];
  furniture: readonly Furniture[];
  /** Top to bottom, as "was in {row name}" reads: "the window row" */
  rowNames: readonly string[];
  /** Left to right, as "was {column name}" reads: "by the left wall" */
  columnNames: readonly string[];
  /** Openings in the walls between rooms, each the two cells it joins; decoration only */
  doors: readonly (readonly [Position, Position])[];
  /** The gap in the front wall, a cell in the last row; decoration only */
  entrance: Position;
}
