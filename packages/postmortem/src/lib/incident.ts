import * as z from 'zod/mini';

import {
  type Board,
  type BoardSize,
  type Cell,
  FLOOR,
  FURNITURE,
  type Furniture,
  type FurnitureId,
  type FurnitureType,
  type Position,
  ROOM_KINDS,
  type Room,
  type RoomId,
  RoomIdSchema,
} from './board';
import { type CharacterId, NAMES, OBJECTS, PEOPLE, isPerson } from './cast';

/** A cast member's id within one incident: "jo", "laptop" */
export const CastIdSchema = z
  .string()
  .check(z.regex(/^[a-z][a-z0-9-]*$/))
  .brand<'CastId'>();

export type CastId = z.infer<typeof CastIdSchema>;

export const SEVERITIES = [
  'onboarding',
  'SEV-4',
  'SEV-3',
  'SEV-2',
  'SEV-1',
] as const;

export type Severity = (typeof SEVERITIES)[number];

/** Pushback's four room scenes, where a reveal plays */
export const REVEAL_SCENES = [
  'office',
  'meetingRoom',
  'floor',
  'studio',
] as const;

export type RevealScene = (typeof REVEAL_SCENES)[number];

const text = z.string().check(z.minLength(1));

const PositionSchema = z.tuple([
  z.int().check(z.minimum(1)),
  z.int().check(z.minimum(1)),
]);

const furnitureTypes = Object.keys(FURNITURE) as [
  FurnitureType,
  ...FurnitureType[],
];

const seatTypes = furnitureTypes.filter(type => FURNITURE[type].seat);

const clue = <T extends string, S extends z.core.$ZodShape>(
  type: T,
  shape: S,
) =>
  z.strictObject({
    type: z.literal(type),
    subject: CastIdSchema,
    text: text,
    ...shape,
  });

const other = { other: CastIdSchema };

export const ClueSchema = z.discriminatedUnion('type', [
  clue('inRoom', { room: RoomIdSchema }),
  clue('notInRoom', { room: RoomIdSchema }),
  clue('onFurniture', {
    furniture: z.enum(seatTypes as [FurnitureType, ...FurnitureType[]]),
  }),
  clue('rowOrColumn', {
    axis: z.enum(['row', 'column']),
    index: z.int().check(z.minimum(1)),
  }),
  clue('byWindow', {}),
  clue('besideFurniture', { furniture: z.enum(furnitureTypes) }),
  clue('notBesideFurniture', { furniture: z.enum(furnitureTypes) }),
  clue('roomCount', {
    room: RoomIdSchema,
    count: z.int().check(z.minimum(0), z.maximum(3)),
  }),
  /** `room` null: "was alone in a room", any room */
  clue('alone', { room: z.nullable(RoomIdSchema) }),
  clue('sameRoomAs', other),
  clue('differentRoomFrom', other),
  clue('besidePerson', other),
  /** The subject is one step from `other` in `direction`: "above" is one row nearer the back */
  clue('relativePosition', {
    ...other,
    direction: z.enum(['above', 'below', 'left', 'right']),
  }),
  clue('aloneWith', other),
]);

export type Clue = z.infer<typeof ClueSchema>;

export type ClueType = Clue['type'];

export type ClueTier = 1 | 2 | 3;

/** One look at the board, two facts combined, or people related to each other */
export const CLUE_TIERS: Record<ClueType, ClueTier> = {
  inRoom: 1,
  notInRoom: 1,
  onFurniture: 1,
  rowOrColumn: 1,
  byWindow: 1,
  besideFurniture: 2,
  notBesideFurniture: 2,
  roomCount: 2,
  alone: 2,
  sameRoomAs: 3,
  differentRoomFrom: 3,
  besidePerson: 3,
  relativePosition: 3,
  aloneWith: 3,
};

/** The only clues about the target: none of them can give the culprit rule away */
export const TARGET_CLUE_TYPES: readonly ClueType[] = [
  'inRoom',
  'notInRoom',
  'rowOrColumn',
  'byWindow',
];

export const IncidentIdSchema = z.templateLiteral([
  'INC-',
  z.string().check(z.regex(/^\d{3}$/)),
]);

export type IncidentId = z.infer<typeof IncidentIdSchema>;

const grid = z.array(z.string()).check(z.minLength(1));

