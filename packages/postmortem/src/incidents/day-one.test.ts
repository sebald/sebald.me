import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Position } from '../lib/board';
import { type Incident, parseIncident } from '../lib/incident';
import {
  type MarkingState,
  applyMarks,
  markingStart,
  solveByMarking,
  stepsFor,
} from '../lib/marking';
import { playability } from '../lib/playable';
import { blockingAt, clueStatus, samePosition } from '../lib/rules';
import { validate } from '../lib/validate';
import {
  type Beat,
  DAY_ONE_BEATS,
  DAY_ONE_FILE,
  DAY_ONE_GOODBYE,
} from './day-one';

const parsed = parseIncident(DAY_ONE_FILE);
if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
const { incident } = parsed;

/** Three lines on a phone 375 pixels wide */
const BUBBLE_LENGTH = 90;

const heardBy = (beat: Beat): Incident => ({
  ...incident,
  clues: incident.clues.slice(0, beat.statements),
});

const crosses = (state: MarkingState, beat: Beat, cell: Position) =>
  stepsFor(heardBy(beat), state, 'lineLock').some(
    ({ marks }) =>
      marks.kind === 'cross' &&
      marks.cells.some(other => samePosition(other, cell)),
  );

/** The board as it is when each beat comes up, played as the ghost asks */
const states = (() => {
  let state = markingStart();
  return DAY_ONE_BEATS.map(beat => {
    const before = state;
    if (beat.move.kind === 'do') {
      const { goal } = beat.move;
      if (goal.kind === 'place')
        state = applyMarks(state, {
          kind: 'place',
          member: goal.member,
          position: goal.cell,
        });
      if (goal.kind === 'cross')
        state = applyMarks(state, { kind: 'cross', cells: [goal.cell] });
    }
    return { beat, before, after: state };
  });
})();

describe('Day One’s board', () => {
  it('is a sound incident that keeps every rule of the puzzle guide', () => {
    assert.deepEqual(validate(incident), []);
    assert.deepEqual(playability(incident).faults, []);
  });

  it('needs the line lock', () => {
    assert.equal(solveByMarking(incident, 'lineLock').solved, true);
    assert.equal(solveByMarking(incident, 'oneCell').solved, false);
  });
});

describe('Day One’s beats', () => {
  it('ask only for what the statements heard so far show', () => {
    for (const { beat, before } of states) {
      if (beat.move.kind !== 'do') continue;
      const { goal } = beat.move;
      if (goal.kind === 'cross')
        assert.ok(crosses(before, beat, goal.cell), beat.id);
      if (goal.kind === 'place')
        assert.ok(
          stepsFor(heardBy(beat), before, 'oneCell').some(
            ({ marks }) =>
              marks.kind === 'place' &&
              marks.member === goal.member &&
              samePosition(marks.position, goal.cell),
          ),
          beat.id,
        );
      if (goal.kind === 'refuse')
        assert.ok(
          incident.board.furniture.some(({ type }) => type === goal.furniture),
          beat.id,
        );
    }
  });

  it('end with everyone in the right place', () => {
    const { after } = states.at(-1)!;
    assert.deepEqual(new Map(after.placed), new Map(incident.solution));
  });

  it('point at a cell that only the wall rules out', () => {
    const wall = states.find(({ beat }) => beat.id === 'wall')!;
    const [target] = wall.beat.targets;
    assert.ok(target?.kind === 'cells');
    const [cell] = target.cells;
    const [row, column] = cell!;
    const { placed, crossed } = wall.before;
    assert.equal(blockingAt(incident.board, cell!), null);
    assert.ok(
      [...placed.values()].every(at => at[0] !== row && at[1] !== column),
    );
    assert.ok(!crossed.some(other => samePosition(other, cell!)));
    const plant = incident.clues.find(
      ({ type }) => type === 'besideFurniture',
    )!;
    assert.equal(
      clueStatus(incident, plant, new Map([[plant.subject, cell!]])),
      'broken',
    );
    assert.ok(
      incident.board.furniture.some(
        ({ type, cells }) =>
          type === 'plant' &&
          cells.some(
            ([r, c]) => Math.abs(r - row) + Math.abs(c - column) === 1,
          ),
      ),
    );
  });

  it('only call an X a mistake where the statement still allows someone', () => {
    for (const { beat, before } of states)
      for (const { when } of beat.mistakes ?? [])
        if (when.kind === 'cross')
          for (const cell of when.cells)
            assert.ok(!crosses(before, beat, cell), beat.id);
  });

  it('point only at statements the player has heard', () => {
    for (const beat of DAY_ONE_BEATS)
      for (const target of beat.targets)
        if (target.kind === 'statement')
          assert.ok(target.clue < beat.statements, beat.id);
  });

  it('fit a phone’s bubble', () => {
    const texts = DAY_ONE_BEATS.flatMap(({ say, mistakes = [] }) => [
      say,
      ...mistakes.map(mistake => mistake.say),
    ]);
    for (const text of [...texts, DAY_ONE_GOODBYE])
      assert.ok(text.length < BUBBLE_LENGTH, `${text.length}: ${text}`);
  });
});
