import assert from 'node:assert/strict';
import { it } from 'node:test';

import { freiburgLight, lightAt } from './light';

it('keeps the sun out through winter afternoons and summer evenings', () => {
  assert.equal(lightAt(16, 1), 0);
  assert.equal(lightAt(20, 6), 0);
  assert.equal(lightAt(18, 12), 3);
});

it('offers all four skies in order every month', () => {
  for (let month = 1; month <= 12; month++) {
    const hours = Array.from({ length: 24 }, (_, hour) => lightAt(hour, month));
    assert.deepEqual(
      hours.filter((light, i) => light !== hours[i - 1]),
      [2, 1, 0, 3, 2],
    );
  }
});

it('selects the sky in Freiburg at the time of the request, including daylight saving', () => {
  assert.equal(freiburgLight(new Date('2027-01-01T04:59:00Z')), 2);
  assert.equal(freiburgLight(new Date('2027-01-01T05:00:00Z')), 1);
  assert.equal(freiburgLight(new Date('2027-01-01T10:00:00Z')), 0);
  assert.equal(freiburgLight(new Date('2027-01-01T16:00:00Z')), 3);
  assert.equal(freiburgLight(new Date('2027-06-01T19:59:00Z')), 0);
  assert.equal(freiburgLight(new Date('2027-06-01T20:00:00Z')), 3);
  assert.equal(freiburgLight(new Date('2027-06-01T21:00:00Z')), 2);
});