/** An incident file as it is written: `src/incidents/inc-000.json` */
export const IncidentFileSchema = z.strictObject({
  id: IncidentIdSchema,
  title: text,
  severity: z.enum(SEVERITIES),
  intro: text,
  reveal: text,
  revealScene: z.enum(REVEAL_SCENES),
  board: z.strictObject({
    rooms: grid,
    furniture: grid,
    roomLegend: z.record(
      RoomIdSchema,
      z.strictObject({ kind: z.enum(ROOM_KINDS), name: text }),
    ),
    rowNames: z.array(text),
    columnNames: z.array(text),
    windows: z.array(PositionSchema),
    doors: z.array(z.tuple([PositionSchema, PositionSchema])),
    entrance: PositionSchema,
  }),
  cast: z
    .array(
      z.strictObject({
        id: CastIdSchema,
        character: z.enum([...PEOPLE, ...OBJECTS]),
        /** Overrides the character's name in this incident: "Nadia's yoghurt" */
        name: z.optional(text),
      }),
    )
    .check(z.minLength(1)),
  target: CastIdSchema,
  culprit: CastIdSchema,
  clues: z.array(ClueSchema).check(z.minLength(1)),
  solution: z.record(CastIdSchema, PositionSchema),
  generator: z.nullable(z.strictObject({ seed: z.int(), template: text })),
});

export type IncidentFile = z.infer<typeof IncidentFileSchema>;

export interface CastMember {
  id: CastId;
  character: CharacterId;
  name: string;
}

/** An incident parsed and cross-checked, its board built */
export interface Incident {
  id: IncidentId;
  title: string;
  severity: Severity;
  intro: string;
  reveal: string;
  revealScene: RevealScene;
  board: Board;
  /** As many members as the board has rows: the suspects and the target */
  cast: readonly CastMember[];
  /** Everyone but the target, the culprit among them; always people */
  suspects: readonly CastMember[];
  /** A person or an object, never Leni */
  target: CastId;
  culprit: CastId;
  clues: readonly Clue[];
  solution: ReadonlyMap<CastId, Position>;
  generator: IncidentFile['generator'];
}

export type ParseResult =
  | { ok: true; incident: Incident }
  | { ok: false; errors: string[] };

const isBoardSize = (n: number): n is BoardSize =>
  n === 4 || n === 6 || n === 9;

const at = ([row, column]: Position) => `[${row}, ${column}]`;

const inside = (size: number, [row, column]: Position) =>
  row <= size && column <= size;

const neighbours = ([row, column]: Position): Position[] => [
  [row - 1, column],
  [row + 1, column],
  [row, column - 1],
  [row, column + 1],
];

/** Groups positions into areas joined side by side, in reading order */
const areas = (positions: readonly Position[]): Position[][] => {
  const key = ([row, column]: Position) => `${row},${column}`;
  const left = new Map(positions.map(p => [key(p), p]));
  const found: Position[][] = [];
  for (const start of positions) {
    if (!left.has(key(start))) continue;
    left.delete(key(start));
    const area: Position[] = [start];
    for (let i = 0; i < area.length; i++)
      for (const next of neighbours(area[i]!)) {
        const position = left.get(key(next));
        if (!position) continue;
        left.delete(key(next));
        area.push(position);
      }
    found.push(area);
  }
  return found;
};

const doorFaults = (
  file: IncidentFile['board'],
  size: number,
  errors: string[],
) => {
  const roomOf = ([row, column]: Position) => file.rooms[row - 1]![column - 1]!;
  const seen = new Set<string>();
  const links = new Map<string, Set<string>>();
  const link = (from: string, to: string) =>
    links.set(from, (links.get(from) ?? new Set()).add(to));
  for (const [a, b] of file.doors) {
    const off = [a, b].find(cell => !inside(size, cell));
    if (off) {
      errors.push(`board.doors: ${at(off)} is off the board`);
      continue;
    }
    if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) !== 1) {
      errors.push(`board.doors: ${at(a)} and ${at(b)} are not neighbours`);
      continue;
    }
    if (roomOf(a) === roomOf(b)) {
      errors.push(
        `board.doors: ${at(a)} and ${at(b)} are both in room "${roomOf(a)}"`,
      );
      continue;
    }
    const key = [at(a), at(b)].sort().join();
    if (seen.has(key))
      errors.push(
        `board.doors: the door at ${at(a)} and ${at(b)} is listed twice`,
      );
    seen.add(key);
    link(roomOf(a), roomOf(b));
    link(roomOf(b), roomOf(a));
  }
  const { entrance } = file;
  if (!inside(size, entrance)) {
    errors.push(`board.entrance: ${at(entrance)} is off the board`);
    return;
  }
  if (entrance[0] !== size) {
    errors.push(`board.entrance: ${at(entrance)} is not in the front row`);
    return;
  }
  const reached = [roomOf(entrance)];
  for (let i = 0; i < reached.length; i++)
    for (const next of links.get(reached[i]!) ?? [])
      if (!reached.includes(next)) reached.push(next);
  for (const room of new Set(file.rooms.join('')))
    if (!reached.includes(room))
      errors.push(
        `board.doors: room "${room}" cannot be reached from the entrance`,
      );
};

