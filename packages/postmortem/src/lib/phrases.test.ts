import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { type Clue, parseIncident } from './incident';
import { draftStatement, statementFault } from './phrases';

const incident = (() => {
  const result = parseIncident(inc000);
  assert.ok(result.ok);
  return result.incident;
})();

const clue = (fields: object) => ({ text: '.', ...fields }) as unknown as Clue;

describe('draftStatement', () => {
  it('writes the fixed phrase of each clue type', () => {
    const cases: [object, string][] = [
      [
        { subject: 'it', type: 'inRoom', room: 'I' },
        'Uwe was in the IT corner.',
      ],
      [
        { subject: 'jo', type: 'notInRoom', room: 'K' },
        'Jo was not in the kitchen.',
      ],
      [
        { subject: 'jo', type: 'onFurniture', furniture: 'sofa' },
        'Jo was sitting on the sofa.',
      ],
      [
        { subject: 'jo', type: 'onFurniture', furniture: 'chair' },
        'Jo was sitting on a chair.',
      ],
      [
        { subject: 'jo', type: 'rowOrColumn', axis: 'row', index: 1 },
        'Jo was in the window row.',
      ],
      [
        { subject: 'jo', type: 'rowOrColumn', axis: 'column', index: 1 },
        'Jo was by the left wall.',
      ],
      [
        { subject: 'jo', type: 'rowOrColumn', axis: 'column', index: 2 },
        'Jo was in the second column.',
      ],
      [{ subject: 'laptop', type: 'byWindow' }, 'The laptop was by a window.'],
      [
        { subject: 'intern', type: 'besideFurniture', furniture: 'plant' },
        'Finn was beside a plant.',
      ],
      [
        { subject: 'intern', type: 'notBesideFurniture', furniture: 'fridge' },
        'Finn was not beside the fridge.',
      ],
      [
        { subject: 'intern', type: 'notBesideFurniture', furniture: 'plant' },
        'Finn was not beside any plant.',
      ],
      [
        { subject: 'jo', type: 'roomCount', room: 'R', count: 2 },
        'Exactly two of the cast were in the reception.',
      ],
      [
        { subject: 'jo', type: 'roomCount', room: 'R', count: 1 },
        'Exactly one of the cast was in the reception.',
      ],
      [
        { subject: 'jo', type: 'roomCount', room: 'K', count: 0 },
        'None of the cast was in the kitchen.',
      ],
      [
        { subject: 'jo', type: 'alone', room: 'K' },
        'Jo had the kitchen to themselves.',
      ],
      [{ subject: 'jo', type: 'alone', room: null }, 'Jo was alone in a room.'],
      [
        { subject: 'jo', type: 'sameRoomAs', other: 'intern' },
        'Jo was in the same room as Finn.',
      ],
      [
        { subject: 'jo', type: 'differentRoomFrom', other: 'it' },
        'Jo was not in the same room as Uwe.',
      ],
      [
        { subject: 'jo', type: 'besidePerson', other: 'intern' },
        'Jo was beside Finn.',
      ],
      [
        {
          subject: 'jo',
          type: 'relativePosition',
          other: 'it',
          direction: 'below',
        },
        'Jo was in the row just below Uwe’s.',
      ],
      [
        {
          subject: 'jo',
          type: 'relativePosition',
          other: 'it',
          direction: 'left',
        },
        'Jo was in the column just left of Uwe’s.',
      ],
      [
        { subject: 'jo', type: 'aloneWith', other: 'intern' },
        'Jo was alone with Finn.',
      ],
    ];
    for (const [fields, text] of cases)
      assert.equal(draftStatement(incident, clue(fields)), text);
  });
});

describe('a board with one window', () => {
  const oneWindow = {
    ...incident,
    board: {
      ...incident.board,
      cells: incident.board.cells.map(row =>
        row.map(cell => ({
          ...cell,
          window: cell.position.join() === '1,1',
        })),
      ),
    },
  };
  const byWindow = { subject: 'jo', type: 'byWindow' };

  it('says "the window", since there is no other', () => {
    assert.equal(
      draftStatement(oneWindow, clue(byWindow)),
      'Jo was by the window.',
    );
  });
});

describe('statementFault', () => {
  it('allows no other words for the same thing, so a statement always reads alike', () => {
    const old: [object, string][] = [
      [
        { subject: 'intern', type: 'besideFurniture', furniture: 'plant' },
        'Finn was right next to a plant.',
      ],
      [
        { subject: 'jo', type: 'roomCount', room: 'K', count: 0 },
        'Nobody was in the kitchen.',
      ],
      [
        { subject: 'intern', type: 'notBesideFurniture', furniture: 'plant' },
        'Finn was not beside a plant.',
      ],
      [
        { subject: 'laptop', type: 'byWindow' },
        'The laptop was by the window.',
      ],
      [
        { subject: 'jo', type: 'roomCount', room: 'R', count: 2 },
        'Exactly two people were in the reception.',
      ],
      [
        {
          subject: 'jo',
          type: 'relativePosition',
          other: 'it',
          direction: 'left',
        },
        'Jo was exactly one column left of Uwe.',
      ],
    ];
    for (const [fields, text] of old)
      assert.match(
        statementFault(incident, clue({ ...fields, text }))!,
        /needs/,
        text,
      );
  });

  it('passes every statement of INC-000', () => {
    for (const each of incident.clues)
      assert.equal(statementFault(incident, each), null, each.text);
  });

  it('allows a tail that adds no fact', () => {
    const text = 'Finn was beside a plant, as always.';
    const beside = {
      subject: 'intern',
      type: 'besideFurniture',
      furniture: 'plant',
    };
    assert.equal(statementFault(incident, clue({ ...beside, text })), null);
  });

  it('names a statement that lost its phrase, its names or its length', () => {
    const inRoom = { subject: 'it', type: 'inRoom', room: 'I' };
    assert.match(
      statementFault(
        incident,
        clue({ ...inRoom, text: 'Uwe was near the IT corner.' }),
      )!,
      /"was in the IT corner"/,
    );
    assert.match(
      statementFault(
        incident,
        clue({ ...inRoom, text: 'Jo was in the IT corner.' }),
      )!,
      /does not name Uwe/,
    );
    assert.match(
      statementFault(
        incident,
        clue({
          ...inRoom,
          text: 'Uwe was in the IT corner, rebooting the router for the forty-second time.',
        }),
      )!,
      /70 characters/,
    );
  });
});
