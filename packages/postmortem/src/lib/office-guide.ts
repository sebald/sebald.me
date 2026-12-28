import { FURNITURE, FURNITURE_TYPES } from './board';
import { NAMES, OBJECTS, type ObjectId } from './cast';
import { capital } from './named';

export const RULES = [
  'Place the whole cast and the target, which is who or what the case is about: exactly one in each row and each column.',
  'Chairs, sofas and beanbags can be sat on. All other furniture fills its cell.',
  'Put an X on every cell where nobody can be. When someone has one cell left, that is where they were.',
  'Every statement is true. Rows count from the top, columns from the left.',
  '“Beside” means directly left, right, above or below, in the same room. Never diagonal, never through a wall or a door. Standing and sitting both count, but nobody is beside the seat they are on.',
  '“By a window” means on a cell that has one.',
  '“The column just left of Ines’s” is one column further left than Ines, in any row.',
  '“Alone” and “had the kitchen to themselves” mean the same: nobody and nothing else from the cast is in the room. A coffee pot counts too. The open space and the hallway are rooms as well.',
  '“Alone with Walter” means the two of them are in the same room, and nobody and nothing else from the cast is.',
  'The culprit is the one person alone in a room with the target. Once everyone is in the right place, the ghost asks who it was: pick them.',
] as const;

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
