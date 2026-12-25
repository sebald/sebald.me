import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { formatTime } from './verdict';

describe('formatTime', () => {
  it('shows minutes and seconds, hours once there are any', () => {
    assert.equal(formatTime(0), '0:00');
    assert.equal(formatTime(247_900), '4:07');
    assert.equal(formatTime(3_750_000), '1:02:30');
    assert.equal(formatTime(7_200_000), '2:00:00');
  });
});
