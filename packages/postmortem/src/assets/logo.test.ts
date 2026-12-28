import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { LOGO, MIN_DENSITY } from './manifest';
import { readPicture } from './read-picture';

describe('the logo', () => {
  it('is as large as the manifest says, with no see-through pixels', async () => {
    const { data, width, height } = await readPicture('logo.png');
    assert.equal(width, LOGO.width * MIN_DENSITY);
    assert.equal(height, LOGO.height * MIN_DENSITY);
    for (let at = 3; at < data.length; at += 4)
      assert.ok(data[at] === 0 || data[at] === 255, `pixel ${(at - 3) / 4}`);
  });
});
