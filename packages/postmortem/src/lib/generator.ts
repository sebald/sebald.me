import {
  type Tail,
  type Tails,
  type TemplateFile,
  tailFits,
} from '../incidents/template';
import {
  type Board,
  FURNITURE,
  type FurnitureType,
  type Position,
} from './board';
import { isPerson } from './cast';
import {
  CLUE_TIERS,
  type CastId,
  type Clue,
  type ClueTier,
  type Incident,
  type IncidentFile,
  SEVERITIES,
  type Severity,
  TARGET_CLUE_TYPES,
  parseIncident,
} from './incident';
import { STATEMENT_LENGTH, draftStatement } from './phrases';
import { rateRecord } from './rating';
import { allCells, clueStatus, refusingAt, roomAt } from './rules';
import { findSolutions } from './solutions';
import { solveFrom } from './solver';
import { givesCulpritAway, namesSubject, validate } from './validate';

export type Generated =
  | { ok: true; file: IncidentFile }
  | { ok: false; reason: string };

const TIERS: Record<Severity, readonly ClueTier[]> = {
  onboarding: [1],
  'SEV-4': [1, 2],
  'SEV-3': [1, 2, 3],
  'SEV-2': [1, 2, 3],
  'SEV-1': [1, 2, 3],
};

/** Statements per cast member, at most (spec, Generator step 4) */
const MAX_STATEMENTS = 2;

/** Seeds tried after the given one before the generator gives up */
const ATTEMPTS = 200;

/** mulberry32: small, seedable, the same sequence on every machine */
const random = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

type Random = () => number;

const pick = <T>(next: Random, items: readonly T[]): T =>
  items[Math.floor(next() * items.length)]!;

const shuffled = <T>(next: Random, items: readonly T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
};

const sameLine = (a: Position, b: Position) => a[0] === b[0] || a[1] === b[1];

/**
 * Spec step 2: target and culprit together in one room, everyone else
 * one per row and column outside it
 */
const placeCast = (
  shell: Incident,
  crimeRoom: string,
  next: Random,
): Map<CastId, Position> | null => {
  const { board, target, culprit } = shell;
  const free = (id: CastId) =>
    allCells(board).filter(cell => refusingAt(shell, id, cell) === null);
  const inCrimeRoom = free(target).filter(t => roomAt(board, t) === crimeRoom);
  const pairs = inCrimeRoom.flatMap(t =>
    free(culprit)
      .filter(c => roomAt(board, c) === roomAt(board, t) && !sameLine(t, c))
      .map(c => [t, c] as const),
  );
  const rest = shell.suspects
    .map(member => member.id)
    .filter(id => id !== culprit);
  for (const [t, c] of shuffled(next, pairs)) {
    const placed = new Map<CastId, Position>([
      [target, t],
      [culprit, c],
    ]);
    if (fillRest(shell, placed, rest, roomAt(board, t), next)) return placed;
  }
  return null;
};

const fillRest = (
  shell: Incident,
  placed: Map<CastId, Position>,
  rest: readonly CastId[],
  room: string,
  next: Random,
): boolean => {
  const { board } = shell;
  const free = (id: CastId) =>
    allCells(board).filter(cell => refusingAt(shell, id, cell) === null);
  const fill = (i: number): boolean => {
    if (i === rest.length) return true;
    const id = rest[i]!;
    const taken = [...placed.values()];
    const options = free(id).filter(
      cell =>
        roomAt(board, cell) !== room && !taken.some(at => sameLine(at, cell)),
    );
    for (const cell of shuffled(next, options)) {
      placed.set(id, cell);
      if (fill(i + 1)) return true;
      placed.delete(id);
    }
    return false;
  };
  return fill(0);
};

const everyClue = (incident: Incident): Omit<Clue, 'text'>[] => {
  const { board } = incident;
  const ids = incident.cast.map(member => member.id);
  const rooms = board.rooms.map(room => room.id);
  const types = [...new Set(board.furniture.map(piece => piece.type))];
  const seats = types.filter(
    (type): type is FurnitureType => FURNITURE[type].seat,
  );
  const lines = Array.from({ length: board.size }, (_, i) => i + 1);
  return ids.flatMap(subject => [
    ...rooms.flatMap(room => [
      { subject, type: 'inRoom' as const, room },
      { subject, type: 'notInRoom' as const, room },
      { subject, type: 'alone' as const, room },
      ...[0, 1, 2, 3].map(count => ({
        subject,
        type: 'roomCount' as const,
        room,
        count,
      })),
    ]),
    { subject, type: 'byWindow' as const },
    { subject, type: 'alone' as const, room: null },
    ...seats.map(furniture => ({
      subject,
      type: 'onFurniture' as const,
      furniture,
    })),
    ...lines.flatMap(index => [
      { subject, type: 'rowOrColumn' as const, axis: 'row' as const, index },
      { subject, type: 'rowOrColumn' as const, axis: 'column' as const, index },
    ]),
    ...types.flatMap(furniture => [
      { subject, type: 'besideFurniture' as const, furniture },
      { subject, type: 'notBesideFurniture' as const, furniture },
    ]),
    ...ids
      .filter(other => other !== subject)
      .flatMap(other => [
        { subject, type: 'sameRoomAs' as const, other },
        { subject, type: 'differentRoomFrom' as const, other },
        { subject, type: 'besidePerson' as const, other },
        { subject, type: 'aloneWith' as const, other },
        ...(['above', 'below', 'left', 'right'] as const).map(direction => ({
          subject,
          type: 'relativePosition' as const,
          other,
          direction,
        })),
      ]),
  ]);
};

