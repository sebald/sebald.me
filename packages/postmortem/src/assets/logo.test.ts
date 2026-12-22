import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { LOGO, MIN_DENSITY } from './manifest';

const sharp = createRequire(
  createRequire(import.meta.url).resolve('next/package.json'),
)('sharp') as (path: string) => {
  ensureAlpha: () => {
    raw: () => {
      toBuffer: (options: { resolveWithObject: true }) => Promise<{
        data: Buffer;
        info: { width: number; height: number };
      }>;
    };
  };
};

describe('the logo', () => {
  it('is as large as the manifest says, with no see-through pixels', async () => {
    const { data, info } = await sharp(
      fileURLToPath(new URL('logo.png', import.meta.url)),
    )
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.equal(info.width, LOGO.width * MIN_DENSITY);
    assert.equal(info.height, LOGO.height * MIN_DENSITY);
    for (let at = 3; at < data.length; at += 4)
      assert.ok(data[at] === 0 || data[at] === 255, `pixel ${(at - 3) / 4}`);
  });
});
