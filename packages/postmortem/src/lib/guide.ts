import {
  type Beat,
  type BeatGoal,
  type BeatMistake,
  type BeatTarget,
  DAY_ONE_BEATS,
} from '../incidents/day-one';
import type { Position } from './board';
import type { CastId, Incident } from './incident';
import type { BoardState } from './play';
import { hasCell, samePosition } from './position';
import type { PressRefusal } from './press';
import { clueStatus } from './rules';

/** Something the player did, as Day One's ghost hears it */
export type Moment =
  | { kind: 'look'; position: Position }
  | { kind: 'refuse'; member: CastId | null; refusal: PressRefusal }
  /** The bubble's own button */
  | { kind: 'next' };

const goalOf = (beat: Beat): BeatGoal | null =>
  beat.move.kind === 'do' ? beat.move.goal : null;

const shown = (goal: BeatGoal | null, board: BoardState) => {
  if (goal?.kind === 'cross') return hasCell(board.crossed, goal.cell);
  if (goal?.kind !== 'place') return false;
  const at = board.placements.get(goal.member);
  return at !== undefined && samePosition(at, goal.cell);
};

const isRefusal = (
  { member, because }: Extract<BeatGoal, { kind: 'refuse' }>,
  moment: Extract<Moment, { kind: 'refuse' }>,
) => {
  if (moment.member !== member) return false;
  const { refusal } = moment;
  return because.kind === 'furniture'
    ? refusal.reason === 'furniture' && refusal.furniture === because.furniture
    : refusal.reason === 'row' || refusal.reason === 'column';
};

/** The board showed the goal before the beat could ask for it */
const isAlready = (beat: Beat, board: BoardState) =>
  beat.already !== undefined && shown(goalOf(beat), board);

const finishes = (moment: Moment, beat: Beat, board: BoardState) => {
  const goal = goalOf(beat);
  switch (moment.kind) {
    case 'next':
      return goal === null || isAlready(beat, board);
    case 'look':
      return goal?.kind === 'look' && samePosition(goal.cell, moment.position);
    case 'refuse':
      return (
        goal?.kind === 'refuse' &&
        isRefusal(goal, moment) &&
        !(goal.offBoard && board.placements.has(goal.member))
      );
  }
};

/**
 * How many beats are done once `moment` happened on `board`, from `done`:
 * a moment finishes at most the beat at hand, then every beat the board
 * already shows is passed over, up to one that has something to say about it
 */
export const advance = (
  board: BoardState,
  done: number,
  moment?: Moment,
  /** The board before a move: only a move that brings the goal about passes a beat with `already` */
  was?: BoardState,
): number => {
  let next = done;
  const beat = DAY_ONE_BEATS[next];
  if (beat && moment && finishes(moment, beat, board)) next++;
  for (let at = DAY_ONE_BEATS[next]; at; at = DAY_ONE_BEATS[next]) {
    if (!shown(goalOf(at), board)) break;
    const isMove = next === done && !(was && isAlready(at, was));
    if (at.already && !isMove) break;
    next++;
  }
  return next;
};

/** The beat on show. The last one stays until Day One is resolved, so Undo at the ending's question comes back to it */
export const beatAt = (done: number, board?: BoardState): Beat | null => {
  const beat = DAY_ONE_BEATS[done];
  if (!beat) return null;
  return board && isAlready(beat, board) ? beat.already! : beat;
};

const isMade = (
  { when }: BeatMistake,
  incident: Incident,
  board: BoardState,
) => {
  if (when.kind === 'crossed')
    return when.cells.some(cell => hasCell(board.crossed, cell));
  const at = board.placements.get(when.member);
  if (when.kind === 'missing') return !at;
  if (!at) return false;
  if (when.kind === 'placed') return true;
  if (when.kind === 'blocks')
    return when.cells.some(
      ([row, column]) => at[0] === row || at[1] === column,
    );
  if (when.kind === 'at') return samePosition(at, when.cell);
  if (when.unless && samePosition(at, when.unless)) return false;
  return (
    clueStatus(incident, incident.clues[when.clue]!, board.placements) ===
    'broken'
  );
};

