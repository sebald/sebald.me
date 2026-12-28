import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CastIdSchema, type Clue } from './incident';
import { isTheirOwn, namedIn } from './named';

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
