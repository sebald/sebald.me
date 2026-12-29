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
  idleOn,
  isDone,
  mistakeOn,
  noteOn,
  onlyLooks,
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
    assert.equal(advance(emptyBoard(), at('task'), NEXT), at('floor'));
    assert.equal(advance(emptyBoard(), at('desk'), NEXT), at('desk'));
  });

  it('waits for a look at the cell beside the plant', () => {
    const look = (position: Position): Moment => ({ kind: 'look', position });
    const from = at('beside');
    assert.equal(advance(emptyBoard(), from, look([2, 3])), from);
    assert.equal(advance(emptyBoard(), from, look([3, 1])), at('wall'));
    assert.ok(onlyLooks(DAY_ONE_BEATS[from]!));
    assert.ok(!onlyLooks(DAY_ONE_BEATS[at('floor')]!));
    assert.ok(!onlyLooks(null));
  });

  it('waits for the refusal that teaches the rule, of the one it asks for', () => {
    const refuse = (
      member: string,
      refusal: Extract<Moment, { kind: 'refuse' }>['refusal'],
    ): Moment => ({ kind: 'refuse', member: id(member), refusal });
    const furniture = (furniture: 'desk' | 'plant' | 'sofa') =>
      ({ reason: 'furniture', furniture }) as const;
    const jo = boardWith(place('jo', [3, 3]));
    const from = at('desk');
    assert.equal(advance(jo, from, refuse('jo', furniture('plant'))), from);
    assert.equal(advance(jo, from, refuse('laptop', furniture('desk'))), from);
    assert.equal(
      advance(jo, from, refuse('jo', furniture('desk'))),
      at('thing'),
    );
    const lines = at('lines');
    const sofa = boardWith(place('jo', [4, 2]));
    const inRow = refuse('laptop', { reason: 'row', by: id('jo') });
    const inColumn = refuse('laptop', { reason: 'column', by: id('jo') });
    assert.equal(
      advance(sofa, lines, refuse('laptop', furniture('desk'))),
      lines,
    );
    assert.equal(advance(sofa, lines, inRow), at('windows'));
    assert.equal(advance(sofa, lines, inColumn), at('windows'));
  });

  it('goes on only once the laptop is off the board again', () => {
    const refused: Moment = {
      kind: 'refuse',
      member: id('laptop'),
      refusal: { reason: 'furniture', furniture: 'sofa' },
    };
    const jo = boardWith(place('jo', [3, 3]));
    const laptop = act(jo, place('laptop', [1, 1]));
    assert.equal(advance(laptop, at('thing'), refused), at('thing'));
    assert.equal(advance(jo, at('thing'), refused), at('sofa'));
  });

  it('has its own note for some cells', () => {
    const lines = DAY_ONE_BEATS[at('lines')]!;
    assert.match(noteOn(lines, [4, 1])!, /furniture/);
    assert.match(noteOn(lines, [4, 4])!, /furniture/);
    assert.equal(noteOn(lines, [4, 3]), undefined);
    assert.equal(noteOn(null, [4, 1]), undefined);
  });

  it('passes over what the board already shows', () => {
    const jo = boardWith(place('jo', [4, 2]));
    assert.equal(
      advance(act(jo, cross([1, 1])), at('finn'), NEXT),
      at('one-window'),
    );
  });

  it('never goes back when a move is taken back', () => {
    assert.equal(advance(emptyBoard(), at('windows')), at('windows'));
  });

  it('stays on the last beat once everything fits, which is the ending’s to say', () => {
    const solved = boardWith(
      ...[...incident.solution].map(([member, cell]) => place(member, cell)),
    );
    assert.equal(advance(solved, at('alone')), at('alone'));
    assert.equal(at('alone'), DAY_ONE_BEATS.length - 1);
    assert.equal(beatAt(at('alone'))?.id, 'alone');
    assert.equal(beatAt(DAY_ONE_BEATS.length), null);
  });

  it('tells a mistake for as long as the board shows it', () => {
    const beat = DAY_ONE_BEATS[at('sofa')]!;
    assert.equal(mistakeOn(beat, incident, emptyBoard()), null);
    // Where Jo was tried first
    const tried = boardWith(place('jo', [3, 3]));
    assert.equal(mistakeOn(beat, incident, tried), null);
    const strayed = act(tried, place('jo', [3, 4]));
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
    const beat = DAY_ONE_BEATS[at('x')]!;
    const crossed = boardWith(place('jo', [4, 2]), cross([3, 1]));
    const mistake = mistakeOn(beat, incident, crossed)!;
    assert.deepEqual(pointedOutBy(mistake, crossed), [
      { kind: 'cells', cells: [[3, 1]] },
    ]);
    assert.equal(pointedOutBy(beat, crossed), beat.targets);
  });

  it('is done with whoever is in place once it is about something else', () => {
    const beat = DAY_ONE_BEATS[at('x')]!;
    const jo = boardWith(place('jo', [4, 2]));
    const done = (board = jo, on = beat) =>
      isDone(on, board, id('jo'), mistakeOn(on, incident, board));
    assert.ok(done());
    assert.ok(!done(emptyBoard()));
    assert.ok(!done(act(jo, place('jo', [3, 3]))));
    assert.ok(done(jo, DAY_ONE_BEATS[at('one-window')]!));
    assert.ok(!done(jo, DAY_ONE_BEATS[at('sofa')]!));
    const alone = DAY_ONE_BEATS[at('alone')]!;
    const others = [place('it', [1, 3]), place('laptop', [2, 4])];
    const ready = others.reduce(act, jo);
    assert.ok(done(ready, alone));
    assert.ok(!isDone(alone, ready, id('intern'), null));
  });

  it('lets nobody else be picked while it asks for someone', () => {
    const beat = DAY_ONE_BEATS[at('laptop')]!;
    const missing = mistakeOn(beat, incident, boardWith(place('jo', [4, 2])));
    assert.match(missing!.say, /^Uwe is off/);
    assert.ok(canPick(beat, id('it'), missing));
    assert.ok(!canPick(beat, id('laptop'), missing));
    assert.ok(canPick(beat, id('laptop')));
  });

  it('names who to pick, but not while it asks for someone else', () => {
    const lines = DAY_ONE_BEATS[at('lines')]!;
    assert.equal(idleOn(lines, null), 'Pick the laptop first.');
    const missing = mistakeOn(lines, incident, emptyBoard());
    assert.match(missing!.say, /^Jo is off/);
    assert.equal(idleOn(lines, missing), undefined);
    const floor = DAY_ONE_BEATS[at('floor')]!;
    const strayed = mistakeOn(floor, incident, boardWith(place('jo', [3, 4])));
    assert.ok(strayed);
    assert.equal(idleOn(floor, strayed), 'Pick Jo first.');
    assert.equal(idleOn(DAY_ONE_BEATS[at('task')]!, null), undefined);
  });

  it('brings the X with the first beat that asks for one', () => {
    assert.equal(crossingFrom, at('x'));
  });

  it('knows the cells it talks about', () => {
    const [cells, statement] = DAY_ONE_BEATS[at('windows')]!.targets;
    assert.deepEqual(cellsOf(cells!), [
      [1, 1],
      [1, 3],
    ]);
    assert.deepEqual(cellsOf(statement!), []);
    assert.deepEqual(goalCell(DAY_ONE_BEATS[at('sofa')]!), [4, 2]);
    assert.equal(goalCell(DAY_ONE_BEATS[at('task')]!), null);
  });

  it('is done with whoever can’t be picked any more', () => {
    const sofa = DAY_ONE_BEATS[at('sofa')]!;
    assert.ok(isDone(sofa, emptyBoard(), id('laptop'), null));
    assert.ok(!isDone(sofa, emptyBoard(), id('jo'), null));
    assert.ok(!isDone(null, emptyBoard(), id('laptop'), null));
  });

  it('picks nobody by itself whose turn has not come', () => {
    const beat = DAY_ONE_BEATS[at('windows')]!;
    const picks = (member: ReturnType<typeof id>) => canPick(beat, member);
    const jo = boardWith(place('jo', [4, 2]));
    assert.equal(nextUnplaced(incident, jo, id('jo'), picks), null);
    assert.equal(nextUnplaced(incident, emptyBoard(), null, picks), 'jo');
    assert.ok(canPick(null, id('intern')));
  });
});
