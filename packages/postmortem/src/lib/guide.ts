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
import type { PressRefusal } from './press';
import { allCells, clueStatus, samePosition } from './rules';

/** Something the player did, as Day One's ghost hears it */
export type Moment =
  | { kind: 'look'; position: Position }
  | { kind: 'refuse'; refusal: PressRefusal }
  /** The bubble's own button */
  | { kind: 'next' }
  /** The ghost asks who it was: everyone is in the right place */
  | { kind: 'fits' };

const goalOf = (beat: Beat): BeatGoal | null =>
  beat.move.kind === 'do' ? beat.move.goal : null;

const has = (cells: readonly Position[], cell: Position) =>
  cells.some(other => samePosition(other, cell));

const shown = (goal: BeatGoal | null, board: BoardState) => {
  if (goal?.kind === 'cross') return has(board.crossed, goal.cell);
  if (goal?.kind !== 'place') return false;
  const at = board.placements.get(goal.member);
  return at !== undefined && samePosition(at, goal.cell);
};

const finishes = (moment: Moment, beat: Beat) => {
  const goal = goalOf(beat);
  switch (moment.kind) {
    case 'next':
      return goal === null;
    case 'look':
      return goal?.kind === 'look' && samePosition(goal.cell, moment.position);
    case 'refuse':
      return (
        goal?.kind === 'refuse' &&
        moment.refusal.reason === 'furniture' &&
        moment.refusal.furniture === goal.furniture
      );
    // Not read off the board: that would tell before the ghost does
    case 'fits':
      return goal?.kind === 'fits';
  }
};

/**
 * How many beats are done once `moment` happened on `board`, from `done`:
 * a moment finishes at most the beat at hand, then every beat the board
 * already shows is passed over
 */
export const advance = (
  board: BoardState,
  done: number,
  moment?: Moment,
): number => {
  let next = done;
  const beat = DAY_ONE_BEATS[next];
  if (beat && moment && finishes(moment, beat)) next++;
  while (DAY_ONE_BEATS[next] && shown(goalOf(DAY_ONE_BEATS[next]!), board))
    next++;
  return next;
};

/** The beat on show; while the ghost doesn't ask who it was, that waits behind the one before */
export const beatAt = (done: number, asking: boolean): Beat | null => {
  const beat = DAY_ONE_BEATS[done];
  if (!beat) return null;
  return goalOf(beat)?.kind === 'name' && !asking
    ? DAY_ONE_BEATS[done - 1]!
    : beat;
};

const isMade = (
  { when }: BeatMistake,
  incident: Incident,
  board: BoardState,
) => {
  if (when.kind === 'crossed')
    return when.cells.some(cell => has(board.crossed, cell));
  const at = board.placements.get(when.member);
  if (when.kind === 'missing') return !at;
  if (!at) return false;
  if (when.kind === 'placed') return true;
  return when.kind === 'at'
    ? samePosition(at, when.cell)
    : clueStatus(incident, incident.clues[when.clue]!, board.placements) ===
        'broken';
};

/** What the ghost says instead of the beat, as long as the board shows it */
export const mistakeOn = (
  beat: Beat,
  incident: Incident,
  board: BoardState,
): BeatMistake | null =>
  beat.mistakes?.find(mistake => isMade(mistake, incident, board)) ?? null;

/**
 * Whether to let go of `member` where the beat asks for an X: picked and
 * already in place, the press on the cell meant for the X would move them.
 * With a mistake on the board they stay picked, for the next try
 */
export const isDone = (
  beat: Beat | null,
  incident: Incident,
  board: BoardState,
  member: CastId,
): boolean =>
  beat !== null &&
  goalOf(beat)?.kind === 'cross' &&
  board.placements.has(member) &&
  mistakeOn(beat, incident, board) === null;

/** The X comes with the first beat that asks for one */
export const crossingFrom = DAY_ONE_BEATS.findIndex(
  beat => goalOf(beat)?.kind === 'cross',
);

/** The cells a target lights up, none for what is not on the floor */
export const cellsOf = (
  target: BeatTarget,
  incident: Incident,
  board: BoardState,
): readonly Position[] => {
  if (target.kind === 'cells') return target.cells;
  if (target.kind !== 'lines') return [];
  const at = board.placements.get(target.of);
  if (!at) return [];
  return allCells(incident.board).filter(
    ([row, column]) => row === at[0] || column === at[1],
  );
};

/** What the beat asks the player to press, which nothing may hide */
export const goalCell = (beat: Beat): Position | null => {
  const goal = goalOf(beat);
  return goal && 'cell' in goal ? goal.cell : null;
};

export const canPick = (beat: Beat | null, member: CastId) =>
  beat === null || beat.pickable.includes(member);

/** What the ghost points out with its words; of the cells with an X too many only those that have one */
export const pointedOutBy = (
  says: Beat | BeatMistake,
  board: BoardState,
): readonly BeatTarget[] => {
  if ('targets' in says) return says.targets;
  const { target, when } = says;
  if (!target) return [];
  return when.kind === 'crossed' && target.kind === 'cells'
    ? [{ ...target, cells: target.cells.filter(c => has(board.crossed, c)) }]
    : [target];
};
