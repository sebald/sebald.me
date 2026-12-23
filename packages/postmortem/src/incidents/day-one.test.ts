import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Position } from '../lib/board';
import { brokenClues } from '../lib/engine';
import { type Incident, parseIncident } from '../lib/incident';
import { type Marks, solveByMarking, stepsFor } from '../lib/marking';
import { type BoardState, act, emptyBoard } from '../lib/play';
import { playability } from '../lib/playable';
import { crossCell, pressCell } from '../lib/press';
import {
  blockingAt,
  cellAt,
  clueStatus,
  furnitureAt,
  roomAt,
  samePosition,
} from '../lib/rules';
import { soundness } from '../lib/validate';
import {
  type Beat,
  type BeatGoal,
  type BeatMistake,
  DAY_ONE_BEATS,
  DAY_ONE_FILE,
  DAY_ONE_GOODBYE,
} from './day-one';

const parsed = parseIncident(DAY_ONE_FILE);
if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
const { incident } = parsed;
const { board } = incident;

/** Three lines on a phone 375 pixels wide */
const BUBBLE_LENGTH = 90;

const beatOf = (id: string) => {
  const beat = DAY_ONE_BEATS.find(beat => beat.id === id);
  assert.ok(beat, id);
  return beat;
};

const goalOf = ({ move }: Beat) => (move.kind === 'do' ? move.goal : null);

const has = (cells: readonly Position[], cell: Position) =>
  cells.some(other => samePosition(other, cell));

const heard = (beat: Beat): Incident => ({
  ...incident,
  clues: incident.clues.slice(0, beat.statements),
});

/** A press on the board, by the game's own rules */
const play = (
  state: BoardState,
  move:
    | Extract<BeatGoal, { kind: 'place' }>
    | Extract<BeatGoal, { kind: 'cross' }>,
): BoardState => {
  if (move.kind === 'cross') {
    const action = crossCell(incident, state, move.cell);
    assert.ok(action, `no X fits on ${move.cell}`);
    return act(state, action);
  }
  const press = pressCell({
    incident,
    board: state,
    selected: move.member,
    notes: false,
    position: move.cell,
  });
  assert.ok(press.kind === 'act', `${move.member} is refused at ${move.cell}`);
  return act(state, press.action);
};

const isMet = (goal: BeatGoal, state: BoardState) => {
  switch (goal.kind) {
    case 'place': {
      const at = state.placements.get(goal.member);
      return at !== undefined && samePosition(at, goal.cell);
    }
    case 'cross':
      return has(state.crossed, goal.cell);
    case 'fits':
      return (
        state.placements.size === incident.cast.length &&
        brokenClues({ incident, board: state }).length === 0
      );
    default:
      return false;
  }
};

const isMade = ({ when }: BeatMistake, state: BoardState) => {
  if (when.kind === 'crossed')
    return when.cells.some(cell => has(state.crossed, cell));
  const at = state.placements.get(when.member);
  if (when.kind === 'missing') return !at;
  if (!at) return false;
  if (when.kind === 'placed') return true;
  return when.kind === 'at'
    ? samePosition(at, when.cell)
    : clueStatus(incident, incident.clues[when.clue]!, state.placements) ===
        'broken';
};

const told = (beat: Beat, state: BoardState) => {
  const goal = goalOf(beat);
  if (goal && isMet(goal, state)) return null;
  return beat.mistakes?.find(mistake => isMade(mistake, state))?.say ?? null;
};

/** The board when each beat comes up, played as the ghost asks */
const boards = (() => {
  let state = emptyBoard();
  return new Map(
    DAY_ONE_BEATS.map(beat => {
      const before = state;
      const goal = goalOf(beat);
      if (goal?.kind === 'place' || goal?.kind === 'cross')
        state = play(state, goal);
      return [beat.id, before] as const;
    }),
  );
})();

const steps = (
  beat: Beat,
  technique: 'lineLock' | 'oneCell',
): readonly Marks[] => {
  const { placements, crossed } = boards.get(beat.id)!;
  return stepsFor(
    heard(beat),
    { placed: placements, crossed, marks: new Map() },
    technique,
  ).map(({ marks }) => marks);
};