const LETTERS = new Map(
  furnitureTypes.map(type => [FURNITURE[type].letter as string, type]),
);

const buildBoard = (
  file: IncidentFile['board'],
  errors: string[],
): Board | null => {
  const size = file.rooms.length;
  if (!isBoardSize(size)) {
    errors.push(`board: ${size} rows, expected 4, 6 or 9`);
    return null;
  }
  const square = (name: string, rows: readonly string[]) => {
    if (rows.length !== size || rows.some(row => row.length !== size))
      errors.push(`board.${name}: expected ${size} rows of ${size} letters`);
  };
  square('rooms', file.rooms);
  square('furniture', file.furniture);
  if (file.rowNames.length !== size)
    errors.push(`board.rowNames: expected ${size} names`);
  if (file.columnNames.length !== size)
    errors.push(`board.columnNames: expected ${size} names`);
  if (new Set([...file.rowNames, ...file.columnNames]).size !== size * 2)
    errors.push('board: a row or column name is used twice');
  if (new Set(file.windows.map(at)).size !== file.windows.length)
    errors.push('board.windows: a window is listed twice');
  if (errors.length > 0) return null;

  const legend = new Map(Object.entries(file.roomLegend));
  const roomCells = new Map<string, Position[]>();
  const pieceCells = new Map<string, Position[]>();
  for (let row = 1; row <= size; row++)
    for (let column = 1; column <= size; column++) {
      const position: Position = [row, column];
      const room = file.rooms[row - 1]![column - 1]!;
      const piece = file.furniture[row - 1]![column - 1]!;
      if (!legend.has(room))
        errors.push(
          `board.rooms: ${at(position)} is "${room}", not in roomLegend`,
        );
      roomCells.set(room, [...(roomCells.get(room) ?? []), position]);
      if (piece === FLOOR) continue;
      if (!LETTERS.has(piece))
        errors.push(
          `board.furniture: ${at(position)} is "${piece}", not a furniture letter`,
        );
      const group = `${piece}${room}`;
      pieceCells.set(group, [...(pieceCells.get(group) ?? []), position]);
    }
  for (const letter of legend.keys())
    if (!roomCells.has(letter))
      errors.push(`board.roomLegend: room "${letter}" has no cells`);
  for (const [letter, cells] of roomCells)
    if (areas(cells).length > 1)
      errors.push(`board.rooms: room "${letter}" is split in parts`);
  for (let row = 1; row <= size; row++)
    for (let column = 1; column <= size; column++) {
      const here = file.rooms[row - 1]![column - 1]!;
      for (const [r, c] of [
        [row, column + 1],
        [row + 1, column],
      ] as const) {
        const there = file.rooms[r - 1]?.[c - 1];
        if (!there || there === here) continue;
        if (legend.get(here)?.kind === legend.get(there)?.kind)
          errors.push(
            `board.roomLegend: rooms "${here}" and "${there}" are neighbours of the same kind, so their floors would match`,
          );
      }
    }
  for (const window of file.windows) {
    const [row, column] = window;
    const outer = row === 1 || row === size || column === 1 || column === size;
    if (!inside(size, window) || !outer)
      errors.push(`board.windows: ${at(window)} is not on an outer wall`);
  }
  doorFaults(file, size, errors);
  if (errors.length > 0) return null;

  const furniture: Furniture[] = [];
  const pieceAt = new Map<string, FurnitureId>();
  const counts = new Map<FurnitureType, number>();
  for (const [group, cells] of pieceCells) {
    const type = LETTERS.get(group[0]!)!;
    const room = group[1]! as RoomId;
    const span = FURNITURE[type].cells;
    const pieces = span === 1 ? cells.map(cell => [cell]) : areas(cells);
    for (const piece of pieces) {
      if (piece.length !== span) {
        errors.push(
          `board.furniture: a ${FURNITURE[type].name} at ${at(piece[0]!)} covers ${piece.length} cells, expected ${span}`,
        );
        continue;
      }
      const n = (counts.get(type) ?? 0) + 1;
      counts.set(type, n);
      const id: FurnitureId = `${type}-${n}`;
      furniture.push({ id, type, room, cells: piece });
      for (const [row, column] of piece) pieceAt.set(`${row},${column}`, id);
    }
  }
  if (errors.length > 0) return null;

  const windows = new Set(
    file.windows.map(([row, column]) => `${row},${column}`),
  );
  const cells: Cell[][] = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const key = `${r + 1},${c + 1}`;
      return {
        position: [r + 1, c + 1],
        room: file.rooms[r]![c]! as RoomId,
        furniture: pieceAt.get(key) ?? null,
        window: windows.has(key),
      };
    }),
  );
  const rooms: Room[] = [...legend].map(([letter, { kind, name }]) => ({
    id: letter as RoomId,
    kind,
    name,
    cells: roomCells.get(letter)!,
  }));
  return {
    size,
    cells,
    rooms,
    furniture,
    rowNames: file.rowNames,
    columnNames: file.columnNames,
    doors: file.doors,
    entrance: file.entrance,
  };
};

