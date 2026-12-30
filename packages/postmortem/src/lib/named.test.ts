import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CastIdSchema, type Clue } from './incident';
import { isTheirOwn, namedIn, pickedBy } from './named';

const jo = CastIdSchema.parse('jo');
const bo = CastIdSchema.parse('it');
const someone = CastIdSchema.parse('lena');
const beside: Clue = {
  type: 'besidePerson',
  subject: jo,
  other: bo,
  text: 'Jo was beside Uwe.',
};
const none = {
  type: 'roomCount',
  subject: jo,
  room: 'K',
  count: 0,
  text: 'None of the cast was in the kitchen.',
} as Clue;

describe('the people a statement names', () => {
  it('are its subject, and whoever it relates them to', () => {
    assert.deepEqual(
      namedIn({ type: 'byWindow', subject: jo, text: 'Jo was by a window.' }),
      [jo],
    );
    assert.deepEqual(namedIn(beside), [jo, bo]);
  });

  it('are nobody in “None of the cast was in …”, though it has a subject', () => {
    assert.deepEqual(namedIn(none), []);
  });

  it('tell whose own it is: the subject’s, if it names them', () => {
    assert.equal(isTheirOwn(beside, jo), true);
    assert.equal(isTheirOwn(beside, bo), false);
    assert.equal(isTheirOwn(none, jo), false);
  });
});

describe('who a press on a statement selects', () => {
  const byWindow: Clue = {
    type: 'byWindow',
    subject: jo,
    text: 'Jo was by a window.',
  };
  const nobody = new Map();
  const placed = (...ids: (typeof jo)[]) =>
    new Map(ids.map(id => [id, [1, 1] as const]));

  it('is the first of two, and the other once one of them is selected', () => {
    assert.equal(pickedBy(beside, nobody, null), jo);
    assert.equal(pickedBy(beside, nobody, someone), jo);
    assert.equal(pickedBy(beside, nobody, jo), bo);
    assert.equal(pickedBy(beside, nobody, bo), jo);
  });

  it('is the only one still to place, selected or not', () => {
    for (const selected of [null, someone, jo]) {
      assert.equal(pickedBy(byWindow, nobody, selected), jo);
      assert.equal(pickedBy(beside, placed(bo), selected), jo);
    }
    assert.equal(pickedBy(beside, placed(jo), jo), bo);
    assert.equal(pickedBy(beside, placed(jo), bo), bo);
  });

  it('is nobody where all of them have a place, or none is named', () => {
    assert.equal(pickedBy(beside, placed(jo, bo), jo), null);
    assert.equal(pickedBy(byWindow, placed(jo), null), null);
    assert.equal(pickedBy(none, nobody, jo), null);
  });
});
