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
  type ClueType,
  type Incident,
  type IncidentFile,
  SEVERITIES,
  type Severity,
  TARGET_CLUE_TYPES,
  parseIncident,
} from './incident';
import {
  type MarkingRecord,
  type MarkingTechnique,
  sheetOf,
  solveByMarking,
} from './marking';
import { isTheirOwn } from './named';
import { STATEMENT_LENGTH, draftStatement } from './phrases';
import {
  HARDEST,
  MAX_WHAT_IFS,
  MIN_CHAIN,
  MIN_OPENING,
  chainOf,
  footholdsOf,
  fromOwnStatement,
  longestChainOf,
  neededFor,
  needsFoothold,
  openingOf,
  playability,
} from './playable';
import { allCells, clueStatus, refusingAt, roomAt } from './rules';
import { spareClues } from './solutions';
import { givesCulpritAway, soundness } from './validate';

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

/** Seeds tried, the given one included */
const TRIES = 100;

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

const NEGATIVE: readonly ClueType[] = [
  'notInRoom',
  'notBesideFurniture',
  'differentRoomFrom',
];

const isNegative = (clue: Clue) => NEGATIVE.includes(clue.type);

/**
 * What a draft may say. A room count marks nothing unless the room is
 * empty, and "a chair" reads as either kind where office chairs stand too
 */
const mayDraft = (incident: Incident) => {
  const twoKinds = incident.board.furniture.some(
    piece => piece.type === 'officeChair',
  );
  return (clue: Clue) =>
    TIERS[incident.severity].includes(CLUE_TIERS[clue.type]) &&
    (clue.type !== 'roomCount' || clue.count === 0) &&
    !(twoKinds && 'furniture' in clue && clue.furniture === 'chair');
};

const withClues = (incident: Incident, clues: readonly Clue[]): Incident => ({
  ...incident,
  clues,
});

const placedIn = ({ steps }: MarkingRecord) =>
  steps.filter(step => step.marks.kind === 'place').length;

/** Before anyone can be placed, X marks are the only sign of getting somewhere */
const crossedIn = ({ steps }: MarkingRecord) =>
  steps.reduce(
    (sum, { marks }) => sum + (marks.kind === 'cross' ? marks.cells.length : 0),
    0,
  );

const easierThan = (severity: Severity): MarkingTechnique | null => {
  const easier = SEVERITIES[SEVERITIES.indexOf(severity) - 1];
  return easier === undefined || easier === 'onboarding'
    ? null
    : HARDEST[easier];
};

/**
 * How close statements are to an incident of the severity: how far the
 * marking solver gets, whether an easier severity's techniques would do,
 * and whether the start is a chain. Weights found by trying them on the
 * ten templates
 */
const closeness = (incident: Incident, clues: readonly Clue[]): number => {
  const { severity, cast } = incident;
  const drafted = withClues(incident, clues);
  const record = solveByMarking(
    drafted,
    HARDEST[severity],
    MAX_WHAT_IFS,
    SEARCH_FACTS,
  );
  const easier = easierThan(severity);
  const tooEasy =
    record.solved && easier && solveByMarking(drafted, easier).solved;
  const opening = openingOf(drafted, HARDEST[severity]);
  const chain = {
    onboarding: () => MIN_CHAIN,
    'SEV-4': () => longestChainOf(drafted, record.steps),
    'SEV-3': () => chainOf(drafted, record.steps),
    'SEV-2': () => chainOf(drafted, record.steps),
    'SEV-1': () => chainOf(drafted, record.steps),
  }[severity]();
  const own = fromOwnStatement(drafted).length;
  const foothold = !needsFoothold(severity) || footholdsOf(drafted).length > 0;
  const tooMany = Math.max(0, own - Math.floor(cast.length / 2));
  const unused = record.solved
    ? clues.length - neededFor(drafted, record.steps).clues.size
    : 0;
  const spare = record.solved ? spareClues(drafted).length : 0;
  return (
    placedIn(record) * 10 +
    crossedIn(record) / 2 +
    (tooEasy ? -15 : 0) +
    Math.min(chain, MIN_CHAIN) * 16 +
    Math.min(opening, MIN_OPENING) * 12 +
    (foothold ? 16 : 0) -
    tooMany * 16 -
    unused * 8 -
    spare * SPARE_COST -
    (clues.length - cast.length) * 2 -
    Math.max(0, clues.filter(isNegative).length - 1) * 10
  );
};