const rulesOut = (beat: Beat, cell: Position) =>
  steps(beat, 'lineLock').some(
    marks => marks.kind === 'cross' && has(marks.cells, cell),
  );

describe('Day One’s board', () => {
  it('is a sound incident that keeps every rule of the puzzle guide', () => {
    assert.deepEqual(soundness(incident), []);
    assert.deepEqual(playability(incident).faults, []);
  });

  it('needs the line lock', () => {
    assert.equal(solveByMarking(incident, 'lineLock').solved, true);
    assert.equal(solveByMarking(incident, 'oneCell').solved, false);
  });
});

describe('Day One’s beats', () => {
  it('come in this order, and only the first offers to skip', () => {
    assert.deepEqual(
      DAY_ONE_BEATS.map(({ id, move, skip }) =>
        [id, move.kind === 'do' ? move.goal.kind : 'next', skip && 'skip']
          .filter(Boolean)
          .join(' '),
      ),
      [
        'desk look skip',
        'missing next',
        'goal next',
        'furniture refuse',
        'sofa place',
        'lines next',
        'windows next',
        'first-x cross',
        'beside next',
        'wall next',
        'second-x cross',
        'one-window place',
        'thing next',
        'laptop place',
        'alone fits',
      ],
    );
  });

  it('ask for an X or a placement the statements heard so far prove', () => {
    for (const beat of DAY_ONE_BEATS) {
      const goal = goalOf(beat);
      if (goal?.kind === 'cross') assert.ok(rulesOut(beat, goal.cell), beat.id);
      if (goal?.kind === 'place')
        assert.ok(
          steps(beat, 'oneCell').some(
            marks =>
              marks.kind === 'place' &&
              marks.member === goal.member &&
              samePosition(marks.position, goal.cell),
          ),
          beat.id,
        );
    }
  });

  it('leave one person for the last, and then everything fits', () => {
    const { id } = DAY_ONE_BEATS.at(-1)!;
    const before = boards.get(id)!;
    const left = incident.cast.filter(({ id }) => !before.placements.has(id));
    assert.equal(left.length, 1);
    const member = left[0]!.id;
    const cell = incident.solution.get(member)!;
    const after = play(before, { kind: 'place', member, cell });
    assert.ok(isMet({ kind: 'fits' }, after));
  });

  it('send the player to the desk, which refuses Jo', () => {
    const look = goalOf(beatOf('desk'));
    const refuse = goalOf(beatOf('furniture'));
    assert.ok(look?.kind === 'look' && refuse?.kind === 'refuse');
    assert.equal(furnitureAt(board, look.cell)?.type, 'desk');
    const press = pressCell({
      incident,
      board: emptyBoard(),
      selected: beatOf('furniture').pickable[0]!,
      notes: false,
      position: look.cell,
    });
    assert.deepEqual(press, {
      kind: 'refuse',
      refusal: { reason: 'furniture', furniture: refuse.furniture },
    });
  });

  it('let people be picked only once their statement is put to use', () => {
    let before: Beat | null = null;
    for (const beat of DAY_ONE_BEATS) {
      const goal = goalOf(beat);
      if (goal?.kind === 'place')
        assert.ok(beat.pickable.includes(goal.member), beat.id);
      for (const id of before?.pickable ?? [])
        assert.ok(beat.pickable.includes(id), `${beat.id} drops ${id}`);
      before = beat;
    }
    assert.deepEqual(beatOf('second-x').pickable, beatOf('sofa').pickable);
    assert.equal(beatOf('alone').pickable.length, incident.cast.length);
  });

  it('bring the statements one after the other', () => {
    const counts = DAY_ONE_BEATS.map(({ statements }) => statements);
    assert.deepEqual(
      counts,
      counts.toSorted((a, b) => a - b),
    );
    assert.deepEqual([...new Set(counts)], [0, 1, 2, 3, incident.clues.length]);
  });

  it('point only at what is there', () => {
    const windows = board.cells
      .flat()
      .filter(cell => cell.window)
      .map(({ position }) => position);
    assert.deepEqual(beatOf('windows').targets[0], {
      kind: 'cells',
      cells: windows,
    });
    assert.deepEqual(beatOf('beside').targets[0], {
      kind: 'cells',
      cells: board.furniture
        .filter(({ type }) => type === 'plant')
        .flatMap(({ cells }) => cells),
    });
    for (const beat of DAY_ONE_BEATS)
      for (const target of [
        ...beat.targets,
        ...(beat.mistakes ?? []).flatMap(({ target }) => target ?? []),
      ]) {
        if (target.kind === 'cells') {
          assert.ok(target.cells.length > 0, beat.id);
          for (const cell of target.cells) cellAt(board, cell);
        }
        if (target.kind === 'statement')
          assert.ok(target.clue < beat.statements, beat.id);
        if (target.kind === 'lines')
          assert.ok(boards.get(beat.id)!.placements.has(target.of), beat.id);
      }
  });

  it('point at a cell that only the wall rules out', () => {
    const [target] = beatOf('wall').targets;
    assert.ok(target?.kind === 'cells');
    const cell = target.cells[0]!;
    const { placements, crossed } = boards.get('wall')!;
    assert.equal(blockingAt(board, cell), null);
    assert.ok(!has(crossed, cell));
    assert.ok(
      [...placements.values()].every(
        at => at[0] !== cell[0] && at[1] !== cell[1],
      ),
    );
    const touching = board.furniture.filter(
      ({ type, cells }) =>
        type === 'plant' &&
        cells.some(
          at => Math.abs(at[0] - cell[0]) + Math.abs(at[1] - cell[1]) === 1,
        ),
    );
    assert.ok(touching.length > 0);
    assert.ok(touching.every(({ room }) => room !== roomAt(board, cell)));
  });
});

