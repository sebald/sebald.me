import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { FURNITURE } from './board';
import { OBJECTS } from './cast';
import { BLOCKED, SEATS, THINGS } from './office-guide';

describe('the office guide', () => {
  it('shows every piece of furniture once, by whether it can be sat on', () => {
    const seats = SEATS.pieces.map(({ type }) => type);
    const blocked = BLOCKED.pieces.map(({ type }) => type);
    assert.deepEqual(seats, ['chair', 'officeChair', 'sofa', 'beanbag']);
    assert.deepEqual(
      [...seats, ...blocked].toSorted(),
      Object.keys(FURNITURE).toSorted(),
    );
    assert.ok(blocked.every(type => !FURNITURE[type].seat));
  });

  it('names every thing as the statements do', () => {
    assert.deepEqual(
      THINGS.pieces.map(({ id }) => id),
      [...OBJECTS],
    );
    assert.equal(THINGS.pieces[0]!.caption, 'The laptop');
    assert.equal(SEATS.pieces[1]!.caption, 'Office chair');
  });
});