/**
 * Facts the search holds at once. Every further one multiplies the "what if"s
 * to try: with two, a SEV-1 seed took over 90 seconds, with one a few. No
 * draft gets past the final check with more than its severity allows
 */
const SEARCH_FACTS = 1;

/**
 * Tried on four floor plans each: of 2000 SEV-4 seeds 37 instead of 23 give
 * a draft with at most one spare statement, of 1600 SEV-3 seeds 18 instead
 * of 5. A higher cost finds no more of those, and far fewer drafts at all
 */
const SPARE_COST = 2;

/** Changes tried per draft */
const CHANGES = 200;

/** How large a loss a change may bring at the start, shrinking to none at the end */
const STEP_BACK = 4;

/** Statements beyond one per person that a draft may start out with */
const SPARE = 2;

/**
 * Simulated annealing: a statement for everyone, then one change at a
 * time, kept when it is better, or a little worse early on, since most
 * dead ends are two changes away from a way out
 */
const pickClues = (
  incident: Incident,
  candidates: readonly Clue[],
  next: Random,
): Clue[] | null => {
  const { cast } = incident;
  // The solver places someone with one cell left first of all, so a
  // statement that leaves only one breaks the chain by itself. Only the
  // easy severities start that way
  const leads = candidates.filter(
    clue =>
      needsFoothold(incident.severity) ||
      sheetOf(withClues(incident, [clue])).direct.get(clue.subject)!.cells
        .length > 1,
  );
  const about = (id: CastId) => leads.filter(clue => isTheirOwn(clue, id));
  if (cast.some(({ id }) => about(id).length === 0)) return null;
  const footholds = needsFoothold(incident.severity)
    ? cast.flatMap(({ id }) =>
        about(id).filter(
          clue => footholdsOf(withClues(incident, [clue])).length > 0,
        ),
      )
    : [];
  if (needsFoothold(incident.severity) && footholds.length === 0) return null;
  const first = footholds.length > 0 ? pick(next, footholds) : null;
  let clues = cast.map(({ id }) =>
    first?.subject === id ? first : pick(next, about(id)),
  );
  let score = closeness(incident, clues);
  let best = { clues, score };
  for (let n = 0; n < CHANGES; n++) {
    const changed = [...clues];
    const roll = next();
    if (roll < 0.15 && clues.length < cast.length + SPARE)
      changed.push(pick(next, leads));
    else {
      const i = Math.floor(next() * changed.length);
      if (changed[i] === first) continue;
      const { subject } = changed[i]!;
      if (roll < 0.3 && statementsOf(clues, subject) > 1) changed.splice(i, 1);
      else changed[i] = pick(next, about(subject));
    }
    if (
      new Set(changed).size < changed.length ||
      cast.some(
        ({ id }) =>
          statementsOf(changed, id) > MAX_STATEMENTS || !named(changed, id),
      )
    )
      continue;
    const reached = closeness(incident, changed);
    const patience = STEP_BACK * (1 - n / CHANGES);
    if (reached < score && next() >= Math.exp((reached - score) / patience))
      continue;
    clues = changed;
    score = reached;
    if (score > best.score) best = { clues, score };
  }
  return best.clues;
};

const statementsOf = (clues: readonly Clue[], id: CastId) =>
  clues.filter(clue => clue.subject === id).length;

const named = (clues: readonly Clue[], id: CastId) =>
  clues.some(clue => isTheirOwn(clue, id));

const faultsOf = (incident: Incident) => {
  const faults = soundness(incident);
  if (faults.length > 0) return faults;
  if (incident.clues.filter(isNegative).length > 1)
    return ['clues: more than one "not" statement'];
  return playability(incident).faults;
};

