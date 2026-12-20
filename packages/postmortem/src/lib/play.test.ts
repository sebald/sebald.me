import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Position } from './board';
import { type CastId, CastIdSchema } from './incident';
import {
  type Action,
  act,
  emptyBoard,
  record,
  redo,
  startHistory,
  undo,
} from './play';

const jo = CastIdSchema.parse('jo');
const bo = CastIdSchema.parse('bo');

const run = (...actions: Action[]) => actions.reduce(act, emptyBoard());

const at = (row: number, column: number): Position => [row, column];

describe('act', () => {
  it('places, moves and picks up', () => {
    const moved = run(
      { kind: 'place', member: jo, position: at(1, 1) },
      { kind: 'place', member: jo, position: at(2, 3) },
    );
    assert.deepEqual([...moved.placements], [[jo, [2, 3]]]);
    assert.equal(act(moved, { kind: 'pickUp', member: jo }).placements.size, 0);
  });

  it('clears the X under a placed person and their own marks, nobody else’s', () => {
    const state = run(
      { kind: 'cross', position: at(2, 2) },
      { kind: 'mark', member: jo, position: at(3, 3) },
      { kind: 'mark', member: bo, position: at(3, 3) },
      { kind: 'place', member: jo, position: at(2, 2) },
    );
    assert.deepEqual(state.crossed, []);
    assert.equal(state.marks.has(jo), false);
    assert.deepEqual(state.marks.get(bo), [[3, 3]]);
  });

  it('toggles X marks, person marks and ticks', () => {
    const twice = (action: Action) => run(action, action);
    assert.deepEqual(twice({ kind: 'cross', position: at(1, 2) }).crossed, []);
    assert.deepEqual(
      twice({ kind: 'mark', member: jo, position: at(1, 2) }).marks.get(jo),
      [],
    );
    assert.equal(twice({ kind: 'tick', clue: 0 }).ticked.size, 0);
  });

  it('excludes without toggling: crosses for everyone, or drops one person’s marks', () => {
    const cells = [at(1, 1), at(1, 2)];
    const crossed = run(
      { kind: 'cross', position: at(1, 1) },
      { kind: 'exclude', member: null, cells },
    );
    assert.deepEqual(crossed.crossed, [
      [1, 1],
      [1, 2],
    ]);
    const marked = run(
      { kind: 'mark', member: jo, position: at(1, 2) },
      { kind: 'mark', member: jo, position: at(4, 4) },
      { kind: 'exclude', member: jo, cells },
    );
    assert.deepEqual(marked.marks.get(jo), [[4, 4]]);
    assert.deepEqual(marked.crossed, []);
  });
});

describe('narrow', () => {
  it('sets one person’s marks to exactly these cells, without toggling', () => {
    const cells = [at(1, 1), at(2, 2)];
    const state = run(
      { kind: 'mark', member: jo, position: at(1, 1) },
      { kind: 'mark', member: jo, position: at(4, 4) },
      { kind: 'cross', position: at(3, 3) },
      { kind: 'narrow', member: jo, cells },
      { kind: 'narrow', member: jo, cells },
    );
    assert.deepEqual(state.marks.get(jo), cells);
    assert.deepEqual(state.crossed, [[3, 3]]);
  });
});

describe('history', () => {
  it('undoes and redoes every action; a new one drops the redo', () => {
    const place = (member: CastId, column: number): Action => ({
      kind: 'place',
      member,
      position: at(1, column),
    });
    let history = record(record(startHistory(), place(jo, 1)), place(bo, 2));
    history = undo(undo(history));
    assert.equal(history.present.placements.size, 0);
    assert.equal(undo(history), history);
    history = redo(history);
    assert.deepEqual([...history.present.placements.keys()], [jo]);
    history = record(history, { kind: 'cross', position: at(4, 4) });
    assert.equal(redo(history), history);
  });
});