describe('Day One’s mistakes', () => {
  it('say nothing while the player does as asked', () => {
    for (const beat of DAY_ONE_BEATS)
      assert.equal(told(beat, boards.get(beat.id)!), null, beat.id);
  });

  it('match the statement of the one who strayed, once it is heard', () => {
    for (const beat of DAY_ONE_BEATS)
      for (const { when } of beat.mistakes ?? []) {
        if (when.kind === 'crossed') {
          assert.ok(when.cells.length > 0, beat.id);
          for (const cell of when.cells)
            assert.ok(!rulesOut(beat, cell), beat.id);
          continue;
        }
        assert.ok(beat.pickable.includes(when.member), beat.id);
        if (when.kind === 'breaks') {
          assert.ok(when.clue < beat.statements, beat.id);
          assert.equal(incident.clues[when.clue]!.subject, when.member);
        }
      }
  });

  it('never leave someone in the way of the goal without a word', () => {
    for (const beat of DAY_ONE_BEATS) {
      const goal = goalOf(beat);
      if (goal?.kind !== 'cross' && goal?.kind !== 'place') continue;
      const before = boards.get(beat.id)!;
      for (const member of beat.pickable)
        for (const { position } of board.cells.flat()) {
          const press = pressCell({
            incident,
            board: before,
            selected: member,
            notes: false,
            position,
          });
          if (press.kind !== 'act' || press.action.kind !== 'place') continue;
          const state = act(before, press.action);
          assert.ok(
            isMet(goal, state) || told(beat, state),
            `${beat.id}: ${member} at ${position}`,
          );
        }
    }
  });

  it('are told for an X on the cells someone still needs', () => {
    for (const id of ['first-x', 'second-x']) {
      const beat = beatOf(id);
      for (const { when, say } of beat.mistakes ?? [])
        if (when.kind === 'crossed')
          for (const cell of when.cells)
            assert.equal(
              told(beat, play(boards.get(id)!, { kind: 'cross', cell })),
              say,
            );
    }
  });
});

describe('Day One’s texts', () => {
  it('fit a phone’s bubble', () => {
    const texts = DAY_ONE_BEATS.flatMap(({ say, mistakes = [] }) => [
      say,
      ...mistakes.map(mistake => mistake.say),
    ]);
    for (const text of [...texts, DAY_ONE_GOODBYE])
      assert.ok(text.length < BUBBLE_LENGTH, `${text.length}: ${text}`);
  });
});