/** What the ghost says instead of the beat, as long as the board shows it */
export const mistakeOn = (
  beat: Beat,
  incident: Incident,
  board: BoardState,
  /** Whether the beat only just came up on this board */
  { isNew = false } = {},
): BeatMistake | null =>
  beat.mistakes?.find(
    mistake =>
      !(isNew && mistake.afterOwnLine) && isMade(mistake, incident, board),
  ) ?? null;

/** Who the player has to move to put it right, or null where it is about an X */
export const askedFor = ({ when }: BeatMistake): CastId | null =>
  when.kind === 'crossed' ? null : when.member;

/**
 * While the ghost asks for someone, nobody else can be picked: they could be
 * put where that one has to go, and the ghost would ask for the impossible
 */
export const canPick = (
  beat: Beat | null,
  member: CastId,
  mistake: BeatMistake | null = null,
): boolean => {
  if (beat === null) return true;
  const asked = mistake && askedFor(mistake);
  return asked ? asked === member : beat.pickable.includes(member);
};

/**
 * Whether to let go of `member`: they can't be picked in this beat, or they
 * are in place and it is about something else, so the next press on the board
 * would move them. With a mistake on the board they stay picked, for the next
 * try
 */
export const isDone = (
  beat: Beat | null,
  board: BoardState,
  member: CastId,
  mistake: BeatMistake | null,
): boolean => {
  if (beat === null) return false;
  if (!canPick(beat, member, mistake)) return true;
  const goal = goalOf(beat);
  const isAbout = goal !== null && 'member' in goal && goal.member === member;
  return !isAbout && board.placements.has(member) && mistake === null;
};

/** Whether a press only shows a cell: nobody is picked, placed or moved by it */
export const onlyLooks = (beat: Beat | null): boolean =>
  beat !== null && goalOf(beat)?.kind === 'look';

/** What a press on this cell is told in this beat, where it has its own word for it */
export const noteOn = (
  beat: Beat | null,
  position: Position,
): string | undefined =>
  beat?.move.kind === 'do'
    ? beat.notes?.find(({ cells }) => hasCell(cells, position))?.say
    : undefined;

/** The beat's own word for a press with nobody picked, unless the ghost asks for someone else first */
export const idleOn = (
  beat: Beat,
  mistake: BeatMistake | null,
): string | undefined => {
  if (beat.move.kind !== 'do') return undefined;
  const { goal } = beat.move;
  const asked = mistake && askedFor(mistake);
  const isAbout = 'member' in goal && goal.member === asked;
  return asked && !isAbout ? undefined : beat.idle;
};

/** The X comes with the first beat that asks for one */
export const crossingFrom = DAY_ONE_BEATS.findIndex(
  beat => goalOf(beat)?.kind === 'cross',
);

/** The cells a target lights up, none for what is not on the floor */
export const cellsOf = (target: BeatTarget): readonly Position[] =>
  target.kind === 'cells' ? target.cells : [];

/** What the beat asks the player to press, which nothing may hide */
export const goalCell = (beat: Beat): Position | null => {
  const goal = goalOf(beat);
  return goal && 'cell' in goal ? goal.cell : null;
};

/** What the ghost points out with its words; of the cells with an X too many only those that have one */
export const pointedOutBy = (
  says: Beat | BeatMistake,
  board: BoardState,
): readonly BeatTarget[] => {
  if ('targets' in says) return says.targets;
  const { target, when } = says;
  if (!target) return [];
  return when.kind === 'crossed' && target.kind === 'cells'
    ? [
        {
          ...target,
          cells: target.cells.filter(c => hasCell(board.crossed, c)),
        },
      ]
    : [target];
};
