import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Position } from './board';
import { type CastId, CastIdSchema, type Clue } from './incident';
import {
  type Action,
  act,
  type BoardState,
  emptyBoard,
  record,
  redo,
  startHistory,
  undo,
} from './play';
import { tickOff } from './tick-off';

const [jo, it_] = ['jo', 'it'].map(id => CastIdSchema.parse(id)) as [
  CastId,
  CastId,
];
const clues: Clue[] = [
  { type: 'byWindow', subject: jo, text: 'Jo was by a window.' },
  {
    type: 'sameRoomAs',
    subject: jo,
    other: it_,
    text: 'Jo was in the same room as Uwe.',
  },
  { type: 'byWindow', subject: it_, text: 'Uwe was by a window.' },
];

const place = (member: CastId, position: Position = [1, 1]): Action => ({
  kind: 'place',
  member,
  position,
});
const pickUp = (member: CastId): Action => ({ kind: 'pickUp', member });
const tick = (clue: number): Action => ({ kind: 'tick', clue });

const follow =
  (on = true, shown = clues.length) =>
  (before: BoardState, after: BoardState) =>
    tickOff({ clues }, before, after, { on, shown });

const played = (actions: Action[], on = true, from = emptyBoard()) =>
  actions.reduce(
    (board, action) => follow(on)(board, act(board, action)),
    from,
  );
const ticks = ({ ticked }: BoardState) => [...ticked].toSorted();

describe('statements that tick themselves off', () => {
  it('go once everyone they name has a place, wherever that is', () => {
    assert.deepEqual(ticks(played([place(jo, [1, 1])])), [0]);
    assert.deepEqual(ticks(played([place(jo, [4, 4])])), [0]);
    assert.deepEqual(ticks(played([place(it_, [1, 1])])), [2]);
    assert.deepEqual(ticks(played([place(it_), place(jo, [2, 2])])), [0, 1, 2]);
  });

  it('come back with whoever is picked up, those of two people with either', () => {
    const both = [place(jo), place(it_, [2, 2])];
    assert.deepEqual(ticks(played([...both, pickUp(jo)])), [2]);
    assert.deepEqual(ticks(played([...both, pickUp(it_)])), [0]);
  });

  it('leave alone what the player ticked', () => {
    assert.deepEqual(ticks(played([tick(0), place(jo), pickUp(jo)])), [0]);
    // Unticked and ticked again it is the player's own
    assert.deepEqual(
      ticks(played([place(jo), tick(0), tick(0), pickUp(jo)])),
      [0],
    );
  });

  it('stay open once unticked by hand, until that person is placed anew', () => {
    const opened = [place(jo), tick(0)];
    assert.deepEqual(ticks(played(opened)), []);
    assert.deepEqual(ticks(played([...opened, place(jo, [3, 3])])), []);
    assert.deepEqual(ticks(played([...opened, place(it_, [2, 2])])), [1, 2]);
    assert.deepEqual(ticks(played([...opened, pickUp(jo), place(jo)])), [0]);
  });

  it('leave to the player what is said about everyone else', () => {
    const text = 'Jo was alone.';
    const about: Clue[] = [
      { type: 'alone', room: null, subject: jo, text },
      { type: 'aloneWith', subject: jo, other: it_, text },
    ];
    const placed = [place(jo), place(it_, [2, 2])].reduce(
      (before, action) =>
        tickOff({ clues: about }, before, act(before, action), {
          on: true,
          shown: about.length,
        }),
      emptyBoard(),
    );
    assert.deepEqual(ticks(placed), []);
  });

  it('do nothing on a move from cell to cell', () => {
    const before = played([place(jo)], false);
    assert.deepEqual(ticks(played([place(jo, [2, 2])], true, before)), []);
  });

  it('are one step with the placement for Undo and Redo', () => {
    const one = record(startHistory(), place(jo), follow());
    assert.deepEqual(ticks(one.present), [0]);
    assert.deepEqual(ticks(undo(one).present), []);
    assert.equal(undo(one).past.length, 0);
    assert.deepEqual(ticks(redo(undo(one)).present), [0]);
  });

  it('count from the switch on: off, nothing new is ticked, but a tick still goes with its person', () => {
    assert.deepEqual(ticks(played([place(jo)], false)), []);
    const on = played([place(jo)]);
    assert.deepEqual(ticks(played([place(it_, [2, 2])], false, on)), [0]);
    assert.deepEqual(ticks(played([pickUp(jo)], false, on)), []);
  });

  it('only when on show: Day One brings them one by one', () => {
    const board = act(emptyBoard(), place(it_));
    assert.deepEqual(ticks(follow(true, 2)(emptyBoard(), board)), []);
  });
});
