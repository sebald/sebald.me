import { FURNITURE, FURNITURE_TYPES, type Position } from './board';
import { NAMES, OBJECTS, type ObjectId } from './cast';
import { capital } from './named';

/** A piece of Day One's board, as a rule needs it: nothing here is about its solution */
export interface BoardCut {
  placed: Readonly<Record<string, Position>>;
  crossed?: readonly Position[];
  /** Its cells, from the upper left to the lower right one */
  from: Position;
  to: Position;
  /** Taken rows and columns are dark */
  dark?: true;
  /** What it shows, where several stand side by side */
  caption?: string;
}

export interface Rule {
  text: string;
  pictures?: readonly BoardCut[];
}

const rule = (text: string, ...pictures: BoardCut[]): Rule =>
  pictures.length > 0 ? { text, pictures } : { text };

export const RULES: readonly { title: string; rules: readonly Rule[] }[] = [
  {
    title: 'The goal',
    rules: [
      rule(
        'Find out who was alone in a room with the target, which is who or what the case is about. Put everyone where they were. Then the ghost asks who it was: pick them on the board or by their face.',
      ),
    ],
  },
  {
    title: 'The board',
    rules: [
      rule(
        'Every row and every column gets exactly one of the cast. The cast is everyone with a face to pick, things too. Rows and columns that are taken go dark.',
        {
          placed: { it: [1, 4], intern: [2, 1], jo: [3, 2], laptop: [4, 3] },
          from: [1, 1],
          to: [4, 4],
          dark: true,
        },
      ),
      rule(
        'Rows count from the top, columns from the left. The wall above the first row isn’t a row.',
      ),
      rule(
        'People can be on free floor and on chairs, sofas and beanbags, and so can Leni, the dog. Things can only be on free floor. All other furniture, like desks, plants and printers, fills its cell.',
        {
          placed: { jo: [4, 2], laptop: [3, 3] },
          from: [3, 2],
          to: [4, 3],
        },
      ),
    ],
  },
  {
    title: 'Playing',
    rules: [
      rule(
        'To place someone, pick them, then a cell. To move them, pick them again, then the new cell. Undo takes back your last move.',
      ),
      rule(
        'An X is your own note that nobody can be on a cell. Set one when a statement, a row or a column rules the cell out for everyone. Nothing tells you by itself that an X is wrong, but a hint does. You can take it off again.',
        {
          placed: {},
          crossed: [[1, 1]],
          from: [1, 1],
          to: [1, 2],
        },
      ),
      rule(
        'A hint shows your next step and why, or what is wrong on the board. Hints are free in Day One and INC-001. After that, your result shows how many you used.',
      ),
    ],
  },
  {
    title: 'Statements',
    rules: [
      rule(
        'Every statement is true. When someone has only one cell left, that is where they were. A tick only means that everyone in the statement has a place, right or wrong.',
      ),
      rule(
        '“Beside” means directly left, right, above or below, in the same room. Never diagonal, never through a wall or a door. Standing and sitting both count, but nobody is beside the seat they are on.',
        {
          placed: { jo: [4, 2] },
          from: [4, 1],
          to: [4, 2],
          caption: 'Beside',
        },
        {
          placed: { intern: [1, 1] },
          from: [1, 1],
          to: [2, 2],
          caption: 'Not beside: diagonal',
        },
        {
          placed: { intern: [2, 3] },
          from: [2, 2],
          to: [2, 3],
          caption: 'Not beside: a wall',
        },
      ),
      rule(
        '“By a window” means on the cell right at it, not on the window itself.',
        {
          placed: { intern: [1, 1] },
          from: [1, 1],
          to: [1, 2],
        },
      ),
      rule(
        '“The column just left of Ines’s” is one column further left than Ines, in any row.',
      ),
      rule(
        '“Alone” and “had the kitchen to themselves” mean the same: nobody and nothing else from the cast is in the room. A coffee pot counts too. The open space and the hallway are rooms as well.',
      ),
      rule(
        '“Alone with Walter” means the two of them are in the same room, and nobody and nothing else from the cast is.',
      ),
    ],
  },
];

const furniture = (seat: boolean) =>
  FURNITURE_TYPES.filter(type => FURNITURE[type].seat === seat).map(type => ({
    type,
    caption: capital(FURNITURE[type].name),
  }));

export const SEATS = {
  title: 'Seats',
  text: 'One person can sit on each of these, and so can Leni. Things can’t go here.',
  pieces: furniture(true),
};

export const BLOCKED = {
  title: 'Blocked',
  text: 'These fill their cell, so nobody and nothing can be on it. Someone can be beside them.',
  pieces: furniture(false),
};

export const THINGS = {
  title: 'Things',
  text: 'Some cases are about a thing. It has its own row and column like a person, but only goes on a cell without furniture. Nobody in a room with it is alone. Things are always on the floor, never on a chair or other furniture.',
  pieces: OBJECTS.map((id: ObjectId) => ({
    id,
    caption: capital(NAMES[id]),
  })),
};

export const WINDOWS = {
  title: 'Windows',
  text: '“By a window” means on a cell that has one. Each window belongs to one cell, the one right at it.',
  pieces: [
    { wall: 'back-window', caption: 'Back wall' },
    { wall: 'side-window', caption: 'Side wall' },
    { wall: 'front-window', caption: 'Front wall' },
  ],
} as const;

export const DOORS = {
  title: 'Doors and walls',
  text: 'Doors are always closed, and no statement mentions one. “Beside” stops at every wall, with or without a door.',
  pieces: [
    { wall: 'door', caption: 'Door' },
    { wall: 'side-door', caption: 'Door from the side' },
    { wall: 'front-entrance', caption: 'Entrance' },
  ],
} as const;

export type GuideWall = (
  | typeof WINDOWS
  | typeof DOORS
)['pieces'][number]['wall'];
