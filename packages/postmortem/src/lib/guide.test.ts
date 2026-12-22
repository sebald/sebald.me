import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { DAY_ONE_BEATS, DAY_ONE_FILE } from '../incidents/day-one';
import type { Position } from './board';
import {
  type Moment,
  advance,
  beatAt,
  canPick,
  cellsOf,
  crossingFrom,
  goalCell,
  isDone,
  mistakeOn,
  pointedOutBy,
} from './guide';
import { CastIdSchema, parseIncident } from './incident';
import { type Action, act, emptyBoard } from './play';
import { nextUnplaced } from './press';

const parsed = parseIncident(DAY_ONE_FILE);
if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
const { incident } = parsed;

const id = (name: string) => CastIdSchema.parse(name);
const place = (member: string, position: Position): Action => ({
  kind: 'place',
  member: id(member),
  position,
});
const cross = (position: Position): Action => ({ kind: 'cross', position });
const boardWith = (...actions: Action[]) => actions.reduce(act, emptyBoard());

const at = (beat: string) => {
  const index = DAY_ONE_BEATS.findIndex(({ id }) => id === beat);
  assert.notEqual(index, -1, beat);
  return index;
};
const NEXT: Moment = { kind: 'next' };

describe('Day One’s ghost', () => {
  it('goes on by its button only where it explains', () => {
    assert.equal(advance(emptyBoard(), at('missing'), NEXT), at('goal'));
    assert.equal(advance(emptyBoard(), at('desk'), NEXT), at('desk'));
  });

  it('waits for the player to find the desk, and for the desk to refuse', () => {
    const look = (position: Position): Moment => ({ kind: 'look', position });
    assert.equal(advance(emptyBoard(), at('desk'), look([1, 1])), at('desk'));
    assert.equal(
      advance(emptyBoard(), at('desk'), look([4, 4])),
      at('missing'),
    );
    const refuse = (furniture: 'desk' | 'plant'): Moment => ({
      kind: 'refuse',
      refusal: { reason: 'furniture', furniture },
    });
    const from = at('furniture');
    assert.equal(advance(emptyBoard(), from, refuse('plant')), from);
    assert.equal(advance(emptyBoard(), from, refuse('desk')), at('sofa'));
  });

  it('passes over what the board already shows', () => {
    const jo = boardWith(place('jo', [4, 2]));
    const refused: Moment = {
      kind: 'refuse',
      refusal: { reason: 'furniture', furniture: 'desk' },
    };
    assert.equal(advance(jo, at('furniture'), refused), at('lines'));
    assert.equal(
      advance(act(jo, cross([1, 1])), at('wall'), NEXT),
      at('one-window'),
    );
  });

  it('never goes back when a move is taken back', () => {
    assert.equal(advance(emptyBoard(), at('windows')), at('windows'));
  });

  it('does not tell that everything fits before it asks', () => {
    const solved = boardWith(
      ...[...incident.solution].map(([member, cell]) => place(member, cell)),
    );
    assert.equal(advance(solved, at('alone')), at('alone'));
    assert.equal(advance(solved, at('alone'), { kind: 'fits' }), at('who'));
    assert.equal(beatAt(at('who'), true)?.id, 'who');
    assert.equal(beatAt(at('who'), false)?.id, 'alone');
    assert.equal(beatAt(DAY_ONE_BEATS.length, false), null);
  });

  it('tells a mistake for as long as the board shows it', () => {
    const beat = DAY_ONE_BEATS[at('sofa')]!;
    assert.equal(mistakeOn(beat, incident, emptyBoard()), null);
    const strayed = boardWith(place('jo', [3, 3]));
    assert.match(mistakeOn(beat, incident, strayed)!.say, /one sofa/);
    const fixed = act(strayed, place('jo', [4, 2]));
    assert.equal(mistakeOn(beat, incident, fixed), null);
  });

  it('misses whoever had a place and lost it', () => {
    const beat = DAY_ONE_BEATS[at('laptop')]!;
    const jo = boardWith(place('jo', [4, 2]));
    assert.match(mistakeOn(beat, incident, emptyBoard())!.say, /^Jo is off/);
    assert.match(mistakeOn(beat, incident, jo)!.say, /^Uwe is off/);
    const uwe = act(jo, place('it', [1, 3]));
    assert.equal(mistakeOn(beat, incident, uwe), null);
  });

  it('points only at the X that is too early', () => {
    const beat = DAY_ONE_BEATS[at('first-x')]!;
    const crossed = boardWith(place('jo', [4, 2]), cross([3, 1]));
    const mistake = mistakeOn(beat, incident, crossed)!;
    assert.deepEqual(pointedOutBy(mistake, crossed), [
      { kind: 'cells', cells: [[3, 1]] },
    ]);
    assert.equal(pointedOutBy(beat, crossed), beat.targets);
  });

  it('is done with whoever is in place once it asks for an X', () => {
    const beat = DAY_ONE_BEATS[at('first-x')]!;
    const jo = boardWith(place('jo', [4, 2]));
    const done = (board = jo, on = beat) =>
      isDone(on, incident, board, id('jo'));
    assert.ok(done());
    assert.ok(!done(emptyBoard()));
    assert.ok(!done(act(jo, place('jo', [3, 3]))));
    assert.ok(!done(jo, DAY_ONE_BEATS[at('one-window')]!));
  });

  it('brings the X with the first beat that asks for one', () => {
    assert.equal(crossingFrom, at('first-x'));
  });

  it('knows the cells it talks about', () => {
    const lines = DAY_ONE_BEATS[at('lines')]!.targets[0]!;
    assert.deepEqual(cellsOf(lines, incident, emptyBoard()), []);
    assert.equal(
      cellsOf(lines, incident, boardWith(place('jo', [4, 2]))).length,
      7,
    );
    assert.deepEqual(goalCell(DAY_ONE_BEATS[at('sofa')]!), [4, 2]);
    assert.equal(goalCell(DAY_ONE_BEATS[at('goal')]!), null);
  });

  it('picks nobody by itself whose turn has not come', () => {
    const beat = DAY_ONE_BEATS[at('lines')]!;
    const picks = (member: ReturnType<typeof id>) => canPick(beat, member);
    const jo = boardWith(place('jo', [4, 2]));
    assert.equal(nextUnplaced(incident, jo, id('jo'), picks), null);
    assert.equal(nextUnplaced(incident, emptyBoard(), null, picks), 'jo');
    assert.ok(canPick(null, id('intern')));
  });
});