/** Without the second statements it can do without */
const trimmed = (incident: Incident, clues: readonly Clue[]): Clue[] => {
  let left = [...clues];
  for (const clue of clues) {
    const without = left.filter(other => other !== clue);
    if (
      named(without, clue.subject) &&
      solveByMarking(withClues(incident, without), HARDEST[incident.severity])
        .solved &&
      faultsOf(withClues(incident, without)).length === 0
    )
      left = without;
  }
  return left;
};

/**
 * The guide's wishes as one number, to choose between sound drafts: few
 * and different statements that leave a handful of cells, readings small
 * enough to see, few cells to note for one person, more than one way on, and a culprit who falls late
 */
export const wishes = (incident: Incident): number => {
  const { clues, cast, culprit } = incident;
  const { record, open, needed } = playability(incident);
  const placements = record.steps.flatMap(({ marks }) =>
    marks.kind === 'place' ? [marks.member] : [],
  );
  const readings = record.steps.flatMap(({ because }, i) =>
    because.kind === 'person' && needed.has(i) ? [because.cells.length] : [],
  );
  const noted = record.steps.flatMap(({ marks }, i) =>
    marks.kind === 'narrow' && needed.has(i) ? [marks.cells.length] : [],
  );
  const starts = [...sheetOf(incident).direct.values()].map(
    ({ cells }) => cells.length,
  );
  const given = fromOwnStatement(incident).length;
  const lines = clues.filter(clue => clue.type === 'rowOrColumn').length;
  return (
    -4 * (clues.length - cast.length) -
    4 * clues.filter(isNegative).length +
    new Set(clues.map(clue => clue.type)).size * 2 -
    Math.max(0, lines - 1) * 2 +
    starts.filter(n => n >= 2 && n <= 5).length * 2 -
    Math.max(0, given - 1) * 3 -
    readings.reduce((sum, n) => sum + Math.max(0, n - 4), 0) -
    Math.max(0, Math.max(0, ...noted) - 3) * 2 -
    open.filter(n => n < 2).length +
    (placements.indexOf(culprit) / (cast.length - 1)) * 5
  );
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
  const candidates = candidateClues(solved).filter(mayDraft(solved));
  const picked = pickClues(solved, candidates, next);
  if (!picked)
    return {
      ok: false,
      reason: 'nothing to say about someone, or nobody to start with',
    };
  const found = faultsOf(withClues(solved, picked)).filter(
    fault => !fault.includes('never used'),
  );
  if (found.length > 0) return { ok: false, reason: found.join('; ') };
  const order = brief.cast.map(({ id }) => id);
  const clues = trimmed(solved, picked).toSorted(
    (a, b) => order.indexOf(a.subject) - order.indexOf(b.subject),
  );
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
  const faults = parsed.ok ? faultsOf(parsed.incident) : parsed.errors;
  return faults.length > 0
    ? { ok: false, reason: faults.join('; ') }
    : { ok: true, file };
};

const wishesOf = (file: IncidentFile) => {
  const parsed = parseIncident(file);
  if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
  return wishes(parsed.incident);
};

/**
 * Drafts an incident from a floor plan template read by `parseTemplate`
 * (spec, Generator): of the seeds from `seed` on, the sound draft that
 * meets the most wishes. The file names the seed it came from; that seed
 * with `tries: 1` gives the same draft again. Statements carry the
 * characters' `tails` (`parseTails`) and the template's own
 */
export const generate = (
  file: TemplateFile,
  {
    seed,
    template,
    tails = {},
    tries = TRIES,
  }: { seed: number; template: string; tails?: Tails; tries?: number },
): Generated => {
  let best: { result: Generated; score: number } | null = null;
  let reason = 'no attempt';
  for (let n = 0; n < tries; n++) {
    const result = draft(file, (seed + n) >>> 0, template, tails);
    if (!result.ok) {
      ({ reason } = result);
      continue;
    }
    const score = wishesOf(result.file);
    if (!best || score > best.score) best = { result, score };
  }
  return (
    best?.result ?? {
      ok: false,
      reason: `no draft in ${tries} seeds from ${seed}, last: ${reason}`,
    }
  );
};