/**
 * Spec step 3: every clue that is true of the incident's solution, may be
 * said about its subject and gives nothing away, with a drafted statement
 */
export const candidateClues = (incident: Incident): Clue[] =>
  everyClue(incident)
    .map(clue => ({ ...clue, text: '' }) as Clue)
    .filter(
      clue =>
        (clue.subject !== incident.target ||
          TARGET_CLUE_TYPES.includes(clue.type)) &&
        clueStatus(incident, clue, incident.solution) === 'holds' &&
        !givesCulpritAway(incident, clue),
    )
    .map(clue => ({ ...clue, text: draftStatement(incident, clue) }));

const withClues = (incident: Incident, clues: readonly Clue[]): Incident => ({
  ...incident,
  clues,
});

/**
 * Solutions still open that a new statement must rule out at least one of,
 * so no statement is spent on nothing; 50 keeps a pick fast on 6×6
 */
const RIVALS = 50;

const sameSolution = (
  a: ReadonlyMap<CastId, Position>,
  b: ReadonlyMap<CastId, Position>,
) =>
  [...a].every(([id, at]) => {
    const other = b.get(id)!;
    return other[0] === at[0] && other[1] === at[1];
  });

const unique = (incident: Incident) => findSolutions(incident, 2).length === 1;

const statementsOf = (clues: readonly Clue[], id: CastId) =>
  clues.filter(clue => clue.subject === id).length;

const named = (clues: readonly Clue[], id: CastId) =>
  clues.some(clue => namesSubject(clue, id));

/**
 * Room for one more statement about the clue's subject: at most one room
 * count each, which leaves a place for a statement that names them
 */
const fits = (clues: readonly Clue[], clue: Clue) =>
  statementsOf(clues, clue.subject) < MAX_STATEMENTS &&
  (clue.type !== 'roomCount' ||
    !clues.some(
      other => other.subject === clue.subject && other.type === 'roomCount',
    ));

/** Spec step 4: clues until the solution is the only one, a statement for everyone */
const pickClues = (
  incident: Incident,
  candidates: readonly Clue[],
  next: Random,
): Clue[] | null => {
  const ids = incident.cast.map(member => member.id);
  let pool = shuffled(next, candidates);
  const clues: Clue[] = [];
  const take = (clue: Clue) => {
    clues.push(clue);
    pool = pool.filter(other => other !== clue);
  };
  const open = () => pool.filter(clue => fits(clues, clue));
  for (;;) {
    const others = findSolutions(withClues(incident, clues), RIVALS).filter(
      solution => !sameSolution(solution, incident.solution),
    );
    if (others.length === 0) break;
    const cuts = (clue: Clue) =>
      others.some(other => clueStatus(incident, clue, other) === 'broken');
    const available = open().filter(cuts);
    if (available.length === 0) return null;
    const fresh = available.filter(c => statementsOf(clues, c.subject) === 0);
    take((fresh.length > 0 ? fresh : available)[0]!);
  }
  for (const id of ids) {
    if (named(clues, id)) continue;
    const clue = open().find(c => namesSubject(c, id));
    if (!clue) return null;
    take(clue);
  }
  return clues;
};

/** A draft's place in `SEVERITIES`, past the end when it needs guessing */
const hardness = (incident: Incident, clues: readonly Clue[]) => {
  const drafted = withClues(incident, clues);
  const record = solveFrom(drafted, new Map());
  return record.solved
    ? SEVERITIES.indexOf(rateRecord(drafted, record).severity)
    : SEVERITIES.length;
};

/** Statements tried per easing step: a solve each, so a draft stays under a second */
const EASE_TRIES = 30;

/**
 * Spec steps 5 and 6: a draft too hard for its severity gets the statement
 * that eases it, then statements go while the solution stays the only one
 * and the draft no harder than asked; trimming alone overshoots to SEV-1
 */