/** The cast against the board's size, the target and the culprit */
export const checkCast = (
  file: Pick<IncidentFile, 'cast' | 'target' | 'culprit'>,
  size: BoardSize,
): string[] => {
  const errors: string[] = [];
  const ids = file.cast.map(member => member.id);
  const cast = new Set<string>(ids);
  if (cast.size !== ids.length) errors.push('cast: an id is used twice');
  if (ids.length !== size)
    errors.push(`cast: ${ids.length} members, expected ${size}, one per row`);
  if (!cast.has(file.target))
    errors.push(`target: "${file.target}" is not in the cast`);
  if (!cast.has(file.culprit))
    errors.push(`culprit: "${file.culprit}" is not in the cast`);
  if (file.target === file.culprit)
    errors.push('culprit: the target cannot be the culprit');
  const characters = file.cast.map(member => member.character);
  if (new Set(characters).size !== characters.length)
    errors.push('cast: a character is in it twice');
  for (const member of file.cast) {
    if (member.id === file.target) {
      if (member.character === 'leni')
        errors.push('target: Leni is never the target');
    } else if (!isPerson(member.character))
      errors.push(
        `cast: ${member.id} is an object, only the target can be one`,
      );
  }
  return errors;
};

const crossCheck = (file: IncidentFile, board: Board, errors: string[]) => {
  errors.push(...checkCast(file, board.size));
  const cast = new Set<string>(file.cast.map(member => member.id));

  const placed = Object.keys(file.solution);
  if (placed.length !== cast.size || placed.some(id => !cast.has(id)))
    errors.push('solution: expected one position for every cast member');
  for (const [id, position] of Object.entries(file.solution))
    if (!inside(board.size, position))
      errors.push(`solution: ${id} at ${at(position)} is off the board`);

  const rooms = new Set<string>(board.rooms.map(room => room.id));
  file.clues.forEach((clue, i) => {
    if (!cast.has(clue.subject))
      errors.push(`clues[${i}]: subject "${clue.subject}" is not in the cast`);
    if ('other' in clue && !cast.has(clue.other))
      errors.push(`clues[${i}]: "${clue.other}" is not in the cast`);
    if ('other' in clue && clue.other === clue.subject)
      errors.push(`clues[${i}]: relates ${clue.subject} to themselves`);
    if (clue.subject === file.target && !TARGET_CLUE_TYPES.includes(clue.type))
      errors.push(
        `clues[${i}]: the target only gets ${TARGET_CLUE_TYPES.join(', ')} clues`,
      );
    if ('room' in clue && clue.room !== null && !rooms.has(clue.room))
      errors.push(`clues[${i}]: room "${clue.room}" is not on the board`);
    if (clue.type === 'rowOrColumn' && clue.index > board.size)
      errors.push(`clues[${i}]: ${clue.axis} ${clue.index} is off the board`);
  });
};

export type BoardResult =
  | { ok: true; board: Board }
  | { ok: false; errors: string[] };

/** Builds a board from its file form and names each fault of it */
export const parseBoard = (file: IncidentFile['board']): BoardResult => {
  const errors: string[] = [];
  const board = buildBoard(file, errors);
  return board ? { ok: true, board } : { ok: false, errors };
};

/**
 * Reads an incident file: the schema, then every letter, id and position
 * checked against the board and the cast. Whether the puzzle is sound
 * (one solution, the right culprit, the severity) is the engine's check
 */
export const parseIncident = (json: unknown): ParseResult => {
  const parsed = IncidentFileSchema.safeParse(json);
  if (!parsed.success)
    return { ok: false, errors: [z.prettifyError(parsed.error)] };
  const file = parsed.data;
  const built = parseBoard(file.board);
  if (!built.ok) return built;
  const { board } = built;
  const errors: string[] = [];
  crossCheck(file, board, errors);
  if (errors.length > 0) return { ok: false, errors };
  const cast = file.cast.map(({ id, character, name }) => ({
    id,
    character,
    name: name ?? NAMES[character],
  }));
  return {
    ok: true,
    incident: {
      ...file,
      board,
      cast,
      suspects: cast.filter(member => member.id !== file.target),
      solution: new Map(
        Object.entries(file.solution).map(([id, position]) => [
          id as CastId,
          position,
        ]),
      ),
    },
  };
};
