import * as z from 'zod/mini';

import {
  type Board,
  type Cell,
  FURNITURE,
  type FurnitureType,
  ROOM_KINDS,
  RoomIdSchema,
} from '../lib/board';
import { NAMES, PEOPLE, isPerson } from '../lib/cast';
import {
  CLUE_TIERS,
  CastIdSchema,
  type Clue,
  type ClueType,
  IncidentFileSchema,
  checkCast,
  parseBoard,
} from '../lib/incident';

const clueTypes = Object.keys(CLUE_TIERS) as [ClueType, ...ClueType[]];

const furnitureTypes = Object.keys(FURNITURE) as [
  FurnitureType,
  ...FurnitureType[],
];

/**
 * Words after a comma at the end of a statement that add no fact: "Bo was
 * beside the fridge, as always". Where it may go is `tailFits`
 */
export const TailSchema = z.strictObject({
  text: z
    .string()
    .check(
      z.regex(
        /^[^\s,.](.*[^\s.])?$/,
        'is not a tail: no comma or space first, no full stop',
      ),
    ),
  when: z.optional(
    z.strictObject({
      types: z.optional(z.array(z.enum(clueTypes)).check(z.minLength(1))),
      rooms: z.optional(z.array(z.enum(ROOM_KINDS)).check(z.minLength(1))),
      furniture: z.optional(
        z.array(z.enum(furnitureTypes)).check(z.minLength(1)),
      ),
    }),
  ),
});

export type Tail = z.infer<typeof TailSchema>;

/**
 * Clues a tail goes on only when its `types` names them: a negation says the
 * opposite of the gag ("Bo was not in the kitchen, as always"), and a room
 * count is not about its subject ("Exactly two people were in the kitchen")
 */
const NAMED_ONLY: readonly ClueType[] = [
  'notInRoom',
  'notBesideFurniture',
  'differentRoomFrom',
  'roomCount',
];

/** Whether a tail may end this clue's statement: every filter of its `when` matches */
export const tailFits = ({ when }: Tail, clue: Clue, board: Board): boolean => {
  const typeFits = when?.types
    ? when.types.includes(clue.type)
    : !NAMED_ONLY.includes(clue.type);
  if (!typeFits) return false;
  if (when?.rooms) {
    const room =
      'room' in clue && clue.room !== null
        ? board.rooms.find(({ id }) => id === clue.room)
        : undefined;
    if (!room || !when.rooms.includes(room.kind)) return false;
  }
  if (when?.furniture)
    return 'furniture' in clue && when.furniture.includes(clue.furniture);
  return true;
};

/** The characters' running gags, `src/incidents/tails.json` */
export const TailsFileSchema = z.partialRecord(
  z.enum(PEOPLE),
  z.array(TailSchema).check(z.minLength(1)),
);

export type Tails = z.infer<typeof TailsFileSchema>;

/**
 * A floor plan template, `src/incidents/templates/inc-001.json`: an incident
 * file before the generator adds clues and a solution. The generator copies
 * every incident field as it is
 */
export const TemplateFileSchema = z.extend(
  z.omit(IncidentFileSchema, {
    clues: true,
    solution: true,
    generator: true,
  }),
  {
    /** Where the generator puts the target and the culprit, alone together */
    crimeRoom: RoomIdSchema,
    /** Tails for this incident's cast, mostly its target, by cast id */
    tails: z.optional(
      z.record(CastIdSchema, z.array(TailSchema).check(z.minLength(1))),
    ),
  },
);

export type TemplateFile = z.infer<typeof TemplateFileSchema>;

export type Template = Omit<TemplateFile, 'board'> & { board: Board };

export type TemplateResult =
  | { ok: true; template: Template }
  | { ok: false; errors: string[] };

const fail = (error: z.core.$ZodError) => ({
  ok: false as const,
  errors: [z.prettifyError(error)],
});

const canHold = (board: Board, cell: Cell, object: boolean) => {
  if (cell.furniture === null) return true;
  if (object) return false;
  const piece = board.furniture.find(({ id }) => id === cell.furniture);
  return piece !== undefined && FURNITURE[piece.type].seat;
};

/**
 * Whether the generator's second step can succeed: one cast member per row
 * and column, the target and the culprit alone in the crime room, an object
 * target on plain floor
 */
const canFill = (board: Board, crimeRoom: string, objectTarget: boolean) => {
  const used = new Set<number>();
  const crime: Cell[] = [];
  const place = (row: number): boolean => {
    if (row === board.size)
      return (
        crime.length === 2 &&
        crime.some(cell => canHold(board, cell, objectTarget))
      );
    for (let column = 0; column < board.size; column++) {
      const cell = board.cells[row]![column]!;
      if (used.has(column) || !canHold(board, cell, false)) continue;
      const inCrime = cell.room === crimeRoom;
      if (inCrime && crime.length === 2) continue;
      used.add(column);
      if (inCrime) crime.push(cell);
      const done = place(row + 1);
      used.delete(column);
      if (inCrime) crime.pop();
      if (done) return true;
    }
    return false;
  };
  return place(0);
};

/**
 * Reads a template: the board and the cast checked as an incident's, then
 * the crime room, its tails, and that the generator can place the cast
 */
export const parseTemplate = (json: unknown): TemplateResult => {
  const parsed = TemplateFileSchema.safeParse(json);
  if (!parsed.success) return fail(parsed.error);
  const file = parsed.data;
  const built = parseBoard(file.board);
  if (!built.ok) return built;
  const { board } = built;
  const errors = checkCast(file, board.size);
  const room = board.rooms.find(({ id }) => id === file.crimeRoom);
  if (!room)
    errors.push(`crimeRoom: room "${file.crimeRoom}" is not on the board`);
  const cast = new Map<string, (typeof file.cast)[number]>(
    file.cast.map(member => [member.id, member]),
  );
  for (const id of Object.keys(file.tails ?? {}))
    if (!cast.has(id)) errors.push(`tails: "${id}" is not in the cast`);
  if (errors.length > 0) return { ok: false, errors };

  const target = cast.get(file.target)!;
  const name = (id: string) => {
    const member = cast.get(id)!;
    return member.name ?? NAMES[member.character];
  };
  if (!canFill(board, file.crimeRoom, !isPerson(target.character)))
    errors.push(
      `crimeRoom: no placement puts ${name(file.target)} and ${name(file.culprit)} alone in the ${room!.name}, one cast member per row and column`,
    );
  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, template: { ...file, board } };
};

export type TailsResult =
  | { ok: true; tails: Tails }
  | { ok: false; errors: string[] };

export const parseTails = (json: unknown): TailsResult => {
  const parsed = TailsFileSchema.safeParse(json);
  return parsed.success ? { ok: true, tails: parsed.data } : fail(parsed.error);
};