const tune = (
  incident: Incident,
  candidates: readonly Clue[],
  picked: readonly Clue[],
  severity: Severity,
  next: Random,
): Clue[] | null => {
  const goal = SEVERITIES.indexOf(severity);
  let clues = [...picked];
  let current = hardness(incident, clues);
  while (current > goal) {
    const open = shuffled(
      next,
      candidates.filter(clue => !clues.includes(clue) && fits(clues, clue)),
    ).slice(0, EASE_TRIES);
    const eased = open
      .map(clue => ({ clue, rank: hardness(incident, [...clues, clue]) }))
      .filter(({ rank }) => rank < current)
      .sort((a, b) => b.rank - a.rank)[0];
    if (!eased) return null;
    clues = [...clues, eased.clue];
    current = eased.rank;
  }
  for (const clue of shuffled(next, clues)) {
    if (statementsOf(clues, clue.subject) < 2) continue;
    const without = clues.filter(other => other !== clue);
    if (!named(without, clue.subject)) continue;
    if (!unique(withClues(incident, without))) continue;
    const rank = hardness(incident, without);
    if (rank > goal) continue;
    clues = without;
    current = rank;
  }
  return current === goal ? clues : null;
};

const tailed = (
  clue: Clue,
  tails: readonly Tail[],
  board: Board,
): readonly string[] =>
  tails
    .filter(tail => tailFits(tail, clue, board))
    .map(tail => `${clue.text.slice(0, -1)}, ${tail.text}.`)
    .filter(text => text.length < STATEMENT_LENGTH);

/**
 * One tailed statement per cast member, so a gag never repeats in an
 * incident; the hand edit may move it or pick another (spec, Statements)
 */
const withTails = (
  clues: readonly Clue[],
  tailsOf: (id: CastId) => readonly Tail[],
  board: Board,
  next: Random,
): Clue[] => {
  const result = [...clues];
  for (const id of new Set(clues.map(clue => clue.subject))) {
    const options = result.flatMap((clue, i) =>
      clue.subject === id
        ? tailed(clue, tailsOf(id), board).map(text => ({ i, text }))
        : [],
    );
    if (options.length === 0) continue;
    const { i, text } = pick(next, options);
    result[i] = { ...result[i]!, text };
  }
  return result;
};

const draft = (
  { crimeRoom, tails: own = {}, ...brief }: TemplateFile,
  seed: number,
  template: string,
  tails: Tails,
): Generated => {
  const next = random(seed);
  const shell = parseIncident({
    ...brief,
    clues: [{ subject: brief.target, type: 'byWindow', text: '.' }],
    solution: Object.fromEntries(
      [...brief.cast].map((member, i) => [member.id, [i + 1, i + 1]]),
    ),
    generator: null,
  });
  if (!shell.ok) return { ok: false, reason: shell.errors.join('\n') };
  const solution = placeCast(shell.incident, crimeRoom, next);
  if (!solution)
    return {
      ok: false,
      reason: `room ${crimeRoom} cannot hold target and culprit`,
    };
  const solved = { ...shell.incident, solution, clues: [] };
  const allowed = TIERS[brief.severity];
  const candidates = candidateClues(solved).filter(clue =>
    allowed.includes(CLUE_TIERS[clue.type]),
  );
  const picked = pickClues(solved, candidates, next);
  if (!picked)
    return { ok: false, reason: 'the clues ran out before one solution' };
  const clues = tune(solved, candidates, picked, brief.severity, next);
  if (!clues) return { ok: false, reason: `does not rate ${brief.severity}` };
  const tailsOf = (id: CastId) => {
    const member = brief.cast.find(member => member.id === id)!;
    return [
      ...(isPerson(member.character) ? (tails[member.character] ?? []) : []),
      ...(own[member.id] ?? []),
    ];
  };
  const file: IncidentFile = {
    ...brief,
    clues: withTails(clues, tailsOf, solved.board, next),
    solution: Object.fromEntries(solution) as IncidentFile['solution'],
    generator: { seed, template },
  };
  const parsed = parseIncident(file);
  const faults = parsed.ok ? validate(parsed.incident) : parsed.errors;
  return faults.length > 0
    ? { ok: false, reason: faults.join('; ') }
    : { ok: true, file };
};

/**
 * Drafts an incident from a floor plan template read by `parseTemplate`
 * (spec, Generator): from `seed` on, the first seed whose draft is sound
 * and rates the template's severity. Statements carry the characters'
 * `tails` (`parseTails`) and the template's own
 */
export const generate = (
  file: TemplateFile,
  {
    seed,
    template,
    tails = {},
  }: { seed: number; template: string; tails?: Tails },
): Generated => {
  let last: Generated = { ok: false, reason: 'no attempt' };
  for (let n = 0; n < ATTEMPTS; n++) {
    last = draft(file, (seed + n) >>> 0, template, tails);
    if (last.ok) return last;
  }
  return {
    ok: false,
    reason: `no draft in ${ATTEMPTS} seeds from ${seed}, last: ${last.reason}`,
  };
};
