import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc000 from '../incidents/inc-000.json' with { type: 'json' };
import { type Clue, parseIncident } from './incident';
import { draftStatement, statementFault } from './phrases';

const incident = (() => {
  const result = parseIncident(inc000);
  assert.ok(result.ok);
  return result.incident;
})();

const clue = (fields: object) => ({ text: '.', ...fields }) as unknown as Clue;

describe('draftStatement', () => {
  it('writes the first fixed phrase of each clue type', () => {
    const cases: [object, string][] = [
      [
        { subject: 'it', type: 'inRoom', room: 'I' },
        'IT was in the IT corner.',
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
      [
        { subject: 'laptop', type: 'byWindow' },
        'The laptop was by the window.',
      ],
      [
        { subject: 'intern', type: 'besideFurniture', furniture: 'plant' },
        'The Intern was beside a plant.',
      ],
      [
        { subject: 'intern', type: 'notBesideFurniture', furniture: 'fridge' },
        'The Intern was not beside the fridge.',
      ],
      [
        { subject: 'jo', type: 'roomCount', room: 'R', count: 2 },
        'Exactly two people were in the reception.',
      ],
      [
        { subject: 'jo', type: 'roomCount', room: 'R', count: 1 },
        'Exactly one person was in the reception.',
      ],
      [
        { subject: 'jo', type: 'roomCount', room: 'K', count: 0 },
        'Nobody was in the kitchen.',
      ],
      [
        { subject: 'jo', type: 'alone', room: 'K' },
        'Jo had the kitchen to themselves.',
      ],
      [{ subject: 'jo', type: 'alone', room: null }, 'Jo was alone in a room.'],
      [
        { subject: 'jo', type: 'sameRoomAs', other: 'intern' },
        'Jo was in the same room as the Intern.',
      ],
      [
        { subject: 'jo', type: 'differentRoomFrom', other: 'it' },
        'Jo was not in the same room as IT.',
      ],
      [
        { subject: 'jo', type: 'besidePerson', other: 'intern' },
        'Jo was right next to the Intern.',
      ],
      [
        {
          subject: 'jo',
          type: 'relativePosition',
          other: 'it',
          direction: 'below',
        },
        'Jo was exactly one row below IT.',
      ],
      [
        {
          subject: 'jo',
          type: 'relativePosition',
          other: 'it',
          direction: 'left',
        },
        'Jo was exactly one column left of IT.',
      ],
      [
        { subject: 'jo', type: 'aloneWith', other: 'intern' },
        'Jo was alone with the Intern.',
      ],
    ];
    for (const [fields, text] of cases)
      assert.equal(draftStatement(incident, clue(fields)), text);
  });
});

describe('statementFault', () => {
  it('passes every statement of INC-000', () => {
    for (const each of incident.clues)
      assert.equal(statementFault(incident, each), null, each.text);
  });

  it('allows any of the type’s phrases and a tail that adds no fact', () => {
    const beside = {
      subject: 'intern',
      type: 'besideFurniture',
      furniture: 'plant',
    };
    for (const text of [
      'The Intern was right next to a plant.',
      'The Intern was beside a plant, as always.',
    ])
      assert.equal(
        statementFault(incident, clue({ ...beside, text })),
        null,
        text,
      );
  });

  it('names a statement that lost its phrase, its names or its length', () => {
    const inRoom = { subject: 'it', type: 'inRoom', room: 'I' };
    assert.match(
      statementFault(
        incident,
        clue({ ...inRoom, text: 'IT was near the IT corner.' }),
      )!,
      /"was in the IT corner"/,
    );
    assert.match(
      statementFault(
        incident,
        clue({ ...inRoom, text: 'Jo was in the IT corner.' }),
      )!,
      /does not name IT/,
    );
    assert.match(
      statementFault(
        incident,
        clue({
          ...inRoom,
          text: 'IT was in the IT corner, rebooting the router for the forty-second time.',
        }),
      )!,
      /70 characters/,
    );
  });
});
