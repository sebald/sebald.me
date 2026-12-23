import assert from 'node:assert/strict';
import { test } from 'node:test';

import { FILL, fillFor } from './fill';

test('a stage grows past its usual scale only with both sides of the window', () => {
  assert.equal(fillFor(1280, 800), FILL);
  assert.equal(fillFor(1920, 1080), FILL);
  assert.equal(fillFor(1920, 1200), FILL);
  assert.equal(fillFor(1700, 1600), FILL);
  assert.equal(fillFor(3840, 1080), FILL);
  assert.equal(fillFor(3840, 2160), FILL * 2);
  assert.ok(fillFor(2560, 1440) > 5 && fillFor(2560, 1440) < 5.5);
});
