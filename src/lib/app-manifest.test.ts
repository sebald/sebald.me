import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { appManifest } from './app-manifest';

// Only Postmortem has a manifest; a phone installs the app with a blank
// picture if an icon it names is missing
test('every icon of the manifest is in public, in the size it says', () => {
  const { icons = [] } = appManifest({
    name: 'Postmortem',
    description: '',
    path: '/lab/postmortem',
    background: '#000000',
  });

  for (const { src, sizes } of icons) {
    const png = readFileSync(new URL(`../../public${src}`, import.meta.url));
    // A PNG's width and height open its first chunk
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, sizes, src);
  }
});
