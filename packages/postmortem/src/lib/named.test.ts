import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CastIdSchema, type Clue } from './incident';
import { isTheirOwn, namedIn, onlyUnplaced } from './named';

const jo = CastIdSchema.parse('jo');
const bo = CastIdSchema.parse('it');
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

it('picks only the last unplaced name in a statement', () => {
  const placed = new Map<typeof jo, readonly [number, number]>();
  assert.equal(onlyUnplaced(none, placed), null);
  assert.equal(onlyUnplaced(beside, placed), null);
  assert.equal(
    onlyUnplaced(
      { type: 'byWindow', subject: jo, text: 'Jo was by a window.' },
      placed,
    ),
    jo,
  );
  placed.set(jo, [1, 1]);
  assert.equal(onlyUnplaced(beside, placed), bo);
  placed.set(bo, [2, 2]);
  assert.equal(onlyUnplaced(beside, placed), null);
  placed.delete(jo);
  assert.equal(onlyUnplaced(beside, placed), jo);
});
