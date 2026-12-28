import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Position } from './board';
import { changeText } from './change-text';
import file from './fixtures/four-by-four.json' with { type: 'json' };
import { CastIdSchema, parseIncident } from './incident';
import { type Action, act, emptyBoard } from './play';

const parsed = parseIncident(file);
if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
const { incident } = parsed;

const jo = CastIdSchema.parse('jo');
const laptop = CastIdSchema.parse('laptop');
const SOFA: Position = [4, 1];
const FLOOR: Position = [3, 3];
const after = (...actions: Action[]) => actions.reduce(act, emptyBoard());

/** What Undo and Redo of the last of these say */
const undone = (...actions: Action[]) =>
  changeText(incident, after(...actions), after(...actions.slice(0, -1)));
const redone = (...actions: Action[]) =>
  changeText(incident, after(...actions.slice(0, -1)), after(...actions));

const floor = 'the third row, in the third column, reception';

describe('what changed on the board', () => {
  it('says who is off it, and who is back and where', () => {
    const placed: Action = { kind: 'place', member: jo, position: SOFA };
    assert.equal(undone(placed), 'Jo is not placed.');
    assert.equal(
      redone(placed),
      'Jo is back: the front row, by the left wall, reception, sofa.',
    );
    assert.equal(
      undone(placed, { kind: 'place', member: jo, position: FLOOR }),
      'Jo is back: the front row, by the left wall, reception, sofa.',
    );
    assert.equal(
      undone({ kind: 'place', member: laptop, position: FLOOR }),
      'The laptop is not placed.',
    );
  });

  it('says of a placement only who, not the notes it cleared', () => {
    assert.equal(
      undone(
        { kind: 'cross', position: SOFA },
        { kind: 'mark', member: jo, position: FLOOR },
        { kind: 'place', member: jo, position: SOFA },
      ),
      'Jo is not placed.',
    );
  });

  it('says where an X or a maybe came or went', () => {
    const cross: Action = { kind: 'cross', position: FLOOR };
    assert.equal(undone(cross), `No X: ${floor}.`);
    assert.equal(redone(cross), `X: ${floor}.`);
    const mark: Action = { kind: 'mark', member: jo, position: FLOOR };
    assert.equal(undone(mark), `No maybe for Jo: ${floor}.`);
    assert.equal(redone(mark), `Maybe Jo: ${floor}.`);
  });

  it('says once that a hint’s X went or came', () => {
    const hint: Action = {
      kind: 'exclude',
      member: null,
      cells: [FLOOR, SOFA],
    };
    assert.equal(undone(hint), 'The hint’s X are gone.');
    assert.equal(redone(hint), 'The hint’s X are back.');
  });

  it('reads a statement ticked or not', () => {
    const { text } = incident.clues[1]!;
    assert.equal(undone({ kind: 'tick', clue: 1 }), `Unticked: ${text}`);
    assert.equal(redone({ kind: 'tick', clue: 1 }), `Ticked: ${text}`);
  });
});
