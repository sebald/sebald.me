import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { flightTo } from './ghost-flight';

const from = { x: 100, y: 100, pose: 'left' } as const;

describe('the floating ghost on its way', () => {
  it('takes longer for a longer way, within what a player waits', () => {
    const ms = [30, 150, 290, 2000].map(
      far => flightTo(from, { ...from, x: 100 + far }, 1)!.ms,
    );
    assert.deepEqual(
      ms,
      ms.toSorted((a, b) => a - b),
    );
    assert.ok(ms[0]! >= 300 && ms.at(-1)! <= 600);
  });

  it('counts the way in stage pixels', () => {
    assert.equal(
      flightTo(from, { ...from, x: 400 }, 3)!.ms,
      flightTo(from, { ...from, x: 200 }, 1)!.ms,
    );
  });

  it('points once it is there, unless it is next to it already', () => {
    assert.equal(flightTo(from, { ...from, x: 400 }, 1)!.pose, 'hover-2');
    assert.equal(flightTo(from, { ...from, x: 120 }, 1)!.pose, 'left');
    assert.equal(
      flightTo(from, { ...from, x: 120, pose: 'up' }, 1)!.pose,
      'hover-2',
    );
  });

  it('stays where it is', () => {
    assert.equal(flightTo(from, { ...from, pose: 'up' }, 1), null);
  });
});
