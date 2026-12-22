import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc000 from '../incidents/inc-000.json' with { type: 'json' };
import type { Position } from './board';
import { CHECKLIST, type Moment, advance, litFor } from './checklist';
import { CastIdSchema, parseIncident } from './incident';
import { type Action, type BoardState, act, emptyBoard } from './play';

const parsed = parseIncident(inc000);
if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
const incident = parsed.incident;

const id = (name: string) => CastIdSchema.parse(name);
const place = (member: string, position: Position): Action => ({
  kind: 'place',
  member: id(member),
  position,
});
const boardWith = (...actions: Action[]): BoardState =>
  actions.reduce(act, emptyBoard());

const ITEM = Object.fromEntries(CHECKLIST.map((item, i) => [item.title, i]));
const at = (title: string) => {
  const index = ITEM[title];
  assert.notEqual(index, undefined, title);
  return index!;
};

describe('the checklist', () => {
  it('has the spec’s twelve items, in order', () => {
    assert.deepEqual(
      CHECKLIST.map(item => item.title),
      [
        'Find your way around',
        'One person per row and column',
        'Furniture',
        'Read a statement',
        'Pick up and undo',
        'Take notes',
        'Mark maybes',
        'Walls matter',
        'Ask the ghost',
        'Rule things out',
        'Name the culprit',
        'Postmortem',
      ],
    );
  });

  it('moves on when the player looks at a piece of furniture', () => {
    const board = emptyBoard();
    assert.equal(
      advance(incident, board, 0, { kind: 'look', position: [3, 3] }),
      0,
    );
    assert.equal(
      advance(incident, board, 0, { kind: 'look', position: [4, 1] }),
      1,
    );
  });

  it('counts a moment only for the item at hand', () => {
    const cross: Moment = {
      kind: 'act',
      action: { kind: 'cross', position: [3, 3] },
    };
    assert.equal(advance(incident, emptyBoard(), 0, cross), 0);
    assert.equal(
      advance(
        incident,
        boardWith(place('it', [2, 3])),
        at('Take notes'),
        cross,
      ),
      at('Mark maybes'),
    );
  });

  it('passes items the board already shows, without waiting', () => {
    const placed = boardWith(place('jo', [4, 1]));
    assert.equal(
      advance(incident, placed, at('One person per row and column')),
      at('Furniture'),
    );
  });

  it('wants furniture refused, not any refusal', () => {
    const board = boardWith(place('jo', [4, 1]));
    const step = at('Furniture');
    assert.equal(
      advance(incident, board, step, {
        kind: 'refuse',
        refusal: { reason: 'nobody' },
      }),
      step,
    );
    assert.equal(
      advance(incident, board, step, {
        kind: 'refuse',
        refusal: { reason: 'furniture', furniture: 'desk' },
      }),
      step + 1,
    );
  });

  it('wants IT in the IT corner and the statement ticked', () => {
    const step = at('Read a statement');
    const placed = boardWith(place('it', [2, 3]));
    assert.equal(advance(incident, placed, step), step);
    assert.equal(
      advance(incident, act(placed, { kind: 'tick', clue: 0 }), step),
      step + 1,
    );
  });

  it('takes an undo, a cross and a maybe, each in turn', () => {
    const board = boardWith(place('it', [2, 3]), { kind: 'tick', clue: 0 });
    let done = at('Pick up and undo');
    done = advance(incident, board, done, { kind: 'undo' });
    done = advance(incident, board, done, {
      kind: 'act',
      action: { kind: 'cross', position: [3, 3] },
    });
    done = advance(incident, board, done, {
      kind: 'act',
      action: { kind: 'mark', member: id('jo'), position: [4, 1] },
    });
    assert.equal(done, at('Walls matter'));
  });

  it('lights a cell across a wall from a plant, and wants the Intern beside one', () => {
    const step = at('Walls matter');
    const lit = litFor(incident, step);
    assert.equal(lit.length, 1);
    assert.deepEqual(lit[0], [3, 4]);
    assert.equal(
      advance(incident, boardWith(place('intern', [3, 4])), step),
      step,
    );
    assert.equal(
      advance(incident, boardWith(place('intern', [3, 2])), step),
      step + 1,
    );
  });

  it('lights nothing where the ghost points at nothing', () => {
    assert.deepEqual(litFor(incident, at('Take notes')), []);
    assert.deepEqual(litFor(incident, undefined), []);
  });

  it('wants a hint followed to its end', () => {
    const step = at('Ask the ghost');
    assert.equal(
      advance(incident, emptyBoard(), step, { kind: 'hint', finished: false }),
      step,
    );
    assert.equal(
      advance(incident, emptyBoard(), step, { kind: 'hint', finished: true }),
      step + 1,
    );
  });

  it('rules things out once everyone fits, then waits for the culprit', () => {
    const solved = boardWith(
      ...[...incident.solution].map(([m, p]) => place(m, p)),
    );
    assert.equal(
      advance(incident, solved, at('Rule things out')),
      at('Rule things out'),
    );
    assert.equal(
      advance(incident, solved, at('Rule things out'), { kind: 'fits' }),
      at('Name the culprit'),
    );
    assert.equal(
      advance(incident, solved, at('Name the culprit'), {
        kind: 'look',
        position: [1, 1],
      }),
      at('Name the culprit'),
    );
  });

  it('stops at the end', () => {
    assert.equal(
      advance(incident, emptyBoard(), CHECKLIST.length, { kind: 'undo' }),
      CHECKLIST.length,
    );
  });
});
