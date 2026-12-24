import assert from 'node:assert/strict';
import { test } from 'node:test';

import { FILL, LARGEST_FILL, fillFor } from './fill';

test('a stage grows past its usual scale only with both sides of the window', () => {
  assert.equal(fillFor(1280, 800), FILL);
  assert.equal(fillFor(1920, 1080), FILL);
  assert.equal(fillFor(1920, 1200), FILL);
  assert.equal(fillFor(1700, 1600), FILL);
  assert.equal(fillFor(3840, 1080), FILL);
  assert.ok(fillFor(2240, 1260) > 4.6 && fillFor(2240, 1260) < 4.7);
});

test('it stops growing at 2560 by 1440', () => {
  assert.ok(Math.abs(fillFor(2560, 1440) - LARGEST_FILL) < 1e-9);
  assert.equal(fillFor(3840, 2160), LARGEST_FILL);
});
